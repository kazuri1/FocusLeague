import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/helpers/errors';
import type { NewProject, Project } from '@/types';
import { useDataStore } from './useDataStore';

const NO_PROJECTS: Project[] = [];

export function useProjects() {
  const { store, scope, isReady } = useDataStore();
  const queryClient = useQueryClient();
  const queryKey = ['projects', scope];
  const query = useQuery({ queryKey, queryFn: () => store.listProjects(), enabled: isReady });

  const setCached = (update: (projects: Project[]) => Project[]) =>
    queryClient.setQueryData<Project[]>(queryKey, (cached) => cached && update(cached));

  const createProject = async (input: NewProject): Promise<Project | undefined> => {
    try {
      const created = await store.createProject(input);
      setCached((cached) => [...cached, created]);
      return created;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return undefined;
    }
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    try {
      await store.deleteProject(id);
      setCached((cached) => cached.filter((project) => project.id !== id));
      // Its tasks stay, without a project.
      await queryClient.invalidateQueries({ queryKey: ['tasks', scope] });
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  };

  return { query, projects: query.data ?? NO_PROJECTS, createProject, deleteProject };
}
