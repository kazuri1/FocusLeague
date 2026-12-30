import { TIMER_MODES } from '@/helpers/timer';
import type { FocusSession, Project, Task, TimerState } from '@/types';
import { readJson, writeJson } from '@/utils/storage';
import type { DataStore } from './dataStore';

const KEYS = {
  projects: 'fl_guest_projects',
  tasks: 'fl_guest_tasks',
  sessions: 'fl_guest_sessions',
  timer: 'fl_guest_timer',
};

function readList<T>(key: string): T[] {
  const list = readJson<T[]>(key, []);
  return Array.isArray(list) ? list : [];
}

function save(key: string, value: unknown) {
  if (!writeJson(key, value)) {
    throw new Error("This browser wouldn't save that. Its storage may be full or turned off.");
  }
}

const newRow = () => ({ id: crypto.randomUUID(), created_at: new Date().toISOString() });

export const guestStore: DataStore = {
  async listProjects() {
    return readList<Project>(KEYS.projects);
  },
  async createProject(input) {
    const project: Project = { ...input, ...newRow() };
    save(KEYS.projects, [...readList<Project>(KEYS.projects), project]);
    return project;
  },
  async deleteProject(id) {
    save(
      KEYS.projects,
      readList<Project>(KEYS.projects).filter((project) => project.id !== id),
    );
    save(
      KEYS.tasks,
      readList<Task>(KEYS.tasks).map((task) =>
        task.project_id === id ? { ...task, project_id: null } : task,
      ),
    );
  },

  async listTasks() {
    return readList<Task>(KEYS.tasks);
  },
  async createTask(input) {
    const task: Task = {
      ...input,
      ...newRow(),
      completed_pomodoros: 0,
      is_completed: false,
      completed_at: null,
    };
    save(KEYS.tasks, [task, ...readList<Task>(KEYS.tasks)]);
    return task;
  },
  async updateTask(id, patch) {
    const tasks = readList<Task>(KEYS.tasks);
    const current = tasks.find((task) => task.id === id);
    if (!current) throw new Error('That item no longer exists.');
    const updated = { ...current, ...patch };
    save(
      KEYS.tasks,
      tasks.map((task) => (task.id === id ? updated : task)),
    );
    return updated;
  },
  async deleteTasks(ids) {
    save(
      KEYS.tasks,
      readList<Task>(KEYS.tasks).filter((task) => !ids.includes(task.id)),
    );
  },

  async listSessions() {
    return readList<FocusSession>(KEYS.sessions);
  },
  async createSession(input) {
    const session: FocusSession = { ...input, ...newRow(), type: 'focus', completed: true };
    save(KEYS.sessions, [...readList<FocusSession>(KEYS.sessions), session]);
    return session;
  },

  async getTimer() {
    const timer = readJson<Partial<TimerState> | null>(KEYS.timer, null);
    const isValid =
      Number.isInteger(timer?.time_left) && TIMER_MODES.includes(timer?.mode as never);
    return isValid ? (timer as TimerState) : null;
  },
  async saveTimer(state) {
    save(KEYS.timer, state);
  },
};
