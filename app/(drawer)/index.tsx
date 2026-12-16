import { DrawerActions } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useNavigation } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { MascotHabitat } from '../../src/components/gamification/MascotHabitat';
import { StreakCounter } from '../../src/components/gamification/StreakCounter';
import { Header } from '../../src/components/navigation/Header';
import { AddTaskSheet } from '../../src/components/tasks/AddTaskSheet';
import { TaskCard } from '../../src/components/tasks/TaskCard';
import { Avatar, AvatarImage } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { useTaskStore } from '../../src/store/useTaskStore';
import { useUserStore } from '../../src/store/useUserStore';
import type { Task } from '../../src/types';

const MASCOT_AVATAR = require('../../assets/images/mascot-avatar.jpg');

export default function HomeDashboardScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const tasks = useTaskStore((s) => s.tasks);
  const weekStreak = useTaskStore((s) => s.weekStreak);
  const selectedDayKey = useTaskStore((s) => s.selectedDayKey);
  const toggleTaskCompletion = useTaskStore((s) => s.toggleTaskCompletion);

  const setCoachDrawerOpen = useUserStore((s) => s.setCoachDrawerOpen);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [gradStart, gradMid, gradEnd] = useCSSVariable([
    '--color-home-gradient-start',
    '--color-home-gradient-mid',
    '--color-home-gradient-end',
  ]);

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.dayKey === selectedDayKey),
    [tasks, selectedDayKey]
  );

  const activeTasks = useMemo(
    () => dayTasks.filter((t) => !t.completed),
    [dayTasks]
  );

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
        {/* Top Overlay Navigation Buttons matching reference image 1:1 */}
        <Header
          variant="home-overlay"
          onMenuPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          onNotificationsPress={() => setCoachDrawerOpen(true)}
          onProfilePress={() => router.push('/create-task')}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: Math.max(insets.bottom + 18, 22),
          }}
        >
          {/* Top Looping 3D Mascot Garden Video Hero */}
          <MascotHabitat
            height={252}
            onOpenCoach={() => setCoachDrawerOpen(true)}
          />

          {/* Main Dashboard Body Overlapping the Garden Seam */}
          <View className="flex-1 px-4 -mt-9 gap-3">
            {/* Overlapping White Progress Summary Card ("5 of 8 task Finished | 63%") */}
            <Card size="sm" className="rounded-xl px-3 py-2.5">
              <View className="flex-row items-center gap-3">
                <Avatar size="md" shape="rounded" className="h-11 w-11">
                  <AvatarImage source={MASCOT_AVATAR} />
                </Avatar>

                <View className="flex-1 gap-1.5">
                  <Text className="font-body-semibold text-sm text-foreground">
                    {completedCount} of{' '}
                    <Text className="font-black-display text-foreground">
                      {totalCount} task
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

            {/* Bold White Date Header ("Today, May 11") — clean, no extra pills */}
            <Text className="font-black-display text-xl text-on-hero tracking-tight px-0.5 pt-0.5">
              {selectedDayMeta?.fullDateLabel ?? 'Today, May 11'}
            </Text>

            {/* Weekly Streak Strip */}
            <StreakCounter variant="weekly" />

            {/* Task Cards Stack — matches the exact 3 white cards in reference image */}
            <View className="gap-2.5">
              {activeTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onPress={handleEditTask}
                />
              ))}
            </View>

            {/* Bottom Golden-Yellow Tactile "Start Focused" Primary CTA */}
            <View className="mt-auto pt-2">
              <Button
                size="lg"
                onPress={() => router.push('/create-task')}
                className="w-full"
              >
                Start Focused
              </Button>
            </View>
          </View>
        </ScrollView>

        {/* Edit Task Bottom Sheet */}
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
