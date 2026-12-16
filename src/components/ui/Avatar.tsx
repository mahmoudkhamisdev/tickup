import React from 'react';
import {
  Image,
  Text,
  View,
  type ImageSourcePropType,
  type ViewProps,
} from 'react-native';
import { cn } from '../../utils/cn';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'rounded' | 'circle';

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

const SHAPE_CLASSES: Record<AvatarShape, string> = {
  rounded: 'rounded-md',
  circle: 'rounded-pill',
};

export interface AvatarProps extends ViewProps {
  size?: AvatarSize;
  shape?: AvatarShape;
  className?: string;
}

export function Avatar({
  size = 'md',
  shape = 'rounded',
  className,
  children,
  ...props
}: AvatarProps) {
  return (
    <View
      {...props}
      className={cn(
        'bg-tile-coral items-center justify-center overflow-hidden border border-border/50',
        SIZE_CLASSES[size],
        SHAPE_CLASSES[shape],
        className
      )}
    >
      {children}
    </View>
  );
}

export function AvatarImage({
  source,
  className,
}: {
  source: ImageSourcePropType;
  className?: string;
}) {
  return (
    <Image
      source={source}
      resizeMode="cover"
      className={cn('h-full w-full', className)}
    />
  );
}

export function AvatarFallback({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <Text className={cn('font-display text-sm text-foreground', className)}>
      {label}
    </Text>
  );
}
