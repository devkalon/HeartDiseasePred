import { serial, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import prisma from "@/lib/db";
import {
  requireAuth,
  grantAdminClinicalPermission,
  revokeAdminClinicalPermission,

} from "@/lib/rbac";

export const dynamic = "force-dynamic";

const grantSchema = z.object({
  adminUserId: z.string().uuid(),
  patientUserId: z.string().min(1).optional(),
  reason: z.string().max(300).optional(),
  durationMinutes: z.number().int().min(5).max(1440).default(60),
});

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, ["patient", "admin"]);
  if (auth.error) return auth.error;



  if (auth.user.role === "patient") {
    const grants = await prisma.$queryRaw<
      Array<{
        id: string;
        admin_user_id: string;
        reason: string | null;
        expires_at: Date;
        revoked: boolean;
        created_at: Date;
      }>
    >`
      SELECT id, admin_user_id, reason, expires_at, revoked, created_at
      FROM cardio_private.admin_clinical_permissions
      WHERE patient_user_id = ${auth.user.id}
        AND revoked = false
        AND expires_at > NOW()
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ grants });
  }

  const grants = await prisma.$queryRaw<
    Array<{
      id: string;
      patient_user_id: string;
      reason: string | null;
      expires_at: Date;
      created_at: Date;
    }>
  >`
    SELECT id, patient_user_id, reason, expires_at, created_at
    FROM cardio_private.admin_clinical_permissions
    WHERE admin_user_id = ${auth.user.id}
      AND revoked = false
      AND expires_at > NOW()
    ORDER BY created_at DESC
  `;
  return NextResponse.json({ grants });
}

/**
 * Only a patient can grant an admin explicit time-limited permission
 * to view their individual clinical records.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, ["patient"]);
  if (auth.error) return auth.error;

  const body = await req.json().catch(() => ({}));
  const parsed = grantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid permission request." }, { status: 400 });
  }

  const adminUser = await prisma.user.findFirst({
    where: { id: parsed.data.adminUserId, role: "admin", isActive: true },
    select: { id: true },
  });
  if (!adminUser) {
    return NextResponse.json({ error: "Administrator account not found." }, { status: 404 });
  }

  const expiresAt = new Date(Date.now() + parsed.data.durationMinutes * 60_000);
  const id = randomUUID();

  try {
    await serial(async tx => {
      await tx.user.update({ where: { id: auth.user.id, isActive: true, tokenVersion: auth.user.tokenVersion }, data: { updatedAt: new Date() } });
      await tx.user.findFirstOrThrow({ where: { id: adminUser.id, role: "admin", isActive: true } });
      await revokeAdminClinicalPermission(adminUser.id, auth.user.id, tx);
      await grantAdminClinicalPermission({
        id,
        adminUserId: adminUser.id,
        patientUserId: auth.user.id,
        grantedBy: auth.user.id,
        reason: parsed.data.reason,
        expiresAt,
      }, tx);
      await writeAuditLog({ userId: auth.user.id, category: "access", action: "GRANT_ACCESS" }, tx);
    });
  } catch (e) { return failure(e) }

  return NextResponse.json({ granted: true, id, expiresAt }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req, ["patient"]);
  if (auth.error) return auth.error;

  const adminUserId = req.nextUrl.searchParams.get("adminUserId");
  if (!z.string().uuid().safeParse(adminUserId).success || !adminUserId) {
    return NextResponse.json({ error: "adminUserId is required." }, { status: 400 });
  }

  try {
    await serial(async tx => {
      await tx.user.update({ where: { id: auth.user.id, isActive: true, tokenVersion: auth.user.tokenVersion }, data: { updatedAt: new Date() } });
      await revokeAdminClinicalPermission(adminUserId, auth.user.id, tx);
      await writeAuditLog({ userId: auth.user.id, category: "access", action: "REVOKE_ACCESS" }, tx);
    });
  } catch (e) { return failure(e) }
  return NextResponse.json({ revoked: true });
}
