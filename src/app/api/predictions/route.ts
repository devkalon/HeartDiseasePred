import { forbidden } from "@/lib/audit";
import { serial, failure, Problem } from "@/lib/atomic";
import {notify} from "@/lib/notifications";
import { publish, chart } from "@/lib/events";
import { NextResponse, NextRequest } from "next/server";

import { requireAuth, optionalAuth, canDoctorAccessPatient, hasAdminClinicalPermission } from "@/lib/rbac";
import { getMlApiUrl } from "@/lib/ml-url";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";
import { z } from "zod";

export const dynamic = "force-dynamic";

// All 13 original UCI Heart Disease clinical features — never insert artificial defaults
const predictionInputSchema = z.object({
  age: z.number().int().min(18).max(120),
  sex: z.number().int().min(0).max(1),
  chest_pain_type: z.number().int().min(1).max(4),
  resting_bp: z.number().int().min(60).max(260),
  cholesterol: z.number().int().min(80).max(700),
  fasting_blood_sugar: z.number().int().min(0).max(1),
  resting_ecg: z.number().int().min(0).max(2),
  max_heart_rate: z.number().int().min(50).max(230),
  exercise_angina: z.number().int().min(0).max(1),
  oldpeak: z.number().finite().min(-3).max(10),
  st_slope: z.number().int().min(1).max(3),
  ca: z.number().int().min(0).max(3),
  thal: z.number().int().min(1).max(3),
  model_type: z.enum(["stacking", "xgb", "rf", "lgbm", "lr"]).default("stacking"),
  targetPatientUserId: z.string().uuid().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);

    // 1. Auth check (rejects expired/invalid/inactive tokens with 401; allows unauthenticated guest mode)
    const token = req.cookies.get("token")?.value;
    const auth = await optionalAuth(req);
    if (auth.error) return auth.error;
    const payload = auth.user;
    const subject = payload?.id || getClientIp(req);
    const limited = await checkRateLimit("predict:"+(subject || "guest"), subject ? 30 : 300, 60000);
    if(limited) return limited;

    if (payload?.role === "management") {
      return forbidden(payload?.id,"Forbidden: Management accounts cannot run clinical assessments.");
    }

    // 2. Validate input against clinical model feature specification
    const body = await req.json();
    const parsed = predictionInputSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors = parsed.error.issues
        .map((issue) => `${issue.path.join(".") || "field"}: ${issue.message}`)
        .join("; ");
      return NextResponse.json(
        {
          error: `Invalid input parameter(s): ${fieldErrors}`,
          details: parsed.error.flatten(),
        },
        { status: 422 }
      );
    }
    const input = parsed.data;
    if (!payload && input.targetPatientUserId) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
    if (payload?.role === "patient" && input.targetPatientUserId && input.targetPatientUserId !== payload.id) {
      return forbidden(payload?.id,"Forbidden");
    }
    if (payload?.role === "doctor" && input.targetPatientUserId) {
      const access = await canDoctorAccessPatient(payload, input.targetPatientUserId);
      if (!access.allowed) {
        return forbidden(payload?.id,"Patient unavailable or not assigned in your organization");
      }
    }
    if (payload?.role === "admin" && input.targetPatientUserId) {
      const hasPermission = await hasAdminClinicalPermission(payload.id, input.targetPatientUserId);
      if (!hasPermission) {
        return forbidden(payload?.id,"Explicit patient permission is required to record clinical assessments.");
      }
    }

    // 3. Forward to Python ML service
    const mlApiUrl = getMlApiUrl();
    const mlApiKey = process.env.ML_API_KEY;
    if (!mlApiKey) {
      return NextResponse.json(
        { error: "Prediction service credentials are not configured." },
        { status: 500 }
      );
    }

    let mlRes: Response;
    try {
      mlRes = await fetch(`${mlApiUrl}/api/v1/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": mlApiKey,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          age: input.age,
          sex: input.sex,
          chest_pain_type: input.chest_pain_type,
          resting_bp: input.resting_bp,
          cholesterol: input.cholesterol,
          fasting_blood_sugar: input.fasting_blood_sugar,
          resting_ecg: input.resting_ecg,
          max_heart_rate: input.max_heart_rate,
          exercise_angina: input.exercise_angina,
          oldpeak: input.oldpeak,
          st_slope: input.st_slope,
          ca: input.ca,
          thal: input.thal,
          model_type: input.model_type,
        }),
      });
    } catch (networkErr) {
      console.error("[predictions/route] ML service unreachable:", networkErr);
      return NextResponse.json(
        { error: "Cardiovascular prediction service is temporarily unavailable. Please try again in a moment." },
        { status: 503 }
      );
    }

    if (!mlRes.ok) {
      const detail = await mlRes.text().catch(() => "");
      console.error(`[predictions/route] ML service returned ${mlRes.status}: ${detail}`);
      return NextResponse.json(
        { error: "Could not calculate the risk. Please try again later." },
        { status: 502 }
      );
    }

    const mlData = await mlRes.json();

    // 4. Clinical risk tier categorization based on validated thresholds
    const riskLevel = mlData.risk_probability >= 0.80
      ? "critical"
      : mlData.risk_probability >= 0.60
      ? "high"
      : mlData.risk_probability >= 0.35
      ? "medium"
      : "low";

    // 5. If authenticated, attempt persistence to database
    if (payload && (payload.role==="patient" || input.targetPatientUserId)) {
      try {
        // Determine target user (doctor assessing a patient vs patient assessing themselves)
        const targetUserId = (["doctor", "admin"].includes(payload.role) && input.targetPatientUserId)
          ? input.targetPatientUserId
          : payload.id;

        z.object({risk_probability:z.number().min(0).max(1),has_disease:z.boolean()}).parse(mlData);
        const {prediction,event} = await serial(async tx=>{
          const patientProfile=await chart(tx,payload,targetUserId);
          // Persist the real prediction record
          const prediction = await tx.predictionRecord.create({
            data: {
              userId:           targetUserId,
              patientProfileId: patientProfile?.id || null,
              age:              input.age,
              sex:              input.sex,
              cp:               input.chest_pain_type,
              trestbps:         input.resting_bp,
              chol:             input.cholesterol,
              fbs:              input.fasting_blood_sugar,
              restecg:          input.resting_ecg,
              thalach:          input.max_heart_rate,
              exang:            input.exercise_angina,
              oldpeak:          input.oldpeak,
              slope:            input.st_slope,
              ca:               input.ca,
              thal:             input.thal,
              prediction:       mlData.has_disease ? 1 : 0,
              confidence:       mlData.risk_probability,
              riskLevel:        riskLevel,
              modelUsed:        mlData.model_used || "Stacking Ensemble",
            },
          });

          // Update patient profile status and health score if profile exists
          if (patientProfile) {
            const computedScore = Math.max(10, Math.min(99, Math.round((1 - mlData.risk_probability) * 100)));
            await tx.patientProfile.update({
              where: { id: patientProfile.id },
              data: {
                riskLevel,
                healthScore: computedScore,
                lastSeen: new Date(),
                status: riskLevel === "critical" ? "critical" : riskLevel === "high" ? "requires_attention" : "stable",
              },
            });
          }

          await writeAuditLog({userId:payload.id,entityId:prediction.id,action:"CLINICAL_PREDICTION_SAVED",category:"prediction",ipAddress:ip},tx);
          return {prediction,event:await publish(tx,targetUserId,["critical","high"].includes(riskLevel)?"risk":"report")};
        });
        await notify(event);
        return NextResponse.json({
          message: "Cardiovascular assessment completed and recorded to patient record.",
          savedToDatabase: true,
          prediction: {
            ...prediction,
            explanation: mlData.explanation,
            risk_probability: mlData.risk_probability,
            has_disease: mlData.has_disease,
            model_used: mlData.model_used,
          },
        });
      } catch (dbErr) {
        if(dbErr instanceof Problem && dbErr.status===403)return forbidden(payload.id);
        const response=failure(dbErr);
        if(response.status!==500)return response;
        // Preserve the unsaved assessment when storage is unavailable.

      }
    }

    // 6. Unregistered/Guest Assessment — return genuine prediction without inventing DB records
    const tempId = `CDS-TEMP-${Date.now()}`;
    return NextResponse.json({
      message: "Cardiovascular assessment completed (Temporary Session — Not Saved to EHR).",
      savedToDatabase: false,
      isTemporaryAssessment: true,
      saveFailed: Boolean(payload || token),
      prediction: {
        explanation: mlData.explanation,
        id: tempId,
        userId: "unregistered",
        patientProfileId: null,
        age: input.age,
        sex: input.sex,
        cp: input.chest_pain_type,
        trestbps: input.resting_bp,
        chol: input.cholesterol,
        fbs: input.fasting_blood_sugar,
        restecg: input.resting_ecg,
        thalach: input.max_heart_rate,
        exang: input.exercise_angina,
        oldpeak: input.oldpeak,
        slope: input.st_slope,
        ca: input.ca,
        thal: input.thal,
        prediction: mlData.has_disease ? 1 : 0,
        confidence: mlData.risk_probability,
        risk_probability: mlData.risk_probability,
        riskLevel: riskLevel,
        model_used: mlData.model_used || "Stacking Ensemble (XGBoost + LightGBM + RF)",
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("[predictions/route] Unexpected error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Cardiovascular assessment pipeline encountered an unexpected server error." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["patient"]);
    if (auth.error) return auth.error;
    const payload = auth.user;

    const {count}=await serial(async tx=>{
      const result=await tx.predictionRecord.deleteMany({where:{userId:payload.id}});
      await writeAuditLog({userId:payload.id,action:"DELETE_PREDICTIONS",category:"prediction"},tx);
      return result;
    });

    return NextResponse.json({
      message: `Successfully deleted ${count} assessment record(s).`,
      count,
    });
  } catch (err) {
    console.error("[predictions/route] DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete prediction records." }, { status: 500 });
  }
}

