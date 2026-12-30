import {
  createClient,
  type PostgrestSingleResponse,
  type SupabaseClient,
} from '@supabase/supabase-js';
import type { Request } from 'express';
import { env } from './env.js';
import { fromPostgrest, HttpError } from './errors.js';

const serverAuth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

function bearerToken(req: Request): string {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new HttpError(401, 'Please sign in first.');
  return token;
}

/**
 * A client that acts as the caller. Their access token goes along with every query, so the row
 * level security policies in Supabase decide what they can see and change.
 */
export function userClient(req: Request): SupabaseClient {
  const token = bearerToken(req);
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new HttpError(503, 'Accounts are not set up on this server.');
  }
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: serverAuth,
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

export async function currentUser(req: Request) {
  const { data, error } = await userClient(req).auth.getUser(bearerToken(req));
  if (error || !data.user) {
    throw new HttpError(401, 'Your session has expired. Please sign in again.');
  }
  return data.user;
}

/** Bypasses row level security. Only for scheduled jobs, never for a request from a browser. */
export function adminClient(): SupabaseClient {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    throw new HttpError(503, 'Scheduled emails need SUPABASE_SERVICE_ROLE_KEY.');
  }
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, { auth: serverAuth });
}

/** Returns the data of a query, or throws the matching HTTP error. */
export async function unwrap<T>(query: PromiseLike<PostgrestSingleResponse<T>>): Promise<T> {
  const { data, error } = await query;
  if (error) throw fromPostgrest(error);
  return data;
}
