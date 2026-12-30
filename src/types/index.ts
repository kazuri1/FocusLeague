export interface Project {
  id: string;
  name: string;
  description?: string | null;
  color: string;
  created_at: string;
}

export type NewProject = Pick<Project, 'name' | 'color' | 'description'>;

export interface Task {
  id: string;
  title: string;
  note: string | null;
  est_pomodoros: number;
  completed_pomodoros: number;
  is_completed: boolean;
  project_id: string | null;
  /** YYYY-MM-DD */
  scheduled_date: string | null;
  /** YYYY-MM-DD */
  due_date: string | null;
  completed_at?: string | null;
  created_at: string;
}

export type TaskInput = Pick<
  Task,
  'title' | 'note' | 'est_pomodoros' | 'project_id' | 'scheduled_date' | 'due_date'
>;

export type TaskPatch = Partial<
  TaskInput & Pick<Task, 'completed_pomodoros' | 'is_completed' | 'completed_at'>
>;

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface FocusSession {
  id: string;
  task_id: string | null;
  type: string;
  /** Seconds */
  duration: number;
  completed: boolean;
  created_at: string;
}

export type NewFocusSession = { task_id: string; duration: number };

export type TimerMode = 'pomodoro' | 'short break' | 'long break';

export interface TimerState {
  mode: TimerMode;
  is_playing: boolean;
  /** Seconds left at the moment of last_updated */
  time_left: number;
  last_updated: string;
  pomodoros_completed: number;
  active_task_id: string | null;
}

export interface TimerSettings {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  longBreakInterval: number;
}
