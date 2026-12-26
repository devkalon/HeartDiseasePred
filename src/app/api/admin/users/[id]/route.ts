import { NextRequest } from "next/server";
import { scoped, serial, Problem } from "@/lib/atomic";

import { writeAuditLog } from "@/lib/audit";
import { z } from "zod";
export function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return scoped(req, ["admin"], async admin => {
    const id = z.string().uuid().parse((await params).id);
    const change = z.union([z.strictObject({ isActive: z.boolean() }), z.strictObject({ forceSignOut: z.literal(true) })]).parse(await req.json());
    if (id === admin.id) throw new Problem(403);
    return serial(async tx => {
      const isActive = "isActive" in change ? change.isActive : undefined;
      const account = await tx.user.update({
        where: { id, role: { in: ["doctor", "management", "patient"] }, isActive: isActive === undefined ? undefined : !isActive },
        data: { isActive, tokenVersion: { increment: 1 } }, select: { id: true, isActive: true }
      });
      await writeAuditLog({ userId: admin.id, category: "admin", action: isActive === undefined ? "FORCE_LOGOUT" : isActive ? "ACTIVATE" : "DEACTIVATE", entityId: id }, tx);
      return account;
    });
  });
}
