import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { ClaimableTask, RewardsConfig } from '../types';
import { GoldCoinIcon } from '../components/CoinGraphics';

interface TasksScreenProps {
  config: RewardsConfig;
  completedTaskIds: Set<string>;
  onSelectTask: (task: ClaimableTask) => void;
}

type TaskFilter = 'all' | 'pending' | 'completed';

export function TasksScreen({
  config,
  completedTaskIds,
  onSelectTask,
}: TasksScreenProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');

  const allTasks = useMemo<ClaimableTask[]>(() => {
    const offers: ClaimableTask[] = config.featuredOffers.map((offer) => ({
      id: offer.id,
      title: offer.title,
      subtitle: offer.subtitle,
      description: offer.description,
      points: offer.points,
      category: 'offer',
      url: offer.url,
      icon: offer.icon,
      steps: offer.steps,
      accentBg:
        offer.theme === 'mega'
          ? 'from-orange-500 to-amber-600'
          : 'from-indigo-600 to-purple-600',
    }));

    const specials: ClaimableTask[] = config.specialTasks.map((task) => ({
      id: task.id,
      title: task.appName,
      subtitle: task.title,
      description: task.description,
      points: task.points,
      category: 'special',
      url: task.url,
      icon: task.icon,
      accentBg: task.accentBg,
      steps: [
        `Open ${task.appName} via the link below`,
        'Install and try the app',
        `Tap Claim to earn +${task.points} Gold Coins`,
      ],
    }));

    const easy: ClaimableTask[] = config.easyTasks.map((task) => ({
      id: task.id,
      title: task.shortTitle,
      subtitle: task.title,
      description: task.description,
      points: task.points,
      category: 'easy',
      url: task.url,
      icon: task.icon,
      accentBg: 'from-purple-700 to-indigo-900',
      steps: [
        'Open the official Coin Cash page',
        'Follow for weekly challenges',
        `Return and claim +${task.points} Gold Coins`,
      ],
    }));

    return [...offers, ...specials, ...easy];
  }, [config]);

  const stats = useMemo(() => {
    let completedCount = 0;
    let remainingCoins = 0;
    for (const task of allTasks) {
      if (completedTaskIds.has(task.id)) {
        completedCount += 1;
      } else {
        remainingCoins += task.points;
      }
    }
    return {
      total: allTasks.length,
      completedCount,
      remainingCoins,
    };
  }, [allTasks, completedTaskIds]);

  const filteredTasks = useMemo(() => {
    return allTasks.filter((task) => {
      const done = completedTaskIds.has(task.id);
      if (filter === 'pending') return !done;
      if (filter === 'completed') return done;
      return true;
    });
  }, [allTasks, completedTaskIds, filter]);

  const progressPct =
    stats.total > 0 ? Math.round((stats.completedCount / stats.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Tasks &amp; Offers
        </h1>
        <p className="text-xs font-medium text-slate-600 mt-0.5">
          Complete tasks once to unlock instant Gold Coins
        </p>
      </header>

      {/* Progress Summary Card */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 p-5 text-white shadow-lg shadow-purple-950/20">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-semibold text-purple-200">
              Available to Earn
            </p>
            <div className="mt-1 flex items-center gap-2">
              <GoldCoinIcon className="w-6 h-6" />
              <span className="text-2xl font-extrabold font-mono-nums">
                {stats.remainingCoins.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-amber-300">Coins left</span>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs font-semibold text-purple-200">Completed</p>
            <p className="text-xl font-extrabold tabular-nums">
              {stats.completedCount}/{stats.total}
            </p>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Interactive Filter Segmented Control */}
      <div
        role="tablist"
        aria-label="Filter tasks"
        className="grid grid-cols-3 gap-1.5 p-1.5 bg-white/85 backdrop-blur-xs rounded-2xl border border-purple-100 shadow-xs"
      >
        {(
          [
            { id: 'all', label: `All (${stats.total})` },
            { id: 'pending', label: `Pending (${stats.total - stats.completedCount})` },
            { id: 'completed', label: `Done (${stats.completedCount})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Task Cards */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white/90 rounded-3xl p-8 text-center border border-purple-100">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-base font-extrabold text-slate-900">
            {filter === 'pending'
              ? 'All tasks completed!'
              : 'No completed tasks yet'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {filter === 'pending'
              ? 'Head over to your Wallet to redeem your Gold Coins.'
              : 'Tap any offer or app task to earn your first coins.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredTasks.map((task) => {
            const isDone = completedTaskIds.has(task.id);
            const categoryLabel =
              task.category === 'offer'
                ? 'Featured Offer'
                : task.category === 'special'
                  ? 'App Task'
                  : 'Community';

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onSelectTask(task)}
                className="w-full bg-white/95 hover:bg-white rounded-3xl p-4 border border-purple-100/90 shadow-xs text-left flex items-center justify-between gap-3 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${
                      task.accentBg || 'from-purple-600 to-indigo-600'
                    } text-2xl flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    <span role="img" aria-hidden="true">
                      {task.icon}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                      <span>{categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isDone ? 'text-emerald-600' : 'text-amber-600'}>
                        {isDone ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 truncate mt-0.5">
                      {task.title}
                    </h3>
                    {task.subtitle && (
                      <p className="text-xs text-slate-500 truncate">
                        {task.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 text-emerald-800 px-2.5 py-1.5 text-xs font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>+{task.points}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 text-amber-950 px-3 py-1.5 text-xs font-extrabold tabular-nums shadow-xs">
                      <GoldCoinIcon className="w-4 h-4" />
                      <span>+{task.points}</span>
                    </span>
                  )}
                  {!isDone && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                      <Clock className="w-3 h-3" />
                      Tap to claim
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
