import { Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { useUserStore } from '../../store/useUserStore';
import type { Task } from '../../types';
import { cn } from '../../utils/cn';
import { formatPriorityLabel } from '../../utils/formatters';
import { triggerLightHaptic, triggerMediumHaptic } from '../../utils/haptics';
import { GoldCoinIcon } from '../gamification/GoldCoinIcon';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { TaskArtworkIcon } from '../ui/TaskArtworkIcon';

export interface TaskCardProps {
  task: Task;
  index?: number;
  onToggle: (task: Task) => void;
  onPress: (task: Task) => void;
}

export function TaskCard({
  task,
  onToggle,
  onPress,
}: TaskCardProps) {
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const [checkIdleIcon, onDark] = useCSSVariable([
    '--color-check-idle-icon',
    '--color-on-dark',
  ]);

  const handleToggle = () => {
    triggerMediumHaptic(hapticsEnabled);
    onToggle(task);
  };

  return (
    <Pressable
      onPress={() => {
        triggerLightHaptic(hapticsEnabled);
        onPress(task);
      }}
      accessibilityRole="button"
      accessibilityLabel={`Edit task ${task.title}`}
    >
      <Card
        size="sm"
        className={cn(
          'rounded-xl px-3 py-2.5',
          task.completed && 'opacity-75'
        )}
      >
        <View className="flex-row items-center gap-3">
          {/* Left Rounded Pastel Artwork Tile */}
          <TaskArtworkIcon
            icon={task.icon}
            tone={task.iconTone}
            size="md"
            className="h-11 w-11 rounded-md"
          />

          {/* Middle Priority Pill + Gold Coin Reward + Task Title */}
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <Badge variant={task.priority}>
                {formatPriorityLabel(task.priority)}
              </Badge>

              <View className="flex-row items-center gap-1">
                <GoldCoinIcon size={14} />
                <Text className="font-display text-xs text-xp-text">
                  {task.xpReward}
                </Text>
              </View>
            </View>

            <Text
              numberOfLines={1}
              className={cn(
                'font-display text-sm text-foreground',
                task.completed && 'line-through text-foreground-secondary'
              )}
            >
              {task.title}
            </Text>
          </View>

          {/* Right Tactile Rounded-Square Check Button */}
          <Pressable
            onPress={handleToggle}
            hitSlop={8}
            accessibilityRole="checkbox"
            accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
            accessibilityState={{ checked: task.completed }}
            className={cn(
              'h-10 w-10 items-center justify-center rounded-md border border-b-[2px]',
              task.completed
                ? 'bg-success border-success'
                : 'bg-check-idle-bg border-check-idle-border'
            )}
          >
            <Check
              size={18}
              color={String(task.completed ? onDark : checkIdleIcon)}
              strokeWidth={3}
            />
          </Pressable>
        </View>
      </Card>
    </Pressable>
  );
}
