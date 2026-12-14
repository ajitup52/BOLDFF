import React, { useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  Loader2,
  LogOut,
  Mail,
  Share2,
} from 'lucide-react';
import { UserProfile } from '../types';
import { GoldCoinIcon, GoldenEagleBadge, UserAvatar } from '../components/CoinGraphics';

interface ProfileScreenProps {
  profile: UserProfile;
  rank: number | null;
  onCopyReferral: () => void;
  onShareReferral: () => void;
  onApplyReferralCode: (code: string) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ProfileScreen({
  profile,
  rank,
  onCopyReferral,
  onShareReferral,
  onApplyReferralCode,
  onLogout,
}: ProfileScreenProps) {
  const [copied, setCopied] = useState(false);
  const [friendCode, setFriendCode] = useState(() => {
    const param = new URLSearchParams(window.location.search).get('ref');
    return param ? param.trim().toUpperCase().slice(0, 12) : '';
  });
  const [applying, setApplying] = useState(false);
  const [refError, setRefError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleCopy = () => {
    onCopyReferral();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendCode.trim() || applying) return;
    setApplying(true);
    setRefError(null);
    try {
      await onApplyReferralCode(friendCode);
      setFriendCode('');
    } catch (err) {
      setRefError(
        err instanceof Error ? err.message : 'Unable to apply referral code.',
      );
    } finally {
      setApplying(false);
    }
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Profile
        </h1>
        <p className="text-xs font-medium text-slate-600 mt-0.5">
          Manage your Coin Cash account and referral rewards
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Account Overview */}
        <div className="lg:col-span-6 space-y-5">
          <section className="bg-white/95 rounded-3xl p-6 border border-purple-100/90 shadow-sm text-center">
            <div className="relative inline-block mb-3">
              <UserAvatar
                src={profile.photoURL}
                name={profile.displayName}
                sizeClass="w-22 h-22"
                ringClass="ring-4 ring-purple-100 shadow-lg"
              />
              <div className="absolute -right-2 -bottom-1">
                <GoldenEagleBadge className="w-8 h-8 drop-shadow" />
              </div>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900">
              {profile.displayName}
            </h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Mail className="w-3.5 h-3.5" />
              <span>{profile.email}</span>
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5 pt-5 border-t border-purple-100">
              <div className="rounded-2xl bg-emerald-50/80 p-3">
                <p className="text-[11px] font-bold text-emerald-700">Balance</p>
                <p className="mt-0.5 text-base font-extrabold text-emerald-950 font-mono-nums">
                  {profile.points.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50/80 p-3">
                <p className="text-[11px] font-bold text-amber-700">Tasks</p>
                <p className="mt-0.5 text-base font-extrabold text-amber-950 font-mono-nums">
                  {profile.completedCount}
                </p>
              </div>
              <div className="rounded-2xl bg-purple-50/80 p-3">
                <p className="text-[11px] font-bold text-purple-700">Rank</p>
                <p className="mt-0.5 text-base font-extrabold text-purple-950 font-mono-nums">
                  {rank ? `#${rank}` : '—'}
                </p>
              </div>
            </div>
          </section>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogoutClick}
            className="w-full min-h-[50px] rounded-2xl bg-white/95 hover:bg-rose-50 text-rose-600 border border-rose-200 font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" />
            )}
            <span>{loggingOut ? 'Signing out...' : 'Log Out'}</span>
          </button>
        </div>

        {/* Referral Section */}
        <div className="lg:col-span-6 space-y-5">
          {/* Your Referral Code Card */}
          <section className="rounded-3xl bg-gradient-to-br from-[#ff6f61] via-[#ff5c6c] to-[#f43f5e] p-5 text-white shadow-lg shadow-rose-500/20">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-bold text-rose-100">
                  YOUR REFERRAL CODE
                </p>
                <h3 className="text-lg font-extrabold leading-snug mt-0.5">
                  Invite friends to Coin Cash
                </h3>
              </div>
              <span className="text-3xl" role="img" aria-label="Rocket">
                🚀
              </span>
            </div>

            <div className="rounded-2xl bg-white/18 backdrop-blur-xs border border-white/25 px-4 py-3 flex items-center justify-between gap-3 mb-4">
              <span className="text-xl font-extrabold font-mono-nums tracking-widest">
                {profile.referralCode}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[38px] px-3.5 rounded-xl bg-white text-rose-600 font-extrabold text-xs inline-flex items-center gap-1.5 active:scale-95 transition-transform"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onShareReferral}
              className="w-full min-h-[46px] rounded-2xl bg-slate-950/90 hover:bg-slate-950 text-white font-extrabold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Invite Link</span>
            </button>
          </section>

          {/* Enter a Friend's Referral Code */}
          <section className="bg-white/95 rounded-3xl p-5 border border-purple-100/90 shadow-xs">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Redeem a Friend&apos;s Code
                </h3>
                <p className="text-xs text-slate-500">
                  Unlock +150 bonus Gold Coins once
                </p>
              </div>
            </div>

            {profile.referredBy ? (
              <div className="mt-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between text-xs font-bold text-emerald-800">
                <span>Referral Bonus Claimed</span>
                <span className="font-mono-nums">{profile.referredBy}</span>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="mt-3 space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={12}
                    value={friendCode}
                    onChange={(e) => setFriendCode(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. CC8K4M2P)"
                    className="flex-1 min-h-[46px] rounded-2xl border border-slate-200 px-3.5 text-sm font-mono-nums font-bold uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="submit"
                    disabled={applying || !friendCode.trim()}
                    className="min-h-[46px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs inline-flex items-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-50 whitespace-nowrap"
                  >
                    {applying ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <GoldCoinIcon className="w-4 h-4" />
                        <span>Apply</span>
                      </>
                    )}
                  </button>
                </div>
                {refError && (
                  <p className="text-xs font-semibold text-rose-600">{refError}</p>
                )}
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
