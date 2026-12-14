/**
 * Coin Cash — Firestore Security Rules Verification Spec ("Dirty Dozen")
 *
 * Documents the 12 adversarial payloads tested against firestore.rules.
 * Each case must result in PERMISSION_DENIED under the hardened ruleset.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'PII Snooping across user accounts',
    operation: 'get',
    path: '/users/victim_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) on /users/{userId} allow get',
  },
  {
    id: 'DD-02',
    name: 'User collection scraping via list',
    operation: 'list',
    path: '/users',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if false on /users/{userId}',
  },
  {
    id: 'DD-03',
    name: 'Shadow field injection (isAdmin: true)',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { uid: 'attacker_uid', isAdmin: true, points: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile() data.keys().hasOnly([...])',
  },
  {
    id: 'DD-04',
    name: 'Unverified email spoofing on write',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email_verified: false },
    payload: { uid: 'attacker_uid', points: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isVerified() requiring request.auth.token.email_verified == true',
  },
  {
    id: 'DD-05',
    name: 'Inflated initial points on registration',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { uid: 'attacker_uid', points: 999999, totalEarned: 999999 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().points == 0 && incoming().totalEarned == 0 on create',
  },
  {
    id: 'DD-06',
    name: 'Arbitrary points self-inflation above task cap',
    operation: 'update',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { points: 50000, totalEarned: 50000 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: '(incoming().points - existing().points) <= 1500 in Action 1',
  },
  {
    id: 'DD-07',
    name: 'Overdraft redemption exceeding available points',
    operation: 'create',
    path: '/users/attacker_uid/redeemRequests/req_overdraft',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { pointsCost: 5000, status: 'pending' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'get(/users/$(userId)).data.points >= incoming().pointsCost',
  },
  {
    id: 'DD-08',
    name: 'Self-approving a redeem request',
    operation: 'create',
    path: '/users/attacker_uid/redeemRequests/req_spoof',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { pointsCost: 500, status: 'approved' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "incoming().status == 'pending' on redeemRequests create",
  },
  {
    id: 'DD-09',
    name: 'Deleting completedTask to replay reward claim',
    operation: 'delete',
    path: '/users/attacker_uid/completedTasks/super_offer',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow update, delete: if false on completedTasks',
  },
  {
    id: 'DD-10',
    name: 'Injecting PII email field into public leaderboard',
    operation: 'create',
    path: '/leaderboard/attacker_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { uid: 'attacker_uid', email: 'leak@example.com', points: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidLeaderboardEntry() hasOnly without PII fields',
  },
  {
    id: 'DD-11',
    name: 'Path variable ID poisoning with invalid characters',
    operation: 'create',
    path: '/users/attacker_uid/completedTasks/bad$id..hack',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { taskId: 'bad$id..hack', pointsAwarded: 200 },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(taskId) regex ^[a-zA-Z0-9_\\-]+$',
  },
  {
    id: 'DD-12',
    name: 'Forging backdated client timestamp on transactions',
    operation: 'create',
    path: '/users/attacker_uid/transactions/tx_forged',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { transactionId: 'tx_forged', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
];
