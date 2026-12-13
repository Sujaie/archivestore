import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  type AuthUser,
} from '../lib/api';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const refreshUser = useCallback(async (signal?: AbortSignal): Promise<AuthUser | null> => {
    try {
      const current = await fetchCurrentUser(signal);
      setUser(current);
      return current;
    } catch {
      if (!signal?.aborted) {
        setUser(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshUser(controller.signal).finally(() => {
      if (!controller.signal.aborted) {
        setIsAuthLoading(false);
      }
    });
    return () => controller.abort();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const loggedIn = await loginUser({ email, password });
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthUser> => {
      const created = await registerUser({ name, email, password });
      setUser(created);
      return created;
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    await logoutUser();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAuthLoading,
        login,
        register,
        logout,
        refreshUser: () => refreshUser(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
