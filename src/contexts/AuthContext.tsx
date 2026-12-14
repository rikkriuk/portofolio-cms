import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  cmsApi,
  hasPermission,
  loadSession,
  registerLogoutHandler,
  saveSession,
} from '../services/api';
import type { CmsUser } from '../types';

interface AuthContextValue {
  user: CmsUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  can: (resource: string, action: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<CmsUser | null>(() => loadSession()?.user ?? null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(loadSession()));

  const logout = useCallback(() => {
    saveSession(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const existing = loadSession();
    if (!existing) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await cmsApi.auth.me();
      const merged: CmsUser = {
        ...existing.user,
        ...profile,
        permissions: profile.permissions ?? existing.user.permissions,
      };
      saveSession({ ...existing, user: merged });
      setUser(merged);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    registerLogoutHandler(logout);
    refreshUser();
  }, [logout, refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const session = await cmsApi.auth.loginCms(email, password);
    setUser(session.user);
  }, []);

  const can = useCallback(
    (resource: string, action: string) =>
      hasPermission(user?.permissions, resource, action),
    [user],
  );

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser, can }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
