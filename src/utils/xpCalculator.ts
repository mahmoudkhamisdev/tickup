import type { TaskPriority } from '../types';

export const XP_PER_LEVEL = 600;

export interface LevelProgress {
  level: number;
  title: string;
  currentLevelXp: number;
  xpForNextLevel: number;
  progress: number;
  totalXp: number;
}

const LEVEL_TITLES = [
  'Garden Sprout',
  'Sunny Paws',
  'Task Tamer',
  'Habit Explorer',
  'Focus Champion',
  'Golden Achiever',
  'Radiant Pup',
  'TickUp Legend',
] as const;

export function calculateLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  const progress = Math.min(1, currentLevelXp / XP_PER_LEVEL);
  const titleIndex = Math.min(level - 1, LEVEL_TITLES.length - 1);

  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentLevelXp,
    xpForNextLevel: XP_PER_LEVEL,
    progress,
    totalXp: safeXp,
  };
}

export function getDefaultXpForPriority(priority: TaskPriority): number {
  switch (priority) {
    case 'high':
      return 250;
    case 'normal':
      return 210;
    case 'low':
      return 150;
  }
}

export function calculateFocusReward(minutes: number): number {
  return Math.max(50, Math.round(minutes * 8.4));
}
