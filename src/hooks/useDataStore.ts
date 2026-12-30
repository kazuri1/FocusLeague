import { apiStore } from '@/services/apiStore';
import type { DataStore } from '@/services/dataStore';
import { guestStore } from '@/services/guestStore';
import { useAuth } from './useAuth';

/** Picks the API for a signed-in user and this browser's storage for a guest. */
export function useDataStore(): { store: DataStore; scope: string; isReady: boolean } {
  const { user, isLoading } = useAuth();
  return {
    store: user ? apiStore : guestStore,
    // Part of every query key, so one account never sees what another one cached.
    scope: user?.id ?? 'guest',
    isReady: !isLoading,
  };
}
