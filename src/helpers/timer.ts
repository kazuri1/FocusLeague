import type { TimerMode, TimerSettings, TimerState } from '@/types';

export const TIMER_MODES: TimerMode[] = ['pomodoro', 'short break', 'long break'];

export const DEFAULT_SETTINGS: TimerSettings = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  longBreakInterval: 4,
};

const MAX_MINUTES = 600;

export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function modeSeconds(mode: TimerMode, settings: TimerSettings): number {
  if (mode === 'pomodoro') return settings.pomodoro * 60;
  return (mode === 'short break' ? settings.shortBreak : settings.longBreak) * 60;
}

const isWhole = (value: unknown, max: number) =>
  Number.isInteger(value) && Number(value) >= 1 && Number(value) <= max;

/** Returns what is wrong with the settings, or undefined when they can be saved. */
export function settingsError(settings: TimerSettings): string | undefined {
  const { pomodoro, shortBreak, longBreak, longBreakInterval } = settings;
  if (![pomodoro, shortBreak, longBreak].every((minutes) => isWhole(minutes, MAX_MINUTES))) {
    return `Times need to be between 1 and ${MAX_MINUTES} minutes.`;
  }
  if (!isWhole(longBreakInterval, 99)) return 'The long break interval needs to be 1 to 99.';
  return undefined;
}

/** Saved settings can be from an older version or edited by hand. */
export function parseSettings(saved: unknown): TimerSettings {
  const settings = { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
  return settingsError(settings) ? DEFAULT_SETTINGS : settings;
}

/** Seconds left now, for a state that was saved a while ago or on another device. */
export function remainingSeconds(state: TimerState, now = Date.now()): number {
  if (!state.is_playing) return state.time_left;
  const elapsed = Math.floor((now - Date.parse(state.last_updated)) / 1000);
  return Math.min(state.time_left, Math.max(0, state.time_left - elapsed));
}

/** What the timer moves to when the current mode runs out. */
export function nextPhase(mode: TimerMode, pomodorosCompleted: number, settings: TimerSettings) {
  if (mode !== 'pomodoro') {
    return {
      mode: 'pomodoro' as const,
      isPlaying: settings.autoStartPomodoros,
      pomodorosCompleted,
    };
  }
  const count = pomodorosCompleted + 1;
  const isLong = count >= settings.longBreakInterval;
  return {
    mode: isLong ? ('long break' as const) : ('short break' as const),
    isPlaying: settings.autoStartBreaks,
    pomodorosCompleted: isLong ? 0 : count,
  };
}
