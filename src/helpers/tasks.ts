import type { Task, TaskPatch, TaskStatus } from '@/types';
import { parseLocalDate, startOfDay, toDateString } from './dates';

const MAX_COMPLETED_TASKS = 5;

export type TaskChange =
  { type: 'update'; id: string; patch: TaskPatch } | { type: 'delete'; ids: string[] };

export function applyTaskChange(tasks: Task[], change: TaskChange): Task[] {
  if (change.type === 'delete') return tasks.filter((task) => !change.ids.includes(task.id));
  return tasks.map((task) => (task.id === change.id ? { ...task, ...change.patch } : task));
}

export function getTaskStatus(task: Task): TaskStatus {
  if (task.is_completed) return 'done';
  return task.completed_pomodoros > 0 ? 'in-progress' : 'todo';
}

export const completionPatch = (done: boolean): TaskPatch => ({
  is_completed: done,
  completed_at: done ? new Date().toISOString() : null,
});

/** What has to change for a task to land in a column of the board. */
export function patchForStatus(task: Task, status: TaskStatus): TaskPatch {
  if (status === 'done') return completionPatch(true);
  return {
    ...completionPatch(false),
    completed_pomodoros: status === 'todo' ? 0 : Math.max(1, task.completed_pomodoros),
  };
}

const finishedAt = (task: Task) => Date.parse(task.completed_at ?? task.created_at) || 0;

/** Open tasks first in the order they came, then completed ones with the newest on top. */
export function sortForList(tasks: Task[]): Task[] {
  return [
    ...tasks.filter((task) => !task.is_completed),
    ...tasks.filter((task) => task.is_completed).sort((a, b) => finishedAt(b) - finishedAt(a)),
  ];
}

/** The app keeps the five most recently completed tasks. These are the ones past that. */
export function expiredTaskIds(tasks: Task[]): string[] {
  return tasks
    .filter((task) => task.is_completed)
    .sort((a, b) => finishedAt(b) - finishedAt(a))
    .slice(MAX_COMPLETED_TASKS)
    .map((task) => task.id);
}

/** Open tasks due today or earlier, the oldest first. */
export function getDueTasks(tasks: Task[], now = new Date()): Task[] {
  const today = toDateString(now);
  return tasks
    .filter((task) => !task.is_completed && task.due_date && task.due_date.slice(0, 10) <= today)
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''));
}

export const isOverdue = (task: Task, now = new Date()) =>
  !!task.due_date && parseLocalDate(task.due_date) < startOfDay(now);

export const progressPercent = (task: Task) =>
  task.est_pomodoros > 0
    ? Math.min(100, Math.round((task.completed_pomodoros / task.est_pomodoros) * 100))
    : 0;

/** Counts a finished pomodoro, and raises the estimate when the task went past it. */
export function pomodoroPatch(task: Task): TaskPatch {
  const completed_pomodoros = task.completed_pomodoros + 1;
  return { completed_pomodoros, est_pomodoros: Math.max(task.est_pomodoros, completed_pomodoros) };
}

export function estimateFinish(tasks: Task[], pomodoroMinutes: number, now = new Date()) {
  const open = tasks.filter((task) => !task.is_completed);
  const estimated = open.reduce((sum, task) => sum + task.est_pomodoros, 0);
  const completed = open.reduce((sum, task) => sum + task.completed_pomodoros, 0);
  const minutes = Math.max(0, estimated - completed) * pomodoroMinutes;
  return {
    estimated,
    completed,
    hours: minutes / 60,
    finishAt: new Date(now.getTime() + minutes * 60_000),
  };
}
