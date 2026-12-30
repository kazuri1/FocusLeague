import { QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage, shouldRetry } from '@/helpers/errors';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // One toast with a fixed id, because several queries tend to fail for the same reason.
    onError: (error) => toast.error(getErrorMessage(error), { id: 'load-error' }),
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetry,
      // Guests read from this browser, which works offline too.
      networkMode: 'always',
    },
  },
});
