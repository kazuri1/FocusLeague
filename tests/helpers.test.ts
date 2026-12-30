import { describe, expect, it } from 'vitest';
import { computeAnalytics } from '@/helpers/analytics';
import { toDateString, weekDays } from '@/helpers/dates';
import { ApiError, getErrorMessage, shouldRetry } from '@/helpers/errors';
import { parseSearch } from '@/helpers/search';
import {
  applyTaskChange,
  estimateFinish,
  expiredTaskIds,
  getDueTasks,
  getTaskStatus,
  patchForStatus,
  pomodoroPatch,
  type TaskChange,
} from '@/helpers/tasks';
import {
  DEFAULT_SETTINGS,
  formatTime,
  nextPhase,
  parseSettings,
  remainingSeconds,
  settingsError,
} from '@/helpers/timer';
import type { FocusSession, Task, TimerState } from '@/types';

const task = (fields: Partial<Task> = {}): Task => ({
  id: 'a',
  title: 'Task',
  note: null,
  est_pomodoros: 2,
  completed_pomodoros: 0,
  is_completed: false,
  project_id: null,
  scheduled_date: null,
  due_date: null,
  completed_at: null,
  created_at: '2026-03-01T10:00:00Z',
  ...fields,
});

describe('tasks', () => {
  it('moves a task between columns', () => {
    const open = task();
    const started = { ...open, ...patchForStatus(open, 'in-progress') };
    expect(getTaskStatus(started)).toBe('in-progress');
    const done = { ...started, ...patchForStatus(started, 'done') };
    expect(getTaskStatus(done)).toBe('done');
    expect(done.completed_at).toBeTruthy();
    const reopened = { ...done, ...patchForStatus(done, 'todo') };
    expect(getTaskStatus(reopened)).toBe('todo');
    expect(reopened.completed_at).toBeNull();
  });

  it('gives the same result when a change is applied twice', () => {
    const tasks = [task(), task({ id: 'b' })];
    const change: TaskChange = { type: 'delete', ids: ['a'] };
    expect(applyTaskChange(applyTaskChange(tasks, change), change).map(({ id }) => id)).toEqual([
      'b',
    ]);
  });

  it('raises the estimate when a task runs over it', () => {
    expect(pomodoroPatch(task({ completed_pomodoros: 2 }))).toEqual({
      completed_pomodoros: 3,
      est_pomodoros: 3,
    });
  });

  it('keeps the five tasks that were completed last, whenever they were created', () => {
    const done = Array.from({ length: 6 }, (_, i) =>
      task({ id: `${i}`, is_completed: true, completed_at: `2026-03-0${i + 1}T10:00:00Z` }),
    );
    done[5].created_at = '2020-01-01T00:00:00Z';
    expect(expiredTaskIds(done)).toEqual(['0']);
  });

  it('lists only open tasks that are due by today', () => {
    const now = new Date(2026, 2, 10, 23, 30);
    const due = getDueTasks(
      [
        task({ id: 'today', due_date: '2026-03-10' }),
        task({ id: 'late', due_date: '2026-03-01' }),
        task({ id: 'later', due_date: '2026-03-11' }),
        task({ id: 'done', due_date: '2026-03-01', is_completed: true }),
      ],
      now,
    );
    expect(due.map(({ id }) => id)).toEqual(['late', 'today']);
  });

  it('estimates the finish time from the configured pomodoro length', () => {
    const now = new Date(2026, 2, 10, 9, 0);
    const { hours, finishAt } = estimateFinish([task({ completed_pomodoros: 1 })], 50, now);
    expect(hours).toBeCloseTo(50 / 60);
    expect(finishAt).toEqual(new Date(2026, 2, 10, 9, 50));
  });
});

describe('timer', () => {
  it('formats times, also past an hour', () => {
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(6000)).toBe('100:00');
  });

  it('takes a long break after the configured number of pomodoros', () => {
    expect(nextPhase('pomodoro', 0, DEFAULT_SETTINGS)).toMatchObject({
      mode: 'short break',
      pomodorosCompleted: 1,
    });
    expect(nextPhase('pomodoro', 3, DEFAULT_SETTINGS)).toMatchObject({
      mode: 'long break',
      pomodorosCompleted: 0,
    });
    expect(nextPhase('long break', 0, DEFAULT_SETTINGS).mode).toBe('pomodoro');
  });

  it('works out the time left of a timer that kept running elsewhere', () => {
    const state: TimerState = {
      mode: 'pomodoro',
      is_playing: true,
      time_left: 100,
      last_updated: new Date(0).toISOString(),
      pomodoros_completed: 0,
      active_task_id: null,
    };
    expect(remainingSeconds(state, 40_000)).toBe(60);
    expect(remainingSeconds(state, 999_000)).toBe(0);
    // The other device's clock is ahead
    expect(remainingSeconds(state, -5_000)).toBe(100);
    expect(remainingSeconds({ ...state, is_playing: false }, 40_000)).toBe(100);
  });

  it('rejects settings that would break the timer', () => {
    expect(settingsError(DEFAULT_SETTINGS)).toBeUndefined();
    expect(settingsError({ ...DEFAULT_SETTINGS, pomodoro: 0 })).toBeDefined();
    expect(settingsError({ ...DEFAULT_SETTINGS, shortBreak: Number.NaN })).toBeDefined();
    expect(parseSettings({ pomodoro: 'x' })).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ pomodoro: 50 }).pomodoro).toBe(50);
  });
});

describe('dates', () => {
  it('starts the week on Monday, also on a Sunday', () => {
    const days = weekDays(new Date(2026, 2, 15)).map(toDateString);
    expect(days[0]).toBe('2026-03-09');
    expect(days[6]).toBe('2026-03-15');
  });
});

describe('analytics', () => {
  const now = new Date(2026, 2, 11, 12, 0);
  const session = (day: number, fields: Partial<FocusSession> = {}): FocusSession => ({
    id: `${day}`,
    task_id: 'a',
    type: 'focus',
    duration: 1500,
    completed: true,
    created_at: new Date(2026, 2, day, 9, 0).toISOString(),
    ...fields,
  });

  it('is all zeros without data', () => {
    expect(computeAnalytics([], [], [], now)).toMatchObject({
      minutesToday: 0,
      streak: 0,
      completionRate: 0,
      topProject: undefined,
      focusByProject: [],
    });
  });

  it('counts today, the streak and the project split', () => {
    const project = { id: 'p', name: 'Site', color: '#93c5fd', created_at: '' };
    const stats = computeAnalytics(
      [session(9), session(10), session(11), session(11, { id: 'x', task_id: null })],
      [task({ project_id: 'p' })],
      [project],
      now,
    );
    expect(stats.pomodorosToday).toBe(2);
    expect(stats.minutesVsYesterday).toBe(25);
    expect(stats.streak).toBe(3);
    expect(stats.focusByProject.map(({ name }) => name)).toEqual(['Site', 'Uncategorized']);
    expect(stats.topProject?.name).toBe('Site');
  });

  it("keeps yesterday's streak alive until today is over", () => {
    expect(computeAnalytics([session(9), session(10)], [], [], now).streak).toBe(2);
    expect(computeAnalytics([session(8), session(9)], [], [], now).streak).toBe(0);
  });
});

describe('address and errors', () => {
  it('drops what it does not know from the address', () => {
    expect(parseSearch({ tab: 'projects', view: 'table', status: 'done', project: 7 })).toEqual({
      tab: 'projects',
      view: 'table',
      status: 'done',
      project: '7',
    });
    expect(parseSearch({ tab: 'nope', view: 1, project: {} })).toEqual({});
  });

  it('retries only what can succeed later', () => {
    expect(shouldRetry(0, new ApiError(403, 'no'))).toBe(false);
    expect(shouldRetry(0, new ApiError(503, 'busy'))).toBe(true);
    expect(shouldRetry(2, new ApiError(503, 'busy'))).toBe(false);
    expect(getErrorMessage(new TypeError('Failed to fetch'))).toMatch(/connection/);
  });
});
