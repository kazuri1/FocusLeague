import { ApiError } from '@/helpers/errors';
import { supabase } from '@/libs/supabase';
import type { DataStore } from './dataStore';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const session = await supabase?.auth.getSession();
  const token = session?.data.session?.access_token;
  if (!token) throw new ApiError(401, 'Your session has expired. Please sign in again.');

  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;

  // A crashed function or a proxy can answer with HTML.
  const data = await response.json().catch(() => undefined);
  if (!response.ok || data === undefined) {
    const status = response.ok ? 502 : response.status;
    throw new ApiError(status, data?.error ?? 'The server had a problem. Please try again.');
  }
  return data;
}

export const apiStore: DataStore = {
  listProjects: () => request('GET', '/projects'),
  createProject: (project) => request('POST', '/projects', project),
  deleteProject: (id) => request('DELETE', `/projects/${encodeURIComponent(id)}`),

  listTasks: () => request('GET', '/tasks'),
  createTask: (task) => request('POST', '/tasks', task),
  updateTask: (id, patch) => request('PATCH', `/tasks/${encodeURIComponent(id)}`, patch),
  deleteTasks: (ids) => request('POST', '/tasks/delete', { ids }),

  listSessions: () => request('GET', '/sessions'),
  createSession: (session) => request('POST', '/sessions', session),

  getTimer: () => request('GET', '/timer'),
  saveTimer: (state) => request('PUT', '/timer', state),
};

export const sendStatusEmail = () => request<void>('POST', '/emails/status');
