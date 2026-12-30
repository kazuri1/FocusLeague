import { useSyncExternalStore } from 'react';
import { readText, writeText } from '@/utils/storage';

const KEY = 'fl_activeTaskId';
const listeners = new Set<() => void>();

let activeTaskId = readText(KEY)?.trim() || null;

export function setActiveTaskId(id: string | null) {
  if (id === activeTaskId) return;
  activeTaskId = id;
  writeText(KEY, id);
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The task that pomodoros count towards. Shared by the timer and the task list. */
export const useActiveTaskId = () => useSyncExternalStore(subscribe, () => activeTaskId);
