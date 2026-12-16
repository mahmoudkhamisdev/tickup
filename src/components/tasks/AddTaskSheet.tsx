import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { DATE_PRESETS } from '../../data/mockTasks';
import { taskSchema, type TaskFormValues } from '../../schemas/taskSchema';
import { useTaskStore } from '../../store/useTaskStore';
import { useUserStore } from '../../store/useUserStore';
import type {
  Task,
  TaskCategory,
  TaskIconKey,
  TaskIconTone,
  TaskPriority,
  TaskRepeat,
  TaskTimeSlot,
} from '../../types';
import { cn } from '../../utils/cn';
import {
  formatPriorityShort,
  formatRepeatLabel,
} from '../../utils/formatters';
import { triggerLightHaptic, triggerSuccessHaptic } from '../../utils/haptics';
import { getDefaultXpForPriority } from '../../utils/xpCalculator';
import { GoldCoinIcon } from '../gamification/GoldCoinIcon';
import { Button } from '../ui/Button';
import { ControlledInput, FieldLabel } from '../ui/ControlledInput';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '../ui/Drawer';
import { TaskArtworkIcon } from '../ui/TaskArtworkIcon';

const ICON_PRESETS: Array<{
  icon: TaskIconKey;
  tone: TaskIconTone;
  category: TaskCategory;
  label: string;
}> = [
  { icon: 'flower', tone: 'accent', category: 'creative', label: 'Garden' },
  { icon: 'water', tone: 'sky', category: 'wellness', label: 'Water' },
  { icon: 'book', tone: 'lavender', category: 'learning', label: 'Read' },
  { icon: 'desk', tone: 'mint', category: 'workspace', label: 'Desk' },
  { icon: 'workout', tone: 'peach', category: 'wellness', label: 'Move' },
  { icon: 'meditate', tone: 'rose', category: 'wellness', label: 'Calm' },
];

const PRIORITIES: TaskPriority[] = ['high', 'normal', 'low'];
const TIME_SLOTS: TaskTimeSlot[] = ['Anytime', 'Morning', 'Afternoon', 'Evening'];
const REPEATS: TaskRepeat[] = ['daily', 'weekdays', 'weekly', 'none'];

export interface AddTaskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTask?: Task | null;
}

export function AddTaskSheet({
  open,
  onOpenChange,
  editingTask,
}: AddTaskSheetProps) {
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const onDark = useCSSVariable('--color-on-dark');

  const isEditing = Boolean(editingTask);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isValid },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      icon: 'flower',
      iconTone: 'accent',
      category: 'creative',
      startDate: DATE_PRESETS[0],
      endDate: DATE_PRESETS[0],
      timeSlot: 'Anytime',
      priority: 'normal',
      repeat: 'daily',
      xpReward: 210,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      reset({
        title: editingTask.title,
        icon: editingTask.icon,
        iconTone: editingTask.iconTone,
        category: editingTask.category,
        startDate: editingTask.startDate,
        endDate: editingTask.endDate,
        timeSlot: editingTask.timeSlot,
        priority: editingTask.priority,
        repeat: editingTask.repeat,
        xpReward: editingTask.xpReward,
      });
    } else {
      reset({
        title: '',
        icon: 'flower',
        iconTone: 'accent',
        category: 'creative',
        startDate: DATE_PRESETS[0],
        endDate: DATE_PRESETS[0],
        timeSlot: 'Anytime',
        priority: 'normal',
        repeat: 'daily',
        xpReward: 210,
      });
    }
  }, [editingTask, open, reset]);

  const selectedIcon = watch('icon');
  const selectedPriority = watch('priority');
  const selectedTime = watch('timeSlot');
  const selectedRepeat = watch('repeat');
  const xpReward = watch('xpReward');

  const onSubmit = (values: TaskFormValues) => {
    triggerSuccessHaptic(hapticsEnabled);
    if (editingTask) {
      updateTask(editingTask.id, values);
    } else {
      addTask(values);
    }
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (!editingTask) return;
    triggerLightHaptic(hapticsEnabled);
    deleteTask(editingTask.id);
    onOpenChange(false);
  };

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={['80%', '94%']}
      showSwipeHandle
    >
      <DrawerContent className="bg-create-bg">
        <DrawerHeader>
          <View className="flex-row items-center justify-between">
            <DrawerTitle>
              {isEditing ? 'Edit Quest' : 'Quick Add Quest'}
            </DrawerTitle>
            <View className="flex-row items-center gap-1 rounded-pill bg-surface px-2.5 py-1 border border-border">
              <GoldCoinIcon size={15} />
              <Text className="font-display text-xs text-xp-text">
                +{xpReward}
              </Text>
            </View>
          </View>
          <DrawerDescription>
            {isEditing
              ? 'Update details, reward priority, or remove this quest.'
              : 'Add a daily task validated with Zod and earn bonus coins.'}
          </DrawerDescription>
        </DrawerHeader>

        <View className="px-5 gap-4 pb-2">
          {/* Icon Picker Row */}
          <View className="gap-2">
            <FieldLabel>Quest Icon</FieldLabel>
            <View className="flex-row justify-between gap-2">
              {ICON_PRESETS.map((preset) => {
                const active = selectedIcon === preset.icon;
                return (
                  <Pressable
                    key={preset.icon}
                    onPress={() => {
                      triggerLightHaptic(hapticsEnabled);
                      setValue('icon', preset.icon, { shouldValidate: true });
                      setValue('iconTone', preset.tone, { shouldValidate: true });
                      setValue('category', preset.category, {
                        shouldValidate: true,
                      });
                    }}
                    className={cn(
                      'items-center gap-1 rounded-lg p-1.5 border',
                      active
                        ? 'bg-surface border-border-strong'
                        : 'bg-surface/60 border-transparent'
                    )}
                  >
                    <TaskArtworkIcon
                      icon={preset.icon}
                      tone={preset.tone}
                      size="sm"
                    />
                    <Text className="font-heading text-2xs text-foreground-secondary">
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Validated Title Input */}
          <ControlledInput
            control={control}
            name="title"
            label="Task Title"
            placeholder="Enter new title..."
            multiline
          />

          {/* Priority Chips */}
          <View className="gap-2">
            <FieldLabel>Priority</FieldLabel>
            <View className="flex-row gap-2">
              {PRIORITIES.map((priority) => {
                const active = selectedPriority === priority;
                return (
                  <Pressable
                    key={priority}
                    onPress={() => {
                      triggerLightHaptic(hapticsEnabled);
                      setValue('priority', priority, { shouldValidate: true });
                      setValue('xpReward', getDefaultXpForPriority(priority), {
                        shouldValidate: true,
                      });
                    }}
                    className={cn(
                      'flex-1 items-center rounded-lg py-2.5 border',
                      active
                        ? 'bg-primary border-primary-bevel'
                        : 'bg-surface border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'font-display text-xs',
                        active
                          ? 'text-primary-foreground'
                          : 'text-foreground-secondary'
                      )}
                    >
                      {formatPriorityShort(priority)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Time Slot Selector */}
          <View className="gap-2">
            <FieldLabel>Time</FieldLabel>
            <View className="flex-row flex-wrap gap-2">
              {TIME_SLOTS.map((slot) => {
                const active = selectedTime === slot;
                return (
                  <Pressable
                    key={slot}
                    onPress={() => {
                      triggerLightHaptic(hapticsEnabled);
                      setValue('timeSlot', slot, { shouldValidate: true });
                    }}
                    className={cn(
                      'rounded-pill px-3.5 py-2 border',
                      active
                        ? 'bg-secondary-soft border-secondary'
                        : 'bg-surface border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'font-heading text-xs',
                        active ? 'text-foreground' : 'text-foreground-secondary'
                      )}
                    >
                      {slot}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Repeat Selector */}
          <View className="gap-2">
            <FieldLabel>Repeat</FieldLabel>
            <View className="flex-row flex-wrap gap-2">
              {REPEATS.map((rep) => {
                const active = selectedRepeat === rep;
                return (
                  <Pressable
                    key={rep}
                    onPress={() => {
                      triggerLightHaptic(hapticsEnabled);
                      setValue('repeat', rep, { shouldValidate: true });
                    }}
                    className={cn(
                      'rounded-pill px-3.5 py-2 border',
                      active
                        ? 'bg-info-soft border-info-border'
                        : 'bg-surface border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'font-heading text-xs',
                        active ? 'text-info' : 'text-foreground-secondary'
                      )}
                    >
                      {formatRepeatLabel(rep)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <DrawerFooter>
          <Button
            disabled={!isValid}
            onPress={() => {
              void handleSubmit(onSubmit)();
            }}
            className="w-full"
          >
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>

          {isEditing ? (
            <Button
              variant="destructive"
              size="sm"
              onPress={handleDelete}
              className="w-full"
            >
              <Trash2 size={15} color={String(onDark ?? '')} strokeWidth={2.4} />
              <Text className="font-display text-sm text-on-dark">
                Delete Quest
              </Text>
            </Button>
          ) : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
