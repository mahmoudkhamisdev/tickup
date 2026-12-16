import React from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type PressableProps,
  type ScrollViewProps,
  type TextProps,
  type ViewProps,
} from 'react-native';
import { cn } from '../../utils/cn';

/**
 * Composable Sidebar primitives following shadcn/ui Sidebar composition:
 *   SidebarHeader
 *   SidebarContent
 *     └── SidebarGroup
 *         ├── SidebarGroupLabel
 *         └── SidebarGroupContent
 *             └── SidebarMenu
 *                 └── SidebarMenuItem
 *                     ├── SidebarMenuButton (with isActive)
 *                     └── SidebarMenuBadge
 *   SidebarFooter
 */

export function SidebarHeader({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn('px-5 pt-3 pb-4 border-b border-border', className)}
    />
  );
}

export function SidebarContent({
  className,
  ...props
}: ScrollViewProps & { className?: string }) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      {...props}
      className={cn('flex-1 px-3 py-3', className)}
    />
  );
}

export function SidebarFooter({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      {...props}
      className={cn('px-4 pt-3 pb-4 border-t border-border', className)}
    />
  );
}

export function SidebarGroup({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return <View {...props} className={cn('mb-4', className)} />;
}

export function SidebarGroupLabel({
  className,
  ...props
}: TextProps & { className?: string }) {
  return (
    <Text
      {...props}
      className={cn(
        'px-3 pb-1.5 font-heading text-2xs uppercase tracking-wider text-muted',
        className
      )}
    />
  );
}

export function SidebarGroupContent({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return <View {...props} className={cn('gap-1', className)} />;
}

export function SidebarMenu({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return <View {...props} className={cn('gap-1', className)} />;
}

export function SidebarMenuItem({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return <View {...props} className={cn('w-full', className)} />;
}

export interface SidebarMenuButtonProps extends PressableProps {
  isActive?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function SidebarMenuButton({
  isActive = false,
  className,
  children,
  ...props
}: SidebarMenuButtonProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      className={cn(
        'flex-row items-center justify-between rounded-md px-3.5 py-3',
        isActive
          ? 'bg-primary border-b-[3px] border-primary-bevel'
          : 'bg-transparent active:bg-surface-pressed',
        className
      )}
    >
      {children}
    </Pressable>
  );
}

export function SidebarMenuBadge({
  children,
  active = false,
  className,
}: {
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <View
      className={cn(
        'min-w-[24px] items-center justify-center rounded-pill px-2 py-0.5',
        active ? 'bg-surface/90' : 'bg-secondary-soft',
        className
      )}
    >
      <Text
        className={cn(
          'font-display text-2xs',
          active ? 'text-primary-foreground' : 'text-foreground'
        )}
      >
        {children}
      </Text>
    </View>
  );
}
