import { useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase, isSupabaseConfigured } from './supabase';
import { AuthContext, type AuthState } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [roleLoading, setRoleLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = getSupabase();
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) {
        setIsAdmin(false);
        setRoleLoading(false);
        return;
      }
      setRoleLoading(true);
      const { data } = await getSupabase()
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      if (!cancelled) {
        setIsAdmin(data?.role === 'admin');
        setRoleLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const signIn = async (email: string, password: string) => {
    const { error } = await getSupabase().auth.signInWithPassword({ email, password });
    return { error: error ? 'Invalid email or password.' : null };
  };

  const signOut = async () => {
    await getSupabase().auth.signOut();
  };

  const changePassword = async (newPassword: string) => {
    const { error } = await getSupabase().auth.updateUser({ password: newPassword });
    return { error: error ? error.message : null };
  };

  const value: AuthState = { session, user, isAdmin, loading, roleLoading, signIn, signOut, changePassword };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
