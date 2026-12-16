import { z } from 'zod';

export const taskPrioritySchema = z.enum(['high', 'normal', 'low']);

export const taskIconSchema = z.enum([
  'water',
  'book',
  'desk',
  'flower',
  'workout',
  'meditate',
  'code',
  'music',
]);

export const taskIconToneSchema = z.enum([
  'sky',
  'lavender',
  'mint',
  'peach',
  'rose',
  'accent',
]);

export const taskCategorySchema = z.enum([
  'wellness',
  'learning',
  'workspace',
  'creative',
]);

export const taskTimeSlotSchema = z.enum([
  'Anytime',
  'Morning',
  'Afternoon',
  'Evening',
]);

export const taskRepeatSchema = z.enum(['none', 'daily', 'weekdays', 'weekly']);

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Enter a task title (at least 2 characters)')
    .max(80, 'Keep the title concise (under 80 characters)'),
  icon: taskIconSchema,
  iconTone: taskIconToneSchema,
  category: taskCategorySchema,
  startDate: z.string().min(1, 'Select a start date'),
  endDate: z.string().min(1, 'Select an end date'),
  timeSlot: taskTimeSlotSchema,
  priority: taskPrioritySchema,
  repeat: taskRepeatSchema,
  xpReward: z
    .number()
    .int()
    .min(50, 'Reward must be at least 50 coins')
    .max(1000, 'Reward cannot exceed 1,000 coins'),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;
export type TaskIconKey = z.infer<typeof taskIconSchema>;
export type TaskIconTone = z.infer<typeof taskIconToneSchema>;
export type TaskCategory = z.infer<typeof taskCategorySchema>;
export type TaskTimeSlot = z.infer<typeof taskTimeSlotSchema>;
export type TaskRepeat = z.infer<typeof taskRepeatSchema>;
