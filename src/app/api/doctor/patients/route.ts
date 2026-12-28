import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, ["doctor"]);
  if (auth.error) return auth.error;

  const doctor = auth.user;
  if (!doctor.administrationId) {
    return NextResponse.json({ patients: [], count: 0 });
  }

  try {
    const search = req.nextUrl.searchParams.get("search") || "";

    const profiles = await prisma.patientProfile.findMany({
      where: {
        administrationId: doctor.administrationId,
        administration:{status:"active"}, assignedDoctor: { userId: doctor.id,administrationId:doctor.administrationId },
        user: {
          role: "patient",administrationId:doctor.administrationId,
          isActive: true,
          ...(search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            predictions: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1 },
            ecgRecords: {
              select: { isAbnormal: true, createdAt: true, reviewedAt: true },
              orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1,
            },
            _count: { select: { predictions: true } },
          },
        },
        _count: {
          select: { appointments: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const patients = profiles.map((p) => ({
      id: p.id,
      userId: p.userId,
      createdAt: p.createdAt,
      name: p.user.name,
      email: p.user.email,
      phone: p.user.phone || "",
      age: p.age,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      healthScore: p.healthScore,
      riskLevel: p.user.predictions[0]?.riskLevel ?? p.riskLevel,
      latestEcg: p.user.ecgRecords[0] ?? null,
      status: p.status,
      medicalHistory: p.medicalHistory,
      currentDiagnosis: p.currentDiagnosis,
      notes: p.notes,
      lastSeen: p.lastSeen,
      predictionCount: p.user._count.predictions,
      appointmentCount: p._count.appointments,
      latestPrediction: p.user.predictions[0] || null,
    }));

    return NextResponse.json({ patients, count: patients.length });
  } catch (err) {
    console.error("[api/doctor/patients] Error:", err);
    return NextResponse.json({ error: "Could not load assigned patients." }, { status: 500 });
  }
}
