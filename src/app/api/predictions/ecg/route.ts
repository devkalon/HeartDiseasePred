import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // 1. Auth check (optional — allows public/guest assessment while saving for logged-in users)
    const token = req.cookies.get("token")?.value;
    let payload = null;
    if (token) {
      try {
        payload = await verifyToken(token);
      } catch {
        payload = null;
      }
    }

    const mlApiUrl = process.env.ML_API_URL || "http://localhost:8000";
    const mlApiKey = process.env.ML_API_KEY;

    const contentType = req.headers.get("content-type") || "";

    let mlRes: Response;

    // Handle Multipart Form (File upload)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const modality = formData.get("modality") as string | null;
      const targetPatientUserId = formData.get("targetPatientUserId") as string | null;

      if (!file) {
        return NextResponse.json({ error: "No ECG file was uploaded." }, { status: 400 });
      }

      const backendFormData = new FormData();
      backendFormData.append("file", file, file.name);
      if (modality) {
        backendFormData.append("modality", modality);
      }

      try {
        mlRes = await fetch(`${mlApiUrl}/api/v1/predict/ecg/file`, {
          method: "POST",
          headers: {
            ...(mlApiKey ? { "X-API-Key": mlApiKey } : {}),
          },
          body: backendFormData,
        });
      } catch (err) {
        console.error("[ecg/route] Python ML service unreachable:", err);
        return NextResponse.json(
          { error: "ECG Deep Learning service is unreachable. Ensure the FastAPI service is active on port 8000." },
          { status: 503 }
        );
      }
    } else {
      // Handle JSON (Direct waveform signal or sample evaluation)
      const body = await req.json();
      try {
        if (body.beat_waveform) {
          // Model 2: Wearable / Holter Ambulatory Beat Classification
          mlRes = await fetch(`${mlApiUrl}/api/v1/predict/ecg/beat`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(mlApiKey ? { "X-API-Key": mlApiKey } : {}),
            },
            body: JSON.stringify({
              beat_waveform: body.beat_waveform,
              source_name: body.source_name || "Ambulatory Beat",
            }),
          });
        } else {
          // Model 1: 12-Lead Multi-Dataset Clinical & Rhythm Model
          mlRes = await fetch(`${mlApiUrl}/api/v1/predict/ecg/signal`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(mlApiKey ? { "X-API-Key": mlApiKey } : {}),
            },
            body: JSON.stringify({
              signal: body.signal,
              source_name: body.source_name || "12-Lead ECG Waveform",
            }),
          });
        }
      } catch (err) {
        console.error("[ecg/route] Python ML service unreachable:", err);
        return NextResponse.json(
          { error: "ECG Deep Learning service is unreachable on port 8000." },
          { status: 503 }
        );
      }
    }

    if (!mlRes.ok) {
      const detail = await mlRes.text().catch(() => "");
      console.error(`[ecg/route] ML backend error ${mlRes.status}:`, detail);
      return NextResponse.json(
        { error: `Inference service failed: ${detail || mlRes.statusText}` },
        { status: 502 }
      );
    }

    const data = await mlRes.json();

    // Persist to database if authenticated
    let savedRecordId = null;
    if (payload) {
      try {
        const targetUserId = payload.id;
        const patientProfile = await prisma.patientProfile.findUnique({
          where: { userId: targetUserId },
        });

        const created = await prisma.eCGRecord.create({
          data: {
            userId: targetUserId,
            patientProfileId: patientProfile?.id || null,
            filename: data.source || "ECG-Assessment",
            sourceType: "upload",
            primaryDiagnosis: data.primary_diagnosis,
            diagnosisTitle: data.diagnosis_title,
            isAbnormal: data.is_abnormal,
            riskLevel: data.risk_level,
            confidence: data.confidence,
            probabilities: data.probabilities,
            clinicalNotes: data.clinical_recommendation,
            leadDataPreview: data.leads || data.beat_points || null,
          },
        });
        savedRecordId = created.id;
      } catch (dbErr) {
        console.warn("[ecg/route] Could not save ECGRecord to DB:", dbErr);
      }
    }

    return NextResponse.json({
      ...data,
      id: savedRecordId,
      savedToDatabase: !!savedRecordId,
    });
  } catch (err: any) {
    console.error("[ecg/route] Unhandled exception:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process ECG analysis" },
      { status: 500 }
    );
  }
}
