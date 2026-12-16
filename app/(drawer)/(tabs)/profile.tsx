import { zodResolver } from '@hookform/resolvers/zod';
import { DrawerActions } from '@react-navigation/native';
import { router, useNavigation } from 'expo-router';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Settings,
  Sparkles,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { GoldCoinIcon } from '../../../src/components/gamification/GoldCoinIcon';
import { LevelBadge } from '../../../src/components/gamification/LevelBadge';
import { Header } from '../../../src/components/navigation/Header';
import { Avatar, AvatarImage } from '../../../src/components/ui/Avatar';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../../src/components/ui/Card';
import { ControlledInput } from '../../../src/components/ui/ControlledInput';
import { Separator } from '../../../src/components/ui/Separator';
import {
  profileSchema,
  type ProfileFormValues,
} from '../../../src/schemas/profileSchema';
import { useUserStore } from '../../../src/store/useUserStore';
import { formatNumber } from '../../../src/utils/formatters';
import { triggerLightHaptic, triggerSuccessHaptic } from '../../../src/utils/haptics';
import { calculateLevelProgress } from '../../../src/utils/xpCalculator';

const MASCOT_AVATAR = require('../../../assets/images/mascot-avatar.jpg');

export default function ProfileScreen() {
  const navigation = useNavigation();
  const profile = useUserStore((s) => s.profile);
  const unreadCount = useUserStore(
    (s) => s.notifications.filter((n) => !n.read).length
  );
  const updateProfile = useUserStore((s) => s.updateProfile);
  const setCoachDrawerOpen = useUserStore((s) => s.setCoachDrawerOpen);

  const [savedBanner, setSavedBanner] = useState(false);

  const [fgColor, accentColor, successColor] = useCSSVariable([
    '--color-foreground',
    '--color-accent',
    '--color-success',
  ]);

  const levelInfo = calculateLevelProgress(profile.xp);

  const {
    control,
    handleSubmit,
    formState: { isDirty, isValid },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onChange',
    defaultValues: {
      name: profile.name,
      handle: profile.handle,
      mascotName: profile.mascotName,
      bio: profile.bio,
    },
  });

  const onSave = (values: ProfileFormValues) => {
    triggerSuccessHaptic(profile.hapticsEnabled);
    updateProfile(values);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2600);
  };

  return (
    <View className="flex-1 bg-canvas-subtle">
      <Header
        variant="screen"
        title="Profile"
        onMenuPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: 28,
          gap: 14,
        }}
      >
        {/* Companion Hero Card */}
        <Card className="items-center py-5 px-4 gap-3">
          <Avatar size="xl" shape="rounded" className="border-2 border-primary">
            <AvatarImage source={MASCOT_AVATAR} />
          </Avatar>

          <View className="items-center gap-1">
            <Text className="font-black-display text-xl text-foreground">
              {profile.name}
            </Text>
            <Text className="font-body-semibold text-xs text-foreground-secondary">
              @{profile.handle} · Companion: {profile.mascotName}
            </Text>
          </View>

          <LevelBadge level={levelInfo.level} title={levelInfo.title} />

          <View className="flex-row w-full pt-2 gap-2">
            <View className="flex-1 items-center rounded-lg bg-primary-highlight/70 py-2.5">
              <View className="flex-row items-center gap-1">
                <GoldCoinIcon size={15} />
                <Text className="font-black-display text-base text-xp-text">
                  {formatNumber(profile.coins)}
                </Text>
              </View>
              <Text className="font-body-semibold text-2xs text-foreground-secondary">
                Coins
              </Text>
            </View>

            <View className="flex-1 items-center rounded-lg bg-secondary-soft py-2.5">
              <Text className="font-black-display text-base text-foreground">
                {profile.bestStreak}d
              </Text>
              <Text className="font-body-semibold text-2xs text-foreground-secondary">
                Best Streak
              </Text>
            </View>

            <View className="flex-1 items-center rounded-lg bg-info-soft py-2.5">
              <Text className="font-black-display text-base text-info">
                {profile.focusSessionsCompleted}
              </Text>
              <Text className="font-body-semibold text-2xs text-foreground-secondary">
                Focus Runs
              </Text>
            </View>
          </View>
        </Card>

        {/* Quick Actions Card */}
        <Card size="sm" className="px-2 py-1">
          <Pressable
            onPress={() => {
              triggerLightHaptic(profile.hapticsEnabled);
              setCoachDrawerOpen(true);
            }}
            className="flex-row items-center justify-between px-3 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-sm bg-accent-soft">
                <Sparkles size={18} color={String(accentColor ?? '')} />
              </View>
              <View>
                <Text className="font-display text-sm text-foreground">
                  Chat with {profile.mascotName} AI Coach
                </Text>
                <Text className="font-body text-2xs text-foreground-secondary">
                  Powered by @shadcn/helpers/ai-sdk
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={String(fgColor ?? '')} />
          </Pressable>

          <Separator />

          <Pressable
            onPress={() => {
              triggerLightHaptic(profile.hapticsEnabled);
              router.push('/notifications');
            }}
            className="flex-row items-center justify-between px-3 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-peach">
                <Bell size={18} color={String(accentColor ?? '')} />
              </View>
              <Text className="font-display text-sm text-foreground">
                Notifications
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              {unreadCount > 0 ? (
                <Badge variant="high">{unreadCount} new</Badge>
              ) : null}
              <ChevronRight size={18} color={String(fgColor ?? '')} />
            </View>
          </Pressable>

          <Separator />

          <Pressable
            onPress={() => {
              triggerLightHaptic(profile.hapticsEnabled);
              router.push('/settings');
            }}
            className="flex-row items-center justify-between px-3 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-mint">
                <Settings size={18} color={String(fgColor ?? '')} />
              </View>
              <Text className="font-display text-sm text-foreground">
                Settings, Theme & Daily Goals
              </Text>
            </View>
            <ChevronRight size={18} color={String(fgColor ?? '')} />
          </Pressable>
        </Card>

        {/* Edit Profile Form (React Hook Form + Zod) */}
        <Card>
          <CardHeader>
            <View className="flex-1">
              <CardTitle>Edit Profile & Companion</CardTitle>
              <CardDescription>
                Validated live with Zod — updates your sidebar and coach name
              </CardDescription>
            </View>
          </CardHeader>

          <CardContent className="gap-3.5">
            <ControlledInput
              control={control}
              name="name"
              label="Display Name"
              placeholder="Your name"
            />
            <ControlledInput
              control={control}
              name="handle"
              label="Username Handle"
              placeholder="letters_numbers_only"
              autoCapitalize="none"
            />
            <ControlledInput
              control={control}
              name="mascotName"
              label="3D Puppy Companion Name"
              placeholder="e.g. Mochi"
            />
            <ControlledInput
              control={control}
              name="bio"
              label="Garden Motto"
              placeholder="Write a short productivity motto..."
              multiline
              inputClassName="min-h-[84px]"
            />

            {savedBanner ? (
              <View className="flex-row items-center gap-2 rounded-lg bg-success-soft px-3.5 py-2.5 border border-success/40">
                <CheckCircle2 size={16} color={String(successColor ?? '')} />
                <Text className="font-display text-xs text-foreground">
                  Profile saved!
                </Text>
              </View>
            ) : null}

            <Button
              disabled={!isValid || !isDirty}
              onPress={() => {
                void handleSubmit(onSave)();
              }}
              className="w-full mt-1"
            >
              Save Profile
            </Button>
          </CardContent>
        </Card>
      </ScrollView>
    </View>
  );
}
