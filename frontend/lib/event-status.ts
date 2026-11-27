// Pure helper for deriving an event's current/upcoming/past status from its
// dates. Lives outside lib/mock-data.ts so real (API-backed) components can
// use it without pulling in mock data. CLAUDE.md section 4 notes this status
// is never persisted — it's always computed from startDate/endDate vs now.

import type { EventStatus } from "@/lib/types";

export function getEventStatus(event: {
  startDate: string;
  endDate?: string | null;
}): EventStatus {
  const start = new Date(event.startDate).getTime();
  const end = new Date(event.endDate ?? event.startDate).getTime();
  const nowTime = Date.now();
  if (nowTime < start) return "upcoming";
  if (nowTime > end) return "past";
  return "current";
}
