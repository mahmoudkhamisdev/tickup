import { Uniwind } from 'uniwind';
import { create } from 'zustand';
import {
  INITIAL_BADGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_USER,
} from '../data/mockUser';
import type {
  AchievementBadge,
  GoalSettingsFormOutput,
  NotificationItem,
  ProfileFormValues,
  TaskCategory,
  UserProfile,
} from '../types';
import { calculateLevelProgress } from '../utils/xpCalculator';

export type ThemePreference = 'light' | 'dark' | 'system';

interface RewardOutcome {
  leveledUp: boolean;
  newLevel: number;
  streakDays: number;
}

interface UserState {
  profile: UserProfile;
  badges: AchievementBadge[];
  notifications: NotificationItem[];
  themePreference: ThemePreference;
  coachDrawerOpen: boolean;

  // Actions
  setThemePreference: (pref: ThemePreference) => void;
  setCoachDrawerOpen: (open: boolean) => void;
  updateProfile: (values: ProfileFormValues) => void;
  updateGoalSettings: (values: GoalSettingsFormOutput) => void;
  togglePreference: (
    key: 'hapticsEnabled' | 'remindersEnabled' | 'soundEnabled'
  ) => void;
  awardReward: (
    amount: number,
    sourceTitle: string,
    category?: TaskCategory
  ) => RewardOutcome;
  revokeReward: (amount: number) => void;
  recordFocusSession: (minutes: number, xpEarned: number) => RewardOutcome;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

function getInitialThemePreference(): ThemePreference {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem('tickup-theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: INITIAL_USER,
  badges: INITIAL_BADGES,
  notifications: INITIAL_NOTIFICATIONS,
  themePreference: getInitialThemePreference(),
  coachDrawerOpen: false,

  setThemePreference: (pref) => {
    Uniwind.setTheme(pref);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('tickup-theme', pref);
      }
    } catch {
      // Ignore storage access errors
    }
    set({ themePreference: pref });
  },

  setCoachDrawerOpen: (open) => set({ coachDrawerOpen: open }),

  updateProfile: (values) =>
    set((state) => ({
      profile: {
        ...state.profile,
        name: values.name,
        handle: values.handle,
        mascotName: values.mascotName,
        bio: values.bio,
      },
    })),

  updateGoalSettings: (values) =>
    set((state) => ({
      profile: {
        ...state.profile,
        dailyTaskGoal: values.dailyTaskGoal,
        dailyXpGoal: values.dailyXpGoal,
        focusMinutes: values.focusMinutes,
      },
    })),

  togglePreference: (key) =>
    set((state) => ({
      profile: {
        ...state.profile,
        [key]: !state.profile[key],
      },
    })),

  awardReward: (amount, sourceTitle, category) => {
    const prev = get().profile;
    const prevLevel = calculateLevelProgress(prev.xp).level;
    const nextXp = prev.xp + amount;
    const nextCoins = prev.coins + amount;
    const nextLevel = calculateLevelProgress(nextXp).level;
    const leveledUp = nextLevel > prevLevel;
    const nextStreak = prev.streakDays;

    const nextBadges = get().badges.map((badge) => {
      const shouldIncrement =
        (badge.id === 'badge-bookworm' && category === 'learning') ||
        (badge.id === 'badge-workspace' && category === 'workspace');
      if (!shouldIncrement || badge.unlocked) return badge;
      const nextProgress = Math.min(badge.target, badge.progress + 1);
      return {
        ...badge,
        progress: nextProgress,
        unlocked: nextProgress >= badge.target,
      };
    });

    const newNotification: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: leveledUp ? `Level ${nextLevel} Unlocked!` : 'Quest Completed!',
      message: leveledUp
        ? `You leveled up to Level ${nextLevel} after finishing "${sourceTitle}".`
        : `Great job completing "${sourceTitle}" — Mochi added +${amount} coins!`,
      timeAgo: 'Just now',
      type: leveledUp ? 'badge' : 'reward',
      read: false,
      xpAmount: amount,
    };

    set((state) => ({
      profile: {
        ...state.profile,
        xp: nextXp,
        coins: nextCoins,
      },
      badges: nextBadges,
      notifications: [newNotification, ...state.notifications],
    }));

    return { leveledUp, newLevel: nextLevel, streakDays: nextStreak };
  },

  revokeReward: (amount) =>
    set((state) => ({
      profile: {
        ...state.profile,
        xp: Math.max(0, state.profile.xp - amount),
        coins: Math.max(0, state.profile.coins - amount),
      },
    })),

  recordFocusSession: (minutes, xpEarned) => {
    const prev = get().profile;
    const prevLevel = calculateLevelProgress(prev.xp).level;
    const nextXp = prev.xp + xpEarned;
    const nextLevel = calculateLevelProgress(nextXp).level;
    const leveledUp = nextLevel > prevLevel;

    const nextBadges = get().badges.map((badge) => {
      if (badge.id !== 'badge-focus' || badge.unlocked) return badge;
      const nextProgress = Math.min(badge.target, badge.progress + 1);
      return {
        ...badge,
        progress: nextProgress,
        unlocked: nextProgress >= badge.target,
      };
    });

    const notif: NotificationItem = {
      id: `notif-focus-${Date.now()}`,
      title: `${minutes}m Focus Sprint Finished!`,
      message: `Mochi stayed focused right beside you. +${xpEarned} bonus XP earned!`,
      timeAgo: 'Just now',
      type: 'reward',
      read: false,
      xpAmount: xpEarned,
    };

    set((state) => ({
      profile: {
        ...state.profile,
        xp: nextXp,
        coins: state.profile.coins + xpEarned,
        focusSessionsCompleted: state.profile.focusSessionsCompleted + 1,
      },
      badges: nextBadges,
      notifications: [notif, ...state.notifications],
    }));

    return { leveledUp, newLevel: nextLevel, streakDays: prev.streakDays };
  },

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
}));
