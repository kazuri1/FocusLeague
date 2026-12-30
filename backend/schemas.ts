import { z } from 'zod';

const id = z.string().min(1).max(64);
const date = z.iso.date('must be a date like 2026-01-31');
const count = z.int().min(0).max(999);

export const idParam = z.object({ id });

export const newProject = z.object({
  name: z.string().trim().min(1, 'is required').max(200),
  description: z.string().trim().max(2000).nullish(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'must be a hex color'),
});

export const newTask = z.object({
  title: z.string().trim().min(1, 'is required').max(500),
  note: z.string().trim().max(5000).nullable(),
  est_pomodoros: count.min(1),
  project_id: id.nullable(),
  scheduled_date: date.nullable(),
  due_date: date.nullable(),
});

export const taskPatch = newTask
  .extend({
    completed_pomodoros: count,
    is_completed: z.boolean(),
    completed_at: z.iso.datetime({ offset: true }).nullable(),
  })
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, 'Nothing to update');

export const deleteTasks = z.object({ ids: z.array(id).min(1).max(500) });

export const newSession = z.object({
  task_id: id,
  duration: z.int().min(1).max(86_400),
});

export const timerState = z.object({
  mode: z.enum(['pomodoro', 'short break', 'long break']),
  is_playing: z.boolean(),
  time_left: z.int().min(0).max(86_400),
  last_updated: z.iso.datetime({ offset: true }),
  pomodoros_completed: z.int().min(0),
  active_task_id: id.nullable(),
});
