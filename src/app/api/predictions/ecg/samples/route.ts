import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mlApiUrl = process.env.ML_API_URL || "http://localhost:8000";
    try {
      const res = await fetch(`${mlApiUrl}/api/v1/ecg/samples`, {
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json(data);
      }
    } catch {
      // Fallback: read directly from filesystem if FastAPI is starting up
    }

    const samplesPath = path.join(process.cwd(), "backend", "models", "ecg", "sample_cases.json");
    if (fs.existsSync(samplesPath)) {
      const raw = fs.readFileSync(samplesPath, "utf-8");
      return NextResponse.json({
        status: "ok",
        samples: JSON.parse(raw),
      });
    }

    return NextResponse.json({ samples: {} });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
