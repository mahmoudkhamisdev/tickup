import React, { createContext, useContext } from 'react';
import { Text, View, type TextProps, type ViewProps } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { cn } from '../../utils/cn';

type CardSize = 'default' | 'sm';

const CardSizeContext = createContext<CardSize>('default');

export interface CardProps extends ViewProps {
  size?: CardSize;
  elevated?: boolean;
  className?: string;
}

export function Card({
  size = 'default',
  elevated = true,
  className,
  style,
  children,
  ...props
}: CardProps) {
  const shadowColor = useCSSVariable('--color-shadow');

  return (
    <CardSizeContext.Provider value={size}>
      <View
        {...props}
        style={[
          elevated
            ? {
                shadowColor: String(shadowColor ?? 'black'),
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.08,
                shadowRadius: 14,
                elevation: 3,
              }
            : undefined,
          style,
        ]}
        className={cn(
          'rounded-xl bg-surface border border-border/60 overflow-hidden',
          size === 'sm' ? 'p-3' : 'p-4',
          className
        )}
      >
        {children}
      </View>
    </CardSizeContext.Provider>
  );
}

export function CardHeader({ className, ...props }: ViewProps & { className?: string }) {
  const size = useContext(CardSizeContext);
  return (
    <View
      {...props}
      className={cn(
        'flex-row items-start justify-between gap-3',
        size === 'sm' ? 'mb-2' : 'mb-3',
        className
      )}
    />
  );
}

export function CardTitle({ className, ...props }: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn('font-display text-md text-foreground', className)}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn('font-body text-xs text-foreground-secondary mt-0.5', className)}
    />
  );
}

export function CardAction({ className, ...props }: ViewProps & { className?: string }) {
  return <View {...props} className={cn('items-end justify-center', className)} />;
}

export function CardContent({ className, ...props }: ViewProps & { className?: string }) {
  return <View {...props} className={cn('gap-2', className)} />;
}

export function CardFooter({ className, ...props }: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn(
        'flex-row items-center justify-between pt-3 mt-3 border-t border-border-subtle',
        className
      )}
    />
  );
}
