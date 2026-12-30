import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/helpers/errors';
import { modeSeconds, nextPhase, remainingSeconds } from '@/helpers/timer';
import type { TimerMode, TimerSettings, TimerState } from '@/types';
import { useDataStore } from './useDataStore';
import { useRealtime } from './useRealtime';

interface Timer {
  mode: TimerMode;
  timeLeft: number;
  /** When the running timer hits zero. Null while paused. */
  endsAt: number | null;
  pomodorosCompleted: number;
}

const toTimer = (state: TimerState): Timer => {
  const timeLeft = remainingSeconds(state);
  return {
    mode: state.mode,
    timeLeft,
    endsAt: state.is_playing ? Date.now() + timeLeft * 1000 : null,
    pomodorosCompleted: state.pomodoros_completed,
  };
};

export function useTimer(
  settings: TimerSettings,
  activeTaskId: string | null,
  onFinish: (finished: TimerMode, next: TimerMode) => void,
) {
  const { store, scope, isReady } = useDataStore();
  const freshTimer = (): Timer => ({
    mode: 'pomodoro',
    timeLeft: modeSeconds('pomodoro', settings),
    endsAt: null,
    pomodorosCompleted: 0,
  });
  const [timer, setTimer] = useState(freshTimer);
  // Whose timer is on screen. It must not be saved over another account's.
  const [loadedScope, setLoadedScope] = useState<string | null>(null);
  const isLoaded = loadedScope === scope;
  const isPlaying = timer.endsAt !== null;
  const lastSavedAt = useRef(0);

  /** Shows a new state and saves it. */
  const change = (next: Omit<Timer, 'endsAt'> & { isPlaying: boolean }) => {
    // Until then the timer on screen is only a placeholder and would replace the saved one.
    if (!isLoaded) return;
    const now = Date.now();
    lastSavedAt.current = now;
    setTimer({
      mode: next.mode,
      timeLeft: next.timeLeft,
      endsAt: next.isPlaying ? now + next.timeLeft * 1000 : null,
      pomodorosCompleted: next.pomodorosCompleted,
    });
    store
      .saveTimer({
        mode: next.mode,
        is_playing: next.isPlaying,
        time_left: next.timeLeft,
        last_updated: new Date(now).toISOString(),
        pomodoros_completed: next.pomodorosCompleted,
        active_task_id: activeTaskId,
      })
      .catch((error) =>
        toast.error(`Your timer is not synced. ${getErrorMessage(error)}`, { id: 'timer-sync' }),
      );
  };

  const load = useEffectEvent((state: TimerState | null) => {
    setTimer(state ? toTimer(state) : freshTimer());
    setLoadedScope(scope);
  });

  useEffect(() => {
    if (!isReady || loadedScope === scope) return;
    let isCurrent = true;
    store.getTimer().then(
      (state) => isCurrent && load(state),
      (error) => {
        if (!isCurrent) return;
        toast.error(`Your saved timer didn't load. ${getErrorMessage(error)}`, {
          id: 'timer-sync',
        });
        load(null);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [store, scope, isReady, loadedScope]);

  useRealtime(
    useCallback((state: TimerState) => {
      // This device's own save comes back as an event too.
      if (Date.parse(state.last_updated) > lastSavedAt.current) setTimer(toTimer(state));
    }, []),
  );

  // Counting from endsAt keeps the time right when the browser slows down a background tab.
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTimer((current) => {
        if (current.endsAt === null) return current;
        const timeLeft = Math.max(0, Math.ceil((current.endsAt - Date.now()) / 1000));
        return timeLeft === current.timeLeft ? current : { ...current, timeLeft };
      });
    }, 250);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const finish = useEffectEvent(() => {
    const next = nextPhase(timer.mode, timer.pomodorosCompleted, settings);
    onFinish(timer.mode, next.mode);
    change({ ...next, timeLeft: modeSeconds(next.mode, settings) });
  });

  const isFinished = isLoaded && isPlaying && timer.timeLeft === 0;
  useEffect(() => {
    if (isFinished) finish();
  }, [isFinished]);

  return {
    mode: timer.mode,
    timeLeft: timer.timeLeft,
    isPlaying,
    isLoaded,
    hasStarted: timer.timeLeft < modeSeconds(timer.mode, settings),
    toggle: () => change({ ...timer, isPlaying: !isPlaying }),
    selectMode: (mode: TimerMode) =>
      change({ ...timer, mode, timeLeft: modeSeconds(mode, settings), isPlaying: false }),
    /** Back to the full time of the current mode, also after the settings changed. */
    reset: (from: TimerSettings = settings) =>
      change({ ...timer, timeLeft: modeSeconds(timer.mode, from), isPlaying: false }),
  };
}
