import { DrawerActions } from '@react-navigation/native';
import { router, useNavigation } from 'expo-router';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { GoldCoinIcon } from '../../../src/components/gamification/GoldCoinIcon';
import { ProgressRing } from '../../../src/components/gamification/ProgressRing';
import { StreakCounter } from '../../../src/components/gamification/StreakCounter';
import { Header } from '../../../src/components/navigation/Header';
import { Badge } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../../src/components/ui/Card';
import { TaskArtworkIcon } from '../../../src/components/ui/TaskArtworkIcon';
import { useTaskStore } from '../../../src/store/useTaskStore';
import { useUserStore } from '../../../src/store/useUserStore';
import { cn } from '../../../src/utils/cn';
import { formatTimer } from '../../../src/utils/formatters';
import {
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSuccessHaptic,
} from '../../../src/utils/haptics';
import { calculateFocusReward } from '../../../src/utils/xpCalculator';

const MASCOT_AVATAR = require('../../../assets/images/mascot-avatar.jpg');
const PRESET_MINUTES = [15, 25, 45] as const;

export default function FocusScreen() {
  const navigation = useNavigation();
  const tasks = useTaskStore((s) => s.tasks);
  const triggerCelebration = useTaskStore((s) => s.triggerCelebration);
  const defaultMinutes = useUserStore((s) => s.profile.focusMinutes);
  const mascotName = useUserStore((s) => s.profile.mascotName);
  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const recordFocusSession = useUserStore((s) => s.recordFocusSession);

  const pendingTasks = useMemo(
    () => tasks.filter((t) => !t.completed),
    [tasks]
  );

  const [selectedMinutes, setSelectedMinutes] = useState<number>(defaultMinutes);
  const [secondsLeft, setSecondsLeft] = useState<number>(defaultMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    pendingTasks[0]?.id ?? null
  );

  const [primaryFg, fgColor, accentColor] = useCSSVariable([
    '--color-primary-foreground',
    '--color-foreground',
    '--color-accent',
  ]);

  useEffect(() => {
    if (!isRunning) {
      setSelectedMinutes(defaultMinutes);
      setSecondsLeft(defaultMinutes * 60);
    }
  }, [defaultMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const totalSeconds = selectedMinutes * 60;
  const elapsedProgress =
    totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;
  const rewardXp = calculateFocusReward(selectedMinutes);
  const activeTask =
    pendingTasks.find((t) => t.id === selectedTaskId) ?? pendingTasks[0];

  const handleSelectPreset = (mins: number) => {
    triggerLightHaptic(hapticsEnabled);
    setIsRunning(false);
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleCompleteSprint = () => {
    setIsRunning(false);
    triggerSuccessHaptic(hapticsEnabled);
    const outcome = recordFocusSession(selectedMinutes, rewardXp);
    triggerCelebration({
      taskTitle: activeTask
        ? `${selectedMinutes}m Focus: ${activeTask.title}`
        : `${selectedMinutes}-Minute Deep Focus Sprint`,
      xpEarned: rewardXp,
      leveledUp: outcome.leveledUp,
      newLevel: outcome.newLevel,
      streakCount: outcome.streakDays,
    });
    setSecondsLeft(selectedMinutes * 60);
    router.push('/celebration');
  };

  return (
    <View className="flex-1 bg-canvas-subtle">
      <Header
        variant="screen"
        title="Focus Mode"
        onMenuPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        rightSlot={<StreakCounter variant="pill" />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: 28,
          gap: 14,
        }}
      >
        {/* Focus Ring Hero Card */}
        <Card className="items-center py-6 px-5 gap-5">
          <View className="flex-row items-center gap-2">
            <Badge variant="xp">
              <GoldCoinIcon size={13} />
              <Text className="font-display text-2xs text-xp-text">
                +{rewardXp} Focus Bonus
              </Text>
            </Badge>
            <Badge variant={isRunning ? 'low' : 'secondary'}>
              {isRunning ? `${mascotName} is cheering!` : 'Ready to focus'}
            </Badge>
          </View>

          <ProgressRing
            progress={Math.max(0.06, elapsedProgress)}
            size={218}
            strokeWidth={13}
            colorVar="--color-secondary"
            trackColorVar="--color-xp-track"
          >
            <View className="items-center gap-2">
              <View className="h-16 w-16 overflow-hidden rounded-pill border-2 border-primary">
                <Image
                  source={MASCOT_AVATAR}
                  resizeMode="cover"
                  className="h-full w-full"
                />
              </View>
              <Text className="font-black-display text-4xl text-foreground tracking-tight">
                {formatTimer(secondsLeft)}
              </Text>
              <Text className="font-body-semibold text-xs text-foreground-secondary">
                {selectedMinutes} min session
              </Text>
            </View>
          </ProgressRing>

          {/* Duration Preset Pills */}
          <View className="flex-row gap-2.5 w-full">
            {PRESET_MINUTES.map((mins) => {
              const active = selectedMinutes === mins;
              return (
                <Pressable
                  key={mins}
                  onPress={() => handleSelectPreset(mins)}
                  className={cn(
                    'flex-1 items-center rounded-lg py-2.5 border',
                    active
                      ? 'bg-primary border-primary-bevel'
                      : 'bg-surface-muted border-border'
                  )}
                >
                  <Text
                    className={cn(
                      'font-display text-sm',
                      active
                        ? 'text-primary-foreground'
                        : 'text-foreground-secondary'
                    )}
                  >
                    {mins}m
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Primary Timer Controls */}
          <View className="flex-row items-center gap-3 w-full">
            <Button
              variant="outline"
              size="icon"
              onPress={() => {
                triggerLightHaptic(hapticsEnabled);
                setIsRunning(false);
                setSecondsLeft(selectedMinutes * 60);
              }}
              accessibilityLabel="Reset focus timer"
              className="h-[52px] w-[52px] rounded-xl"
            >
              <RotateCcw size={20} color={String(fgColor ?? '')} strokeWidth={2.4} />
            </Button>

            <Button
              size="lg"
              onPress={() => {
                triggerMediumHaptic(hapticsEnabled);
                setIsRunning((prev) => !prev);
              }}
              className="flex-1"
            >
              {isRunning ? (
                <Pause size={19} color={String(primaryFg ?? '')} strokeWidth={2.6} />
              ) : (
                <Play size={19} color={String(primaryFg ?? '')} strokeWidth={2.6} />
              )}
              <Text className="font-display text-base text-primary-foreground">
                {isRunning ? 'Pause Sprint' : 'Start Focused'}
              </Text>
            </Button>
          </View>

          <Button
            variant="secondary"
            size="sm"
            onPress={handleCompleteSprint}
            className="w-full"
          >
            <CheckCircle2 size={16} color={String(fgColor ?? '')} strokeWidth={2.4} />
            <Text className="font-display text-xs text-foreground">
              Finish Sprint & Claim +{rewardXp} Coins
            </Text>
          </Button>
        </Card>

        {/* Linked Quest Selector */}
        <Card>
          <CardHeader>
            <View className="flex-1">
              <CardTitle>Focus Quest</CardTitle>
              <CardDescription>
                Pick which active task you are working on right now
              </CardDescription>
            </View>
            <Sparkles size={18} color={String(accentColor ?? '')} />
          </CardHeader>
          <CardContent>
            {pendingTasks.slice(0, 4).map((task) => {
              const selected = activeTask?.id === task.id;
              return (
                <Pressable
                  key={task.id}
                  onPress={() => {
                    triggerLightHaptic(hapticsEnabled);
                    setSelectedTaskId(task.id);
                  }}
                  className={cn(
                    'flex-row items-center gap-3 rounded-lg p-2.5 border',
                    selected
                      ? 'bg-primary-highlight/70 border-border-strong'
                      : 'bg-surface-muted/60 border-border-subtle'
                  )}
                >
                  <TaskArtworkIcon
                    icon={task.icon}
                    tone={task.iconTone}
                    size="sm"
                  />
                  <Text
                    numberOfLines={1}
                    className="flex-1 font-display text-xs text-foreground"
                  >
                    {task.title}
                  </Text>
                  <Badge variant={task.priority}>+{task.xpReward}</Badge>
                </Pressable>
              );
            })}
          </CardContent>
        </Card>
      </ScrollView>
    </View>
  );
}
