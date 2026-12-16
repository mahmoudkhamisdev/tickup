import { DrawerActions } from '@react-navigation/native';
import { useNavigation } from 'expo-router';
import { Award, Flame, Lock, Target } from 'lucide-react-native';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';
import { GoldCoinIcon } from '../../../src/components/gamification/GoldCoinIcon';
import { ProgressRing } from '../../../src/components/gamification/ProgressRing';
import { XPBar } from '../../../src/components/gamification/XPBar';
import { Header } from '../../../src/components/navigation/Header';
import { Badge } from '../../../src/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../../src/components/ui/Card';
import { ProgressBar } from '../../../src/components/ui/ProgressBar';
import { TaskArtworkIcon } from '../../../src/components/ui/TaskArtworkIcon';
import { useTaskStore } from '../../../src/store/useTaskStore';
import { useUserStore } from '../../../src/store/useUserStore';
import { cn } from '../../../src/utils/cn';
import { formatNumber } from '../../../src/utils/formatters';

export default function StatsAndQuestsScreen() {
  const navigation = useNavigation();
  const tasks = useTaskStore((s) => s.tasks);
  const weekStreak = useTaskStore((s) => s.weekStreak);
  const profile = useUserStore((s) => s.profile);
  const badges = useUserStore((s) => s.badges);

  const [accentColor, mutedColor, secondaryColor] = useCSSVariable([
    '--color-accent',
    '--color-muted',
    '--color-secondary',
  ]);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTasks = Math.max(1, tasks.length);
  const completionRate = completedTasks / totalTasks;
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <View className="flex-1 bg-canvas-subtle">
      <Header
        variant="screen"
        title="Quests & Stats"
        onMenuPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: 28,
          gap: 14,
        }}
      >
        {/* Live XP & Level Progress */}
        <XPBar />

        {/* Dual Ring Metrics Row */}
        <View className="flex-row gap-3">
          <Card size="sm" className="flex-1 items-center py-4 gap-2">
            <ProgressRing
              progress={completionRate}
              size={66}
              strokeWidth={7}
              colorVar="--color-secondary"
              trackColorVar="--color-xp-track"
            >
              <Text className="font-black-display text-sm text-foreground">
                {Math.round(completionRate * 100)}%
              </Text>
            </ProgressRing>
            <Text className="font-display text-xs text-foreground">
              Quest Rate
            </Text>
            <Text className="font-body text-2xs text-foreground-secondary">
              {completedTasks} of {totalTasks} done
            </Text>
          </Card>

          <Card size="sm" className="flex-1 items-center py-4 gap-2">
            <ProgressRing
              progress={Math.min(1, profile.streakDays / Math.max(1, profile.bestStreak))}
              size={66}
              strokeWidth={7}
              colorVar="--color-accent"
              trackColorVar="--color-accent-soft"
            >
              <Flame
                size={22}
                color={String(accentColor ?? '')}
                fill={String(accentColor ?? '')}
              />
            </ProgressRing>
            <Text className="font-display text-xs text-foreground">
              {profile.streakDays} Day Streak
            </Text>
            <Text className="font-body text-2xs text-foreground-secondary">
              Best: {profile.bestStreak} days
            </Text>
          </Card>
        </View>

        {/* Weekly Activity Bars */}
        <Card>
          <CardHeader>
            <View className="flex-1">
              <CardTitle>Weekly Momentum</CardTitle>
              <CardDescription>
                Daily quest completion across your current streak week
              </CardDescription>
            </View>
            <Target size={18} color={String(secondaryColor ?? '')} />
          </CardHeader>
          <CardContent>
            <View className="flex-row items-end justify-between h-[116px] pt-3 px-1">
              {weekStreak.map((day) => {
                const ratio =
                  day.totalCount > 0
                    ? Math.min(1, day.completedCount / day.totalCount)
                    : 0;
                const barHeight = Math.max(14, Math.round(ratio * 76));
                return (
                  <View key={day.dayKey} className="items-center gap-1.5 flex-1">
                    <Text className="font-heading text-2xs text-foreground-secondary">
                      {day.completedCount}
                    </Text>
                    <View className="h-[78px] w-6 justify-end rounded-pill bg-surface-muted overflow-hidden p-0.5">
                      <View
                        style={{ height: barHeight }}
                        className={cn(
                          'w-full rounded-pill',
                          day.status === 'missed'
                            ? 'bg-danger'
                            : day.status === 'active'
                              ? 'bg-info'
                              : day.status === 'completed'
                                ? 'bg-success'
                                : 'bg-ring-empty'
                        )}
                      />
                    </View>
                    <Text className="font-body-semibold text-2xs text-foreground-secondary">
                      {day.weekday}
                    </Text>
                  </View>
                );
              })}
            </View>
          </CardContent>
        </Card>

        {/* Achievement Badges Grid */}
        <View className="flex-row items-center justify-between px-1 pt-1">
          <View className="flex-row items-center gap-2">
            <Award size={18} color={String(accentColor ?? '')} />
            <Text className="font-display text-md text-foreground">
              Achievement Badges
            </Text>
          </View>
          <Badge variant="secondary">
            {unlockedCount}/{badges.length} Unlocked
          </Badge>
        </View>

        <View className="flex-row flex-wrap justify-between gap-y-3">
          {badges.map((badge, idx) => (
            <Animated.View
              key={badge.id}
              entering={FadeInDown.delay(idx * 55).springify()}
              className="w-[48.5%]"
            >
              <Card
                size="sm"
                className={cn(
                  'gap-2.5 h-full justify-between',
                  !badge.unlocked && 'opacity-85'
                )}
              >
                <View className="flex-row items-start justify-between">
                  <TaskArtworkIcon
                    icon={badge.icon}
                    tone={badge.tone}
                    size="sm"
                  />
                  {badge.unlocked ? (
                    <Badge variant="low">Earned</Badge>
                  ) : (
                    <View className="h-6 w-6 items-center justify-center rounded-pill bg-surface-muted">
                      <Lock size={12} color={String(mutedColor ?? '')} />
                    </View>
                  )}
                </View>

                <View className="gap-1">
                  <Text className="font-display text-sm text-foreground">
                    {badge.title}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className="font-body text-2xs text-foreground-secondary leading-snug"
                  >
                    {badge.description}
                  </Text>
                </View>

                <View className="gap-1.5">
                  <ProgressBar
                    progress={badge.progress / Math.max(1, badge.target)}
                    heightClassName="h-2"
                  />
                  <View className="flex-row items-center justify-between">
                    <Text className="font-body-semibold text-2xs text-muted">
                      {badge.progress}/{badge.target}
                    </Text>
                    <View className="flex-row items-center gap-0.5">
                      <GoldCoinIcon size={12} />
                      <Text className="font-display text-2xs text-xp-text">
                        +{formatNumber(badge.xpBonus)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
