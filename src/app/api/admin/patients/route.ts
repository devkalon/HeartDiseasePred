import type {Prisma} from "@prisma/client";
import { serial, failure, Problem } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth, hasAdminClinicalPermission } from "@/lib/rbac";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createPatientSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(12).refine(value=>Buffer.byteLength(value)<=72,"Use at most 72 bytes"),
  age: z.number().int().min(1).max(120),
  gender: z.enum(["male", "female", "other"]),
  bloodGroup: z.string().default("O+"),
  phone: z.string().optional(),
  city: z.string().optional(),
  address: z.string().optional(),
  medicalHistory: z.string().optional(),
  currentDiagnosis: z.string().optional(),
  riskLevel: z.enum(["low", "medium", "high", "critical"]).default("low"),
  status: z.enum(["stable", "requires_attention", "critical", "good", "discharged"]).default("stable"),
  administrationId: z.string().optional(),
  assignedDoctorId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const risk = searchParams.get("risk") || "all";
    const status = searchParams.get("status") || "all";
    const administrationId = searchParams.get("administrationId");

    // Build Prisma query filter
    const where: Prisma.PatientProfileWhereInput = {};

    if (risk !== "all") where.riskLevel = risk;
    if (status !== "all") where.status = status;
    if (administrationId) where.administrationId = administrationId;

    if (search) {
      where.OR = [
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const patients = await prisma.patientProfile.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            isActive: true,
            createdAt: true,
          },
        },
        administration: {
          select: { id: true, name: true, code: true, city: true },
        },
        assignedDoctor: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        predictions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            prediction: true,
            confidence: true,
            riskLevel: true,
            createdAt: true,
            trestbps: true,
            chol: true,
            thalach: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const formatted = await Promise.all(
      patients.map(async (p) => {
        const hasClinicalConsent = await hasAdminClinicalPermission(auth.user.id, p.userId);
        const latestPred = hasClinicalConsent ? p.predictions[0] : null;
        return {
          id: p.id,
          userId: p.userId,
          name: p.user.name,
          email: p.user.email,
          phone: p.user.phone,
          age: p.age,
          gender: p.gender,
          bloodGroup: hasClinicalConsent ? p.bloodGroup : null,
          city: p.city,
          address: p.address,
          medicalHistory: hasClinicalConsent ? p.medicalHistory : null,
          currentDiagnosis: hasClinicalConsent ? p.currentDiagnosis : null,
          healthScore: hasClinicalConsent ? p.healthScore : null,
          riskLevel: hasClinicalConsent ? p.riskLevel : "restricted",
          status: hasClinicalConsent ? p.status : "restricted",
          notes: hasClinicalConsent ? p.notes : null,
          clinicalAccessGranted: hasClinicalConsent,
          administration: p.administration ? { id: p.administration.id, name: p.administration.name, code: p.administration.code } : null,
          assignedDoctor: p.assignedDoctor ? { id: p.assignedDoctor.id, name: p.assignedDoctor.user.name, specialization: p.assignedDoctor.specialization } : null,
          latestPrediction: latestPred || null,
          updatedAt: p.updatedAt,
        };
      })
    );

    return NextResponse.json({ patients: formatted, count: formatted.length });
  } catch (err) {
    console.error("[api/admin/patients] Error:", err);
    return NextResponse.json({ error: "Failed to fetch patients", details: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createPatientSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await serial(async tx => {
      if (data.assignedDoctorId && (!data.administrationId || !await tx.doctorProfile.findFirst({
        where: {
          id: data.assignedDoctorId, administrationId: data.administrationId,
          administration: { status: "active" }, user: { isActive: true, role: "doctor", administrationId: data.administrationId }
        }
      }))) throw new Problem(403);
      await writeAuditLog({ userId: auth.user.id, action: "CREATE_ACCOUNT", category: "admin" }, tx);
      return tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          role: "patient",
          phone: data.phone,
          administrationId: data.administrationId || null,
          patientProfile: {
            create: {
              age: data.age,
              gender: data.gender,
              bloodGroup: data.bloodGroup,
              city: data.city,
              address: data.address,
              medicalHistory: data.medicalHistory,
              currentDiagnosis: data.currentDiagnosis,
              riskLevel: data.riskLevel,
              status: data.status,
              administrationId: data.administrationId || null,
              assignedDoctorId: data.assignedDoctorId || null,
            },
          },
        },
        include: {
          patientProfile: true,
        },
      });
    });

    return NextResponse.json({
      message: "Patient registered successfully",
      patient: user.patientProfile,
      user: { id: user.id, email: user.email, name: user.name },
    }, { status: 201 });
  } catch (err) { return failure(err) }
}
