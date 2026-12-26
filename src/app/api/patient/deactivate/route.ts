import { serial, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";

import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["patient"]);
    if (auth.error) return auth.error;
    const payload = auth.user;

    await serial(async tx => {
      await tx.user.update({
        where: { id: payload.id, tokenVersion: payload.tokenVersion },
        data: { isActive: false, tokenVersion: { increment: 1 } },
      });
      await writeAuditLog({ userId: payload.id, action: "DEACTIVATE", category: "auth" }, tx);
    });

    const res = NextResponse.json({ message: "Account deactivated successfully." });
    res.cookies.set("token", "", { maxAge: 0, path: "/" });
    return res;
  } catch (err) {
    console.error("[api/patient/deactivate] Error:", err);
    return failure(err);
  }
}
