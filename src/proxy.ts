import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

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
    if (!token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    const payload = await verifyToken(token);

    if (!payload) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    if (!ACCESS[prefix].includes(payload.role)) {
      return NextResponse.redirect(new URL("/403", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/patient/:path*", "/doctor/:path*", "/admin/:path*", "/management/:path*"],
};
