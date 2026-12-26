import { serial, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth } from "@/lib/rbac";
import { NextResponse } from "next/server";

/**
 * POST /api/auth/logout
 * Clears the httpOnly session cookie by setting it to empty with maxAge 0.
 * Use POST (not GET) so a cross-site <img src> cannot force a logout (N1).
 */
export async function POST(req: import("next/server").NextRequest) {
  const { user } = await requireAuth(req);
  if (user) try {
    await serial(async tx => {
      await tx.user.updateMany({ where: { id: user.id, tokenVersion: user.tokenVersion }, data: { tokenVersion: { increment: 1 } } });
      await writeAuditLog({ userId: user.id, action: "LOGOUT", category: "auth" }, tx);
    });
  } catch (e) { return failure(e) }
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
