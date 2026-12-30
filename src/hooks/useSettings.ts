import { useState } from 'react';
import { toast } from 'sonner';
import { parseSettings } from '@/helpers/timer';
import type { TimerSettings } from '@/types';
import { readJson, writeJson } from '@/utils/storage';

const KEY = 'pomodoro_app_settings';

export function useSettings() {
  const [settings, setSettings] = useState(() => parseSettings(readJson<unknown>(KEY, null)));

  const saveSettings = (next: TimerSettings) => {
    setSettings(next);
    if (!writeJson(KEY, next)) {
      toast.error("This browser wouldn't save your settings, so they last until you close it.");
    }
  };

  return [settings, saveSettings] as const;
}
