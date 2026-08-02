'use client';

// Provides the current Supabase user/session to the entire client-side app,
// plus the core auth actions (sign in, sign up, sign out, password reset).
// Business logic lives here so pages/components stay thin and reusable.

import { createContext, useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const supabase = createClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load the current session once on mount.
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null);
      setLoading(false);
    });

    // Keep user state in sync with auth events (login, logout, token refresh).
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signInWithPassword = useCallback(
    async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      return { data, error };
    },
    [supabase]
  );

  const signUp = useCallback(
    async (email, password, fullName) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/verify-email`,
        },
      });
      return { data, error };
    },
    [supabase]
  );

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  }, [supabase]);

  const sendPasswordReset = useCallback(
    async (email) => {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password`,
      });
      return { data, error };
    },
    [supabase]
  );

  const updatePassword = useCallback(
    async (newPassword) => {
      const { data, error } = await supabase.auth.updateUser({ password: newPassword });
      return { data, error };
    },
    [supabase]
  );

  const value = {
    user,
    loading,
    signInWithPassword,
    signUp,
    signOut,
    sendPasswordReset,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
