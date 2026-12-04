import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setOnExpired, tokenStore } from './api';
import type { User } from './types';

interface Auth {
  token: string | null;
  user: User | undefined;
  isAdmin: boolean;
  error: Error | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(tokenStore.get);

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    queryClient.clear(); // nada del usuario anterior queda en memoria
  }, [queryClient]);

  useEffect(() => setOnExpired(logout), [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api<{ access_token: string }>('/auth/login', { method: 'POST', body: { email, password } });
    tokenStore.set(result.access_token);
    setToken(result.access_token);
  }, []);

  const me = useQuery({ queryKey: ['me'], queryFn: () => api<User>('/api/users/me'), enabled: token !== null });

  const value = useMemo<Auth>(
    () => ({ token, user: me.data, isAdmin: me.data?.role === 'admin', error: me.error, login, logout }),
    [token, me.data, me.error, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return auth;
}
