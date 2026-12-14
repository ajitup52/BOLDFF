import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ClaimableTask, RedeemOption, UserProfile } from '../types';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const REFERRAL_PATTERN = /^CC[A-Z0-9]{6,10}$/;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function sanitizeText(value: string, maxLength: number, fallback = ''): string {
  const cleaned = value.trim().slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : fallback;
}

function generateReferralCode(uid: string, salt = ''): string {
  const input = `${uid}:${salt}:coincash`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  let n = hash >>> 0;
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[n % alphabet.length];
    n = Math.floor(n / alphabet.length) ^ ((uid.charCodeAt(i % uid.length) || 7) * (i + 3));
    n = n >>> 0;
  }
  return `CC${suffix}`;
}

function createSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const raw = `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return raw.slice(0, 64);
}

/**
 * Ensures the signed-in user has their private profile, public leaderboard entry,
 * and unique referral code atomically initialized in Firestore.
 */
export async function ensureUserAccount(user: User): Promise<void> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const leaderboardRef = doc(db, 'leaderboard', uid);

  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const displayName = sanitizeText(
    user.displayName || user.email?.split('@')[0] || 'Coin Cash Player',
    80,
    'Coin Cash Player',
  );
  const email = sanitizeText(user.email || '', 120);
  const photoURL = sanitizeText(user.photoURL || '', 500);

  if (userSnap.exists()) {
    const existing = userSnap.data() as UserProfile;
    const needsSync =
      existing.displayName !== displayName || existing.photoURL !== photoURL;

    if (needsSync) {
      const batch = writeBatch(db);
      batch.update(userRef, {
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });
      batch.update(leaderboardRef, {
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }
    return;
  }

  // Pick a unique referral code that does not collide with an existing document
  let referralCode = generateReferralCode(uid);
  for (let attempt = 1; attempt <= 4; attempt++) {
    const codeRef = doc(db, 'referralCodes', referralCode);
    try {
      const codeSnap = await getDoc(codeRef);
      if (!codeSnap.exists()) break;
      referralCode = generateReferralCode(uid, `retry_${attempt}_${Date.now()}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `referralCodes/${referralCode}`);
    }
  }

  const batch = writeBatch(db);
  batch.set(userRef, {
    uid,
    displayName,
    email,
    photoURL,
    points: 0,
    totalEarned: 0,
    completedCount: 0,
    referralCode,
    referredBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(leaderboardRef, {
    uid,
    displayName,
    photoURL,
    points: 0,
    completedCount: 0,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'referralCodes', referralCode), {
    code: referralCode,
    ownerUid: uid,
    ownerName: displayName,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }
}

/**
 * Atomically marks a task/offer as completed once, awards points to the user,
 * records a wallet transaction, and updates the public leaderboard.
 */
export async function completeTaskOnce(
  profile: UserProfile,
  task: ClaimableTask,
): Promise<{ alreadyCompleted: boolean }> {
  const uid = profile.uid;
  if (!ID_PATTERN.test(task.id) || task.id.length > 64) {
    throw new Error('Invalid task identifier.');
  }

  const taskPath = `users/${uid}/completedTasks/${task.id}`;
  const completedRef = doc(db, 'users', uid, 'completedTasks', task.id);

  try {
    const existingTask = await getDoc(completedRef);
    if (existingTask.exists()) {
      return { alreadyCompleted: true };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, taskPath);
  }

  // Re-read fresh user balance to prevent stale client math
  const userRef = doc(db, 'users', uid);
  let freshProfile = profile;
  try {
    const freshSnap = await getDoc(userRef);
    if (freshSnap.exists()) {
      freshProfile = freshSnap.data() as UserProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  const pointsAwarded = Math.min(Math.max(Math.trunc(task.points), 1), 1500);
  const nextPoints = freshProfile.points + pointsAwarded;
  const nextTotalEarned = freshProfile.totalEarned + pointsAwarded;
  const nextCompletedCount = freshProfile.completedCount + 1;
  const txId = createSafeId('tx_earn');
  const title = sanitizeText(
    task.subtitle ? `${task.title} — ${task.subtitle}` : task.title,
    120,
    'Reward Task',
  );

  const batch = writeBatch(db);

  batch.update(userRef, {
    points: nextPoints,
    totalEarned: nextTotalEarned,
    completedCount: nextCompletedCount,
    updatedAt: serverTimestamp(),
  });

  batch.set(completedRef, {
    taskId: task.id,
    userId: uid,
    title,
    category: task.category,
    pointsAwarded,
    completedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', uid, 'transactions', txId), {
    transactionId: txId,
    userId: uid,
    type: 'earn',
    title,
    points: pointsAwarded,
    status: 'completed',
    createdAt: serverTimestamp(),
  });

  batch.update(doc(db, 'leaderboard', uid), {
    points: nextPoints,
    completedCount: nextCompletedCount,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, taskPath);
  }

  return { alreadyCompleted: false };
}

/**
 * Applies a friend's referral code once and awards 150 welcome bonus coins atomically.
 */
export async function applyReferralCode(
  profile: UserProfile,
  rawCode: string,
): Promise<{ referrerName: string; bonusPoints: number }> {
  const code = rawCode.trim().toUpperCase();
  if (!REFERRAL_PATTERN.test(code)) {
    throw new Error('Enter a valid Coin Cash code (example: CC8A4K2P).');
  }
  if (profile.referredBy) {
    throw new Error('You have already redeemed a referral code.');
  }
  if (code === profile.referralCode) {
    throw new Error('You cannot apply your own referral code.');
  }

  const codePath = `referralCodes/${code}`;
  let codeSnap;
  try {
    codeSnap = await getDoc(doc(db, 'referralCodes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, codePath);
  }

  if (!codeSnap.exists()) {
    throw new Error('Referral code not found. Double-check the code with your friend.');
  }

  const codeData = codeSnap.data() as { ownerUid: string; ownerName: string };
  if (codeData.ownerUid === profile.uid) {
    throw new Error('You cannot apply your own referral code.');
  }

  const userRef = doc(db, 'users', profile.uid);
  let freshProfile = profile;
  try {
    const freshSnap = await getDoc(userRef);
    if (freshSnap.exists()) {
      freshProfile = freshSnap.data() as UserProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${profile.uid}`);
  }

  if (freshProfile.referredBy) {
    throw new Error('You have already redeemed a referral code.');
  }

  const bonusPoints = 150;
  const nextPoints = freshProfile.points + bonusPoints;
  const nextTotalEarned = freshProfile.totalEarned + bonusPoints;
  const nextCompletedCount = freshProfile.completedCount + 1;
  const txId = createSafeId('tx_ref');
  const title = sanitizeText(`Referral Bonus (${codeData.ownerName})`, 120, 'Referral Bonus');

  const batch = writeBatch(db);

  batch.update(userRef, {
    points: nextPoints,
    totalEarned: nextTotalEarned,
    completedCount: nextCompletedCount,
    referredBy: code,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', profile.uid, 'completedTasks', 'referral_welcome_bonus'), {
    taskId: 'referral_welcome_bonus',
    userId: profile.uid,
    title,
    category: 'referral',
    pointsAwarded: bonusPoints,
    completedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', profile.uid, 'transactions', txId), {
    transactionId: txId,
    userId: profile.uid,
    type: 'referral',
    title,
    points: bonusPoints,
    status: 'completed',
    createdAt: serverTimestamp(),
  });

  batch.update(doc(db, 'leaderboard', profile.uid), {
    points: nextPoints,
    completedCount: nextCompletedCount,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
  }

  return { referrerName: codeData.ownerName, bonusPoints };
}

/**
 * Submits a gift card / redeem code request and deducts points atomically.
 */
export async function submitRedeemRequest(
  profile: UserProfile,
  option: RedeemOption,
  rawEmail: string,
): Promise<{ requestId: string }> {
  const deliveryEmail = sanitizeText(rawEmail, 120);
  if (!EMAIL_PATTERN.test(deliveryEmail)) {
    throw new Error('Please enter a valid delivery email address.');
  }

  const uid = profile.uid;
  const userRef = doc(db, 'users', uid);
  let freshProfile = profile;
  try {
    const freshSnap = await getDoc(userRef);
    if (freshSnap.exists()) {
      freshProfile = freshSnap.data() as UserProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  if (freshProfile.points < option.pointsCost) {
    throw new Error(
      `You need ${(option.pointsCost - freshProfile.points).toLocaleString()} more coins to redeem ${option.title}.`,
    );
  }

  const nextPoints = freshProfile.points - option.pointsCost;
  const requestId = createSafeId('rdm');
  const txId = createSafeId('tx_rdm');
  const rewardTitle = sanitizeText(option.title, 100, 'Gift Card Reward');
  const provider = sanitizeText(option.provider, 60, 'Reward Partner');
  const redeemPath = `users/${uid}/redeemRequests/${requestId}`;

  const batch = writeBatch(db);

  batch.update(userRef, {
    points: nextPoints,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', uid, 'redeemRequests', requestId), {
    requestId,
    userId: uid,
    rewardId: option.id,
    rewardTitle,
    provider,
    pointsCost: option.pointsCost,
    deliveryEmail,
    status: 'pending',
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', uid, 'transactions', txId), {
    transactionId: txId,
    userId: uid,
    type: 'redeem',
    title: `Redeemed ${rewardTitle}`,
    points: -option.pointsCost,
    status: 'pending',
    createdAt: serverTimestamp(),
  });

  batch.update(doc(db, 'leaderboard', uid), {
    points: nextPoints,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, redeemPath);
  }

  return { requestId };
}
