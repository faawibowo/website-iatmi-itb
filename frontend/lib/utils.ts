import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Backend menyimpan media upload sebagai path relatif (`/uploads/xxx.jpg`) yang
 * di-serve oleh backend, bukan oleh Next.js. Ubah jadi URL absolut ke backend.
 * URL yang sudah absolut (http/https/blob/data) dikembalikan apa adanya.
 */
export function resolveMediaUrl(url: string): string {
  if (/^(https?:|blob:|data:)/.test(url)) return url;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "";
  return `${base.replace(/\/$/, "")}${url.startsWith("/") ? "" : "/"}${url}`;
}

/**
 * Rough reading-time estimate for article body content, computed client- or
 * server-side from plain word count (~200 wpm average reading speed).
 * Always returns at least 1 minute so short posts don't show "0 menit".
 */
export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
