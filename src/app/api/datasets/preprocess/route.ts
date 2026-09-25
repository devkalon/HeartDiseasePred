import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const { datasetId, steps } = await req.json();

    const dataset = await prisma.dataset.findUnique({
      where: { id: datasetId },
    });

    if (!dataset) {
      return NextResponse.json({ error: "Dataset not found" }, { status: 404 });
    }

    // Mock preprocessing steps
    // In a real app, this would trigger a Python background worker via message queue or FastAPI
    const processedDataset = await prisma.dataset.update({
      where: { id: datasetId },
      data: {
        isProcessed: true,
        // Mock updated description based on steps like SMOTE, Imputation
        description: dataset.description + `\nProcessed with steps: ${steps.join(", ")}`,
      },
    });

    return NextResponse.json({
      message: "Dataset preprocessed successfully",
      dataset: processedDataset,
    });
  } catch (err) {
    console.error("[datasets/preprocess] Error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
