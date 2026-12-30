import type { UseQueryResult } from '@tanstack/react-query';
import { getErrorMessage } from '@/helpers/errors';

/** Stands in for content that could not load. Retries only the queries that failed. */
export function LoadError({ queries }: { queries: UseQueryResult[] }) {
  const failed = queries.filter((query) => query.isError);
  return (
    <div className="load-error" role="alert">
      <p>{getErrorMessage(failed[0]?.error)}</p>
      <button
        type="button"
        className="btn-primary"
        disabled={failed.some((query) => query.isFetching)}
        onClick={() => {
          for (const query of failed) query.refetch();
        }}
      >
        Try again
      </button>
    </div>
  );
}
