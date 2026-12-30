import type { Email } from './mailer.js';

export interface EmailTask {
  id: string;
  title: string;
  due_date: string | null;
  is_completed: boolean;
}

export interface EmailSession {
  created_at: string;
  duration: number;
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** The calendar day in a time zone, as YYYY-MM-DD. Falls back to UTC for an unknown zone. */
export function dayInZone(date: Date, timeZone = 'UTC'): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' }).format(date);
  }
}

export const formatMinutes = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

function render(subject: string, intro: string, lines: string[], siteUrl: string): Email {
  const footer = 'You can turn these emails off in FocusLeague under Settings.';
  return {
    subject,
    text: [intro, '', ...lines.map((line) => `- ${line}`), '', siteUrl, '', footer].join('\n'),
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;color:#333">
<h2 style="margin:0 0 12px">${escapeHtml(subject)}</h2>
<p>${escapeHtml(intro)}</p>
<ul style="padding-left:20px">${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
<p><a href="${escapeHtml(siteUrl)}" style="background:#1a1a1a;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Open FocusLeague</a></p>
<p style="color:#888;font-size:12px">${footer}</p>
</div>`,
  };
}

/** Lists open tasks that are due today or overdue. Undefined when there is nothing to remind of. */
export function reminderEmail(
  tasks: EmailTask[],
  today: string,
  siteUrl: string,
): Email | undefined {
  const due = tasks
    .filter((task) => !task.is_completed && task.due_date && task.due_date <= today)
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? ''));
  if (due.length === 0) return undefined;

  return render(
    `${plural(due.length, 'task')} due in FocusLeague`,
    'These tasks are due today or overdue:',
    due.map((task) =>
      task.due_date === today
        ? `${task.title} (due today)`
        : `${task.title} (overdue since ${task.due_date})`,
    ),
    siteUrl,
  );
}

/** Sums up the last seven days. */
export function statusEmail(
  tasks: EmailTask[],
  sessions: EmailSession[],
  now: Date,
  siteUrl: string,
): Email {
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const recent = sessions.filter((session) => Date.parse(session.created_at) >= weekAgo);
  const minutes = Math.round(recent.reduce((sum, session) => sum + session.duration, 0) / 60);
  const done = tasks.filter((task) => task.is_completed).length;

  return render(
    'Your FocusLeague status',
    'Here is where things stand for the last 7 days:',
    [
      `Focus time: ${formatMinutes(minutes)}`,
      `Pomodoros finished: ${recent.length}`,
      `Tasks done: ${done} of ${tasks.length}`,
      `Still open: ${plural(tasks.length - done, 'task')}`,
    ],
    siteUrl,
  );
}
