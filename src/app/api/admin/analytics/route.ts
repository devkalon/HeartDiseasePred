import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    // 1. Genuine user counts
    const [patientCount, doctorCount, adminCount, mgmtCount] = await Promise.all([
      prisma.user.count({ where: { role: "patient" } }),
      prisma.user.count({ where: { role: "doctor" } }),
      prisma.user.count({ where: { role: "admin" } }),
      prisma.user.count({ where: { role: "management" } }),
    ]);

    // 2. Aggregate predictions breakdown (no individual patient PII or clinical biomarkers)
    const [totalPredictions, highRiskCount, mediumRiskCount, lowRiskCount, recentTimestamps] = await Promise.all([
      prisma.predictionRecord.count(),
      prisma.predictionRecord.count({ where: { riskLevel: {in:["high","critical"]} } }),
      prisma.predictionRecord.count({ where: { riskLevel: "medium" } }),
      prisma.predictionRecord.count({ where: { riskLevel: "low" } }),
      prisma.predictionRecord.findMany({
        take: 30,
        orderBy: { createdAt: "desc" },
        select: {
          riskLevel: true,
          createdAt: true,
        },
      }),
    ]);

    // 3. Genuine appointment counts
    const [totalAppointments, scheduledAppointments, completedAppointments] = await Promise.all([
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: "scheduled" } }),
      prisma.appointment.count({ where: { status: "completed" } }),
    ]);

    // 4. Group predictions by month from real records
    const monthlyGroups: Record<string, { total: number; high: number }> = {};
    for (const pred of recentTimestamps) {
      const d = new Date(pred.createdAt);
      const key = d.toLocaleDateString("en-US", { month: "short",year:"numeric" });
      if (!monthlyGroups[key]) monthlyGroups[key] = { total: 0, high: 0 };
      monthlyGroups[key].total += 1;
      if (["high","critical"].includes(pred.riskLevel)) monthlyGroups[key].high += 1;
    }

    const monthlyTrends = Object.entries(monthlyGroups).map(([month, data]) => ({
      month,
      predictions: data.total,
      highRisk: data.high,
    }));

    return NextResponse.json({
      users: {
        total: patientCount + doctorCount + adminCount + mgmtCount,
        patients: patientCount,
        doctors: doctorCount,
        administrators: adminCount,
        management: mgmtCount,
      },
      predictions: {
        total: totalPredictions,
        riskBreakdown: {
          high: highRiskCount,
          medium: mediumRiskCount,
          low: lowRiskCount,
        },
        monthlyTrends,
      },
      appointments: {
        total: totalAppointments,
        scheduled: scheduledAppointments,
        completed: completedAppointments,
      },
    });
  } catch (err) {
    console.error("[api/admin/analytics] Error:", err);
    return NextResponse.json({ error: "Failed to compute analytics from database" }, { status: 500 });
  }
}
