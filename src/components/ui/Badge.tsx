import React from 'react';
import { Text, View, type ViewProps } from 'react-native';
import { cn } from '../../utils/cn';

export type BadgeVariant =
  | 'default'
  | 'high'
  | 'normal'
  | 'low'
  | 'xp'
  | 'secondary'
  | 'outline'
  | 'destructive';

export interface BadgeProps extends ViewProps {
  variant?: BadgeVariant;
  className?: string;
  textClassName?: string;
  children: React.ReactNode;
}

const CONTAINER_VARIANTS: Record<BadgeVariant, string> = {
  default: 'bg-primary-highlight',
  high: 'bg-priority-high-bg',
  normal: 'bg-priority-normal-bg',
  low: 'bg-priority-low-bg',
  xp: 'bg-primary-highlight',
  secondary: 'bg-secondary-soft',
  outline: 'bg-surface border border-border',
  destructive: 'bg-danger-soft',
};

const TEXT_VARIANTS: Record<BadgeVariant, string> = {
  default: 'text-primary-foreground',
  high: 'text-priority-high-text',
  normal: 'text-priority-normal-text',
  low: 'text-priority-low-text',
  xp: 'text-xp-text',
  secondary: 'text-foreground',
  outline: 'text-foreground-secondary',
  destructive: 'text-danger',
};

export function Badge({
  variant = 'default',
  className,
  textClassName,
  children,
  ...props
}: BadgeProps) {
  const childArray = React.Children.toArray(children);
  const isPrimitiveText =
    childArray.length > 0 &&
    childArray.every((c) => typeof c === 'string' || typeof c === 'number');

  return (
    <View
      {...props}
      className={cn(
        'flex-row items-center self-start rounded-pill px-2.5 py-0.5 gap-1',
        CONTAINER_VARIANTS[variant],
        className
      )}
    >
      {isPrimitiveText ? (
        <Text
          className={cn(
            'font-heading text-2xs',
            TEXT_VARIANTS[variant],
            textClassName
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}
