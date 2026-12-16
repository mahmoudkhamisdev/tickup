import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import {
  Bell,
  CheckCircle2,
  Moon,
  Smartphone,
  Sun,
  Vibrate,
  Volume2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useCSSVariable, useUniwind } from 'uniwind';
import { Header } from '../src/components/navigation/Header';
import { Button } from '../src/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../src/components/ui/Card';
import { ControlledInput } from '../src/components/ui/ControlledInput';
import { Separator } from '../src/components/ui/Separator';
import { Switch } from '../src/components/ui/Switch';
import {
  goalSettingsSchema,
  type GoalSettingsFormInput,
  type GoalSettingsFormOutput,
} from '../src/schemas/profileSchema';
import {
  useUserStore,
  type ThemePreference,
} from '../src/store/useUserStore';
import { cn } from '../src/utils/cn';
import { triggerLightHaptic, triggerSuccessHaptic } from '../src/utils/haptics';

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  subtitle: string;
  Icon: typeof Sun;
}> = [
  { value: 'light', label: 'Daylight', subtitle: 'Sunny lime', Icon: Sun },
  { value: 'dark', label: 'Moonlight', subtitle: 'Twilight garden', Icon: Moon },
  { value: 'system', label: 'System', subtitle: 'Auto match', Icon: Smartphone },
];

export default function SettingsScreen() {
  const { theme } = useUniwind();
  const profile = useUserStore((s) => s.profile);
  const themePreference = useUserStore((s) => s.themePreference);
  const setThemePreference = useUserStore((s) => s.setThemePreference);
  const togglePreference = useUserStore((s) => s.togglePreference);
  const updateGoalSettings = useUserStore((s) => s.updateGoalSettings);

  const [savedGoals, setSavedGoals] = useState(false);

  const [fgColor, primaryFg, successColor, accentColor] = useCSSVariable([
    '--color-foreground',
    '--color-primary-foreground',
    '--color-success',
    '--color-accent',
  ]);

  const {
    control,
    handleSubmit,
    formState: { isValid, isDirty },
  } = useForm<GoalSettingsFormInput, unknown, GoalSettingsFormOutput>({
    resolver: zodResolver(goalSettingsSchema),
    mode: 'onChange',
    defaultValues: {
      dailyTaskGoal: String(profile.dailyTaskGoal),
      dailyXpGoal: String(profile.dailyXpGoal),
      focusMinutes: String(profile.focusMinutes),
    },
  });

  const onSaveGoals = (values: GoalSettingsFormOutput) => {
    triggerSuccessHaptic(profile.hapticsEnabled);
    updateGoalSettings(values);
    setSavedGoals(true);
    setTimeout(() => setSavedGoals(false), 2600);
  };

  return (
    <View className="flex-1 bg-canvas-subtle">
      <Header
        variant="screen"
        title="Settings"
        onBackPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: 32,
          gap: 14,
        }}
      >
        {/* Uniwind Theme Selector Card */}
        <Card>
          <CardHeader>
            <View className="flex-1">
              <CardTitle>Garden Theme</CardTitle>
              <CardDescription>
                Live Uniwind theme switching (active: {theme})
              </CardDescription>
            </View>
          </CardHeader>

          <CardContent>
            <View className="flex-row gap-2.5">
              {THEME_OPTIONS.map((opt) => {
                const active = themePreference === opt.value;
                const IconComp = opt.Icon;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      triggerLightHaptic(profile.hapticsEnabled);
                      setThemePreference(opt.value);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    className={cn(
                      'flex-1 items-center rounded-xl py-3.5 px-2 border gap-1.5',
                      active
                        ? 'bg-primary border-primary-bevel border-b-[3px]'
                        : 'bg-surface-muted border-border'
                    )}
                  >
                    <IconComp
                      size={20}
                      color={String(active ? primaryFg : fgColor)}
                      strokeWidth={2.3}
                    />
                    <Text
                      className={cn(
                        'font-display text-xs',
                        active
                          ? 'text-primary-foreground'
                          : 'text-foreground'
                      )}
                    >
                      {opt.label}
                    </Text>
                    <Text
                      className={cn(
                        'font-body text-2xs',
                        active
                          ? 'text-primary-foreground/80'
                          : 'text-foreground-secondary'
                      )}
                    >
                      {opt.subtitle}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </CardContent>
        </Card>

        {/* Tactile Feedback & Reminders Switches */}
        <Card>
          <CardHeader>
            <View className="flex-1">
              <CardTitle>Experience & Haptics</CardTitle>
              <CardDescription>
                Customize tactile feedback and gentle companion reminders
              </CardDescription>
            </View>
          </CardHeader>

          <CardContent className="gap-3">
            <View className="flex-row items-center justify-between py-1">
              <View className="flex-row items-center gap-3 flex-1 pr-3">
                <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-sky">
                  <Vibrate size={18} color={String(fgColor ?? '')} />
                </View>
                <View className="flex-1">
                  <Text className="font-display text-sm text-foreground">
                    Haptic Feedback
                  </Text>
                  <Text className="font-body text-2xs text-foreground-secondary">
                    Tactile tap feedback on task ticks & celebrations
                  </Text>
                </View>
              </View>
              <Switch
                checked={profile.hapticsEnabled}
                onCheckedChange={() => togglePreference('hapticsEnabled')}
              />
            </View>

            <Separator />

            <View className="flex-row items-center justify-between py-1">
              <View className="flex-row items-center gap-3 flex-1 pr-3">
                <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-peach">
                  <Bell size={18} color={String(accentColor ?? '')} />
                </View>
                <View className="flex-1">
                  <Text className="font-display text-sm text-foreground">
                    Daily Streak Reminders
                  </Text>
                  <Text className="font-body text-2xs text-foreground-secondary">
                    Gentle nudges from {profile.mascotName} before midnight
                  </Text>
                </View>
              </View>
              <Switch
                checked={profile.remindersEnabled}
                onCheckedChange={() => togglePreference('remindersEnabled')}
              />
            </View>

            <Separator />

            <View className="flex-row items-center justify-between py-1">
              <View className="flex-row items-center gap-3 flex-1 pr-3">
                <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-mint">
                  <Volume2 size={18} color={String(fgColor ?? '')} />
                </View>
                <View className="flex-1">
                  <Text className="font-display text-sm text-foreground">
                    Celebration Chimes
                  </Text>
                  <Text className="font-body text-2xs text-foreground-secondary">
                    Cheerful sound effects when earning coins
                  </Text>
                </View>
              </View>
              <Switch
                checked={profile.soundEnabled}
                onCheckedChange={() => togglePreference('soundEnabled')}
              />
            </View>
          </CardContent>
        </Card>

        {/* Goal Settings Form (React Hook Form + Zod) */}
        <Card>
          <CardHeader>
            <View className="flex-1">
              <CardTitle>Daily Goal Settings</CardTitle>
              <CardDescription>
                Fine-tune your daily task quota, XP target, and Focus timer
              </CardDescription>
            </View>
          </CardHeader>

          <CardContent className="gap-3.5">
            <ControlledInput
              control={control}
              name="dailyTaskGoal"
              label="Daily Task Target (1–25)"
              keyboardType="number-pad"
              placeholder="8"
            />
            <ControlledInput
              control={control}
              name="dailyXpGoal"
              label="Daily XP Goal (100–10,000)"
              keyboardType="number-pad"
              placeholder="1500"
            />
            <ControlledInput
              control={control}
              name="focusMinutes"
              label="Default Focus Duration (minutes, 5–90)"
              keyboardType="number-pad"
              placeholder="25"
            />

            {savedGoals ? (
              <View className="flex-row items-center gap-2 rounded-lg bg-success-soft px-3.5 py-2.5 border border-success/40">
                <CheckCircle2 size={16} color={String(successColor ?? '')} />
                <Text className="font-display text-xs text-foreground">
                  Daily goals updated!
                </Text>
              </View>
            ) : null}

            <Button
              disabled={!isValid || !isDirty}
              onPress={() => {
                void handleSubmit(onSaveGoals)();
              }}
              className="w-full mt-1"
            >
              Update Goals
            </Button>
          </CardContent>
        </Card>
      </ScrollView>
    </View>
  );
}
