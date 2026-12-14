import React from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Share2, Sparkles } from 'lucide-react';
import {
  ClaimableTask,
  NavTab,
  RewardsConfig,
  UserProfile,
} from '../types';
import {
  GoldCoinIcon,
  GoldCoinsClusterGraphic,
  GoldenEagleBadge,
  UserAvatar,
} from '../components/CoinGraphics';

interface HomeScreenProps {
  profile: UserProfile;
  config: RewardsConfig;
  completedTaskIds: Set<string>;
  onNavigate: (tab: NavTab) => void;
  onSelectTask: (task: ClaimableTask) => void;
  onInviteFriends: () => void;
}

export function HomeScreen({
  profile,
  config,
  completedTaskIds,
  onNavigate,
  onSelectTask,
  onInviteFriends,
}: HomeScreenProps) {
  const followTask = config.easyTasks[0];
  const isFollowCompleted = followTask ? completedTaskIds.has(followTask.id) : false;

  return (
    <div className="space-y-5">
      {/* Header: round profile photo + username */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 min-w-0 rounded-full pr-3 py-1 hover:bg-white/60 transition-colors active:scale-[0.98] text-left"
        >
          <UserAvatar
            src={profile.photoURL}
            name={profile.displayName}
            sizeClass="w-11 h-11"
            ringClass="ring-2 ring-white shadow-md"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-purple-700 leading-none mb-1">
              Welcome back
            </p>
            <h1 className="text-base font-extrabold text-slate-900 truncate leading-tight">
              {profile.displayName}
            </h1>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0 bg-white/85 backdrop-blur-xs border border-purple-100 rounded-full pl-2 pr-3 py-1.5 shadow-xs">
          <GoldenEagleBadge className="w-7 h-7" />
          <span className="text-xs font-extrabold tracking-tight text-slate-900">
            Coin Cash
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column on Desktop / Top Sections on Mobile */}
        <div className="lg:col-span-6 space-y-5">
          {/* Green Banner: Get More Reward in every minute + gold coins graphic */}
          <section
            aria-label="Rewards highlight"
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-500 p-5 text-white shadow-lg shadow-emerald-700/20"
          >
            <div className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-yellow-300/20 pointer-events-none" />
            <div className="relative flex items-center justify-between gap-3">
              <div className="max-w-[62%]">
                <p className="text-lg sm:text-xl font-extrabold leading-tight tracking-tight text-balance">
                  {config.app.bannerText}
                </p>
                <p className="mt-1.5 text-xs font-medium text-emerald-50/90">
                  Instant coin drops synced live to your wallet
                </p>
              </div>
              <GoldCoinsClusterGraphic className="w-24 h-20 shrink-0 drop-shadow-md" />
            </div>
          </section>

          {/* Green Box: <points> AVAILABLE POINTS + REDEEM POINTS button */}
          <section
            aria-label="Available points balance"
            className="rounded-3xl bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100/80 border border-emerald-200/90 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <GoldCoinIcon className="w-8 h-8 shrink-0 drop-shadow-xs" />
                  <span className="text-3xl sm:text-4xl font-extrabold text-emerald-950 font-mono-nums tracking-tight">
                    {profile.points.toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-xs font-extrabold tracking-wider text-emerald-700">
                  AVAILABLE POINTS
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold text-emerald-800/80">
                  Completed
                </p>
                <p className="text-lg font-extrabold text-emerald-950 tabular-nums">
                  {profile.completedCount}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-105 text-white font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 shadow-md shadow-emerald-600/25 active:scale-[0.98] transition-all"
            >
              <span>REDEEM POINTS</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          {/* Heading /EARN with two cards side by side */}
          <section aria-labelledby="heading-earn">
            <div className="flex items-center justify-between mb-3">
              <h2
                id="heading-earn"
                className="text-lg font-extrabold tracking-tight text-slate-900"
              >
                /EARN
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-0.5 py-1"
              >
                <span>See all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {config.featuredOffers.map((offer) => {
                const isDone = completedTaskIds.has(offer.id);
                const isMega = offer.theme === 'mega';

                return (
                  <div
                    key={offer.id}
                    className={`relative overflow-hidden rounded-3xl p-4 text-white flex flex-col justify-between min-h-[192px] shadow-lg transition-transform duration-150 ${
                      isMega
                        ? 'bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 shadow-orange-600/25'
                        : 'bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-600 shadow-indigo-700/25'
                    }`}
                  >
                    {/* Subtle geometric circle accent */}
                    <div className="absolute -right-6 -bottom-8 w-24 h-24 rounded-full bg-white/12 pointer-events-none" />

                    <div className="relative">
                      <div className="flex items-start justify-between gap-1 mb-2.5 min-h-[24px]">
                        <span className="text-2xl leading-none" role="img" aria-hidden="true">
                          {offer.icon}
                        </span>
                        {offer.badge && (
                          <span className="rounded-lg bg-slate-950/85 text-yellow-300 text-[10px] font-extrabold tracking-wider px-2 py-1 leading-none whitespace-nowrap">
                            {offer.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-extrabold tracking-tight leading-tight">
                        {offer.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-white/90 leading-snug">
                        {offer.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectTask({
                          id: offer.id,
                          title: offer.title,
                          subtitle: offer.title,
                          description: offer.description,
                          points: offer.points,
                          category: 'offer',
                          url: offer.url,
                          icon: offer.icon,
                          steps: offer.steps,
                          accentBg: isMega
                            ? 'from-orange-500 to-amber-600'
                            : 'from-indigo-600 to-purple-600',
                        })
                      }
                      className={`relative mt-4 w-full min-h-[42px] rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.96] transition-all whitespace-nowrap ${
                        isDone
                          ? 'bg-white/25 text-white border border-white/40'
                          : isMega
                            ? 'bg-yellow-300 hover:bg-yellow-200 text-slate-950'
                            : 'bg-white hover:bg-purple-50 text-indigo-700'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Claimed</span>
                        </>
                      ) : (
                        <span>{offer.buttonLabel}</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column on Desktop / Scroll-Down Sections on Mobile */}
        <div className="lg:col-span-6 space-y-5">
          {/* Heading /SPECIAL FOR YOU */}
          <section aria-labelledby="heading-special">
            <div className="flex items-center justify-between mb-3">
              <h2
                id="heading-special"
                className="text-lg font-extrabold tracking-tight text-slate-900"
              >
                /SPECIAL FOR YOU
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                One-time rewards
              </span>
            </div>

            <div className="bg-white/92 backdrop-blur-xs rounded-3xl border border-purple-100/90 shadow-sm divide-y divide-purple-100/70 overflow-hidden">
              {config.specialTasks.map((task) => {
                const isDone = completedTaskIds.has(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() =>
                      onSelectTask({
                        id: task.id,
                        title: task.title,
                        subtitle: task.appName,
                        description: task.description,
                        points: task.points,
                        category: 'special',
                        url: task.url,
                        icon: task.icon,
                        accentBg: task.accentBg,
                        steps: [
                          `Open ${task.appName} via the link below`,
                          'Install and open the app',
                          `Tap Claim to collect +${task.points} Gold Coins`,
                        ],
                      })
                    }
                    className="w-full min-h-[68px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-purple-50/60 active:bg-purple-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${task.accentBg} text-xl flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <span role="img" aria-hidden="true">
                          {task.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-900 truncate">
                          {task.title}
                        </p>
                        <p className="text-xs font-medium text-slate-500 truncate">
                          {task.appName}
                        </p>
                      </div>
                    </div>

                    {isDone ? (
                      <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-100 text-emerald-800 px-3 py-1.5 text-xs font-extrabold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </div>
                    ) : (
                      <div className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-300 text-amber-950 px-3 py-1.5 text-xs font-extrabold tabular-nums shadow-xs">
                        <GoldCoinIcon className="w-4 h-4" />
                        <span>{task.points}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Heading /EASY */}
          <section aria-labelledby="heading-easy" className="space-y-3">
            <h2
              id="heading-easy"
              className="text-lg font-extrabold tracking-tight text-slate-900"
            >
              /EASY
            </h2>

            {/* Coral card: Invite your friends */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#ff6f61] via-[#ff5c6c] to-[#f43f5e] p-5 text-white shadow-lg shadow-rose-500/25">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-extrabold leading-snug text-balance">
                    Invite your friends - Get bonus points
                  </h3>
                  <p className="mt-1 text-xs font-medium text-rose-50/95">
                    Share your code{' '}
                    <span className="font-mono-nums font-bold underline decoration-rose-200">
                      {profile.referralCode}
                    </span>{' '}
                    and earn +{config.app.referralBonusPoints} bonus coins
                  </p>
                  <button
                    type="button"
                    onClick={onInviteFriends}
                    className="mt-3.5 min-h-[42px] px-5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm active:scale-[0.97] transition-all"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Invite Now</span>
                  </button>
                </div>

                <div
                  className="text-5xl sm:text-6xl shrink-0 select-none drop-shadow-md"
                  role="img"
                  aria-label="Rocket"
                >
                  🚀
                </div>
              </div>
            </div>

            {/* Dark purple card: Stay updated and discover new challenges */}
            {followTask && (
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a1052] via-[#3b1570] to-[#1d0e3c] p-5 text-white shadow-lg shadow-purple-950/25">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug text-balance">
                      {followTask.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-purple-200/90">
                      {isFollowCompleted
                        ? 'Thanks for following Coin Cash!'
                        : `Follow our channel & claim +${followTask.points} Gold Coins`}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTask({
                          id: followTask.id,
                          title: followTask.shortTitle,
                          subtitle: followTask.shortTitle,
                          description: followTask.description,
                          points: followTask.points,
                          category: 'easy',
                          url: followTask.url,
                          icon: followTask.icon,
                          accentBg: 'from-purple-700 to-indigo-900',
                          steps: [
                            'Open our official Coin Cash community page',
                            'Tap Follow to catch new bonus drops',
                            `Return and claim +${followTask.points} Gold Coins`,
                          ],
                        })
                      }
                      className={`mt-3.5 min-h-[42px] px-5 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm active:scale-[0.97] transition-all ${
                        isFollowCompleted
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          : 'bg-amber-300 hover:bg-amber-200 text-slate-950'
                      }`}
                    >
                      {isFollowCompleted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>{followTask.buttonLabel}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="shrink-0">
                    <GoldenEagleBadge className="w-15 h-15 drop-shadow-lg" />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
