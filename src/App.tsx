import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info } from 'lucide-react';
import rawConfig from './config/rewardsConfig.json';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  applyReferralCode,
  completeTaskOnce,
  ensureUserAccount,
  submitRedeemRequest,
} from './services/rewardsService';
import {
  ClaimableTask,
  CompletedTaskRecord,
  LeaderboardEntry,
  NavTab,
  RedeemOption,
  RedeemRequestRecord,
  RewardsConfig,
  TransactionRecord,
  UserProfile,
} from './types';
import { BottomNav } from './components/BottomNav';
import { GoldCoinIcon, GoldenEagleBadge } from './components/CoinGraphics';
import { TaskClaimModal } from './components/TaskClaimModal';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { TasksScreen } from './screens/TasksScreen';
import { WalletScreen } from './screens/WalletScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { ProfileScreen } from './screens/ProfileScreen';

const config = rawConfig as RewardsConfig;

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

function toMillis(ts?: { toMillis?: () => number } | null): number {
  if (!ts || typeof ts.toMillis !== 'function') return Date.now();
  return ts.toMillis();
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [accountReady, setAccountReady] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [completedTasks, setCompletedTasks] = useState<CompletedTaskRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [redeemRequests, setRedeemRequests] = useState<RedeemRequestRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  const [selectedTask, setSelectedTask] = useState<ClaimableTask | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  }, []);

  const surfaceFatalError = useCallback(
    (error: unknown, operationType: OperationType, path: string | null) => {
      try {
        handleFirestoreError(error, operationType, path);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
    [],
  );

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setAccountReady(false);
        setProfile(null);
        setCompletedTasks([]);
        setTransactions([]);
        setRedeemRequests([]);
        setLeaderboard([]);
        setActiveTab('home');
      }
    });
    return unsubscribe;
  }, []);

  // 2. Ensure Firestore account exists on login
  const uid = authUser?.uid;
  useEffect(() => {
    if (!authReady || !authUser) return;
    let cancelled = false;
    setAccountReady(false);

    ensureUserAccount(authUser)
      .then(() => {
        if (!cancelled) {
          setAccountReady(true);
          setActiveTab('home');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, authUser]);

  // 3. Live Firestore listeners (only when auth + account are ready)
  useEffect(() => {
    if (!authReady || !accountReady || !uid) return;

    const userPath = `users/${uid}`;
    const unsubUser = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        }
      },
      (error) => surfaceFatalError(error, OperationType.GET, userPath),
    );

    const completedPath = `users/${uid}/completedTasks`;
    const unsubCompleted = onSnapshot(
      query(
        collection(db, 'users', uid, 'completedTasks'),
        where('userId', '==', uid),
        limit(100),
      ),
      (snap) => {
        setCompletedTasks(snap.docs.map((d) => d.data() as CompletedTaskRecord));
      },
      (error) => surfaceFatalError(error, OperationType.LIST, completedPath),
    );

    const txPath = `users/${uid}/transactions`;
    const unsubTx = onSnapshot(
      query(
        collection(db, 'users', uid, 'transactions'),
        where('userId', '==', uid),
        limit(50),
      ),
      (snap) => {
        const items = snap.docs
          .map((d) => d.data() as TransactionRecord)
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setTransactions(items);
      },
      (error) => surfaceFatalError(error, OperationType.LIST, txPath),
    );

    const redeemPath = `users/${uid}/redeemRequests`;
    const unsubRedeem = onSnapshot(
      query(
        collection(db, 'users', uid, 'redeemRequests'),
        where('userId', '==', uid),
        limit(50),
      ),
      (snap) => {
        const items = snap.docs
          .map((d) => d.data() as RedeemRequestRecord)
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setRedeemRequests(items);
      },
      (error) => surfaceFatalError(error, OperationType.LIST, redeemPath),
    );

    const leaderboardPath = 'leaderboard';
    setLeaderboardLoading(true);
    const unsubLeaderboard = onSnapshot(
      query(
        collection(db, 'leaderboard'),
        where('points', '>=', 0),
        orderBy('points', 'desc'),
        limit(50),
      ),
      (snap) => {
        setLeaderboard(snap.docs.map((d) => d.data() as LeaderboardEntry));
        setLeaderboardLoading(false);
      },
      (error) => surfaceFatalError(error, OperationType.LIST, leaderboardPath),
    );

    return () => {
      unsubUser();
      unsubCompleted();
      unsubTx();
      unsubRedeem();
      unsubLeaderboard();
    };
  }, [authReady, accountReady, uid, surfaceFatalError]);

  const completedTaskIds = useMemo(
    () => new Set(completedTasks.map((t) => t.taskId)),
    [completedTasks],
  );

  const currentUserRank = useMemo(() => {
    if (!uid) return null;
    const idx = leaderboard.findIndex((entry) => entry.uid === uid);
    return idx >= 0 ? idx + 1 : null;
  }, [leaderboard, uid]);

  const handleClaimTask = useCallback(
    async (task: ClaimableTask) => {
      if (!profile) return;
      const result = await completeTaskOnce(profile, task);
      if (result.alreadyCompleted) {
        showToast('You already claimed this reward!', 'info');
      } else {
        showToast(`+${task.points.toLocaleString()} Gold Coins added to your wallet!`);
      }
    },
    [profile, showToast],
  );

  const handleCopyReferral = useCallback(() => {
    if (!profile) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(profile.referralCode)
        .then(() => showToast(`Referral code ${profile.referralCode} copied!`))
        .catch(() => showToast(`Your referral code is ${profile.referralCode}`, 'info'));
    } else {
      showToast(`Your referral code is ${profile.referralCode}`, 'info');
    }
  }, [profile, showToast]);

  const handleShareReferral = useCallback(() => {
    if (!profile) return;
    const inviteUrl = `${window.location.origin}?ref=${profile.referralCode}`;
    const shareText = `Join me on Coin Cash and earn Gold Coins! Use my referral code ${profile.referralCode} for +${config.app.referralBonusPoints} bonus coins: ${inviteUrl}`;

    if (typeof navigator.share === 'function') {
      navigator
        .share({
          title: 'Join Coin Cash Rewards',
          text: shareText,
          url: inviteUrl,
        })
        .then(() => showToast('Invite shared with your friends!'))
        .catch(() => {
          // User canceled native share sheet; copy fallback silently
          if (navigator.clipboard?.writeText) {
            navigator.clipboard
              .writeText(shareText)
              .then(() => showToast(`Invite link & code ${profile.referralCode} copied!`))
              .catch(() => undefined);
          }
        });
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(shareText)
        .then(() => showToast(`Invite link & code ${profile.referralCode} copied!`))
        .catch(() => showToast(`Share code: ${profile.referralCode}`, 'info'));
    } else {
      showToast(`Share code: ${profile.referralCode}`, 'info');
    }
  }, [profile, showToast]);

  const handleApplyReferral = useCallback(
    async (code: string) => {
      if (!profile) return;
      const res = await applyReferralCode(profile, code);
      showToast(
        `+${res.bonusPoints} Bonus Coins unlocked from ${res.referrerName}!`,
      );
    },
    [profile, showToast],
  );

  const handleRedeem = useCallback(
    async (option: RedeemOption, deliveryEmail: string) => {
      if (!profile) return;
      await submitRedeemRequest(profile, option, deliveryEmail);
      showToast(`Redeem request submitted for ${option.title}!`);
    },
    [profile, showToast],
  );

  const handleLogout = useCallback(async () => {
    await signOut(auth);
  }, []);

  if (fatalError) {
    throw fatalError;
  }

  if (!authReady || (authUser && (!accountReady || !profile))) {
    return (
      <div className="min-h-screen coincash-canvas flex flex-col items-center justify-center p-6 text-center">
        <GoldenEagleBadge className="w-18 h-18 animate-pulse mb-4 drop-shadow-md" />
        <p className="text-lg font-extrabold text-slate-900">Coin Cash</p>
        <p className="text-xs font-semibold text-purple-700 mt-1">
          Syncing your gold coins...
        </p>
      </div>
    );
  }

  if (!authUser || !profile) {
    return <LoginScreen />;
  }

  return (
    <div className="min-h-screen coincash-canvas pb-24">
      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-none"
          >
            <div className="rounded-2xl bg-slate-900/95 text-white px-4 py-3 shadow-xl shadow-slate-900/25 flex items-center gap-2.5 border border-white/10">
              {toast.tone === 'success' ? (
                <GoldCoinIcon className="w-5 h-5 shrink-0" />
              ) : (
                <Info className="w-5 h-5 text-amber-300 shrink-0" />
              )}
              <span className="text-xs sm:text-sm font-bold leading-snug">
                {toast.text}
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-auto" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-lg lg:max-w-5xl px-4 sm:px-6 pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'home' && (
              <HomeScreen
                profile={profile}
                config={config}
                completedTaskIds={completedTaskIds}
                onNavigate={setActiveTab}
                onSelectTask={setSelectedTask}
                onInviteFriends={handleShareReferral}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksScreen
                config={config}
                completedTaskIds={completedTaskIds}
                onSelectTask={setSelectedTask}
              />
            )}

            {activeTab === 'wallet' && (
              <WalletScreen
                profile={profile}
                config={config}
                transactions={transactions}
                redeemRequests={redeemRequests}
                onRedeem={handleRedeem}
              />
            )}

            {activeTab === 'leaderboard' && (
              <LeaderboardScreen
                entries={leaderboard}
                currentUser={profile}
                loading={leaderboardLoading}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileScreen
                profile={profile}
                rank={currentUserRank}
                onCopyReferral={handleCopyReferral}
                onShareReferral={handleShareReferral}
                onApplyReferralCode={handleApplyReferral}
                onLogout={handleLogout}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Task & Offer Claim Bottom Sheet */}
      <TaskClaimModal
        task={selectedTask}
        isCompleted={selectedTask ? completedTaskIds.has(selectedTask.id) : false}
        onClose={() => setSelectedTask(null)}
        onClaim={handleClaimTask}
      />

      {/* Fixed 5-Item Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        userPhoto={profile.photoURL}
        userName={profile.displayName}
      />
    </div>
  );
}
