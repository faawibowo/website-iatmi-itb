import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE_NAME } from "@/lib/auth-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// BFF proxy for POST /auth/logout. Revokes the refresh token on the backend
// (best-effort) and always clears the local cookie regardless of outcome.
export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;

  if (refreshToken) {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });
    } catch {
      // Best-effort — still clear the local cookie below.
    }
  }

  const res = NextResponse.json({ success: true });
  res.cookies.delete(REFRESH_COOKIE_NAME);
  return res;
}
