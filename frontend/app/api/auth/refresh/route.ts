import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "@/lib/auth-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// BFF proxy for POST /auth/refresh. Reads the httpOnly refresh cookie
// (never exposed to client JS), rotates it via the backend, and returns a
// fresh {accessToken,user} pair. Used both to silently hydrate a session on
// app load and by the authorized-fetch client to recover from a 401.
export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    const res = NextResponse.json(null, { status: 401 });
    res.cookies.delete(REFRESH_COOKIE_NAME);
    return res;
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
  } catch {
    const res = NextResponse.json(null, { status: 401 });
    res.cookies.delete(REFRESH_COOKIE_NAME);
    return res;
  }

  if (!backendRes.ok) {
    const res = NextResponse.json(null, { status: 401 });
    res.cookies.delete(REFRESH_COOKIE_NAME);
    return res;
  }

  const data = await backendRes.json();
  const res = NextResponse.json({
    accessToken: data.accessToken,
    user: data.user,
  });
  res.cookies.set(
    REFRESH_COOKIE_NAME,
    data.refreshToken,
    refreshCookieOptions()
  );
  return res;
}
