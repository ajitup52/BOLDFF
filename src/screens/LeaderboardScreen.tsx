import React, { useMemo } from 'react';
import { Crown, Trophy } from 'lucide-react';
import { LeaderboardEntry, UserProfile } from '../types';
import { GoldCoinIcon, UserAvatar } from '../components/CoinGraphics';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  currentUser: UserProfile;
  loading: boolean;
}

export function LeaderboardScreen({
  entries,
  currentUser,
  loading,
}: LeaderboardScreenProps) {
  const { topThree, currentUserRank } = useMemo(() => {
    const rankIndex = entries.findIndex((entry) => entry.uid === currentUser.uid);
    return {
      topThree: entries.slice(0, 3),
      currentUserRank: rankIndex >= 0 ? rankIndex + 1 : null,
    };
  }, [entries, currentUser.uid]);

  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  return (
    <div className="space-y-5">
      <header className="pt-1 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Leaderboard
          </h1>
          <p className="text-xs font-medium text-slate-600 mt-0.5">
            Top Coin Cash earners ranked live
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 text-white px-3.5 py-2 text-right shadow-md">
          <p className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">
            Your Rank
          </p>
          <p className="text-base font-extrabold font-mono-nums leading-tight">
            {currentUserRank ? `#${currentUserRank}` : '—'}
          </p>
        </div>
      </header>

      {/* Top 3 Podium */}
      <section
        aria-label="Top 3 Podium"
        className="rounded-3xl bg-gradient-to-b from-[#2b1055] via-[#3c1974] to-[#230e47] p-5 pb-0 text-white shadow-xl shadow-purple-950/25 overflow-hidden"
      >
        {loading ? (
          <div className="py-12 text-center text-sm font-semibold text-purple-200">
            Loading live rankings...
          </div>
        ) : entries.length === 0 ? (
          <div className="py-10 text-center">
            <Trophy className="w-10 h-10 text-amber-300 mx-auto mb-2" />
            <p className="text-sm font-bold">No ranked players yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-4 pt-3">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              {second ? (
                <>
                  <div className="relative mb-2">
                    <UserAvatar
                      src={second.photoURL}
                      name={second.displayName}
                      sizeClass="w-13 h-13 sm:w-15 sm:h-15"
                      ringClass="ring-3 ring-slate-200 shadow-lg"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-slate-200 text-slate-900 text-[10px] font-extrabold px-2 py-0.5 shadow-sm">
                      #2
                    </span>
                  </div>
                  <p className="text-xs font-extrabold truncate max-w-full text-center px-1">
                    {second.uid === currentUser.uid ? 'You' : second.displayName}
                  </p>
                  <p className="text-[11px] font-bold text-amber-200 font-mono-nums mb-2">
                    {second.points.toLocaleString()}
                  </p>
                </>
              ) : (
                <div className="mb-4 text-xs text-purple-300/70">Open #2</div>
              )}
              <div className="w-full h-22 rounded-t-2xl bg-gradient-to-b from-slate-200/30 to-slate-400/15 border-t border-x border-white/20 flex items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-200/90">2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center">
              {first && (
                <>
                  <Crown className="w-6 h-6 text-amber-300 mb-1 drop-shadow" />
                  <div className="relative mb-2">
                    <UserAvatar
                      src={first.photoURL}
                      name={first.displayName}
                      sizeClass="w-16 h-16 sm:w-18 sm:h-18"
                      ringClass="ring-3 ring-amber-300 shadow-xl"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-amber-300 text-amber-950 text-[10px] font-extrabold px-2.5 py-0.5 shadow-sm">
                      #1
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold truncate max-w-full text-center px-1">
                    {first.uid === currentUser.uid ? 'You' : first.displayName}
                  </p>
                  <p className="text-xs font-extrabold text-amber-300 font-mono-nums mb-2 flex items-center gap-1">
                    <GoldCoinIcon className="w-3.5 h-3.5" />
                    {first.points.toLocaleString()}
                  </p>
                </>
              )}
              <div className="w-full h-30 rounded-t-2xl bg-gradient-to-b from-amber-300/35 to-amber-500/15 border-t border-x border-amber-300/50 flex items-center justify-center">
                <span className="text-3xl font-extrabold text-amber-300">1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              {third ? (
                <>
                  <div className="relative mb-2">
                    <UserAvatar
                      src={third.photoURL}
                      name={third.displayName}
                      sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                      ringClass="ring-3 ring-amber-600 shadow-lg"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-amber-600 text-white text-[10px] font-extrabold px-2 py-0.5 shadow-sm">
                      #3
                    </span>
                  </div>
                  <p className="text-xs font-extrabold truncate max-w-full text-center px-1">
                    {third.uid === currentUser.uid ? 'You' : third.displayName}
                  </p>
                  <p className="text-[11px] font-bold text-amber-200 font-mono-nums mb-2">
                    {third.points.toLocaleString()}
                  </p>
                </>
              ) : (
                <div className="mb-4 text-xs text-purple-300/70">Open #3</div>
              )}
              <div className="w-full h-16 rounded-t-2xl bg-gradient-to-b from-amber-700/35 to-amber-900/20 border-t border-x border-amber-500/30 flex items-center justify-center">
                <span className="text-2xl font-extrabold text-amber-400/90">3</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Full Ranked List */}
      <section aria-label="Full Leaderboard Rankings">
        <div className="bg-white/95 rounded-3xl border border-purple-100/90 shadow-xs divide-y divide-purple-100/70 overflow-hidden">
          {entries.map((entry, idx) => {
            const rank = idx + 1;
            const isCurrent = entry.uid === currentUser.uid;
            return (
              <div
                key={entry.uid}
                className={`px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                  isCurrent
                    ? 'bg-gradient-to-r from-amber-50 via-yellow-50/70 to-purple-50/60'
                    : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 text-center font-mono-nums font-extrabold text-sm shrink-0 ${
                      rank === 1
                        ? 'text-amber-600'
                        : rank === 2
                          ? 'text-slate-600'
                          : rank === 3
                            ? 'text-orange-700'
                            : 'text-slate-400'
                    }`}
                  >
                    #{rank}
                  </span>

                  <UserAvatar
                    src={entry.photoURL}
                    name={entry.displayName}
                    sizeClass="w-10 h-10"
                    ringClass={
                      isCurrent
                        ? 'ring-2 ring-amber-400 shadow-sm'
                        : 'ring-2 ring-purple-100'
                    }
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-extrabold text-slate-900 truncate">
                        {entry.displayName}
                      </p>
                      {isCurrent && (
                        <span className="text-[11px] font-extrabold text-purple-700 shrink-0">
                          (You)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {entry.completedCount}{' '}
                      {entry.completedCount === 1 ? 'task' : 'tasks'} completed
                    </p>
                  </div>
                </div>

                <div className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-100/90 text-amber-950 px-3 py-1.5 text-xs font-extrabold font-mono-nums">
                  <GoldCoinIcon className="w-4 h-4" />
                  <span>{entry.points.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
