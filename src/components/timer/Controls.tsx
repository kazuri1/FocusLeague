import RefreshIcon from '@mui/icons-material/Refresh';
import SettingsIcon from '@mui/icons-material/Settings';
import { Button } from 'pulseui-base';
import { useState } from 'react';
import { cn } from '@/utils/cn';

interface ControlsProps {
  onStart: () => void;
  onReset: () => void;
  onSettings: () => void;
  isDisabled: boolean;
  isPlaying: boolean;
  hasStarted: boolean;
}

export function Controls(props: ControlsProps) {
  const [isResetting, setIsResetting] = useState(false);
  const startLabel = props.hasStarted ? 'continue' : 'start';

  return (
    <div className="timer-controls">
      <Button onClick={props.onStart} className="start-btn" disabled={props.isDisabled}>
        {props.isPlaying ? 'pause' : startLabel}
      </Button>
      <button
        type="button"
        className="icon-button"
        aria-label="Reset Timer"
        disabled={props.isDisabled}
        onClick={() => {
          setIsResetting(true);
          props.onReset();
        }}
      >
        <RefreshIcon
          className={cn('reset-icon', isResetting && 'spinning')}
          onAnimationEnd={() => setIsResetting(false)}
        />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Settings"
        onClick={props.onSettings}
      >
        <SettingsIcon className="settings-icon" />
      </button>
    </div>
  );
}
