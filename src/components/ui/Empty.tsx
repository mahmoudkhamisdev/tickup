import React from 'react';
import { Text, View, type TextProps, type ViewProps } from 'react-native';
import { cn } from '../../utils/cn';

export function Empty({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn(
        'items-center justify-center rounded-xl bg-surface/90 border border-border px-6 py-8 gap-2.5',
        className
      )}
    />
  );
}

export function EmptyIcon({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn(
        'h-14 w-14 items-center justify-center rounded-lg bg-primary-highlight mb-1',
        className
      )}
    />
  );
}

export function EmptyTitle({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn('font-display text-md text-foreground text-center', className)}
    />
  );
}

export function EmptyDescription({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn(
        'font-body text-sm text-foreground-secondary text-center leading-relaxed',
        className
      )}
    />
  );
}

export function EmptyAction({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return <View {...props} className={cn('mt-2 w-full', className)} />;
}
