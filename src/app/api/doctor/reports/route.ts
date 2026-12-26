import {reportPage,pageSize} from "@/lib/report-page";
import {ZodError} from "zod";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["doctor"]);
    if (auth.error) return auth.error;

    const doctor = auth.user;
    if (!doctor.administrationId) {
      return NextResponse.json({ reports: [], records: [], ecgRecords: [] });
    }

    const org = doctor.administrationId;
    const query = {
      where: {
        user: {
          isActive: true, role: "patient", administrationId: org, patientProfile: {
            administrationId: org, administration: { status: "active" }, assignedDoctor: { userId: doctor.id, administrationId: org }
          }
        }
      },
      ...reportPage(req.nextUrl), include: { user: { select: { id: true, name: true, email: true } } }
    };
    const records = await prisma.predictionRecord.findMany(query);
    const ecgRecords = await prisma.eCGRecord.findMany({ ...query, omit: { leadDataPreview: true } });

    const reports = records.slice(0,pageSize).map((rec) => ({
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

    return NextResponse.json({ reports, records:records.slice(0,pageSize),ecgRecords:ecgRecords.slice(0,pageSize),
      more:records.length>pageSize||ecgRecords.length>pageSize });
  } catch (err) {
    if(err instanceof ZodError)return NextResponse.json({error:"Invalid page"},{status:400});
    console.error("[api/doctor/reports] Error:", err);
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}
