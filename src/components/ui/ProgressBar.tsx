import React from 'react';
import { View } from 'react-native';
import { cn } from '../../utils/cn';

export interface ProgressBarProps {
  /** Normalized 0..1 progress value */
  progress: number;
  className?: string;
  fillClassName?: string;
  heightClassName?: string;
}

export function ProgressBar({
  progress,
  className,
  fillClassName,
  heightClassName = 'h-3',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const widthPct = `${Math.round(clamped * 1000) / 10}%` as `${number}%`;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamped * 100),
      }}
      className={cn(
        'w-full overflow-hidden rounded-pill bg-xp-track',
        heightClassName,
        className
      )}
    >
      <View
        style={{ width: widthPct }}
        className={cn('h-full rounded-pill bg-xp-fill', fillClassName)}
      />
    </View>
  );
}
