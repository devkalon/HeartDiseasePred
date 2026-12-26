import { forbidden } from "@/lib/audit";
import { serial, failure, Problem } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { z } from "zod";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth, hasAdminClinicalPermission } from "@/lib/rbac";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const target = await prisma.patientProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!target) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const hasPermission = await hasAdminClinicalPermission(auth.user.id, target.userId);
    if (!hasPermission) {
      return forbidden(auth.user?.id, "Explicit patient permission is required to access individual clinical records.");
    }

    const patient = await prisma.patientProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        administration: true,
        assignedDoctor: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        predictions: {
          orderBy: { createdAt: "desc" },
        },
        appointments: {
          orderBy: { date: "desc" },
          take: 5,
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    return NextResponse.json({ patient });
  } catch (err) {
    console.error("[api/admin/patients/[id]] GET Error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const existing = await prisma.patientProfile.findUnique({
      where: { id },
      select: { userId: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const body = z.object({
      status: z.enum(["stable", "requires_attention", "critical", "good", "discharged"]), riskLevel: z.enum(["low", "medium", "high", "critical"]),
      healthScore: z.coerce.number().int().min(0).max(100), currentDiagnosis: z.string().max(2000), medicalHistory: z.string().max(5000),
      notes: z.string().max(5000), assignedDoctorId: z.string().max(100).nullable(), administrationId: z.string().max(100).nullable()
    }).partial().parse(await req.json());
    const touchesClinicalFields =
      body.status !== undefined ||
      body.riskLevel !== undefined ||
      body.healthScore !== undefined ||
      body.currentDiagnosis !== undefined ||
      body.medicalHistory !== undefined ||
      body.notes !== undefined;

    if (touchesClinicalFields) {
      const hasPermission = await hasAdminClinicalPermission(auth.user.id, existing.userId);
      if (!hasPermission) {
        return forbidden(auth.user?.id, "Explicit patient permission is required to modify clinical records.");
      }
    }

    const updated = await serial(async tx => {
      const old = await tx.patientProfile.findUniqueOrThrow({ where: { id } });
      if (touchesClinicalFields && !await hasAdminClinicalPermission(auth.user.id, old.userId, tx)) throw new Problem(403);
      const org = body.administrationId === undefined ? old.administrationId : body.administrationId || null;
      const doctor = body.assignedDoctorId === undefined ? old.assignedDoctorId : body.assignedDoctorId;
      if (org) await tx.administration.findFirstOrThrow({ where: { id: org, status: "active" } });
      if (doctor && (!org || !await tx.doctorProfile.findFirst({ where: { id: doctor, administrationId: org, user: { role: "doctor", isActive: true, administrationId: org } } }))) throw new Problem(403);
      if (org !== old.administrationId) await tx.user.update({ where: { id: old.userId }, data: { administrationId: org, tokenVersion: { increment: 1 } } });
      await writeAuditLog({ userId: auth.user.id, category: "admin", entityId: id, action: "UPDATE_PATIENT" }, tx);
      return tx.patientProfile.update({
        where: { id },
        data: {
          ...(body.riskLevel ? { riskLevel: body.riskLevel } : {}),
          ...(body.status ? { status: body.status } : {}),
          ...(body.healthScore !== undefined ? { healthScore: Number(body.healthScore) } : {}),
          ...(body.currentDiagnosis !== undefined ? { currentDiagnosis: body.currentDiagnosis } : {}),
          ...(body.medicalHistory !== undefined ? { medicalHistory: body.medicalHistory } : {}),
          ...(body.notes !== undefined ? { notes: body.notes } : {}),
          ...(body.assignedDoctorId !== undefined ? { assignedDoctorId: body.assignedDoctorId || null } : {}),
          ...(body.administrationId !== undefined ? { administrationId: body.administrationId || null } : {}),
        },
        include: {
          user: { select: { name: true, email: true } },
          administration: true,
        },
      });

    });
    return NextResponse.json({ message: "Patient updated successfully", patient: { id: updated.id } });
  } catch (err) {
    return failure(err);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const patient = await prisma.patientProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    // Delete user (cascades to patientProfile & predictions)
    await serial(async tx => {
      await tx.user.delete({ where: { id: patient.userId, role: "patient" } });
      await writeAuditLog({ userId: auth.user.id, category: "admin", entityId: id, action: "DELETE_PATIENT" }, tx);
    });

    return NextResponse.json({ message: "Patient and user record deleted successfully" });
  } catch (err) {
    return failure(err);
  }
}
