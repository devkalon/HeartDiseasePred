import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

// The 11 features the model was trained on — single source of truth (H4)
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
  oldpeak: z.number().min(-3).max(10),
  st_slope: z.number().int().min(1).max(3),
  model_type: z.string().default("stacking"),
  targetPatientUserId: z.string().uuid().optional(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Auth check (optional — allows unregistered temporary assessment while saving to DB for authenticated users)
    const token = req.cookies.get("token")?.value;
    let payload = null;
    if (token) {
      try {
        payload = await verifyToken(token);
      } catch {
        payload = null;
      }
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

    // 3. Forward to Python ML service
    const mlApiUrl = process.env.ML_API_URL || "http://localhost:8000";
    const mlApiKey = process.env.ML_API_KEY;

    let mlRes: Response;
    try {
      mlRes = await fetch(`${mlApiUrl}/api/v1/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(mlApiKey ? { "X-API-Key": mlApiKey } : {}),
        },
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
          model_type: input.model_type,
        }),
      });
    } catch (networkErr) {
      console.error("[predictions/route] ML service unreachable:", networkErr);
      return NextResponse.json(
        { error: "Cardiovascular prediction service is unreachable. Please ensure the Python ML engine is active on port 8000 (cd backend && uvicorn main:app --port 8000)." },
        { status: 503 }
      );
    }

    if (!mlRes.ok) {
      const detail = await mlRes.text().catch(() => "");
      console.error(`[predictions/route] ML service returned ${mlRes.status}: ${detail}`);
      return NextResponse.json(
        { error: `Inference pipeline returned HTTP status ${mlRes.status}` },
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
    if (payload) {
      try {
        // Determine target user (doctor assessing a patient vs patient assessing themselves)
        const targetUserId = (["doctor", "admin"].includes(payload.role) && input.targetPatientUserId)
          ? input.targetPatientUserId
          : payload.id;

        // Find patient profile if exists
        const patientProfile = await prisma.patientProfile.findUnique({
          where: { userId: targetUserId },
        });

        // Persist the real prediction record
        const prediction = await prisma.predictionRecord.create({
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
            ca:               0,
            thal:             0,
            prediction:       mlData.has_disease ? 1 : 0,
            confidence:       mlData.risk_probability,
            riskLevel:        riskLevel,
            modelUsed:        mlData.model_used || "Stacking Ensemble (XGBoost + LightGBM + RF)",
          },
        });

        // Update patient profile status and health score if profile exists
        if (patientProfile) {
          const computedScore = Math.max(10, Math.min(99, Math.round((1 - mlData.risk_probability) * 100)));
          await prisma.patientProfile.update({
            where: { id: patientProfile.id },
            data: {
              riskLevel,
              healthScore: computedScore,
              lastSeen: new Date(),
              status: riskLevel === "critical" ? "critical" : riskLevel === "high" ? "requires_attention" : "stable",
            },
          });
        }

        return NextResponse.json({
          message: "Cardiovascular assessment completed and recorded to patient record.",
          savedToDatabase: true,
          prediction: {
            ...prediction,
            risk_probability: mlData.risk_probability,
            has_disease: mlData.has_disease,
            model_used: mlData.model_used,
          },
        });
      } catch (dbErr) {
        console.warn("[predictions/route] Database persistence unavailable; returning session triage:", dbErr);
      }
    }

    // 6. Unregistered/Guest Assessment — return genuine prediction without inventing DB records
    const tempId = `CDS-TEMP-${Date.now()}`;
    return NextResponse.json({
      message: "Cardiovascular assessment completed (Temporary Session — Not Saved to EHR).",
      savedToDatabase: false,
      isTemporaryAssessment: true,
      prediction: {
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
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { count } = await prisma.predictionRecord.deleteMany({
      where: { userId: payload.id },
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

