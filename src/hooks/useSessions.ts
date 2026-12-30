import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/helpers/errors';
import type { FocusSession, NewFocusSession } from '@/types';
import { useDataStore } from './useDataStore';

const NO_SESSIONS: FocusSession[] = [];

export function useSessions() {
  const { store, scope, isReady } = useDataStore();
  const query = useQuery({
    queryKey: ['sessions', scope],
    queryFn: () => store.listSessions(),
    enabled: isReady,
  });
  return { query, sessions: query.data ?? NO_SESSIONS };
}

/** Apart from useSessions, so the timer doesn't load the whole history just to add to it. */
export function useRecordSession() {
  const { store, scope } = useDataStore();
  const queryClient = useQueryClient();
  return async (session: NewFocusSession) => {
    try {
      await store.createSession(session);
      await queryClient.invalidateQueries({ queryKey: ['sessions', scope] });
    } catch (error) {
      toast.error(`This pomodoro is missing from your analytics. ${getErrorMessage(error)}`);
    }
  };
}
