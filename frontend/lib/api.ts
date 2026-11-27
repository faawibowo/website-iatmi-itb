"use client";

// Standar bersama untuk memanggil backend dari halaman dashboard.
// Pakai ini di halaman baru, jangan panggil `fetch` atau `useApiClient` langsung.
//
// 1. Ambil data saat halaman dibuka → useApiQuery
//
//      const { data, isLoading, error, reload } = useApiQuery<ApiRole[]>("/roles");
//      if (isLoading) return <TableSkeleton />;
//      if (error) return <ErrorState error={error} onRetry={reload} />;
//
// 2. Kirim/ubah data (submit form, hapus, upload) → useApi
//
//      const api = useApi();
//      try {
//        await api.post("/roles", { name, permissionNames });
//        toast.success("Role berhasil dibuat.");
//        reload();
//      } catch (err) {
//        toastApiError(err, "Gagal membuat role.");
//      }
//
// Yang sudah ditangani otomatis:
//   - Authorization header + refresh token sekali saat 401 (dari useApiClient)
//   - 401 setelah refresh gagal → sesi habis → diarahkan ke /login
//   - 403 → diarahkan ke /403
//   - Pesan error dari NestJS ({ message: string | string[] }) → ApiError.message
//   - Backend mati / tidak terjangkau → ApiError dengan status 0

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useApiClient } from "@/lib/api-client";

export class ApiError extends Error {
  /** HTTP status. 0 = tidak bisa terhubung ke server. */
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }

  get isNotFound() {
    return this.status === 404;
  }

  /** 401/403: pengguna sudah diarahkan ke halaman lain, jadi tidak perlu toast. */
  get isHandled() {
    return this.status === 401 || this.status === 403;
  }
}

const DEFAULT_MESSAGES: Record<number, string> = {
  0: "Tidak bisa terhubung ke server. Pastikan backend sedang berjalan.",
  400: "Data yang dikirim tidak valid.",
  401: "Sesi kamu sudah berakhir. Silakan login lagi.",
  403: "Kamu tidak punya akses untuk melakukan ini.",
  404: "Data tidak ditemukan.",
  409: "Data bentrok dengan data yang sudah ada.",
  413: "File terlalu besar.",
  500: "Terjadi kesalahan di server.",
};

async function toApiError(res: Response): Promise<ApiError> {
  let message: string | undefined;
  try {
    const body = await res.json();
    // NestJS: { statusCode, message, error }. `message` berupa array untuk error validasi DTO.
    if (Array.isArray(body?.message)) message = body.message.join(", ");
    else if (typeof body?.message === "string") message = body.message;
  } catch {
    // body bukan JSON → pakai pesan default
  }
  return new ApiError(
    res.status,
    message ?? DEFAULT_MESSAGES[res.status] ?? `Permintaan gagal (status ${res.status}).`
  );
}

type Body = Record<string, unknown> | unknown[] | FormData;

export interface Api {
  get<T>(path: string): Promise<T>;
  post<T = unknown>(path: string, body?: Body): Promise<T>;
  patch<T = unknown>(path: string, body?: Body): Promise<T>;
  del<T = unknown>(path: string): Promise<T>;
}

/** Client untuk memanggil backend. Body object dikirim sebagai JSON, FormData sebagai upload file. */
export function useApi(): Api {
  const apiFetch = useApiClient();
  const router = useRouter();

  return useMemo(() => {
    async function request<T>(method: string, path: string, body?: Body): Promise<T> {
      const isForm = typeof FormData !== "undefined" && body instanceof FormData;
      let res: Response;
      try {
        res = await apiFetch(path, {
          method,
          // Untuk FormData, jangan set Content-Type: browser yang mengisi boundary-nya.
          headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
          body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
        });
      } catch {
        throw new ApiError(0, DEFAULT_MESSAGES[0]);
      }

      if (res.status === 401) {
        // useApiClient sudah mencoba refresh dan logout; tinggal arahkan ke halaman login.
        router.replace("/login");
        throw await toApiError(res);
      }
      if (res.status === 403) {
        router.replace("/403");
        throw await toApiError(res);
      }
      if (!res.ok) throw await toApiError(res);

      const text = await res.text();
      return (text ? JSON.parse(text) : undefined) as T;
    }

    return {
      get: (path) => request("GET", path),
      post: (path, body) => request("POST", path, body),
      patch: (path, body) => request("PATCH", path, body),
      del: (path) => request("DELETE", path),
    };
  }, [apiFetch, router]);
}

/** Tampilkan toast error yang sesuai. 401/403 dilewati karena pengguna sudah diarahkan. */
export function toastApiError(error: unknown, fallback = "Terjadi kesalahan. Coba lagi.") {
  if (error instanceof ApiError) {
    if (error.isHandled) return;
    toast.error(error.message || fallback);
    return;
  }
  toast.error(fallback);
}

export interface ApiQuery<T> {
  data: T | undefined;
  error: ApiError | null;
  isLoading: boolean;
  /** Ambil ulang data, misalnya setelah create/update/delete. */
  reload: () => Promise<void>;
}

/**
 * Ambil data dari backend saat komponen tampil, dan setiap kali `path` berubah.
 * Kirim `null` sebagai path untuk menunda (misal menunggu id atau role user tersedia).
 */
export function useApiQuery<T>(path: string | null): ApiQuery<T> {
  const api = useApi();
  // Simpan api terbaru di ref supaya pergantian access token tidak memicu fetch ulang.
  const apiRef = useRef(api);
  apiRef.current = api;

  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<ApiError | null>(null);
  const [isLoading, setIsLoading] = useState(path !== null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (path === null) return;
    const id = ++requestId.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await apiRef.current.get<T>(path);
      if (id === requestId.current) setData(result);
    } catch (err) {
      if (id === requestId.current) {
        setError(err instanceof ApiError ? err : new ApiError(0, DEFAULT_MESSAGES[0]));
      }
    } finally {
      if (id === requestId.current) setIsLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, error, isLoading, reload: load };
}
