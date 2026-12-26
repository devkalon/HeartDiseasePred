import { NextResponse } from "next/server";
import { clinicalMetrics } from "@/lib/clinical-metrics";

export function GET() {
  return NextResponse.json({
    source: "Model Evaluation Registry",
    ...clinicalMetrics,
  });
}
