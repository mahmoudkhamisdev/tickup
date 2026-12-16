import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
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
  const animatedProgress = useSharedValue(clamped);

  useEffect(() => {
    animatedProgress.value = withSpring(clamped, {
      damping: 18,
      stiffness: 130,
      mass: 0.8,
    });
  }, [clamped, animatedProgress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(animatedProgress.value * 1000) / 10}%`,
  }));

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
      <Animated.View
        style={fillStyle}
        className={cn('h-full rounded-pill bg-xp-fill', fillClassName)}
      />
    </View>
  );
}
