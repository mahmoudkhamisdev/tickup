import React from 'react';
import { Text, View } from 'react-native';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { formatNumber } from '../../utils/formatters';
import { calculateLevelProgress } from '../../utils/xpCalculator';
import { ProgressBar } from '../ui/ProgressBar';
import { GoldCoinIcon } from './GoldCoinIcon';
import { LevelBadge } from './LevelBadge';

export interface XPBarProps {
  compact?: boolean;
  className?: string;
}

export function XPBar({ compact = false, className }: XPBarProps) {
  const xp = useUserStore((s) => s.profile.xp);
  const coins = useUserStore((s) => s.profile.coins);
  const levelInfo = calculateLevelProgress(xp);

  return (
    <View
      className={cn(
        'rounded-xl bg-surface border border-border/70',
        compact ? 'p-3 gap-2' : 'p-4 gap-2.5',
        className
      )}
    >
      <View className="flex-row items-center justify-between">
        <LevelBadge level={levelInfo.level} title={levelInfo.title} compact={compact} />
        <View className="flex-row items-center gap-1.5 rounded-pill bg-primary-highlight px-2.5 py-1">
          <GoldCoinIcon size={16} />
          <Text className="font-display text-xs text-xp-text">
            {formatNumber(coins)}
          </Text>
        </View>
      </View>

      <ProgressBar
        progress={levelInfo.progress}
        heightClassName={compact ? 'h-2.5' : 'h-3'}
      />

      <View className="flex-row items-center justify-between">
        <Text className="font-body-semibold text-2xs text-foreground-secondary">
          {formatNumber(levelInfo.currentLevelXp)} / {formatNumber(levelInfo.xpForNextLevel)} XP
        </Text>
        <Text className="font-heading text-2xs text-xp-text">
          {formatNumber(levelInfo.xpForNextLevel - levelInfo.currentLevelXp)} XP to Lv.{levelInfo.level + 1}
        </Text>
      </View>
    </View>
  );
}
