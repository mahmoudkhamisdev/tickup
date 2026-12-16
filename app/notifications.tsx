import { router } from 'expo-router';
import { Award, Bell, CheckCheck, Flame, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';
import { GoldCoinIcon } from '../src/components/gamification/GoldCoinIcon';
import { Header } from '../src/components/navigation/Header';
import { Badge } from '../src/components/ui/Badge';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import {
  Empty,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '../src/components/ui/Empty';
import { useUserStore } from '../src/store/useUserStore';
import type { NotificationItem } from '../src/types';
import { cn } from '../src/utils/cn';
import { triggerLightHaptic } from '../src/utils/haptics';

export default function NotificationsScreen() {
  const notifications = useUserStore((s) => s.notifications);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const markNotificationRead = useUserStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useUserStore(
    (s) => s.markAllNotificationsRead
  );

  const [accentColor, successColor, infoColor, xpColor] = useCSSVariable([
    '--color-accent',
    '--color-success',
    '--color-info',
    '--color-xp',
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const renderIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'streak':
        return (
          <View className="h-10 w-10 items-center justify-center rounded-md bg-accent-soft">
            <Flame size={19} color={String(accentColor ?? '')} />
          </View>
        );
      case 'badge':
        return (
          <View className="h-10 w-10 items-center justify-center rounded-md bg-success-soft">
            <Award size={19} color={String(successColor ?? '')} />
          </View>
        );
      case 'reward':
        return (
          <View className="h-10 w-10 items-center justify-center rounded-md bg-primary-highlight">
            <Sparkles size={19} color={String(xpColor ?? '')} />
          </View>
        );
      case 'reminder':
        return (
          <View className="h-10 w-10 items-center justify-center rounded-md bg-info-soft">
            <Bell size={19} color={String(infoColor ?? '')} />
          </View>
        );
    }
  };

  return (
    <View className="flex-1 bg-canvas-subtle">
      <Header
        variant="screen"
        title="Notifications"
        onBackPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: 28,
          gap: 12,
        }}
      >
        <View className="flex-row items-center justify-between">
          <Badge variant={unreadCount > 0 ? 'high' : 'low'}>
            {unreadCount > 0 ? `${unreadCount} Unread` : 'All caught up'}
          </Badge>

          {unreadCount > 0 ? (
            <Button
              size="xs"
              variant="outline"
              onPress={() => {
                triggerLightHaptic(hapticsEnabled);
                markAllNotificationsRead();
              }}
            >
              <CheckCheck size={14} color={String(successColor ?? '')} />
              <Text className="font-display text-xs text-foreground">
                Mark all read
              </Text>
            </Button>
          ) : null}
        </View>

        {notifications.length === 0 ? (
          <Empty>
            <EmptyIcon>
              <Bell size={24} color={String(accentColor ?? '')} />
            </EmptyIcon>
            <EmptyTitle>All quiet in the garden</EmptyTitle>
            <EmptyDescription>
              Complete quests or unlock badges to see Mochi’s updates right
              here.
            </EmptyDescription>
          </Empty>
        ) : (
          notifications.map((item, idx) => (
            <Animated.View
              key={item.id}
              entering={FadeInDown.delay(idx * 55).springify()}
            >
              <Pressable
                onPress={() => {
                  triggerLightHaptic(hapticsEnabled);
                  markNotificationRead(item.id);
                }}
              >
                <Card
                  size="sm"
                  className={cn(
                    'p-3.5',
                    !item.read && 'border-border-strong bg-surface-elevated'
                  )}
                >
                  <View className="flex-row items-start gap-3">
                    {renderIcon(item.type)}

                    <View className="flex-1 gap-1">
                      <View className="flex-row items-center justify-between gap-2">
                        <Text className="flex-1 font-display text-sm text-foreground">
                          {item.title}
                        </Text>
                        <Text className="font-body-semibold text-2xs text-muted">
                          {item.timeAgo}
                        </Text>
                      </View>

                      <Text className="font-body text-xs text-foreground-secondary leading-relaxed">
                        {item.message}
                      </Text>

                      <View className="flex-row items-center justify-between pt-1">
                        {item.xpAmount ? (
                          <View className="flex-row items-center gap-1 rounded-pill bg-primary-highlight px-2.5 py-0.5">
                            <GoldCoinIcon size={13} />
                            <Text className="font-display text-2xs text-xp-text">
                              +{item.xpAmount} coins
                            </Text>
                          </View>
                        ) : (
                          <View />
                        )}

                        {!item.read ? (
                          <View className="h-2.5 w-2.5 rounded-pill bg-danger" />
                        ) : null}
                      </View>
                    </View>
                  </View>
                </Card>
              </Pressable>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
