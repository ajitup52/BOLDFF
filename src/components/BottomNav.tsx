import React from 'react';
import { CheckCircle2, Home, Wallet } from 'lucide-react';
import { NavTab } from '../types';
import { PodiumNavIcon, UserAvatar } from './CoinGraphics';

interface BottomNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  userPhoto?: string | null;
  userName: string;
}

export function BottomNav({
  activeTab,
  onChangeTab,
  userPhoto,
  userName,
}: BottomNavProps) {
  const navItems: Array<{
    id: NavTab;
    label: string;
    renderIcon: (active: boolean) => React.ReactNode;
  }> = [
    {
      id: 'home',
      label: 'Home',
      renderIcon: (active) => (
        <Home className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
      ),
    },
    {
      id: 'tasks',
      label: 'Tasks',
      renderIcon: (active) => (
        <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
      ),
    },
    {
      id: 'wallet',
      label: 'Wallet',
      renderIcon: (active) => (
        <Wallet className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
      ),
    },
    {
      id: 'leaderboard',
      label: 'Ranks',
      renderIcon: () => <PodiumNavIcon className="w-5 h-5 shrink-0" />,
    },
    {
      id: 'profile',
      label: 'Profile',
      renderIcon: (active) => (
        <UserAvatar
          src={userPhoto}
          name={userName}
          sizeClass="w-7 h-7"
          ringClass={
            active
              ? 'ring-2 ring-amber-400'
              : 'ring-2 ring-purple-200'
          }
        />
      ),
    },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-safe pt-1.5 pointer-events-none"
    >
      <div className="mx-auto max-w-lg bg-white/95 backdrop-blur-md border border-purple-200/70 rounded-full shadow-[0_8px_30px_rgba(67,24,117,0.14)] px-2 py-1.5 pointer-events-auto">
        <div className="flex items-center justify-between gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className={`min-h-[44px] flex items-center justify-center gap-2 rounded-full transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                  isActive
                    ? 'bg-slate-900 text-white px-4 py-2 shadow-md shadow-slate-900/20'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-purple-50/80 px-3 py-2 min-w-[44px]'
                }`}
              >
                {item.renderIcon(isActive)}
                {isActive && (
                  <span className="text-xs font-bold tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
