import type {
  FocusSession,
  NewFocusSession,
  NewProject,
  Project,
  Task,
  TaskInput,
  TaskPatch,
  TimerState,
} from '@/types';

/** Where projects, tasks, sessions and the timer live: the API, or this browser for guests. */
export interface DataStore {
  listProjects(): Promise<Project[]>;
  createProject(project: NewProject): Promise<Project>;
  deleteProject(id: string): Promise<void>;

  listTasks(): Promise<Task[]>;
  createTask(task: TaskInput): Promise<Task>;
  updateTask(id: string, patch: TaskPatch): Promise<Task>;
  deleteTasks(ids: string[]): Promise<void>;

  listSessions(): Promise<FocusSession[]>;
  createSession(session: NewFocusSession): Promise<FocusSession>;

  getTimer(): Promise<TimerState | null>;
  saveTimer(state: TimerState): Promise<void>;
}
