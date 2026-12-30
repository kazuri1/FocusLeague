import type { User } from '@supabase/supabase-js';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/helpers/errors';
import { signInError, supabase } from '@/libs/supabase';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

async function signInWithGoogle() {
  if (!supabase) {
    toast.error('Signing in is not set up here. Your work is saved in this browser.');
    return;
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) toast.error(getErrorMessage(error));
}

async function signOut() {
  // 'local' also signs this browser out when the server can't be reached.
  const { error } = (await supabase?.auth.signOut({ scope: 'local' })) ?? {};
  if (error) toast.error(getErrorMessage(error));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(supabase !== null);

  useEffect(() => {
    if (signInError) toast.error(`You are not signed in. ${signInError}.`, { id: 'sign-in' });
    if (!supabase) return;
    // Fires once with the saved session, then on every sign-in, sign-out and token refresh.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
