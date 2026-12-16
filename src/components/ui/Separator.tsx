import React from 'react';
import { View, type ViewProps } from 'react-native';
import { cn } from '../../utils/cn';

export function Separator({
  orientation = 'horizontal',
  className,
  ...props
}: ViewProps & {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}) {
  return (
    <View
      {...props}
      className={cn(
        'bg-border-subtle',
        orientation === 'horizontal' ? 'h-[1px] w-full' : 'w-[1px] self-stretch',
        className
      )}
    />
  );
}
