"use client";

import { useCallback } from "react";
import { useAuth } from "@/components/providers/auth-provider";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Authorized fetch helper for calling protected backend endpoints directly
 * from client components. Attaches `Authorization: Bearer <accessToken>`
 * from AuthProvider's in-memory token; on a 401 it makes exactly one silent
 * call to /api/auth/refresh and retries the original request once before
 * giving up (per CLAUDE.md section 9's token-refresh flow).
 *
 * `path` is relative to NEXT_PUBLIC_API_URL, e.g. `apiFetch("/posts/mine")`.
 *
 * Halaman sebaiknya TIDAK memakai ini langsung: pakai useApi / useApiQuery dari
 * lib/api.ts, yang membungkus fungsi ini dan menambahkan penanganan error standar.
 */
export function useApiClient() {
  const { accessToken, refresh, logout } = useAuth();

  return useCallback(
    async (path: string, init: RequestInit = {}) => {
      const doFetch = (token: string | null) =>
        fetch(`${API_URL}${path}`, {
          ...init,
          headers: {
            ...(init.headers ?? {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

      let res = await doFetch(accessToken);

      if (res.status === 401) {
        const refreshed = await refresh();
        if (refreshed) {
          res = await doFetch(refreshed.accessToken);
        } else {
          // Refresh also failed — session is truly gone, clear local state.
          await logout();
        }
      }

      return res;
    },
    [accessToken, refresh, logout]
  );
}
