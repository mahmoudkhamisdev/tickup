import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { triggerLightHaptic } from '../../utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type ButtonVariant =
  | 'default'
  | 'secondary'
  | 'surface'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'link';

export type ButtonSize = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-sm';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: React.ReactNode;
  className?: string;
  textClassName?: string;
  haptic?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    'bg-primary border-b-[4px] border-primary-bevel shadow-sm',
  secondary:
    'bg-secondary-soft border border-secondary/30',
  surface:
    'bg-surface border-b-[3px] border-border shadow-sm',
  outline:
    'bg-surface border border-border',
  ghost: 'bg-transparent',
  destructive:
    'bg-danger border-b-[4px] border-danger/70',
  link: 'bg-transparent',
};

const DISABLED_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default: 'bg-primary-disabled border-b-[4px] border-primary-disabled',
  secondary: 'bg-surface-muted border border-border opacity-60',
  surface: 'bg-surface-muted border-b-[3px] border-border opacity-60',
  outline: 'bg-surface-muted border border-border opacity-60',
  ghost: 'opacity-40',
  destructive: 'bg-danger-soft border-b-[4px] border-danger-soft opacity-60',
  link: 'opacity-40',
};

const TEXT_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default: 'text-primary-foreground',
  secondary: 'text-foreground',
  surface: 'text-primary-foreground',
  outline: 'text-foreground',
  ghost: 'text-foreground',
  destructive: 'text-on-dark',
  link: 'text-info underline',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'h-[52px] px-5 rounded-lg',
  xs: 'h-8 px-3 rounded-sm',
  sm: 'h-10 px-4 rounded-md',
  lg: 'h-[56px] px-6 rounded-xl',
  icon: 'h-11 w-11 rounded-md',
  'icon-sm': 'h-9 w-9 rounded-sm',
};

const TEXT_SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'text-base',
  xs: 'text-xs',
  sm: 'text-sm',
  lg: 'text-md',
  icon: 'text-base',
  'icon-sm': 'text-sm',
};

export function Button({
  variant = 'default',
  size = 'default',
  disabled = false,
  loading = false,
  children,
  className,
  textClassName,
  haptic = true,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) {
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const [primaryFg, onDark] = useCSSVariable([
    '--color-primary-foreground',
    '--color-on-dark',
  ]);

  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const isTextChild =
    typeof children === 'string' || typeof children === 'number';

  return (
    <AnimatedPressable
      {...props}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPressIn={(e) => {
        if (!isDisabled) {
          scale.value = withSpring(0.965, { damping: 18, stiffness: 320 });
          translateY.value = withSpring(1.5, { damping: 18, stiffness: 320 });
        }
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, { damping: 14, stiffness: 280 });
        translateY.value = withSpring(0, { damping: 14, stiffness: 280 });
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic && !isDisabled) {
          triggerLightHaptic(hapticsEnabled);
        }
        onPress?.(e);
      }}
      style={animatedStyle}
      className={cn(
        'flex-row items-center justify-center gap-2',
        SIZE_CLASSES[size],
        isDisabled
          ? DISABLED_VARIANT_CLASSES[variant]
          : VARIANT_CLASSES[variant],
        className
      )}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={String(variant === 'destructive' ? onDark : primaryFg)}
        />
      ) : isTextChild ? (
        <Text
          className={cn(
            'font-display text-center',
            TEXT_SIZE_CLASSES[size],
            isDisabled && variant === 'default'
              ? 'text-primary-disabled-foreground'
              : TEXT_VARIANT_CLASSES[variant],
            textClassName
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </AnimatedPressable>
  );
}
