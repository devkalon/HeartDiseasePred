import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    // Allow admins/doctors to inspect a specific patient's history, otherwise default to self
    const targetUserId = (["admin", "doctor"].includes(payload.role) && searchParams.get("userId"))
      ? searchParams.get("userId")!
      : payload.id;

    const records = await prisma.predictionRecord.findMany({
      where: { userId: targetUserId },
      orderBy: { createdAt: "desc" },
    });

    const userProfile = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        name: true,
        email: true,
        patientProfile: true,
        administration: true,
      },
    });

    return NextResponse.json({
      records,
      user: userProfile,
      count: records.length,
    });
  } catch (err) {
    console.error("[api/patient/history] Error:", err);
    return NextResponse.json({ error: "Failed to fetch prediction history" }, { status: 500 });
  }
}
