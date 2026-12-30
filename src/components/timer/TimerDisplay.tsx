import type { TimerMode } from '@/types';

const MESSAGES: Record<TimerMode, string> = {
  pomodoro: 'Get back to work, Kazuri',
  'short break': 'Alright lets take a quick break',
  'long break': 'Relax lets take a break',
};

export function TimerDisplay({ time, activeMode }: { time: string; activeMode: TimerMode }) {
  return (
    <div className="timer-display">
      <div className="timer-time" role="timer">
        {time}
      </div>
      <div className="timer-message">{MESSAGES[activeMode]}</div>
    </div>
  );
}
