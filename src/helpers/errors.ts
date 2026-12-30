export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const NETWORK_ERROR = "Can't reach the server. Check your connection and try again.";

export function getErrorMessage(error: unknown): string {
  // fetch rejects with a TypeError when there is no connection.
  if (error instanceof TypeError) return NETWORK_ERROR;
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

/** A bad request or a missing row fails the same way every time, so only the rest is retried. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status < 500) return false;
  return failureCount < 2;
}
