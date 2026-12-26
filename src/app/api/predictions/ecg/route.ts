import { forbidden } from "@/lib/audit";
import { serial, failure, Problem } from "@/lib/atomic";
import {notify} from "@/lib/notifications";
import { publish, chart } from "@/lib/events";
import { z } from "zod";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { recordOwner } from "@/lib/record-owner";
import { hasAdminClinicalPermission } from "@/lib/rbac";
import { getMlApiUrl } from "@/lib/ml-url";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);

    const payload = await recordOwner(req);
    const subject = payload?.id || getClientIp(req);
    const limited = await checkRateLimit("ecg:"+(subject || "guest"), subject ? 20 : 200, 60000);
    if(limited) return limited;
    if (req.cookies.has("token") && !payload) {
      return NextResponse.json({ error: "Sign in again before uploading." }, { status: 401 });
    }
    if (payload?.role === "management") {
      return forbidden(payload?.id,"Forbidden: Management accounts cannot run clinical ECG assessments.");
    }
    let upload: File | null = null;
    let patient: { id: string; userId: string } | null = null;
    const mlApiUrl = getMlApiUrl();
    const mlApiKey = process.env.ML_API_KEY;
    if (!mlApiKey) {
      return NextResponse.json({ error: "ECG service credentials are not configured." }, { status: 500 });
    }

    const contentType = req.headers.get("content-type") || "";

    let mlRes: Response;

    // Handle Multipart Form (File upload)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const modality = formData.get("modality") as string | null;
      const targetPatientUserId=z.string().uuid().nullish().safeParse(formData.get("targetPatientUserId")||null);
      if(!targetPatientUserId.success||!z.enum(["holter","12lead"]).nullish().safeParse(modality).success)return failure(new SyntaxError());
      if(payload?.role==="patient"&&targetPatientUserId.data&&targetPatientUserId.data!==payload.id)return forbidden(payload.id);

      if (!(file instanceof File) || !file.size) {
        return NextResponse.json({ error: "No ECG file was uploaded." }, { status: 400 });
      }

      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: "ECG files must be 10 MB or smaller." }, { status: 413 });
      }
      if (payload) {
        const userId = payload.role === "patient" ? payload.id : targetPatientUserId.data;
        if (!userId || !["patient", "doctor", "admin"].includes(payload.role)) {
          return forbidden(payload?.id,"Select a patient before uploading.");
        }
        if (payload.role === "doctor" && !payload.administrationId) {
          return forbidden(payload?.id,"Doctor is not assigned to an organization.");
        }
        if (payload.role === "admin") {
          const hasPermission = await hasAdminClinicalPermission(payload.id, userId);
          if (!hasPermission) {
            return forbidden(payload?.id,"Explicit patient permission is required to upload clinical ECGs.");
          }
        }
        patient = await prisma.patientProfile.findFirst({
          where: {
            userId, user: { role: "patient", isActive: true },
            ...(payload.role === "doctor"
              ? {
                  administrationId: payload.administrationId,
                  assignedDoctor: { userId: payload.id },
                }
              : {}),
          },
          select: { id: true, userId: true },
        });
        if (!patient) return NextResponse.json({ error: "Patient unavailable." }, { status: 404 });
        upload = file;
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

    // Only uploaded recordings belong in a chart. JSON benchmark cases stay temporary.
    let savedRecordId: string | null = null;
    if (patient && payload && upload) {
      const owner = patient;
      const file = upload;
      const bytes = Buffer.from(await file.arrayBuffer());
      try {
        z.object({confidence:z.number().min(0).max(100),is_abnormal:z.boolean(),primary_diagnosis:z.string().min(1)}).parse(data);
        const result=await serial(async tx => {
          if((await chart(tx,payload,owner.userId)).id!==owner.id)throw new Problem(403);
          const created = await tx.eCGRecord.create({
            data: {
            userId: owner.userId,
            patientProfileId: owner.id,
            filename: file.name,
            sourceType: "upload",
            primaryDiagnosis: data.primary_diagnosis,
            diagnosisTitle: data.diagnosis_title,
            isAbnormal: data.is_abnormal,
            riskLevel: data.risk_level,
            confidence: data.confidence,
            probabilities: data.probabilities,
            aiRecommendation: data.clinical_recommendation,
            leadDataPreview: data.leads || data.beat_points || null,
            },
          });
          await tx.$executeRaw`INSERT INTO cardio_private.ecg_files (record_id, contents) VALUES (${created.id}, ${bytes})`;
          await writeAuditLog({userId:payload.id,entityId:created.id,action:"ECG_UPLOAD_SAVED",category:"prediction",ipAddress:ip},tx);
          return {id:created.id,event:await publish(tx,owner.userId,data.is_abnormal?"abnormal":"report")};
        });
        savedRecordId=result.id;
        await notify(result.event);
      } catch(e) {if(e instanceof Problem&&e.status===403)return forbidden(payload.id);return failure(e)}
    }

    return NextResponse.json({
      ...data,
      id: savedRecordId,
      savedToDatabase: !!savedRecordId,
      saveFailed: !!upload && !savedRecordId,
    });
  } catch (err) {
    console.error("[ecg/route] Unhandled exception:", err);
    return NextResponse.json(
      { error: "Unable to complete ECG analysis right now. Please try again." },
      { status: 500 }
    );
  }
}
