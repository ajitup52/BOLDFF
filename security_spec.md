# Coin Cash Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants

1. **Strict PII Isolation**: `/users/{userId}` stores `email` and account data and is strictly readable and writable ONLY by the authenticated verified owner (`request.auth.uid == userId`). Non-owners cannot `get` or `list` `/users`.
2. **Public Leaderboard PII-Free**: `/leaderboard/{userId}` contains ONLY `uid`, `displayName`, `photoURL`, `points`, `completedCount`, `updatedAt`. No `email`, `phone`, or private fields are ever permitted via `hasOnly`.
3. **One-Time Task Completion & Atomic Points Sync**: `/users/{userId}/completedTasks/{taskId}` is create-only (`allow update, delete: if false`), requires parent `/users/{userId}` to exist, enforces `pointsAwarded` bounds (`1..1500`), and verifies atomically via `getAfter` that `/users/{userId}.points` increases by exactly `pointsAwarded`.
4. **Atomic Redemption Guard**: `/users/{userId}/redeemRequests/{requestId}` is create-only with `status == 'pending'`, requires parent `/users/{userId}` to have `points >= pointsCost`, and verifies atomically via `getAfter` that `/users/{userId}.points` decreases by exactly `pointsCost`.
5. **Immutable Audit Ledger**: `/users/{userId}/transactions/{transactionId}` is append-only (`allow update, delete: if false`) with server-verified `createdAt == request.time`.
6. **Immutable Identity & Referral Codes**: `uid`, `referralCode`, and `createdAt` on `/users/{userId}` are immutable after creation. `referredBy` can only transition once from `""` to a valid existing code in `/referralCodes/{code}` whose `ownerUid != request.auth.uid`.
7. **Zero-Trust Referral Lookup**: `/referralCodes/{code}` allows single-doc `get` for signed-in users, forbids `list` (preventing scraping), forbids `update`/`delete`, and binds `ownerUid == request.auth.uid` on create.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **PII Snooping (`get /users/victim_uid` as `attacker_uid`)**: Must return `PERMISSION_DENIED`.
2. **User Collection Scraping (`list /users` as `attacker_uid`)**: Must return `PERMISSION_DENIED`.
3. **Shadow Field Injection (`create /users/attacker_uid` with `{ ..., isAdmin: true }`)**: Must return `PERMISSION_DENIED` (`hasOnly` check).
4. **Unverified Email Spoofing (`create /users/attacker_uid` with `email_verified: false`)**: Must return `PERMISSION_DENIED`.
5. **Inflated Initial Points (`create /users/attacker_uid` with `points: 999999`)**: Must return `PERMISSION_DENIED` (initial points must be `0`).
6. **Arbitrary Points Self-Inflation (`update /users/attacker_uid` changing `points` by `+50000` without task cap)**: Must return `PERMISSION_DENIED`.
7. **Overdraft Redemption (`create /users/attacker_uid/redeemRequests/req1` with `pointsCost: 5000` when balance is `200`)**: Must return `PERMISSION_DENIED`.
8. **Redeem Status Self-Approval (`create /users/attacker_uid/redeemRequests/req2` with `status: "approved"`)**: Must return `PERMISSION_DENIED`.
9. **Task Re-Claim / Delete Replay (`delete /users/attacker_uid/completedTasks/super_offer`)**: Must return `PERMISSION_DENIED`.
10. **Leaderboard PII Injection (`create /leaderboard/attacker_uid` with `{ ..., email: "leak@example.com" }`)**: Must return `PERMISSION_DENIED`.
11. **Path ID Poisoning (`create /users/attacker_uid/completedTasks/invalid$id..` or >128 chars)**: Must return `PERMISSION_DENIED`.
12. **Client Timestamp Forgery (`create /users/attacker_uid/transactions/tx1` with backdated `createdAt`)**: Must return `PERMISSION_DENIED`.
