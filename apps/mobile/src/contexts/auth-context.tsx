//=========================================
//apps\mobile\src\contexts\auth-context.tsx
//=========================================

import { createContext, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { clearToken, fetchCurrentUser, readToken, readUser, type AuthUser, login as loginRequest } from '@/lib/api';

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
  signIn: (identifier: string, password: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const activeSessionToken = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([readToken(), readUser()]).then(([savedToken, savedUser]) => {
      if (!active) return;
      if (savedToken && savedUser) {
        activeSessionToken.current = savedToken;
        setToken(savedToken);
        setUser(savedUser);
        setLoading(false);
        void fetchCurrentUser(savedToken).then((freshUser) => {
          if (active && activeSessionToken.current === savedToken && freshUser) setUser(freshUser);
        }).catch(() => undefined);
        return;
      }
      setLoading(false);
    }).catch(() => setLoading(false));
    return () => { active = false; };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    token,
    user,
    loading,
    signIn: async (identifier, password) => {
      const session = await loginRequest(identifier, password);
      activeSessionToken.current = session.token;
      setToken(session.token);
      setUser(session.user);
    },
    refreshUser: async () => {
      if (!token) return;
      const sessionToken = token;
      const freshUser = await fetchCurrentUser(sessionToken).catch(() => null);
      if (freshUser && activeSessionToken.current === sessionToken) setUser(freshUser);
    },
    signOut: async () => {
      activeSessionToken.current = null;
      await clearToken();
      setToken(null);
      setUser(null);
    },
  }), [token, user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return context;
}
