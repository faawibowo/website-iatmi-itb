export type EventStatus = 'upcoming' | 'current' | 'past';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function computeEventStatus(startDate: Date, endDate: Date | null, now: Date = new Date()): EventStatus {
  const effectiveEnd = endDate ?? new Date(startDate.getTime() + ONE_DAY_MS - 1);
  if (now < startDate) {
    return 'upcoming';
  }
  if (now > effectiveEnd) {
    return 'past';
  }
  return 'current';
}
