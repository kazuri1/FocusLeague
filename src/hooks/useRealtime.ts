import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/libs/supabase';
import type { TimerState } from '@/types';
import { useAuth } from './useAuth';

/** Follows changes made on the user's other devices. Guests have nothing to follow. */
export function useRealtime(onTimerChange: (state: TimerState) => void) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  useEffect(() => {
    if (!supabase || !userId) return;
    const client = supabase;
    const channel = client
      .channel(`sync-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'timer_state' },
        // The first start of an account adds the row, later ones update it.
        (payload) => {
          if (payload.eventType !== 'DELETE') onTimerChange(payload.new as TimerState);
        },
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        queryClient.invalidateQueries({ queryKey: ['tasks', userId] });
      })
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  }, [userId, queryClient, onTimerChange]);
}
