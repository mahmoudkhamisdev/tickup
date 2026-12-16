import { Check, Flame, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { ACTIVE_DAY_KEY } from '../../data/mockTasks';
import { useTaskStore } from '../../store/useTaskStore';
import { useUserStore } from '../../store/useUserStore';
import type { StreakDay } from '../../types';
import { cn } from '../../utils/cn';
import { triggerLightHaptic } from '../../utils/haptics';
import { Card } from '../ui/Card';
import { ProgressRing } from './ProgressRing';

export interface StreakCounterProps {
  variant?: 'weekly' | 'pill';
  className?: string;
}

export function StreakCounter({
  variant = 'weekly',
  className,
}: StreakCounterProps) {
  const weekStreak = useTaskStore((s) => s.weekStreak);
  const selectedDayKey = useTaskStore((s) => s.selectedDayKey);
  const setSelectedDay = useTaskStore((s) => s.setSelectedDay);
  const streakDays = useUserStore((s) => s.profile.streakDays);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);

  const [onDark, accentColor] = useCSSVariable([
    '--color-on-dark',
    '--color-accent',
  ]);

  if (variant === 'pill') {
    return (
      <View
        className={cn(
          'flex-row items-center gap-1 rounded-pill bg-accent-soft px-2.5 py-1.5 border border-accent/20 shrink-0',
          className
        )}
      >
        <Flame size={14} color={String(accentColor ?? '')} fill={String(accentColor ?? '')} />
        <Text
          numberOfLines={1}
          className="font-display text-xs text-foreground"
        >
          {streakDays}d Streak
        </Text>
      </View>
    );
  }

  const renderStatusIndicator = (day: StreakDay, isSelected: boolean) => {
    const ratio =
      day.totalCount > 0 ? day.completedCount / day.totalCount : 0;

    if (day.status === 'completed') {
      return (
        <View className="h-[26px] w-[26px] items-center justify-center rounded-pill bg-success">
          <Check size={14} color={String(onDark ?? '')} strokeWidth={3} />
        </View>
      );
    }

    if (day.status === 'missed') {
      return (
        <View className="h-[26px] w-[26px] items-center justify-center rounded-pill bg-danger">
          <X size={13} color={String(onDark ?? '')} strokeWidth={3} />
        </View>
      );
    }

    if (day.dayKey === ACTIVE_DAY_KEY || isSelected) {
      return (
        <ProgressRing
          progress={Math.max(0.18, ratio)}
          size={26}
          strokeWidth={3.5}
          colorVar="--color-info"
          trackColorVar="--color-info-border"
        >
          <View className="h-2 w-2 rounded-pill bg-info/20" />
        </ProgressRing>
      );
    }

    // Future upcoming day — Dribbble soft double-ring outline
    return (
      <View className="h-[26px] w-[26px] items-center justify-center rounded-pill border-[2px] border-ring-empty bg-surface">
        <View className="h-[14px] w-[14px] rounded-pill border border-ring-empty" />
      </View>
    );
  };

  return (
    <Card size="sm" className={cn('px-2.5 py-3 rounded-xl', className)}>
      <View className="flex-row items-center justify-between">
        {weekStreak.map((day) => {
          const isSelected = day.dayKey === selectedDayKey;
          const isMissed = day.status === 'missed';
          const isCompleted = day.status === 'completed';

          return (
            <Pressable
              key={day.dayKey}
              onPress={() => {
                triggerLightHaptic(hapticsEnabled);
                setSelectedDay(day.dayKey);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${day.weekday} ${day.dayNumber}`}
              accessibilityState={{ selected: isSelected }}
              className={cn(
                'flex-1 items-center justify-center rounded-pill py-2 mx-0.5 gap-1.5',
                isSelected && 'bg-info-soft border border-info-border',
                !isSelected && isMissed && 'bg-danger-soft/75',
                !isSelected && isCompleted && 'bg-success-soft/65'
              )}
            >
              <Text
                className={cn(
                  'font-display text-xs',
                  isSelected
                    ? 'text-foreground'
                    : isMissed
                      ? 'text-foreground'
                      : 'text-foreground-secondary'
                )}
              >
                {day.dayNumber}
              </Text>

              {renderStatusIndicator(day, isSelected)}

              <Text
                className={cn(
                  'font-body-semibold text-2xs',
                  isSelected ? 'text-info font-heading' : 'text-foreground-secondary'
                )}
              >
                {day.weekday}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}
