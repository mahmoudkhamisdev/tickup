import { Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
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

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface TaskCardProps {
  task: Task;
  index?: number;
  onToggle: (task: Task) => void;
  onPress: (task: Task) => void;
}

export function TaskCard({
  task,
  index = 0,
  onToggle,
  onPress,
}: TaskCardProps) {
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const [checkIdleIcon, onDark] = useCSSVariable([
    '--color-check-idle-icon',
    '--color-on-dark',
  ]);

  const checkScale = useSharedValue(1);
  const cardScale = useSharedValue(1);

  const checkAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const handleToggle = () => {
    triggerMediumHaptic(hapticsEnabled);
    checkScale.value = withSequence(
      withSpring(0.82, { damping: 12, stiffness: 360 }),
      withSpring(1.14, { damping: 10, stiffness: 280 }),
      withSpring(1, { damping: 14, stiffness: 260 })
    );
    onToggle(task);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 75).springify().damping(18).stiffness(180)}
      style={cardAnimStyle}
    >
      <Pressable
        onPress={() => {
          triggerLightHaptic(hapticsEnabled);
          onPress(task);
        }}
        onPressIn={() => {
          cardScale.value = withSpring(0.985, { damping: 18, stiffness: 320 });
        }}
        onPressOut={() => {
          cardScale.value = withSpring(1, { damping: 16, stiffness: 280 });
        }}
        accessibilityRole="button"
        accessibilityLabel={`Edit task ${task.title}`}
      >
        <Card
          size="sm"
          className={cn(
            'rounded-xl px-3 py-3',
            task.completed && 'opacity-75'
          )}
        >
          <View className="flex-row items-center gap-3">
            {/* Left Rounded Pastel Artwork Tile */}
            <TaskArtworkIcon icon={task.icon} tone={task.iconTone} size="md" />

            {/* Middle Priority Pill + Gold Coin Reward + Task Title */}
            <View className="flex-1 gap-1.5">
              <View className="flex-row items-center gap-2 flex-wrap">
                <Badge variant={task.priority}>
                  {formatPriorityLabel(task.priority)}
                </Badge>

                <View className="flex-row items-center gap-1">
                  <GoldCoinIcon size={15} />
                  <Text className="font-display text-xs text-xp-text">
                    {task.xpReward}
                  </Text>
                </View>
              </View>

              <Text
                numberOfLines={2}
                className={cn(
                  'font-display text-sm text-foreground leading-snug',
                  task.completed && 'line-through text-foreground-secondary'
                )}
              >
                {task.title}
              </Text>
            </View>

            {/* Right Tactile Rounded-Square Check Button */}
            <AnimatedPressable
              style={checkAnimStyle}
              onPress={handleToggle}
              hitSlop={8}
              accessibilityRole="checkbox"
              accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
              accessibilityState={{ checked: task.completed }}
              className={cn(
                'h-[42px] w-[42px] items-center justify-center rounded-md border',
                task.completed
                  ? 'bg-success border-success'
                  : 'bg-check-idle-bg border-check-idle-border'
              )}
            >
              <Check
                size={20}
                color={String(task.completed ? onDark : checkIdleIcon)}
                strokeWidth={3}
              />
            </AnimatedPressable>
          </View>
        </Card>
      </Pressable>
    </Animated.View>
  );
}
