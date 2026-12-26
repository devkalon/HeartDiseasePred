import { forbidden } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, ["management"]);
  if (auth.error) return auth.error;

  const orgId = auth.user.administrationId;
  if (!orgId) {
    return forbidden(auth.user?.id,"Management account is not assigned to an organization.");
  }

  try {
    const [
      totalPatients,
      totalDoctors,
      totalManagement,
      totalPredictions,
      orgPatientProfiles,
    ] = await Promise.all([
      prisma.user.count({ where: { administrationId: orgId, role: "patient", isActive: true } }),
      prisma.user.count({ where: { administrationId: orgId, role: "doctor", isActive: true } }),
      prisma.user.count({ where: { administrationId: orgId, role: "management", isActive: true } }),
      prisma.predictionRecord.count({
        where: { user: { administrationId: orgId } },
      }),
      prisma.patientProfile.findMany({
        where: { administrationId: orgId, user: { isActive: true } },
        select: { riskLevel: true },
      }),
    ]);

    const riskDistribution = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const p of orgPatientProfiles) {
      const level = (p.riskLevel || "low").toLowerCase();
      if (level in riskDistribution) {
        riskDistribution[level as keyof typeof riskDistribution] += 1;
      }
    }

    return NextResponse.json({
      patientCount: totalPatients,
      doctorCount: totalDoctors,
      managementCount: totalManagement,
      totalPredictions,
      lowRiskCount: riskDistribution.low,
      mediumRiskCount: riskDistribution.medium,
      highRiskCount: riskDistribution.high + riskDistribution.critical,
      overview: {
        totalPatients,
        totalDoctors,
        totalPredictions,
        activeUsers: totalPatients + totalDoctors + totalManagement,
        roleCounts: {
          patient: totalPatients,
          doctor: totalDoctors,
          management: totalManagement,
        },
        riskDistribution,
      },
    });
  } catch (err) {
    console.error("[api/management/overview] Error:", err);
    return NextResponse.json({ error: "Could not load hospital overview." }, { status: 500 });
  }
}
