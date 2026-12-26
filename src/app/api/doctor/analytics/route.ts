import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, ["doctor"]);
  if (auth.error) return auth.error;

  const doctor = auth.user;
  if (!doctor.administrationId) {
    return NextResponse.json({
      overview: {
        totalPatients: 0,
        totalPredictions: 0,
        highRiskCount: 0,
        riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 },
      },
    });
  }

  try {
    const assignedProfiles = await prisma.patientProfile.findMany({
      where: {
        administrationId: doctor.administrationId,
        administration:{status:"active"},assignedDoctor: { userId: doctor.id,administrationId:doctor.administrationId },
        user: { role: "patient", isActive: true,administrationId:doctor.administrationId },
      },
      select: {
        id: true,
        riskLevel: true,
        _count: { select: { predictions: true } },
      },
    });

    const riskDistribution = { low: 0, medium: 0, high: 0, critical: 0 };
    let totalPredictions = 0;

    for (const p of assignedProfiles) {
      totalPredictions += p._count.predictions;
      const lvl = (p.riskLevel || "low").toLowerCase();
      if (lvl in riskDistribution) {
        riskDistribution[lvl as keyof typeof riskDistribution] += 1;
      }
    }

    return NextResponse.json({
      patientCount: assignedProfiles.length,
      totalPredictions,
      lowRiskCount: riskDistribution.low,
      mediumRiskCount: riskDistribution.medium,
      highRiskCount: riskDistribution.high + riskDistribution.critical,
      overview: {
        totalPatients: assignedProfiles.length,
        totalPredictions,
        highRiskCount: riskDistribution.high + riskDistribution.critical,
        riskDistribution,
      },
    });
  } catch (err) {
    console.error("[api/doctor/analytics] Error:", err);
    return NextResponse.json({ error: "Could not load doctor analytics." }, { status: 500 });
  }
}
