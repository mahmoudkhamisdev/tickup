import { ChevronDown, ChevronUp, Plus, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import type { Task } from '../../types';
import { Button } from '../ui/Button';
import {
  Empty,
  EmptyAction,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '../ui/Empty';
import { TaskCard } from './TaskCard';

export interface TaskListProps {
  tasks: Task[];
  onToggleTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onAddTask: () => void;
}

export function TaskList({
  tasks,
  onToggleTask,
  onEditTask,
  onAddTask,
}: TaskListProps) {
  const [showCompleted, setShowCompleted] = useState(false);
  const [accentColor, fgSecondary, primaryFg] = useCSSVariable([
    '--color-accent',
    '--color-foreground-secondary',
    '--color-primary-foreground',
  ]);

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  if (tasks.length === 0) {
    return (
      <Empty className="mt-1">
        <EmptyIcon>
          <Sparkles size={26} color={String(accentColor ?? '')} />
        </EmptyIcon>
        <EmptyTitle>No quests scheduled yet</EmptyTitle>
        <EmptyDescription>
          Mochi’s garden is peaceful! Add a daily task to earn +210 coins and
          keep your streak shining.
        </EmptyDescription>
        <EmptyAction>
          <Button onPress={onAddTask} size="sm" className="w-full">
            <Plus size={16} color={String(primaryFg ?? '')} strokeWidth={2.8} />
            <Text className="font-display text-sm text-primary-foreground">
              Create New Task
            </Text>
          </Button>
        </EmptyAction>
      </Empty>
    );
  }

  return (
    <View className="gap-2.5">
      {activeTasks.length > 0 ? (
        <View className="gap-2.5">
          {activeTasks.map((task, idx) => (
            <TaskCard
              key={task.id}
              task={task}
              index={idx}
              onToggle={onToggleTask}
              onPress={onEditTask}
            />
          ))}
        </View>
      ) : (
        <Empty className="py-5">
          <EmptyIcon className="h-11 w-11">
            <Sparkles size={22} color={String(accentColor ?? '')} />
          </EmptyIcon>
          <EmptyTitle>All quests finished for this view!</EmptyTitle>
          <EmptyDescription>
            Amazing momentum — add another quest or review your completed wins
            below.
          </EmptyDescription>
        </Empty>
      )}

      {completedTasks.length > 0 ? (
        <View className="mt-1 gap-2">
          <Pressable
            onPress={() => setShowCompleted((prev) => !prev)}
            accessibilityRole="button"
            className="flex-row items-center justify-between rounded-lg bg-surface/75 px-3.5 py-2.5 border border-border/60"
          >
            <Text className="font-heading text-xs text-foreground-secondary">
              Completed today ({completedTasks.length})
            </Text>
            {showCompleted ? (
              <ChevronUp size={16} color={String(fgSecondary ?? '')} />
            ) : (
              <ChevronDown size={16} color={String(fgSecondary ?? '')} />
            )}
          </Pressable>

          {showCompleted ? (
            <View className="gap-2">
              {completedTasks.map((task, idx) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={idx}
                  onToggle={onToggleTask}
                  onPress={onEditTask}
                />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
