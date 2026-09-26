import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // 1. Try reading genuine evaluated metrics from backend/models/metrics.json
    const metricsPath = path.join(process.cwd(), "backend", "models", "metrics.json");
    if (fs.existsSync(metricsPath)) {
      const data = JSON.parse(fs.readFileSync(metricsPath, "utf-8"));
      return NextResponse.json({
        source: "backend/models/metrics.json",
        dataset: data.dataset || "Clinical (UCI + SATLOG + Hungarian + Switzerland + Long Beach)",
        timestamp: data.timestamp,
        accuracy: data.accuracy,
        precision: data.precision,
        recall: data.recall,
        f1: data.f1,
        auc: data.auc,
        cv_accuracy: data.cv_accuracy,
        models: data.models,
      });
    }

    return NextResponse.json(
      { error: "Model metrics file (backend/models/metrics.json) is not available. Please run evaluation first." },
      { status: 503 }
    );
  } catch (err) {
    console.error("[api/models] Error loading metrics:", err);
    return NextResponse.json(
      { error: "Failed to load verified model metrics" },
      { status: 500 }
    );
  }
}
