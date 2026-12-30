import { TIMER_MODES } from '@/helpers/timer';
import type { TimerMode } from '@/types';
import { cn } from '@/utils/cn';

interface ModeSelectorProps {
  activeMode: TimerMode;
  onModeChange: (mode: TimerMode) => void;
}

export function ModeSelector({ activeMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="mode-selector">
      {TIMER_MODES.map((mode) => (
        <button
          type="button"
          key={mode}
          className={cn('mode-button', mode === activeMode && 'mode-button-active')}
          aria-pressed={mode === activeMode}
          onClick={() => onModeChange(mode)}
        >
          {mode}
        </button>
      ))}
    </div>
  );
}
