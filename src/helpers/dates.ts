export function startOfDay(date: Date | string | number): Date {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

/** Reads YYYY-MM-DD as a local day. `new Date('2026-01-31')` is UTC, a day early west of London. */
export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function formatDate(value: string | null | undefined, fallback = '-'): string {
  return value ? parseLocalDate(value).toLocaleDateString() : fallback;
}

/** Monday to Sunday of the week that holds the given day. */
export function weekDays(today: Date): Date[] {
  const monday = startOfDay(today);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return day;
  });
}

export const formatWeekday = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short' });
