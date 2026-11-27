import { NextRequest, NextResponse } from "next/server";
import { REFRESH_COOKIE_NAME } from "@/lib/auth-cookie";

// Presence gate for /dashboard/*, per CLAUDE.md section 9 point 5: real JWT
// verification stays server-side on the NestJS backend (and client-side via
// AuthProvider's silent refresh + RBAC-driven UI). This middleware only
// checks that a refresh_token cookie exists, so a fully logged-out visitor
// is bounced to /login before the dashboard shell ever renders.
export function middleware(request: NextRequest) {
  const hasSession = request.cookies.has(REFRESH_COOKIE_NAME);

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
