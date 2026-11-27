// Server-side fetch helpers for the backend's public endpoints (no auth
// required). Used from server components (home, /kegiatan, /artikel and
// their detail pages) with `cache: "no-store"` per CLAUDE.md section 8.
//
// Every function swallows network/parse failures and degrades to an empty
// result instead of throwing, so a backend that isn't running (including at
// `next build` time, if a route is ever statically evaluated) can't crash
// rendering — the calling page is expected to render its EmptyState in that
// case.

import type { ApiEventListItem, ApiPost } from "@/lib/api-types";
import type { EventStatus, PostType } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function fetchPosts(type?: PostType): Promise<ApiPost[]> {
  try {
    const url = new URL("/posts", API_URL);
    if (type) url.searchParams.set("type", type);
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as ApiPost[];
  } catch {
    return [];
  }
}

export async function fetchPostBySlug(slug: string): Promise<ApiPost | null> {
  try {
    const url = new URL(`/posts/${encodeURIComponent(slug)}`, API_URL);
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as ApiPost;
  } catch {
    return null;
  }
}

export async function fetchEvents(
  status?: EventStatus
): Promise<ApiEventListItem[]> {
  try {
    const url = new URL("/events", API_URL);
    if (status) url.searchParams.set("status", status);
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return [];
    return (await res.json()) as ApiEventListItem[];
  } catch {
    return [];
  }
}

export async function fetchEventBySlug(
  slug: string
): Promise<ApiEventListItem | null> {
  try {
    const url = new URL(`/events/${encodeURIComponent(slug)}`, API_URL);
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as ApiEventListItem;
  } catch {
    return null;
  }
}
