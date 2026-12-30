import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { startTransition, useOptimistic } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/helpers/errors';
import { applyTaskChange, expiredTaskIds, pomodoroPatch, type TaskChange } from '@/helpers/tasks';
import type { Task, TaskInput, TaskPatch } from '@/types';
import { useDataStore } from './useDataStore';

const NO_TASKS: Task[] = [];

export function useTasks() {
  const { store, scope, isReady } = useDataStore();
  const queryClient = useQueryClient();
  const options = queryOptions({
    queryKey: ['tasks', scope],
    queryFn: () => store.listTasks(),
  });
  const { queryKey } = options;
  const query = useQuery({ ...options, enabled: isReady });

  // Changes show at once. They stay when saving works and fall back by themselves when it doesn't.
  const [tasks, applyOptimistic] = useOptimistic(query.data ?? NO_TASKS, applyTaskChange);

  const setCached = (update: (tasks: Task[]) => Task[]) =>
    queryClient.setQueryData(queryKey, (cached) => cached && update(cached));

  /** Resolves to false when saving failed, after telling the user. */
  const change = (optimistic: TaskChange, save: () => Promise<void>) =>
    new Promise<boolean>((resolve) => {
      startTransition(async () => {
        applyOptimistic(optimistic);
        try {
          await queryClient.cancelQueries({ queryKey });
          await save();
          resolve(true);
        } catch (error) {
          toast.error(getErrorMessage(error));
          queryClient.invalidateQueries({ queryKey });
          resolve(false);
        }
      });
    });

  const removeExpired = async () => {
    const ids = expiredTaskIds(queryClient.getQueryData(queryKey) ?? NO_TASKS);
    if (ids.length === 0) return;
    await store.deleteTasks(ids);
    setCached((cached) => applyTaskChange(cached, { type: 'delete', ids }));
  };

  const updateTask = (id: string, patch: TaskPatch) =>
    change({ type: 'update', id, patch }, async () => {
      const saved = await store.updateTask(id, patch);
      setCached((cached) => cached.map((task) => (task.id === id ? saved : task)));
      if (patch.is_completed) await removeExpired();
    });

  const deleteTask = (id: string) => {
    const deletion: TaskChange = { type: 'delete', ids: [id] };
    return change(deletion, async () => {
      await store.deleteTasks([id]);
      setCached((cached) => applyTaskChange(cached, deletion));
    });
  };

  const createTask = async (input: TaskInput): Promise<Task | undefined> => {
    try {
      const created = await store.createTask(input);
      setCached((cached) => [created, ...cached]);
      return created;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return undefined;
    }
  };

  /** Adds a finished pomodoro to a task. Resolves to false when that task is gone. */
  const countPomodoro = async (id: string): Promise<boolean> => {
    // The timer can run out right after opening the app, before the list has loaded.
    const loaded = await queryClient.ensureQueryData(options).catch(() => NO_TASKS);
    const task = loaded.find((candidate) => candidate.id === id);
    return task ? updateTask(id, pomodoroPatch(task)) : false;
  };

  return { query, tasks, createTask, updateTask, deleteTask, countPomodoro };
}
