"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { SessionUser } from "@/lib/auth-types";

interface RefreshResult {
  accessToken: string;
  user: SessionUser;
}

interface AuthContextValue {
  user: SessionUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /**
   * Silently rotates the refresh cookie and returns a fresh access token +
   * user, or null if there's no valid session. Used on mount to hydrate the
   * session, and by the authorized-fetch client (lib/api-client.ts) to
   * recover from a 401.
   */
  refresh: () => Promise<RefreshResult | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Holds the access token + user in memory only (React state), per CLAUDE.md
// section 9 — never localStorage. The refresh token itself never reaches
// this component; it lives solely in the httpOnly cookie the BFF routes
// (app/api/auth/*) manage.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async (): Promise<RefreshResult | null> => {
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      if (!res.ok) {
        setUser(null);
        setAccessToken(null);
        return null;
      }
      const data = (await res.json()) as RefreshResult;
      setUser(data.user);
      setAccessToken(data.accessToken);
      return data;
    } catch {
      setUser(null);
      setAccessToken(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // A 401 here just means "logged out" — ignore and land on the
      // logged-out state rather than surfacing an error.
      await refresh();
      if (!cancelled) setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
    // Only run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      let message = "Email atau password salah.";
      try {
        const data = await res.json();
        if (data?.message) message = data.message;
      } catch {
        // ignore parse failure, keep default message
      }
      throw new Error(message);
    }

    const data = (await res.json()) as RefreshResult;
    setUser(data.user);
    setAccessToken(data.accessToken);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setAccessToken(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, accessToken, isLoading, login, logout, refresh }),
    [user, accessToken, isLoading, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
