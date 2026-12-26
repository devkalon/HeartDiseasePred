import { writeAuditLog } from "./audit";
import type { Tx } from "./atomic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export type AppRole = "patient" | "doctor" | "management" | "admin";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: AppRole;
  tokenVersion: number;
  isActive: boolean;
  administrationId: string | null;
}

type AuthResult =
  | { user: AuthenticatedUser; error?: never }
  | { user?: never; error: NextResponse };

type OptionalAuthResult =
  | { user: AuthenticatedUser | null; error?: never }
  | { user?: never; error: NextResponse };

/**
 * Strict authentication + active account + role check.
 * Denies by default on missing/expired JWT, inactive user, or disallowed role.
 */
export async function requireAuth(
  req: NextRequest,
  allowedRoles?: readonly AppRole[]
): Promise<AuthResult> {
  const token = req.cookies.get("token")?.value;
  if (!token) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const claims = await verifyToken(token);
  if (!claims) {
    return { error: NextResponse.json({ error: "Session expired or invalid" }, { status: 401 }) };
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.id },
    select: {
      id: true,
      email: true,
      name: true,
      tokenVersion: true,
      administration: { select: { status: true } },
      role: true,
      isActive: true,
      administrationId: true,
    },
  });

  if (!user || !user.isActive || (user.administrationId && user.administration?.status !== "active" && ["doctor", "management"].includes(user.role)) || user.role !== claims.role || claims.tokenVersion !== user.tokenVersion) {
    return {
      error: NextResponse.json(
        { error: "Account is inactive or session is invalid" },
        { status: 401 }
      ),
    };
  }

  const typedRole = user.role as AppRole;
  if (allowedRoles && !allowedRoles.includes(typedRole)) {
    await writeAuditLog({ userId: user.id, action: "FORBIDDEN", category: "access" });
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return {
    user: {
      ...user,
      role: typedRole,
    },
  };
}

/**
 * Optional authentication for public/guest-capable endpoints.
 * If a token cookie IS present, it MUST be valid and belong to an active user;
 * expired/invalid/inactive sessions are rejected with 401 instead of falling back to guest.
 */
export async function optionalAuth(req: NextRequest): Promise<OptionalAuthResult> {
  const token = req.cookies.get("token")?.value;
  if (!token) {
    return { user: null };
  }

  const res = await requireAuth(req);
  if (res.error) {
    return { error: res.error };
  }
  return { user: res.user };
}

/**
 * Verifies that a doctor is authorized to access a specific patient:
 * - Both doctor and patient must belong to the same non-null organization (administrationId)
 * - The patient must be assigned to this doctor
 * - The patient account must be active
 */
export async function canDoctorAccessPatient(
  doctor: AuthenticatedUser,
  patientUserId: string, tx: Tx = prisma
): Promise<{ allowed: boolean; patientProfileId?: string }> {
  if (doctor.role !== "doctor" || !doctor.administrationId) {
    return { allowed: false };
  }

  const profile = await tx.patientProfile.findFirst({
    where: {
      userId: patientUserId,
      administrationId: doctor.administrationId,
      administration: { status: "active" },
      assignedDoctor: {
        administrationId: doctor.administrationId,
        user: { isActive: true, role: "doctor", administrationId: doctor.administrationId },
        userId: doctor.id,
      },
      user: {
        administrationId: doctor.administrationId,
        role: "patient",
        isActive: true,
      },
    },
    select: { id: true },
  });

  if (!profile) {
    return { allowed: false };
  }

  return { allowed: true, patientProfileId: profile.id };
}

/**
 * Checks whether an admin has an active, non-expired, non-revoked explicit permission
 * to access a specific patient's individual clinical records.
 */
export async function hasAdminClinicalPermission(
  adminUserId: string,
  patientUserId: string, tx: Tx = prisma
): Promise<boolean> {
  try {

    const rows = await tx.$queryRaw<{ id: string }[]>`
      SELECT id
      FROM cardio_private.admin_clinical_permissions
      WHERE admin_user_id = ${adminUserId}
        AND patient_user_id = ${patientUserId}
        AND revoked = false
        AND expires_at > NOW()
      LIMIT 1
    `;
    return rows.length > 0;
  } catch (err) {
    console.error("[rbac] Failed to check admin clinical permission:", err);
    return false;
  }
}

export async function grantAdminClinicalPermission(params: {
  id: string;
  adminUserId: string;
  patientUserId: string;
  grantedBy: string;
  reason?: string;
  expiresAt: Date;
}, tx: Tx = prisma): Promise<void> {

  await tx.$executeRaw`
    INSERT INTO cardio_private.admin_clinical_permissions
      (id, admin_user_id, patient_user_id, reason, granted_by, expires_at, revoked)
    VALUES
      (${params.id}, ${params.adminUserId}, ${params.patientUserId}, ${params.reason || null}, ${params.grantedBy}, to_timestamp(${params.expiresAt.getTime() / 1000}::double precision), false)
  `;
}

export async function revokeAdminClinicalPermission(
  adminUserId: string,
  patientUserId: string, tx: Tx = prisma
): Promise<void> {

  await tx.$executeRaw`
    UPDATE cardio_private.admin_clinical_permissions
    SET revoked = true
    WHERE admin_user_id = ${adminUserId}
      AND patient_user_id = ${patientUserId}
      AND revoked = false
  `;
}
