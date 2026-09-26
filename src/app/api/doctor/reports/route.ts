import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload || !["doctor", "admin", "management"].includes(payload.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const records = await prisma.predictionRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    const reports = records.map((rec) => ({
      id: rec.id,
      patient: rec.user.name || "Anonymous Patient",
      patientEmail: rec.user.email,
      title: `Cardiovascular Risk Assessment (${rec.modelUsed})`,
      date: rec.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      createdAt: rec.createdAt.toISOString(),
      type: "prediction",
      status: "ready",
      risk: Math.round(rec.confidence * 100),
      riskLevel: rec.riskLevel,
      biomarkers: {
        age: rec.age,
        sex: rec.sex === 1 ? "Male" : "Female",
        cp: rec.cp,
        trestbps: rec.trestbps,
        chol: rec.chol,
        fbs: rec.fbs,
        restecg: rec.restecg,
        thalach: rec.thalach,
        exang: rec.exang,
        oldpeak: rec.oldpeak,
        slope: rec.slope,
        ca: rec.ca,
      },
    }));

    return NextResponse.json({ reports });
  } catch (err) {
    console.error("[api/doctor/reports] Error:", err);
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}
