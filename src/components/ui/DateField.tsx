import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

interface DateFieldProps {
  label: string;
  /** YYYY-MM-DD or empty */
  value: string;
  onChange: (value: string) => void;
}

export function DateField({ label, value, onChange }: DateFieldProps) {
  return (
    <label className="date-field">
      <span className="task-form-label">{label}</span>
      <span className="date-input-wrapper date-input-light-wrapper">
        <CalendarTodayIcon className="date-input-icon" />
        <input
          type="date"
          className="date-input-styled date-input-light"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
    </label>
  );
}
