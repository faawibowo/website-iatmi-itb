import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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
