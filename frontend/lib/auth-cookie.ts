// Shared constants for the httpOnly refresh-token cookie set by the BFF
// route handlers under app/api/auth/*. Per CLAUDE.md section 9: the access
// token stays in memory on the client, only the refresh token is persisted,
// and only as an httpOnly cookie (never reachable from client JS).

export const REFRESH_COOKIE_NAME = "refresh_token";

// ~7 days, matching the backend's JWT_REFRESH_EXPIRES default.
export const REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function refreshCookieOptions() {
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: REFRESH_COOKIE_MAX_AGE,
  };
}
