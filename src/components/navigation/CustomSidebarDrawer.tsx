import { router, usePathname } from 'expo-router';
import {
  Bell,
  Home,
  Moon,
  PlusCircle,
  Settings,
  Sparkles,
  Sun,
  Timer,
  Trophy,
  UserRound,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable, useUniwind } from 'uniwind';
import { useTaskStore } from '../../store/useTaskStore';
import { useUserStore } from '../../store/useUserStore';
import { cn } from '../../utils/cn';
import { triggerLightHaptic } from '../../utils/haptics';
import { StreakCounter } from '../gamification/StreakCounter';
import { XPBar } from '../gamification/XPBar';
import { Avatar, AvatarImage } from '../ui/Avatar';
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '../ui/Sidebar';

const MASCOT_AVATAR = require('../../../assets/images/mascot-avatar.jpg');

export interface CustomSidebarDrawerProps {
  navigation: {
    closeDrawer: () => void;
  };
}

export function CustomSidebarDrawer({
  navigation,
}: CustomSidebarDrawerProps) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { theme } = useUniwind();

  const profile = useUserStore((s) => s.profile);
  const unreadCount = useUserStore(
    (s) => s.notifications.filter((n) => !n.read).length
  );
  const setThemePreference = useUserStore((s) => s.setThemePreference);
  const setCoachDrawerOpen = useUserStore((s) => s.setCoachDrawerOpen);
  const pendingTodayCount = useTaskStore(
    (s) => s.tasks.filter((t) => !t.completed).length
  );

  const [fgColor, primaryFg, accentColor] = useCSSVariable([
    '--color-foreground',
    '--color-primary-foreground',
    '--color-accent',
  ]);

  const navigateAndClose = (href: string) => {
    triggerLightHaptic(profile.hapticsEnabled);
    navigation.closeDrawer();
    router.push(href as never);
  };

  const primaryItems = [
    {
      label: 'Today’s Garden',
      href: '/(drawer)/(tabs)',
      active: pathname === '/' || pathname === '/index',
      Icon: Home,
      badge: pendingTodayCount > 0 ? String(pendingTodayCount) : undefined,
    },
    {
      label: 'Create Task',
      href: '/create-task',
      active: pathname === '/create-task',
      Icon: PlusCircle,
    },
    {
      label: 'Focus Mode',
      href: '/(drawer)/(tabs)/focus',
      active: pathname === '/focus',
      Icon: Timer,
    },
    {
      label: 'Quests & Badges',
      href: '/(drawer)/(tabs)/stats',
      active: pathname === '/stats',
      Icon: Trophy,
    },
  ];

  const secondaryItems = [
    {
      label: 'Notifications',
      href: '/notifications',
      active: pathname === '/notifications',
      Icon: Bell,
      badge: unreadCount > 0 ? String(unreadCount) : undefined,
    },
    {
      label: 'Profile & Companion',
      href: '/(drawer)/(tabs)/profile',
      active: pathname === '/profile',
      Icon: UserRound,
    },
    {
      label: 'Settings & Goals',
      href: '/settings',
      active: pathname === '/settings',
      Icon: Settings,
    },
  ];

  return (
    <View
      style={{
        paddingTop: Math.max(insets.top + 8, 16),
        paddingBottom: Math.max(insets.bottom + 4, 12),
      }}
      className="flex-1 bg-drawer-bg"
    >
      {/* shadcn SidebarHeader */}
      <SidebarHeader className="gap-3.5">
        <View className="flex-row items-center gap-3">
          <Avatar size="md" shape="rounded">
            <AvatarImage source={MASCOT_AVATAR} />
          </Avatar>
          <View className="flex-1">
            <Text className="font-display text-md text-foreground">
              {profile.name}
            </Text>
            <Text className="font-body-semibold text-xs text-foreground-secondary">
              @{profile.handle} · {profile.mascotName}’s Keeper
            </Text>
          </View>
          <StreakCounter variant="pill" />
        </View>

        <XPBar compact />
      </SidebarHeader>

      {/* shadcn SidebarContent + SidebarGroups */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {primaryItems.map((item) => {
                const IconComp = item.Icon;
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      isActive={item.active}
                      onPress={() => navigateAndClose(item.href)}
                    >
                      <View className="flex-row items-center gap-3">
                        <IconComp
                          size={19}
                          color={String(item.active ? primaryFg : fgColor)}
                          strokeWidth={2.3}
                        />
                        <Text
                          className={cn(
                            'text-sm',
                            item.active
                              ? 'font-display text-primary-foreground'
                              : 'font-heading text-foreground'
                          )}
                        >
                          {item.label}
                        </Text>
                      </View>
                      {item.badge ? (
                        <SidebarMenuBadge active={item.active}>
                          {item.badge}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Companion</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onPress={() => {
                    triggerLightHaptic(profile.hapticsEnabled);
                    navigation.closeDrawer();
                    setCoachDrawerOpen(true);
                  }}
                  className="bg-secondary-soft/80 border border-secondary/35"
                >
                  <View className="flex-row items-center gap-3">
                    <Sparkles
                      size={19}
                      color={String(accentColor ?? '')}
                      strokeWidth={2.3}
                    />
                    <Text className="font-display text-sm text-foreground">
                      Ask {profile.mascotName} AI Coach
                    </Text>
                  </View>
                  <SidebarMenuBadge>AI</SidebarMenuBadge>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {secondaryItems.map((item) => {
                const IconComp = item.Icon;
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      isActive={item.active}
                      onPress={() => navigateAndClose(item.href)}
                    >
                      <View className="flex-row items-center gap-3">
                        <IconComp
                          size={19}
                          color={String(item.active ? primaryFg : fgColor)}
                          strokeWidth={2.2}
                        />
                        <Text
                          className={cn(
                            'text-sm',
                            item.active
                              ? 'font-display text-primary-foreground'
                              : 'font-heading text-foreground'
                          )}
                        >
                          {item.label}
                        </Text>
                      </View>
                      {item.badge ? (
                        <SidebarMenuBadge active={item.active}>
                          {item.badge}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* shadcn SidebarFooter — Instant Uniwind Light/Dark Theme Switch */}
      <SidebarFooter>
        <View className="flex-row items-center justify-between rounded-lg bg-surface p-1.5 border border-border">
          <Pressable
            onPress={() => {
              triggerLightHaptic(profile.hapticsEnabled);
              setThemePreference('light');
            }}
            accessibilityRole="button"
            className={cn(
              'flex-1 flex-row items-center justify-center gap-1.5 rounded-md py-2',
              theme === 'light' && 'bg-primary border-b-[2px] border-primary-bevel'
            )}
          >
            <Sun
              size={15}
              color={String(theme === 'light' ? primaryFg : fgColor)}
              strokeWidth={2.4}
            />
            <Text
              className={cn(
                'text-xs',
                theme === 'light'
                  ? 'font-display text-primary-foreground'
                  : 'font-heading text-foreground-secondary'
              )}
            >
              Daylight
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerLightHaptic(profile.hapticsEnabled);
              setThemePreference('dark');
            }}
            accessibilityRole="button"
            className={cn(
              'flex-1 flex-row items-center justify-center gap-1.5 rounded-md py-2',
              theme === 'dark' && 'bg-primary border-b-[2px] border-primary-bevel'
            )}
          >
            <Moon
              size={15}
              color={String(theme === 'dark' ? primaryFg : fgColor)}
              strokeWidth={2.4}
            />
            <Text
              className={cn(
                'text-xs',
                theme === 'dark'
                  ? 'font-display text-primary-foreground'
                  : 'font-heading text-foreground-secondary'
              )}
            >
              Moonlight
            </Text>
          </Pressable>
        </View>
      </SidebarFooter>
    </View>
  );
}
