import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Gift,
  Loader2,
  X,
} from 'lucide-react';
import {
  RedeemOption,
  RedeemRequestRecord,
  RewardsConfig,
  TransactionRecord,
  UserProfile,
} from '../types';
import { GoldCoinIcon, GoldenEagleBadge } from '../components/CoinGraphics';

interface WalletScreenProps {
  profile: UserProfile;
  config: RewardsConfig;
  transactions: TransactionRecord[];
  redeemRequests: RedeemRequestRecord[];
  onRedeem: (option: RedeemOption, deliveryEmail: string) => Promise<void>;
}

function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  const date = ts.toDate();
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function WalletScreen({
  profile,
  config,
  transactions,
  redeemRequests,
  onRedeem,
}: WalletScreenProps) {
  const [selectedOption, setSelectedOption] = useState<RedeemOption | null>(null);
  const [deliveryEmail, setDeliveryEmail] = useState(profile.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openRedeemModal = (option: RedeemOption) => {
    setSelectedOption(option);
    setDeliveryEmail(profile.email || '');
    setErrorMsg(null);
  };

  const handleConfirmRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onRedeem(selectedOption, deliveryEmail);
      setSelectedOption(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit redeem request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Wallet
        </h1>
        <p className="text-xs font-medium text-slate-600 mt-0.5">
          Redeem your Gold Coins for gift cards &amp; payout codes
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Balance Card */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-800/20">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-wider text-emerald-100">
                  AVAILABLE POINTS
                </p>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <GoldCoinIcon className="w-9 h-9 drop-shadow-sm" />
                  <span className="text-4xl font-extrabold font-mono-nums tracking-tight">
                    {profile.points.toLocaleString()}
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold text-emerald-100/90 tabular-nums">
                  Lifetime Earned: {profile.totalEarned.toLocaleString()} Coins ·{' '}
                  {redeemRequests.length} Redeem{' '}
                  {redeemRequests.length === 1 ? 'Request' : 'Requests'}
                </p>
              </div>
              <GoldenEagleBadge className="w-14 h-14 shrink-0 drop-shadow-md" />
            </div>
          </section>

          {/* Redeem Options */}
          <section aria-labelledby="heading-redeem">
            <div className="flex items-center justify-between mb-3">
              <h2
                id="heading-redeem"
                className="text-lg font-extrabold tracking-tight text-slate-900"
              >
                Redeem Gift Cards
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                Instant request
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {config.redeemOptions.map((option) => {
                const canAfford = profile.points >= option.pointsCost;
                const progress = Math.min(
                  100,
                  Math.round((profile.points / option.pointsCost) * 100),
                );

                return (
                  <div
                    key={option.id}
                    className="bg-white/95 rounded-3xl p-4 border border-purple-100/90 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${option.accent} text-xl flex items-center justify-center shrink-0 shadow-sm`}
                        >
                          <span role="img" aria-hidden="true">
                            {option.icon}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-extrabold text-slate-900 truncate">
                            {option.title}
                          </h3>
                          <p className="text-xs font-medium text-slate-500">
                            {option.provider} · {option.deliveryTime}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-700 shrink-0 tabular-nums">
                        {option.valueLabel}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                        <span className="inline-flex items-center gap-1 text-amber-800 tabular-nums">
                          <GoldCoinIcon className="w-3.5 h-3.5" />
                          {option.pointsCost.toLocaleString()} Coins
                        </span>
                        <span className="text-slate-500 tabular-nums">
                          {canAfford
                            ? 'Ready to redeem'
                            : `${(option.pointsCost - profile.points).toLocaleString()} more needed`}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            canAfford ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => openRedeemModal(option)}
                        className={`w-full min-h-[44px] rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all ${
                          canAfford
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
                            : 'bg-purple-50 hover:bg-purple-100 text-purple-800'
                        }`}
                      >
                        <Gift className="w-4 h-4" />
                        <span>{canAfford ? 'Redeem Now' : 'View Reward'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Transaction History */}
        <div className="lg:col-span-5 space-y-5">
          <section aria-labelledby="heading-history">
            <div className="flex items-center justify-between mb-3">
              <h2
                id="heading-history"
                className="text-lg font-extrabold tracking-tight text-slate-900"
              >
                Transaction History
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {transactions.length} entries
              </span>
            </div>

            {transactions.length === 0 ? (
              <div className="bg-white/90 rounded-3xl p-7 text-center border border-purple-100">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <GoldCoinIcon className="w-7 h-7" />
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  No transactions yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Claim offers on the Home screen and your coin ledger will appear here live.
                </p>
              </div>
            ) : (
              <div className="bg-white/95 rounded-3xl border border-purple-100/90 shadow-xs divide-y divide-purple-100/70 overflow-hidden">
                {transactions.map((tx) => {
                  const isPositive = tx.points > 0;
                  return (
                    <div
                      key={tx.transactionId}
                      className="px-4 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                            isPositive
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {isPositive ? (
                            <ArrowDownLeft className="w-5 h-5" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {tx.title}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                            <span>{formatTimestamp(tx.createdAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5 capitalize font-semibold">
                              {tx.status === 'completed' ? (
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Clock className="w-3 h-3 text-amber-600" />
                              )}
                              {tx.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-sm font-extrabold font-mono-nums shrink-0 ${
                          isPositive ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {tx.points.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Redeem Request Modal */}
      {selectedOption && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="redeem-modal-title"
          onClick={() => setSelectedOption(null)}
        >
          <form
            onSubmit={handleConfirmRedeem}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-safe shadow-2xl border border-purple-100"
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedOption.accent} text-2xl flex items-center justify-center shrink-0`}
                >
                  <span role="img" aria-hidden="true">
                    {selectedOption.icon}
                  </span>
                </div>
                <div>
                  <h2
                    id="redeem-modal-title"
                    className="text-lg font-extrabold text-slate-900"
                  >
                    {selectedOption.title}
                  </h2>
                  <p className="text-xs font-bold text-amber-800 flex items-center gap-1 tabular-nums">
                    <GoldCoinIcon className="w-4 h-4" />
                    {selectedOption.pointsCost.toLocaleString()} Coins required
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOption(null)}
                aria-label="Close redeem modal"
                className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-purple-50/80 border border-purple-100 p-3.5 mb-4 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600">Your Current Balance</span>
              <span className="text-slate-900 font-mono-nums">
                {profile.points.toLocaleString()} Coins
              </span>
            </div>

            <label className="block mb-4">
              <span className="block text-xs font-bold text-slate-700 mb-1.5">
                Delivery Email for Redeem Code
              </span>
              <input
                type="email"
                required
                maxLength={120}
                value={deliveryEmail}
                onChange={(e) => setDeliveryEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[46px] rounded-2xl border border-slate-200 px-4 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </label>

            {errorMsg && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            {profile.points < selectedOption.pointsCost ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs font-semibold text-amber-900 text-center">
                You need{' '}
                <span className="font-extrabold tabular-nums">
                  {(selectedOption.pointsCost - profile.points).toLocaleString()}
                </span>{' '}
                more coins to unlock this gift card. Complete offers on the Home tab!
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-105 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Request...</span>
                  </>
                ) : (
                  <>
                    <Gift className="w-4 h-4" />
                    <span>
                      Submit Redeem Request ({selectedOption.pointsCost.toLocaleString()} Coins)
                    </span>
                  </>
                )}
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
