import type {
  GoalSettingsFormInput,
  GoalSettingsFormOutput,
  ProfileFormValues,
} from '../schemas/profileSchema';
import type {
  TaskCategory,
  TaskFormValues,
  TaskIconKey,
  TaskIconTone,
  TaskPriority,
  TaskRepeat,
  TaskTimeSlot,
} from '../schemas/taskSchema';

export type {
  GoalSettingsFormInput,
  GoalSettingsFormOutput,
  ProfileFormValues,
  TaskCategory,
  TaskFormValues,
  TaskIconKey,
  TaskIconTone,
  TaskPriority,
  TaskRepeat,
  TaskTimeSlot,
};

export type TaskFilterCategory = 'all' | TaskCategory;
export type TaskFilterPriority = 'all' | TaskPriority;

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  xpReward: number;
  completed: boolean;
  completedAt?: string;
  icon: TaskIconKey;
  iconTone: TaskIconTone;
  category: TaskCategory;
  startDate: string;
  endDate: string;
  timeSlot: TaskTimeSlot;
  repeat: TaskRepeat;
  dayKey: string;
  createdAt: string;
}

export type StreakDayStatus = 'completed' | 'missed' | 'active' | 'upcoming';

export interface StreakDay {
  dayKey: string;
  dayNumber: string;
  weekday: string;
  fullDateLabel: string;
  status: StreakDayStatus;
  completedCount: number;
  totalCount: number;
}

export interface UserProfile {
  name: string;
  handle: string;
  mascotName: string;
  bio: string;
  xp: number;
  coins: number;
  streakDays: number;
  bestStreak: number;
  dailyTaskGoal: number;
  dailyXpGoal: number;
  focusMinutes: number;
  focusSessionsCompleted: number;
  hapticsEnabled: boolean;
  remindersEnabled: boolean;
  soundEnabled: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: TaskIconKey;
  tone: TaskIconTone;
  unlocked: boolean;
  progress: number;
  target: number;
  xpBonus: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  type: 'streak' | 'reward' | 'reminder' | 'badge';
  read: boolean;
  xpAmount?: number;
}

export interface CelebrationPayload {
  taskTitle: string;
  xpEarned: number;
  leveledUp: boolean;
  newLevel?: number;
  streakCount: number;
}
