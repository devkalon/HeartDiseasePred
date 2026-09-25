import { NextResponse } from "next/server";

/**
 * POST /api/auth/logout
 * Clears the httpOnly session cookie by setting it to empty with maxAge 0.
 * Use POST (not GET) so a cross-site <img src> cannot force a logout (N1).
 */
export async function POST() {
  const res = NextResponse.json({ message: "Logged out" });
  res.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return res;
}
