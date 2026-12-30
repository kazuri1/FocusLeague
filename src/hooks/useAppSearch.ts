import { useNavigate, useSearch } from '@tanstack/react-router';
import type { AppSearch } from '@/helpers/search';

/** Reads the state kept in the address and returns a function that changes part of it. */
export function useAppSearch() {
  const search = useSearch({ from: '/' });
  const navigate = useNavigate({ from: '/' });
  const update = (changes: AppSearch, options?: { replace?: boolean }) =>
    navigate({ to: '/', search: (previous) => ({ ...previous, ...changes }), ...options });
  return [search, update] as const;
}
