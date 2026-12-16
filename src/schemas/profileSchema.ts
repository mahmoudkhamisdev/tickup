import { z } from 'zod';

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(40, 'Name must be 40 characters or less'),
  handle: z
    .string()
    .trim()
    .min(2, 'Handle must be at least 2 characters')
    .max(24, 'Handle must be 24 characters or less')
    .regex(/^[a-zA-Z0-9_]+$/, 'Use only letters, numbers, and underscores'),
  mascotName: z
    .string()
    .trim()
    .min(2, 'Give your pup a name (2+ characters)')
    .max(20, 'Mascot name must be 20 characters or less'),
  bio: z.string().trim().max(120, 'Bio must be 120 characters or less'),
});

export const goalSettingsSchema = z.object({
  dailyTaskGoal: z
    .string()
    .trim()
    .refine((val) => /^\d+$/.test(val), 'Enter a whole number')
    .transform((val) => Number(val))
    .refine((n) => n >= 1 && n <= 25, 'Choose between 1 and 25 tasks per day'),
  dailyXpGoal: z
    .string()
    .trim()
    .refine((val) => /^\d+$/.test(val), 'Enter a whole number')
    .transform((val) => Number(val))
    .refine((n) => n >= 100 && n <= 10000, 'Choose between 100 and 10,000 XP'),
  focusMinutes: z
    .string()
    .trim()
    .refine((val) => /^\d+$/.test(val), 'Enter a whole number')
    .transform((val) => Number(val))
    .refine((n) => n >= 5 && n <= 90, 'Focus timer must be 5 to 90 minutes'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type GoalSettingsFormInput = z.input<typeof goalSettingsSchema>;
export type GoalSettingsFormOutput = z.output<typeof goalSettingsSchema>;
