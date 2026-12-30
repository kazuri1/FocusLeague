import { useId } from 'react';
import { cn } from '@/utils/cn';

interface NumberFieldProps {
  label: string;
  /** NaN while the field is empty */
  value: number;
  onChange: (value: number) => void;
  /** Label and field next to each other on a row of their own */
  isInline?: boolean;
}

export function NumberField({ label, value, onChange, isInline }: NumberFieldProps) {
  const id = useId();
  return (
    <div className={cn('settings-number', isInline && 'settings-row')}>
      <label htmlFor={id} className={isInline ? 'settings-label' : undefined}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={1}
        value={Number.isNaN(value) ? '' : value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </div>
  );
}

interface SwitchFieldProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export function SwitchField({ label, checked, disabled, onChange }: SwitchFieldProps) {
  return (
    <label className="settings-row">
      <span className="settings-label">{label}</span>
      <span className="custom-switch">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="slider" />
      </span>
    </label>
  );
}
