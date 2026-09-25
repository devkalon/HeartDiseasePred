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
});

export async function POST(req: NextRequest) {
  try {
    // Auth check
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Validate input (H7)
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

    // Forward to Python ML service (C1 — server-side only, no CORS needed)
    const mlApiUrl = process.env.ML_API_URL;
    const mlApiKey = process.env.ML_API_KEY;
    if (!mlApiUrl) {
      return NextResponse.json(
        { error: "Prediction service is not configured (ML_API_URL missing)" },
        { status: 503 }
      );
    }

    let mlRes: Response;
    try {
      mlRes = await fetch(`${mlApiUrl}/api/v1/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(mlApiKey ? { "X-API-Key": mlApiKey } : {}),
        },
        body: JSON.stringify(input),
      });
    } catch (networkErr) {
      console.error("[predictions/route] ML service unreachable:", networkErr);
      return NextResponse.json(
        { error: "Prediction service is currently unreachable. Please make sure the Python ML server is running on port 8000 (cd backend && uvicorn main:app --port 8000)." },
        { status: 503 }
      );
    }

    if (!mlRes.ok) {
      const detail = await mlRes.text().catch(() => "");
      console.error(`[predictions/route] ML service returned ${mlRes.status}: ${detail}`);
      return NextResponse.json(
        { error: `Prediction service returned ${mlRes.status}` },
        { status: 502 }
      );
    }

    const mlData = await mlRes.json();

    // Determine risk level based on model probability
    const riskLevel = mlData.risk_probability > 0.75
      ? "high"
      : mlData.risk_probability > 0.4
      ? "medium"
      : "low";

    // Find patient profile if exists
    const patientProfile = await prisma.patientProfile.findUnique({
      where: { userId: payload.id },
    });

    // Persist the real prediction with patient profile association
    const prediction = await prisma.predictionRecord.create({
      data: {
        userId:           payload.id,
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
        modelUsed:        mlData.model_used || "stacking_ensemble",
      },
    });

    // If patient profile exists, update their health score and status
    if (patientProfile) {
      const computedScore = Math.max(15, Math.min(99, Math.round((1 - mlData.risk_probability) * 100)));
      await prisma.patientProfile.update({
        where: { id: patientProfile.id },
        data: {
          riskLevel,
          healthScore: computedScore,
          lastSeen: new Date(),
          status: riskLevel === "high" ? "requires_attention" : "stable",
        },
      });
    }

    return NextResponse.json({
      message: "Prediction completed",
      prediction: {
        ...prediction,
        // Surface model fields the UI needs
        risk_probability: mlData.risk_probability,
        has_disease: mlData.has_disease,
        model_used: mlData.model_used,
      },
    });
  } catch (err) {
    console.error("[predictions/route] Unexpected error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
