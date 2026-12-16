import type { TaskPriority, TaskRepeat } from '../types';

export function formatPriorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case 'high':
      return 'High Priority';
    case 'normal':
      return 'Normal Priority';
    case 'low':
      return 'Low Priority';
  }
}

export function formatPriorityShort(priority: TaskPriority): string {
  switch (priority) {
    case 'high':
      return 'High';
    case 'normal':
      return 'Normal';
    case 'low':
      return 'Low';
  }
}

export function formatRepeatLabel(repeat: TaskRepeat): string {
  switch (repeat) {
    case 'none':
      return 'One-time';
    case 'daily':
      return 'Daily';
    case 'weekdays':
      return 'Weekdays';
    case 'weekly':
      return 'Weekly';
  }
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatTodayHeading(): string {
  return 'Today, May 11';
}
