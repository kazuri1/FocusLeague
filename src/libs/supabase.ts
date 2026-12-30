import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Used for signing in and live updates. Null without configuration: the app is then guest only. */
export const supabase = url && anonKey ? createClient(url, anonKey) : null;

/** Why Google sent the user back without signing in, for example because they pressed Cancel. */
export const signInError = takeSignInError();

function takeSignInError(): string | null {
  const { hash, search, pathname } = window.location;
  const message =
    new URLSearchParams(hash.slice(1)).get('error_description') ??
    new URLSearchParams(search).get('error_description');
  // Cleaned up before the router reads the address, so a reload doesn't show it again.
  if (message) window.history.replaceState(null, '', pathname);
  return message;
}
