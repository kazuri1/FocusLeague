import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { settingsError } from '@/helpers/timer';
import { useAuth } from '@/hooks/useAuth';
import type { TimerSettings } from '@/types';
import { EmailSettings } from './EmailSettings';
import { NumberField, SwitchField } from './SettingsFields';

interface SettingsModalProps {
  onClose: () => void;
  settings: TimerSettings;
  onSettingsChange: (settings: TimerSettings) => void;
}

export function SettingsModal({ onClose, settings, onSettingsChange }: SettingsModalProps) {
  const { user } = useAuth();
  // Kept here until Save, so typing doesn't move the running timer.
  const [draft, setDraft] = useState(settings);
  const set = (changes: Partial<TimerSettings>) =>
    setDraft((current) => ({ ...current, ...changes }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const problem = settingsError(draft);
    if (problem) {
      toast.error(problem, { id: 'settings' });
      return;
    }
    onSettingsChange(draft);
    onClose();
  };

  return (
    <Modal label="Settings" className="modal-content" onClose={onClose}>
      <form className="settings-form" onSubmit={handleSubmit} noValidate>
        <div className="settings-header">
          <h2>SETTING</h2>
          <button type="button" aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <h3 className="settings-section">
          <AccessTimeIcon fontSize="small" /> TIMER
        </h3>
        <div className="settings-label">Time (minutes)</div>
        <div className="settings-times">
          <NumberField
            label="Pomodoro"
            value={draft.pomodoro}
            onChange={(pomodoro) => set({ pomodoro })}
          />
          <NumberField
            label="Short Break"
            value={draft.shortBreak}
            onChange={(shortBreak) => set({ shortBreak })}
          />
          <NumberField
            label="Long Break"
            value={draft.longBreak}
            onChange={(longBreak) => set({ longBreak })}
          />
        </div>
        <SwitchField
          label="Auto Start Breaks"
          checked={draft.autoStartBreaks}
          onChange={(autoStartBreaks) => set({ autoStartBreaks })}
        />
        <SwitchField
          label="Auto Start Pomodoros"
          checked={draft.autoStartPomodoros}
          onChange={(autoStartPomodoros) => set({ autoStartPomodoros })}
        />
        <NumberField
          label="Long Break interval"
          isInline
          value={draft.longBreakInterval}
          onChange={(longBreakInterval) => set({ longBreakInterval })}
        />

        {user && <EmailSettings user={user} />}

        <div className="settings-actions">
          <button type="button" className="settings-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="settings-save">
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
