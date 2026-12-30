import type { PostgrestError } from '@supabase/supabase-js';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Turns a database error into a status and a message that is safe to show to the user. */
export function fromPostgrest(error: PostgrestError): HttpError {
  if (error.code?.startsWith('PGRST3')) {
    return new HttpError(401, 'Your session has expired. Please sign in again.');
  }
  switch (error.code) {
    case '42501':
      return new HttpError(403, "You don't have access to do that. Please sign in again.");
    case 'PGRST116':
      return new HttpError(404, 'That item no longer exists.');
    case '23503':
      return new HttpError(409, 'That project or task no longer exists.');
    case '22P02':
      return new HttpError(400, 'That request had an invalid id or value.');
    default:
      console.error('Database error', error.code, error.message);
      return new HttpError(500, 'Something went wrong while talking to the database.');
  }
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ZodError) {
    const [issue] = error.issues;
    const field = issue?.path.join('.');
    res.status(400).json({ error: field ? `${field}: ${issue?.message}` : issue?.message });
    return;
  }
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  // Errors raised by Express itself, such as a body that is not valid JSON.
  if (typeof error?.status === 'number' && error.status < 500) {
    res.status(error.status).json({ error: 'That request could not be read.' });
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
};
