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

    const latest = records[0];
    if (latest && searchParams.get("explainLatest") === "1") {
      const models = new Map([
        ["Stacking Ensemble", "stacking"], ["stacking", "stacking"],
        ["XGBoost", "xgb"], ["LightGBM", "lgbm"], ["Random Forest", "rf"],
      ]);
      const model = models.get(latest.modelUsed);
      if (model) {
        try {
          const response = await fetch(`${process.env.ML_API_URL || "http://localhost:8000"}/api/v1/predict`, {
            method: "POST",
            signal: AbortSignal.timeout(10000),
            headers: { "Content-Type": "application/json", "X-API-Key": process.env.ML_API_KEY || "" },
            body: JSON.stringify({
              model_type: model, age: latest.age, sex: latest.sex, chest_pain_type: latest.cp,
              resting_bp: latest.trestbps, cholesterol: latest.chol, fasting_blood_sugar: latest.fbs,
              resting_ecg: latest.restecg, max_heart_rate: latest.thalach, exercise_angina: latest.exang,
              oldpeak: latest.oldpeak, st_slope: latest.slope, ca: latest.ca, thal: latest.thal,
            }),
          });
          if (response.ok) {
            const data = await response.json();
            if (models.get(data.model_used) === model && Math.abs(data.risk_probability - latest.confidence) < 1e-7) {
              Object.assign(latest, { explanation: data.explanation });
            }
          }
        } catch {
          console.warn("Latest assessment explanation unavailable");
        }
      }
    }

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
