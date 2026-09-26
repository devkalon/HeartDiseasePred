import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: payload.id },
      data: { isActive: false },
    });

    const res = NextResponse.json({ message: "Account deactivated successfully." });
    res.cookies.set("token", "", { maxAge: 0, path: "/" });
    return res;
  } catch (err) {
    console.error("[api/patient/deactivate] Error:", err);
    return NextResponse.json({ error: "Failed to deactivate account." }, { status: 500 });
  }
}
