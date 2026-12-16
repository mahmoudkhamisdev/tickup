import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import {
  AlarmClock,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Hourglass,
  Pencil,
  Repeat,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { Header } from '../src/components/navigation/Header';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import { ControlledInput } from '../src/components/ui/ControlledInput';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '../src/components/ui/Drawer';
import { Separator } from '../src/components/ui/Separator';
import { TaskArtworkIcon } from '../src/components/ui/TaskArtworkIcon';
import { DATE_PRESETS } from '../src/data/mockTasks';
import { taskSchema, type TaskFormValues } from '../src/schemas/taskSchema';
import { useTaskStore } from '../src/store/useTaskStore';
import { useUserStore } from '../src/store/useUserStore';
import type {
  TaskCategory,
  TaskIconKey,
  TaskIconTone,
  TaskPriority,
  TaskRepeat,
  TaskTimeSlot,
} from '../src/types';
import { cn } from '../src/utils/cn';
import {
  formatPriorityShort,
  formatRepeatLabel,
} from '../src/utils/formatters';
import { triggerLightHaptic, triggerSuccessHaptic } from '../src/utils/haptics';
import { getDefaultXpForPriority } from '../src/utils/xpCalculator';

type PickerKind =
  | null
  | 'icon'
  | 'startDate'
  | 'endDate'
  | 'timeSlot'
  | 'priority'
  | 'repeat';

const ICON_OPTIONS: Array<{
  icon: TaskIconKey;
  tone: TaskIconTone;
  category: TaskCategory;
  label: string;
}> = [
  { icon: 'flower', tone: 'accent', category: 'creative', label: 'Daisy' },
  { icon: 'water', tone: 'sky', category: 'wellness', label: 'Hydrate' },
  { icon: 'book', tone: 'lavender', category: 'learning', label: 'Reading' },
  { icon: 'desk', tone: 'mint', category: 'workspace', label: 'Desk' },
  { icon: 'workout', tone: 'peach', category: 'wellness', label: 'Workout' },
  { icon: 'meditate', tone: 'rose', category: 'wellness', label: 'Mindful' },
  { icon: 'code', tone: 'sky', category: 'workspace', label: 'Build' },
  { icon: 'music', tone: 'lavender', category: 'creative', label: 'Creative' },
];

const TIME_OPTIONS: TaskTimeSlot[] = [
  'Anytime',
  'Morning',
  'Afternoon',
  'Evening',
];

const PRIORITY_OPTIONS: Array<{
  value: TaskPriority;
  label: string;
  reward: number;
}> = [
  { value: 'high', label: 'High', reward: 250 },
  { value: 'normal', label: 'Normal', reward: 210 },
  { value: 'low', label: 'Low', reward: 150 },
];

const REPEAT_OPTIONS: TaskRepeat[] = ['daily', 'weekdays', 'weekly', 'none'];

export default function CreateTaskScreen() {
  const insets = useSafeAreaInsets();
  const addTask = useTaskStore((s) => s.addTask);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);

  const [activePicker, setActivePicker] = useState<PickerKind>(null);

  const [
    fgColor,
    peachIcon,
    mintIcon,
    roseIcon,
    skyIcon,
    successColor,
  ] = useCSSVariable([
    '--color-foreground',
    '--color-tile-peach-icon',
    '--color-tile-mint-icon',
    '--color-tile-rose-icon',
    '--color-tile-sky-icon',
    '--color-success',
  ]);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { isValid },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      icon: 'flower',
      iconTone: 'accent',
      category: 'creative',
      startDate: '24 May, 2025',
      endDate: '24 May, 2025',
      timeSlot: 'Anytime',
      priority: 'normal',
      repeat: 'daily',
      xpReward: 210,
    },
  });

  const watched = watch();

  const onSubmit = (values: TaskFormValues) => {
    triggerSuccessHaptic(hapticsEnabled);
    addTask(values);
    router.back();
  };

  const openPicker = (kind: PickerKind) => {
    triggerLightHaptic(hapticsEnabled);
    setActivePicker(kind);
  };

  const renderPickerContent = () => {
    if (activePicker === 'icon') {
      return (
        <>
          <DrawerHeader>
            <DrawerTitle>Choose Quest Icon</DrawerTitle>
            <DrawerDescription>
              Pick an icon and color tile for your new TickUp quest.
            </DrawerDescription>
          </DrawerHeader>
          <View className="px-5 pb-4 flex-row flex-wrap justify-between gap-3">
            {ICON_OPTIONS.map((opt) => {
              const selected = watched.icon === opt.icon;
              return (
                <Pressable
                  key={opt.icon}
                  onPress={() => {
                    triggerLightHaptic(hapticsEnabled);
                    setValue('icon', opt.icon, { shouldValidate: true });
                    setValue('iconTone', opt.tone, { shouldValidate: true });
                    setValue('category', opt.category, {
                      shouldValidate: true,
                    });
                    setActivePicker(null);
                  }}
                  className={cn(
                    'w-[22%] items-center gap-1.5 rounded-xl py-2.5 border',
                    selected
                      ? 'bg-primary-highlight border-border-strong'
                      : 'bg-surface border-border'
                  )}
                >
                  <TaskArtworkIcon icon={opt.icon} tone={opt.tone} size="md" />
                  <Text className="font-heading text-2xs text-foreground">
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      );
    }

    if (activePicker === 'startDate' || activePicker === 'endDate') {
      const fieldName = activePicker;
      const currentVal = watched[fieldName];
      return (
        <>
          <DrawerHeader>
            <DrawerTitle>
              {fieldName === 'startDate' ? 'Select Start Date' : 'Select End Date'}
            </DrawerTitle>
            <DrawerDescription>
              Schedule when this quest begins or wraps up.
            </DrawerDescription>
          </DrawerHeader>
          <View className="px-5 pb-4 gap-2">
            {DATE_PRESETS.map((dateStr) => {
              const selected = currentVal === dateStr;
              return (
                <Pressable
                  key={dateStr}
                  onPress={() => {
                    triggerLightHaptic(hapticsEnabled);
                    setValue(fieldName, dateStr, { shouldValidate: true });
                    setActivePicker(null);
                  }}
                  className={cn(
                    'flex-row items-center justify-between rounded-xl px-4 py-3.5 border',
                    selected
                      ? 'bg-primary-highlight border-border-strong'
                      : 'bg-surface border-border'
                  )}
                >
                  <Text className="font-display text-sm text-foreground">
                    {dateStr}
                  </Text>
                  {selected ? (
                    <Check size={18} color={String(successColor ?? '')} strokeWidth={3} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </>
      );
    }

    if (activePicker === 'timeSlot') {
      return (
        <>
          <DrawerHeader>
            <DrawerTitle>Choose Time of Day</DrawerTitle>
            <DrawerDescription>
              Pick when Mochi should remind you about this quest.
            </DrawerDescription>
          </DrawerHeader>
          <View className="px-5 pb-4 gap-2">
            {TIME_OPTIONS.map((slot) => {
              const selected = watched.timeSlot === slot;
              return (
                <Pressable
                  key={slot}
                  onPress={() => {
                    triggerLightHaptic(hapticsEnabled);
                    setValue('timeSlot', slot, { shouldValidate: true });
                    setActivePicker(null);
                  }}
                  className={cn(
                    'flex-row items-center justify-between rounded-xl px-4 py-3.5 border',
                    selected
                      ? 'bg-secondary-soft border-secondary'
                      : 'bg-surface border-border'
                  )}
                >
                  <Text className="font-display text-sm text-foreground">
                    {slot}
                  </Text>
                  {selected ? (
                    <Check size={18} color={String(successColor ?? '')} strokeWidth={3} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </>
      );
    }

    if (activePicker === 'priority') {
      return (
        <>
          <DrawerHeader>
            <DrawerTitle>Select Priority</DrawerTitle>
            <DrawerDescription>
              Higher priority quests grant bigger coin & XP bonuses.
            </DrawerDescription>
          </DrawerHeader>
          <View className="px-5 pb-4 gap-2">
            {PRIORITY_OPTIONS.map((opt) => {
              const selected = watched.priority === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    triggerLightHaptic(hapticsEnabled);
                    setValue('priority', opt.value, { shouldValidate: true });
                    setValue('xpReward', getDefaultXpForPriority(opt.value), {
                      shouldValidate: true,
                    });
                    setActivePicker(null);
                  }}
                  className={cn(
                    'flex-row items-center justify-between rounded-xl px-4 py-3.5 border',
                    selected
                      ? 'bg-primary-highlight border-border-strong'
                      : 'bg-surface border-border'
                  )}
                >
                  <View>
                    <Text className="font-display text-sm text-foreground">
                      {opt.label} Priority
                    </Text>
                    <Text className="font-body text-xs text-foreground-secondary">
                      +{opt.reward} coins on completion
                    </Text>
                  </View>
                  {selected ? (
                    <Check size={18} color={String(successColor ?? '')} strokeWidth={3} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </>
      );
    }

    if (activePicker === 'repeat') {
      return (
        <>
          <DrawerHeader>
            <DrawerTitle>Repeat Cadence</DrawerTitle>
            <DrawerDescription>
              Build streaks automatically with recurring quests.
            </DrawerDescription>
          </DrawerHeader>
          <View className="px-5 pb-4 gap-2">
            {REPEAT_OPTIONS.map((rep) => {
              const selected = watched.repeat === rep;
              return (
                <Pressable
                  key={rep}
                  onPress={() => {
                    triggerLightHaptic(hapticsEnabled);
                    setValue('repeat', rep, { shouldValidate: true });
                    setActivePicker(null);
                  }}
                  className={cn(
                    'flex-row items-center justify-between rounded-xl px-4 py-3.5 border',
                    selected
                      ? 'bg-info-soft border-info-border'
                      : 'bg-surface border-border'
                  )}
                >
                  <Text className="font-display text-sm text-foreground">
                    {formatRepeatLabel(rep)}
                  </Text>
                  {selected ? (
                    <Check size={18} color={String(successColor ?? '')} strokeWidth={3} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </>
      );
    }

    return null;
  };

  return (
    <View className="flex-1 bg-create-bg">
      {/* Top Bar matching Dribbble Screen 3: Golden '<' Back + Bold "Create task" */}
      <Header
        variant="screen"
        title="Create task"
        onBackPress={() => router.back()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 12,
          paddingBottom: 24,
          gap: 12,
        }}
      >
        {/* Centered Vivid Orange Daisy Icon Picker + Floating Edit Pencil Badge */}
        <Animated.View
          entering={FadeInDown.delay(40).springify().damping(16)}
          className="items-center justify-center my-4"
        >
          <Pressable
            onPress={() => openPicker('icon')}
            accessibilityRole="button"
            accessibilityLabel="Change task icon"
            className="relative"
          >
            <TaskArtworkIcon
              icon={watched.icon}
              tone={watched.iconTone}
              size="lg"
              className="shadow-md"
            />
            <View className="absolute -right-2 -bottom-2 h-9 w-9 items-center justify-center rounded-md bg-surface border border-border shadow-sm">
              <Pencil size={15} color={String(fgColor ?? '')} strokeWidth={2.4} />
            </View>
          </Pressable>
        </Animated.View>

        {/* Tall White Multiline Title Card ("Enter new title...") */}
        <Animated.View entering={FadeInDown.delay(90).springify().damping(18)}>
          <ControlledInput
            control={control}
            name="title"
            placeholder="Enter new title..."
            multiline
            inputClassName="min-h-[116px] rounded-xl text-md font-display shadow-sm"
          />
        </Animated.View>

        {/* Split Start Date / End Date Card with Vertical Divider */}
        <Animated.View entering={FadeInDown.delay(140).springify().damping(18)}>
          <Card size="sm" className="rounded-xl px-3.5 py-3">
            <View className="flex-row items-center">
              {/* Start Date */}
              <Pressable
                onPress={() => openPicker('startDate')}
                className="flex-1 flex-row items-center justify-between pr-2.5"
              >
                <View className="flex-row items-center gap-2.5">
                  <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-peach">
                    <Calendar
                      size={18}
                      color={String(peachIcon ?? '')}
                      strokeWidth={2.3}
                    />
                  </View>
                  <View>
                    <Text className="font-body-semibold text-2xs text-muted">
                      Start Date
                    </Text>
                    <Text className="font-display text-xs text-foreground mt-0.5">
                      {watched.startDate}
                    </Text>
                  </View>
                </View>
                <ChevronDown size={16} color={String(fgColor ?? '')} />
              </Pressable>

              <Separator orientation="vertical" className="mx-1 h-9" />

              {/* End Date */}
              <Pressable
                onPress={() => openPicker('endDate')}
                className="flex-1 flex-row items-center justify-between pl-2.5"
              >
                <View>
                  <Text className="font-body-semibold text-2xs text-muted">
                    End Date
                  </Text>
                  <Text className="font-display text-xs text-foreground mt-0.5">
                    {watched.endDate}
                  </Text>
                </View>
                <ChevronDown size={16} color={String(fgColor ?? '')} />
              </Pressable>
            </View>
          </Card>
        </Animated.View>

        {/* Time Selector Row ("Anytime") */}
        <Animated.View entering={FadeInDown.delay(190).springify().damping(18)}>
          <Pressable onPress={() => openPicker('timeSlot')}>
            <Card size="sm" className="rounded-xl px-3.5 py-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-mint">
                    <AlarmClock
                      size={18}
                      color={String(mintIcon ?? '')}
                      strokeWidth={2.3}
                    />
                  </View>
                  <View>
                    <Text className="font-body-semibold text-2xs text-muted">
                      Time
                    </Text>
                    <Text className="font-display text-sm text-foreground">
                      {watched.timeSlot}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color={String(fgColor ?? '')} />
              </View>
            </Card>
          </Pressable>
        </Animated.View>

        {/* Priority Selector Row ("Normal") */}
        <Animated.View entering={FadeInDown.delay(240).springify().damping(18)}>
          <Pressable onPress={() => openPicker('priority')}>
            <Card size="sm" className="rounded-xl px-3.5 py-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-rose">
                    <Hourglass
                      size={18}
                      color={String(roseIcon ?? '')}
                      strokeWidth={2.3}
                    />
                  </View>
                  <View>
                    <Text className="font-body-semibold text-2xs text-muted">
                      Priority
                    </Text>
                    <Text className="font-display text-sm text-foreground">
                      {formatPriorityShort(watched.priority)}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color={String(fgColor ?? '')} />
              </View>
            </Card>
          </Pressable>
        </Animated.View>

        {/* Repeat Selector Row ("Daily") */}
        <Animated.View entering={FadeInDown.delay(290).springify().damping(18)}>
          <Pressable onPress={() => openPicker('repeat')}>
            <Card size="sm" className="rounded-xl px-3.5 py-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-sm bg-tile-sky">
                    <Repeat
                      size={18}
                      color={String(skyIcon ?? '')}
                      strokeWidth={2.3}
                    />
                  </View>
                  <View>
                    <Text className="font-body-semibold text-2xs text-muted">
                      Repeat
                    </Text>
                    <Text className="font-display text-sm text-foreground">
                      {formatRepeatLabel(watched.repeat)}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color={String(fgColor ?? '')} />
              </View>
            </Card>
          </Pressable>
        </Animated.View>
      </ScrollView>

      {/* Bottom Sticky Golden CTA — Transitions from muted disabled yellow to full saturated gold */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom + 14, 24) }}
        className="px-[18px] pt-2"
      >
        <Button
          size="lg"
          disabled={!isValid}
          onPress={() => {
            void handleSubmit(onSubmit)();
          }}
          className="w-full"
        >
          Create Task
        </Button>
      </View>

      {/* Reusable shadcn Drawer for Icon / Date / Time / Priority / Repeat Selection */}
      <Drawer
        open={activePicker !== null}
        onOpenChange={(next) => {
          if (!next) setActivePicker(null);
        }}
        snapPoints={['54%']}
        showSwipeHandle
      >
        <DrawerContent>{renderPickerContent()}</DrawerContent>
      </Drawer>
    </View>
  );
}
