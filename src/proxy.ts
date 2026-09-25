import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

/**
 * Role-based access control table.
 * Keys are path prefixes; values are the roles allowed to access them.
 * H1 — management added to /management gate.
 * H2 — unauthorized (wrong role) → /403, not /login.
 */
const ACCESS: Record<string, readonly string[]> = {
  "/patient":    ["patient", "doctor", "admin"],
  "/doctor":     ["doctor", "admin"],
  "/management": ["management", "admin"],
  "/admin":      ["admin"],
};

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const prefix = Object.keys(ACCESS).find((p) => pathname.startsWith(p));

  if (prefix) {
    // No token at all → send to login (with ?next= for redirect-after-auth)
    if (!token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    const payload = await verifyToken(token);

    // Token present but invalid/expired → send to login
    if (!payload) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    // Authenticated but wrong role → send to 403 (not login — H2)
    if (!ACCESS[prefix].includes(payload.role)) {
      return NextResponse.redirect(new URL("/403", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/patient/:path*", "/doctor/:path*", "/admin/:path*", "/management/:path*"],
};
