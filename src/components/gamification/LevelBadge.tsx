import { Award } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { cn } from '../../utils/cn';

export interface LevelBadgeProps {
  level: number;
  title?: string;
  compact?: boolean;
  className?: string;
}

export function LevelBadge({
  level,
  title,
  compact = false,
  className,
}: LevelBadgeProps) {
  const primaryFg = useCSSVariable('--color-primary-foreground');

  return (
    <View className={cn('flex-row items-center gap-2', className)}>
      <View
        className={cn(
          'flex-row items-center gap-1 rounded-pill bg-primary border-b-[2px] border-primary-bevel',
          compact ? 'px-2 py-0.5' : 'px-2.5 py-1'
        )}
      >
        <Award size={compact ? 12 : 14} color={String(primaryFg ?? '')} strokeWidth={2.4} />
        <Text
          className={cn(
            'font-display text-primary-foreground',
            compact ? 'text-2xs' : 'text-xs'
          )}
        >
          Lv.{level}
        </Text>
      </View>
      {title ? (
        <Text
          numberOfLines={1}
          className={cn(
            'font-heading text-foreground',
            compact ? 'text-xs' : 'text-sm'
          )}
        >
          {title}
        </Text>
      ) : null}
    </View>
  );
}
