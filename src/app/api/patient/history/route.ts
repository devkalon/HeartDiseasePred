import {reportPage,pageSize} from "@/lib/report-page";
import {ZodError} from "zod";
import { serial, failure, Problem } from "@/lib/atomic";

import { forbidden } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";

import { requireAuth, canDoctorAccessPatient, hasAdminClinicalPermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, ["patient", "doctor", "admin"]);
  if (auth.error) return auth.error;
  const payload = auth.user;
  try {

    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId");

    if (payload.role === "patient" && requestedUserId && requestedUserId !== payload.id)
      return forbidden(payload.id);
    const targetUserId = payload.role === "patient" ? payload.id : requestedUserId;
    if (!targetUserId) return NextResponse.json({ error: "Patient userId is required." }, { status: 400 });

    const { records, ecgRecords, userProfile, count } = await serial(async tx => {
      if (payload.role === "doctor" && !(await canDoctorAccessPatient(payload, targetUserId, tx)).allowed) throw new Problem(403);
      if (payload.role === "admin" && !await hasAdminClinicalPermission(payload.id, targetUserId, tx)) throw new Problem(403);
      const query = { where: { userId: targetUserId }, ...reportPage(req.nextUrl) };
      const records = await tx.predictionRecord.findMany(query);
      const ecgRecords = await tx.eCGRecord.findMany({ ...query, omit: { leadDataPreview: true } });
      const userProfile = await tx.user.findFirstOrThrow({
        where: { id: targetUserId, role: "patient", isActive: true },
        select: { id: true, name: true, email: true, patientProfile: true, administration: true }
      });
      return {records,ecgRecords,userProfile,count:await tx.predictionRecord.count({where:query.where})};
    });

    return NextResponse.json({
      records:records.slice(0,pageSize),ecgRecords:ecgRecords.slice(0,pageSize),
      more:records.length>pageSize||ecgRecords.length>pageSize,
      user: userProfile,count,
    });
  } catch (err) {
    if (err instanceof Problem && err.status === 403) return forbidden(payload.id);
    if (err instanceof Problem || err instanceof ZodError) return failure(err);
    console.error("[api/patient/history] Error:", err);
    return NextResponse.json({ error: "Failed to fetch prediction history" }, { status: 500 });
  }
}
