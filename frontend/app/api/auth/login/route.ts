import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "@/lib/auth-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// BFF proxy for POST /auth/login. Forwards {email,password} to the NestJS
// backend, then splits its response: the refreshToken is stored as an
// httpOnly cookie (never sent to client JS), while {accessToken,user} goes
// back in the JSON body for the AuthProvider to hold in memory.
export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  if (!body.email || !body.password) {
    return NextResponse.json(
      { message: "Email dan password wajib diisi." },
      { status: 400 }
    );
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: body.email, password: body.password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { message: "Tidak dapat terhubung ke server." },
      { status: 502 }
    );
  }

  if (!backendRes.ok) {
    return NextResponse.json(
      { message: "Email atau password salah." },
      { status: backendRes.status === 401 ? 401 : backendRes.status }
    );
  }

  const data = await backendRes.json();
  const { accessToken, refreshToken, user } = data;

  const res = NextResponse.json({ accessToken, user });
  res.cookies.set(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  return res;
}
