import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import { cn } from '../../utils/cn';

export interface ProgressRingProps {
  /** Normalized 0..1 progress */
  progress: number;
  size?: number;
  strokeWidth?: number;
  colorVar?: string;
  trackColorVar?: string;
  children?: React.ReactNode;
  className?: string;
}

export function ProgressRing({
  progress,
  size = 44,
  strokeWidth = 4,
  colorVar = '--color-info',
  trackColorVar = '--color-ring-empty',
  children,
  className,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  const [strokeColor, trackColor] = useCSSVariable([colorVar, trackColorVar]);

  return (
    <View
      style={{ width: size, height: size }}
      className={cn('items-center justify-center', className)}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={String(trackColor ?? '')}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={String(strokeColor ?? '')}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          rotation="-90"
          originX={size / 2}
          originY={size / 2}
          fill="none"
        />
      </Svg>
      {children}
    </View>
  );
}
