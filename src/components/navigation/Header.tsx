import { Bell, ChevronLeft, Menu, UserRound } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { triggerLightHaptic } from '../../utils/haptics';

export interface HeaderProps {
  variant?: 'home-overlay' | 'screen';
  title?: string;
  onMenuPress?: () => void;
  onBackPress?: () => void;
  onNotificationsPress?: () => void;
  onProfilePress?: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

function GoldenIconButton({
  onPress,
  accessibilityLabel,
  children,
  badgeDot = false,
}: {
  onPress?: () => void;
  accessibilityLabel: string;
  children: React.ReactNode;
  badgeDot?: boolean;
}) {
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);

  return (
    <Pressable
      onPress={() => {
        triggerLightHaptic(hapticsEnabled);
        onPress?.();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className="h-11 w-11 items-center justify-center rounded-md bg-primary-bright border-b-[3px] border-primary-bevel shadow-sm active:opacity-85"
    >
      {children}
      {badgeDot ? (
        <View className="absolute right-2.5 top-2 h-2.5 w-2.5 rounded-pill bg-danger border-[1.5px] border-primary-bright" />
      ) : null}
    </Pressable>
  );
}

export function Header({
  variant = 'screen',
  title,
  onMenuPress,
  onBackPress,
  onNotificationsPress,
  onProfilePress,
  rightSlot,
  className,
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const unreadCount = useUserStore(
    (s) => s.notifications.filter((n) => !n.read).length
  );
  const primaryFg = useCSSVariable('--color-primary-foreground');

  if (variant === 'home-overlay') {
    return (
      <View
        style={{ paddingTop: Math.max(insets.top + 8, 16) }}
        className={cn(
          'absolute top-0 left-0 right-0 z-20 flex-row items-center justify-between px-4',
          className
        )}
      >
        <GoldenIconButton
          onPress={onMenuPress}
          accessibilityLabel="Open navigation sidebar"
        >
          <Menu size={21} color={String(primaryFg ?? '')} strokeWidth={2.5} />
        </GoldenIconButton>

        <View className="flex-row items-center gap-2.5">
          <GoldenIconButton
            onPress={onNotificationsPress}
            accessibilityLabel="Open notifications"
            badgeDot={unreadCount > 0}
          >
            <Bell size={20} color={String(primaryFg ?? '')} strokeWidth={2.4} />
          </GoldenIconButton>

          <GoldenIconButton
            onPress={onProfilePress}
            accessibilityLabel="Open profile"
          >
            <UserRound
              size={20}
              color={String(primaryFg ?? '')}
              strokeWidth={2.4}
            />
          </GoldenIconButton>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{ paddingTop: Math.max(insets.top + 10, 18) }}
      className={cn(
        'flex-row items-center justify-between px-4 pb-3',
        className
      )}
    >
      <View className="flex-1 flex-row items-center justify-start">
        {onBackPress ? (
          <GoldenIconButton
            onPress={onBackPress}
            accessibilityLabel="Go back"
          >
            <ChevronLeft
              size={22}
              color={String(primaryFg ?? '')}
              strokeWidth={2.8}
            />
          </GoldenIconButton>
        ) : onMenuPress ? (
          <GoldenIconButton
            onPress={onMenuPress}
            accessibilityLabel="Open navigation sidebar"
          >
            <Menu size={21} color={String(primaryFg ?? '')} strokeWidth={2.5} />
          </GoldenIconButton>
        ) : null}
      </View>

      <Text
        numberOfLines={1}
        className="text-center font-display text-lg text-foreground px-2"
      >
        {title}
      </Text>

      <View className="flex-1 flex-row items-center justify-end">
        {rightSlot}
      </View>
    </View>
  );
}
