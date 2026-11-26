import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '../types/astro';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isSupabaseReady: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signInDemo: (asAdmin?: boolean) => void;
  updateProfile: (fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const DEMO_USER_KEY = 'jioastro_demo_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) {
        try {
          setUser(JSON.parse(saved));
        } catch {
          localStorage.removeItem(DEMO_USER_KEY);
        }
      }
      setLoading(false);
      return;
    }

    const loadSession = async () => {
      const { data } = await client.auth.getSession();
      if (data.session?.user) {
        const u = data.session.user;
        const { data: prof } = await client
          .from('profiles')
          .select('*')
          .eq('id', u.id)
          .single();

        setUser({
          id: u.id,
          email: u.email || '',
          fullName: prof?.full_name || u.user_metadata?.full_name || 'Cosmic Seeker',
          preferredLanguage: prof?.preferred_language === 'hi' ? 'hi' : 'en',
          isAdmin: Boolean(prof?.is_admin),
        });
      }
      setLoading(false);
    };

    loadSession();

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
      } else {
        loadSession();
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      const demo: UserProfile = {
        id: `demo-${email.toLowerCase()}`,
        email,
        fullName: email.split('@')[0],
        preferredLanguage: 'en',
        isAdmin: email.toLowerCase().includes('admin'),
        isDemo: true,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      return {};
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { error: error.message } : {};
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) {
      const demo: UserProfile = {
        id: `demo-${Date.now()}`,
        email,
        fullName,
        preferredLanguage: 'en',
        isAdmin: false,
        isDemo: true,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demo));
      setUser(demo);
      return {};
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return error ? { error: error.message } : {};
  };

  const signInDemo = (asAdmin = false) => {
    const demo: UserProfile = {
      id: asAdmin ? 'demo-admin-001' : 'demo-user-001',
      email: asAdmin ? 'admin@jioastro.org' : 'arjun.sharma@jioastro.org',
      fullName: asAdmin ? 'JioAstro Admin' : 'Arjun Sharma',
      preferredLanguage: 'en',
      isAdmin: asAdmin,
      isDemo: true,
    };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demo));
    setUser(demo);
  };

  const updateProfile = async (fullName: string) => {
    if (!user) return;
    const updated = { ...user, fullName };
    setUser(updated);
    if (supabase && !user.isDemo) {
      await supabase.from('profiles').update({ full_name: fullName }).eq('id', user.id);
    } else {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated));
    }
  };

  const signOut = async () => {
    if (supabase && !user?.isDemo) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabaseReady: isSupabaseConfigured,
        signIn,
        signUp,
        signInDemo,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
