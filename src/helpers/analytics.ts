import type { FocusSession, Project, Task } from '@/types';
import { PROJECT_COLORS } from './colors';
import { formatWeekday, startOfDay, weekDays } from './dates';

const toHours = (seconds: number) => Number((seconds / 3600).toFixed(1));
const totalSeconds = (sessions: FocusSession[]) =>
  sessions.reduce((sum, session) => sum + session.duration, 0);

export const formatMinutes = (minutes: number) =>
  `${Math.floor(minutes / 60)}h ${Math.floor(minutes % 60)}m`;

/** Days in a row with focus time. A day that has not had any yet does not break the streak. */
function countStreak(sessions: FocusSession[], today: Date): number {
  const activeDays = new Set(sessions.map((session) => startOfDay(session.created_at).getTime()));
  const day = new Date(today);
  if (!activeDays.has(day.getTime())) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (activeDays.has(day.getTime())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

export function computeAnalytics(
  allSessions: FocusSession[],
  tasks: Task[],
  projects: Project[],
  now = new Date(),
) {
  const sessions = allSessions.filter((session) => session.type === 'focus' && session.completed);
  const today = startOfDay(now);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const week = weekDays(now);
  const onDay = (day: Date) =>
    sessions.filter((session) => startOfDay(session.created_at).getTime() === day.getTime());

  const sessionsToday = onDay(today);
  const minutesToday = totalSeconds(sessionsToday) / 60;
  const sessionsThisWeek = sessions.filter(
    (session) => Date.parse(session.created_at) >= week[0].getTime(),
  );

  const projectOfTask = new Map(tasks.map((task) => [task.id, task.project_id]));
  const projectOfSession = (session: FocusSession) =>
    session.task_id ? projectOfTask.get(session.task_id) : undefined;

  const distribution = projects
    .map((project, index) => ({
      name: project.name,
      color: project.color || PROJECT_COLORS[index % PROJECT_COLORS.length],
      value: toHours(
        totalSeconds(
          sessionsThisWeek.filter((session) => projectOfSession(session) === project.id),
        ),
      ),
    }))
    .sort((a, b) => b.value - a.value);
  distribution.push({
    name: 'Uncategorized',
    color: '#888888',
    value: toHours(totalSeconds(sessionsThisWeek.filter((session) => !projectOfSession(session)))),
  });
  const focusByProject = distribution.filter((entry) => entry.value > 0);

  const lastSession = new Map<string, number>();
  for (const session of sessions) {
    if (!session.task_id) continue;
    const time = Date.parse(session.created_at);
    lastSession.set(session.task_id, Math.max(time, lastSession.get(session.task_id) ?? 0));
  }
  const completedTasks = tasks.filter((task) => task.is_completed);
  // Tasks completed before completed_at was stored fall back to their last session.
  const completedDay = (task: Task) =>
    startOfDay(task.completed_at ?? lastSession.get(task.id) ?? task.created_at).getTime();

  return {
    minutesToday,
    minutesVsYesterday: Math.round(minutesToday - totalSeconds(onDay(yesterday)) / 60),
    pomodorosToday: sessionsToday.length,
    completedTasks: completedTasks.length,
    totalTasks: tasks.length,
    completionRate: tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
    streak: countStreak(sessions, today),
    minutesThisWeek: totalSeconds(sessionsThisWeek) / 60,
    topProject: focusByProject.length
      ? focusByProject.reduce((top, entry) => (entry.value > top.value ? entry : top))
      : undefined,
    focusByProject,
    focusByDay: week.map((day) => ({
      name: formatWeekday(day),
      hours: toHours(totalSeconds(onDay(day))),
    })),
    completedByDay: week.map((day) => ({
      name: formatWeekday(day),
      completed: completedTasks.filter((task) => completedDay(task) === day.getTime()).length,
    })),
  };
}
