import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true, tokenVersion: true,
        createdAt: true,
        patientProfile: {
          select: {
            id: true,
            age: true,
            dateOfBirth: true,
            gender: true,
            bloodGroup: true,
            healthScore: true,
            riskLevel: true,
            status: true,
          },
        },
        doctorProfile: {
          select: {
            id: true,
            specialization: true,
            department: true,
            experience: true,
          },
        },
      },
    });

    if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion || user.role !== payload.role) {
      // User deleted or deactivated
      const response = NextResponse.json({ authenticated: false, user: null }, { status: 200 });
      response.cookies.set("token", "", { maxAge: 0, path: "/" });
      return response;
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        patientProfile: user.patientProfile,
        doctorProfile: user.doctorProfile,
      },
    });
  } catch (err) {
    console.error("[api/auth/me] Error:", err);
    return NextResponse.json(
      { authenticated: false, user: null, error: "Internal server error" },
      { status: 500 }
    );
  }
}
