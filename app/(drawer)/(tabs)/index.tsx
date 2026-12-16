import { DrawerActions } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useNavigation } from 'expo-router';
import { Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';
import { MascotHabitat } from '../../../src/components/gamification/MascotHabitat';
import { StreakCounter } from '../../../src/components/gamification/StreakCounter';
import { Header } from '../../../src/components/navigation/Header';
import { AddTaskSheet } from '../../../src/components/tasks/AddTaskSheet';
import { CategoryFilter } from '../../../src/components/tasks/CategoryFilter';
import { TaskList } from '../../../src/components/tasks/TaskList';
import { Avatar, AvatarImage } from '../../../src/components/ui/Avatar';
import { Button } from '../../../src/components/ui/Button';
import { Card } from '../../../src/components/ui/Card';
import { ProgressBar } from '../../../src/components/ui/ProgressBar';
import { useTaskStore } from '../../../src/store/useTaskStore';
import { useUserStore } from '../../../src/store/useUserStore';
import type { Task } from '../../../src/types';
import { triggerLightHaptic } from '../../../src/utils/haptics';

const MASCOT_AVATAR = require('../../../assets/images/mascot-avatar.jpg');

export default function HomeDashboardScreen() {
  const navigation = useNavigation();
  const tasks = useTaskStore((s) => s.tasks);
  const weekStreak = useTaskStore((s) => s.weekStreak);
  const selectedDayKey = useTaskStore((s) => s.selectedDayKey);
  const filterPriority = useTaskStore((s) => s.filterPriority);
  const toggleTaskCompletion = useTaskStore((s) => s.toggleTaskCompletion);

  const hapticsEnabled = useUserStore((s) => s.profile.hapticsEnabled);
  const setCoachDrawerOpen = useUserStore((s) => s.setCoachDrawerOpen);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [gradStart, gradMid, gradEnd, primaryFg] = useCSSVariable([
    '--color-home-gradient-start',
    '--color-home-gradient-mid',
    '--color-home-gradient-end',
    '--color-primary-foreground',
  ]);

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.dayKey === selectedDayKey),
    [tasks, selectedDayKey]
  );

  const filteredTasks = useMemo(() => {
    if (filterPriority === 'all') return dayTasks;
    return dayTasks.filter((t) => t.priority === filterPriority);
  }, [dayTasks, filterPriority]);

  const completedCount = useMemo(
    () => dayTasks.filter((t) => t.completed).length,
    [dayTasks]
  );

  const totalCount = dayTasks.length;
  const completionRatio = totalCount > 0 ? completedCount / totalCount : 0;
  const completionPct = Math.round(completionRatio * 100);

  const selectedDayMeta = useMemo(
    () => weekStreak.find((d) => d.dayKey === selectedDayKey),
    [weekStreak, selectedDayKey]
  );

  const handleToggleTask = (task: Task) => {
    const celebration = toggleTaskCompletion(task.id);
    if (celebration) {
      router.push('/celebration');
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setSheetOpen(true);
  };

  const handleQuickAdd = () => {
    triggerLightHaptic(hapticsEnabled);
    router.push('/create-task');
  };

  return (
    <View className="flex-1 bg-background">
      <LinearGradient
        colors={[
          String(gradStart ?? ''),
          String(gradMid ?? ''),
          String(gradEnd ?? ''),
        ]}
        locations={[0, 0.55, 1]}
        style={{ flex: 1 }}
      >
        {/* Top Overlay Navigation Buttons matching Dribbble Screen 1 */}
        <Header
          variant="home-overlay"
          onMenuPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          onNotificationsPress={() => router.push('/notifications')}
          onProfilePress={() => router.push('/(drawer)/(tabs)/profile')}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 28 }}
        >
          {/* Top 3D Mascot Cottage Garden Habitat */}
          <MascotHabitat
            height={284}
            onOpenCoach={() => setCoachDrawerOpen(true)}
          />

          {/* Main Dashboard Body Overlapping the Garden Seam */}
          <View className="px-[18px] -mt-11 gap-3.5">
            {/* Overlapping White Progress Summary Card ("6 of 8 task Finished | 80%") */}
            <Animated.View entering={FadeInDown.delay(60).springify().damping(18)}>
              <Card size="sm" className="rounded-xl px-3.5 py-3">
                <View className="flex-row items-center gap-3">
                  <Avatar size="md" shape="rounded">
                    <AvatarImage source={MASCOT_AVATAR} />
                  </Avatar>

                  <View className="flex-1 gap-2">
                    <Text className="font-body-semibold text-sm text-foreground">
                      {completedCount} of{' '}
                      <Text className="font-black-display text-foreground">
                        {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
                      </Text>{' '}
                      Finished
                    </Text>
                    <ProgressBar
                      progress={completionRatio}
                      heightClassName="h-2.5"
                    />
                  </View>

                  <Text className="font-black-display text-xl text-foreground pl-1">
                    {completionPct}%
                  </Text>
                </View>
              </Card>
            </Animated.View>

            {/* Bold White Date Header ("Today, May 11") + Quick Add Pill */}
            <Animated.View
              entering={FadeInDown.delay(120).springify().damping(18)}
              className="flex-row items-center justify-between pt-0.5"
            >
              <Text className="font-black-display text-xl text-on-hero tracking-tight">
                {selectedDayMeta?.fullDateLabel ?? 'Today, May 11'}
              </Text>

              <Pressable
                onPress={handleQuickAdd}
                accessibilityRole="button"
                accessibilityLabel="Create new task"
                className="flex-row items-center gap-1 rounded-pill bg-primary-bright px-3 py-1.5 border-b-[2px] border-primary-bevel"
              >
                <Plus
                  size={14}
                  color={String(primaryFg ?? '')}
                  strokeWidth={3}
                />
                <Text className="font-display text-xs text-primary-foreground">
                  New
                </Text>
              </Pressable>
            </Animated.View>

            {/* Weekly Streak Strip (26 Sat ✓ · 27 Sun ✓ · 28 Mon × · 29 Tue ring ...) */}
            <Animated.View entering={FadeInDown.delay(170).springify().damping(18)}>
              <StreakCounter variant="weekly" />
            </Animated.View>

            {/* Priority Filter Pills */}
            <CategoryFilter />

            {/* Task Cards Stack (Water Bottle · Open Book · Desk Setup + Completed) */}
            <TaskList
              tasks={filteredTasks}
              onToggleTask={handleToggleTask}
              onEditTask={handleEditTask}
              onAddTask={handleQuickAdd}
            />

            {/* Dribbble Signature Golden-Yellow Tactile "Start Focused" Primary CTA */}
            <Animated.View
              entering={FadeInDown.delay(280).springify().damping(18)}
              className="pt-1"
            >
              <Button
                size="lg"
                onPress={() => router.push('/(drawer)/(tabs)/focus')}
                className="w-full"
              >
                Start Focused
              </Button>
            </Animated.View>
          </View>
        </ScrollView>

        {/* Edit / Quick Add Bottom Sheet (shadcn Drawer + React Hook Form + Zod) */}
        <AddTaskSheet
          open={sheetOpen}
          onOpenChange={(next) => {
            setSheetOpen(next);
            if (!next) setEditingTask(null);
          }}
          editingTask={editingTask}
        />
      </LinearGradient>
    </View>
  );
}
