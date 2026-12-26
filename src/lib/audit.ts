import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function writeAuditLog(params: {
  userId?: string | null;
  action: string;
  category: "auth" | "prediction" | "admin" | "system" | "access";
  details?: string;
  entityId?: string;
  ipAddress?: string;
}, tx: import('@prisma/client').Prisma.TransactionClient = prisma): Promise<void> {
  try {
    await tx.auditLog.create({
      data: {
        userId: params.userId || null,
        action: params.action,
        entity: params.category,
        entityId: params.entityId ?? null,
        details: params.details ? params.details.slice(0, 500) : null,
        ipAddress: params.ipAddress || null,
      },
    });
  } catch (err) {
    if (tx !== prisma) throw err;
    console.warn("[audit] Failed to write audit log:", err instanceof Error ? err.message : err);
  }
}

export async function forbidden(userId: string | undefined, error = "Forbidden") {
  await writeAuditLog({ userId, category: "access", action: "FORBIDDEN" });
  return NextResponse.json({ error }, { status: 403 });
}
