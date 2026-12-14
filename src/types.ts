import { Timestamp } from 'firebase/firestore';

export type NavTab = 'home' | 'tasks' | 'wallet' | 'leaderboard' | 'profile';

export type TaskCategory = 'offer' | 'special' | 'easy' | 'referral';

export interface FeaturedOffer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  points: number;
  buttonLabel: string;
  badge: string | null;
  theme: 'super' | 'mega';
  category: 'offer';
  url: string;
  icon: string;
  steps: string[];
}

export interface SpecialTask {
  id: string;
  title: string;
  appName: string;
  description: string;
  points: number;
  category: 'special';
  url: string;
  icon: string;
  accentBg: string;
}

export interface EasyTask {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  points: number;
  category: 'easy';
  url: string;
  buttonLabel: string;
  icon: string;
}

export interface RedeemOption {
  id: string;
  title: string;
  provider: string;
  valueLabel: string;
  pointsCost: number;
  icon: string;
  accent: string;
  deliveryTime: string;
}

export interface RewardsConfig {
  app: {
    name: string;
    bannerText: string;
    referralBonusPoints: number;
    socialFollowPoints: number;
    socialUrl: string;
  };
  featuredOffers: FeaturedOffer[];
  specialTasks: SpecialTask[];
  easyTasks: EasyTask[];
  redeemOptions: RedeemOption[];
}

export interface ClaimableTask {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  points: number;
  category: 'offer' | 'special' | 'easy';
  url: string;
  icon: string;
  steps?: string[];
  accentBg?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  points: number;
  totalEarned: number;
  completedCount: number;
  referralCode: string;
  referredBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CompletedTaskRecord {
  taskId: string;
  userId: string;
  title: string;
  category: TaskCategory;
  pointsAwarded: number;
  completedAt?: Timestamp | null;
}

export interface RedeemRequestRecord {
  requestId: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  provider: string;
  pointsCost: number;
  deliveryEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: Timestamp | null;
}

export interface TransactionRecord {
  transactionId: string;
  userId: string;
  type: 'earn' | 'redeem' | 'referral';
  title: string;
  points: number;
  status: 'completed' | 'pending';
  createdAt?: Timestamp | null;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string;
  points: number;
  completedCount: number;
  updatedAt?: Timestamp | null;
}
