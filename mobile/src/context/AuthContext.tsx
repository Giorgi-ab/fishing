import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { deleteSessionItem, getSessionItem, setSessionItem } from "../storage/sessionStorage";
import type { AuthUser } from "../types/api";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const tokenKey = "georgia-fishing-token";
const userKey = "georgia-fishing-user";
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const [savedToken, savedUser] = await Promise.all([getSessionItem(tokenKey), getSessionItem(userKey)]);
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser) as AuthUser);
      }
      setLoading(false);
    }

    void restoreSession();
  }, []);

  const saveSession = useCallback(async (nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
    await Promise.all([setSessionItem(tokenKey, nextToken), setSessionItem(userKey, JSON.stringify(nextUser))]);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await api.login({ email, password });
      await saveSession(response.token, response.user);
    },
    [saveSession]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const response = await api.register({ name, email, password });
      await saveSession(response.token, response.user);
    },
    [saveSession]
  );

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    await Promise.all([deleteSessionItem(tokenKey), deleteSessionItem(userKey)]);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [loading, login, logout, register, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return value;
}
