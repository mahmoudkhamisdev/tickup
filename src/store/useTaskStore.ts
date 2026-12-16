import { create } from 'zustand';
import {
  ACTIVE_DAY_KEY,
  INITIAL_TASKS,
  INITIAL_WEEK_STREAK,
} from '../data/mockTasks';
import type {
  CelebrationPayload,
  StreakDay,
  Task,
  TaskFilterCategory,
  TaskFilterPriority,
  TaskFormValues,
} from '../types';
import { useUserStore } from './useUserStore';

interface TaskState {
  tasks: Task[];
  weekStreak: StreakDay[];
  selectedDayKey: string;
  filterCategory: TaskFilterCategory;
  filterPriority: TaskFilterPriority;
  searchQuery: string;
  editingTaskId: string | null;
  activeCelebration: CelebrationPayload | null;

  // Actions
  setSelectedDay: (dayKey: string) => void;
  setFilterCategory: (category: TaskFilterCategory) => void;
  setFilterPriority: (priority: TaskFilterPriority) => void;
  setSearchQuery: (query: string) => void;
  setEditingTaskId: (id: string | null) => void;
  clearCelebration: () => void;
  triggerCelebration: (payload: CelebrationPayload) => void;

  addTask: (values: TaskFormValues, dayKey?: string) => Task;
  updateTask: (id: string, values: TaskFormValues) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompletion: (id: string) => CelebrationPayload | null;
}

function recomputeStreakForDay(
  weekStreak: StreakDay[],
  tasks: Task[],
  dayKey: string
): StreakDay[] {
  const dayTasks = tasks.filter((t) => t.dayKey === dayKey);
  const completedCount = dayTasks.filter((t) => t.completed).length;
  const totalCount = dayTasks.length;

  return weekStreak.map((day) => {
    if (day.dayKey !== dayKey) return day;
    const isAllDone = totalCount > 0 && completedCount === totalCount;
    return {
      ...day,
      completedCount,
      totalCount,
      status:
        day.dayKey === ACTIVE_DAY_KEY
          ? 'active'
          : isAllDone
            ? 'completed'
            : day.status,
    };
  });
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: INITIAL_TASKS,
  weekStreak: INITIAL_WEEK_STREAK,
  selectedDayKey: ACTIVE_DAY_KEY,
  filterCategory: 'all',
  filterPriority: 'all',
  searchQuery: '',
  editingTaskId: null,
  activeCelebration: null,

  setSelectedDay: (dayKey) => set({ selectedDayKey: dayKey }),
  setFilterCategory: (category) => set({ filterCategory: category }),
  setFilterPriority: (priority) => set({ filterPriority: priority }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setEditingTaskId: (id) => set({ editingTaskId: id }),
  clearCelebration: () => set({ activeCelebration: null }),
  triggerCelebration: (payload) => set({ activeCelebration: payload }),

  addTask: (values, dayKey) => {
    const targetDay = dayKey ?? get().selectedDayKey;
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: values.title.trim(),
      priority: values.priority,
      xpReward: values.xpReward,
      completed: false,
      icon: values.icon,
      iconTone: values.iconTone,
      category: values.category,
      startDate: values.startDate,
      endDate: values.endDate,
      timeSlot: values.timeSlot,
      repeat: values.repeat,
      dayKey: targetDay,
      createdAt: new Date().toISOString(),
    };

    set((state) => {
      const nextTasks = [newTask, ...state.tasks];
      return {
        tasks: nextTasks,
        weekStreak: recomputeStreakForDay(state.weekStreak, nextTasks, targetDay),
      };
    });

    return newTask;
  },

  updateTask: (id, values) => {
    set((state) => {
      const nextTasks = state.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              title: values.title.trim(),
              priority: values.priority,
              xpReward: values.xpReward,
              icon: values.icon,
              iconTone: values.iconTone,
              category: values.category,
              startDate: values.startDate,
              endDate: values.endDate,
              timeSlot: values.timeSlot,
              repeat: values.repeat,
            }
          : task
      );
      return { tasks: nextTasks, editingTaskId: null };
    });
  },

  deleteTask: (id) => {
    set((state) => {
      const target = state.tasks.find((t) => t.id === id);
      const nextTasks = state.tasks.filter((t) => t.id !== id);
      return {
        tasks: nextTasks,
        editingTaskId: state.editingTaskId === id ? null : state.editingTaskId,
        weekStreak: target
          ? recomputeStreakForDay(state.weekStreak, nextTasks, target.dayKey)
          : state.weekStreak,
      };
    });
  },

  toggleTaskCompletion: (id) => {
    const target = get().tasks.find((t) => t.id === id);
    if (!target) return null;

    const willComplete = !target.completed;
    const nextTasks = get().tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            completed: willComplete,
            completedAt: willComplete ? new Date().toISOString() : undefined,
          }
        : task
    );

    const nextWeekStreak = recomputeStreakForDay(
      get().weekStreak,
      nextTasks,
      target.dayKey
    );

    const userStore = useUserStore.getState();

    if (willComplete) {
      const rewardResult = userStore.awardReward(
        target.xpReward,
        target.title,
        target.category
      );
      const celebration: CelebrationPayload = {
        taskTitle: target.title,
        xpEarned: target.xpReward,
        leveledUp: rewardResult.leveledUp,
        newLevel: rewardResult.newLevel,
        streakCount: rewardResult.streakDays,
      };
      set({
        tasks: nextTasks,
        weekStreak: nextWeekStreak,
        activeCelebration: celebration,
      });
      return celebration;
    } else {
      userStore.revokeReward(target.xpReward);
      set({
        tasks: nextTasks,
        weekStreak: nextWeekStreak,
      });
      return null;
    }
  },
}));
