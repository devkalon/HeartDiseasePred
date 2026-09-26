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

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: {
        doctorProfile: {
          include: {
            assignedPatients: true,
          },
        },
      },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "+91 98765 00001",
        doctorProfile: user.doctorProfile,
        patientCount: user.doctorProfile?.assignedPatients?.length || 0,
      },
    });
  } catch (err) {
    console.error("[api/doctor/profile] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, phone, specialization, department, availability } = body;

    // Update User
    const updatedUser = await prisma.user.update({
      where: { id: payload.id },
      data: {
        ...(name ? { name } : {}),
        ...(phone ? { phone } : {}),
      },
    });

    // Update DoctorProfile if exists
    if (payload.role === "doctor") {
      await prisma.doctorProfile.upsert({
        where: { userId: payload.id },
        create: {
          userId: payload.id,
          specialization: specialization || "Cardiologist",
          department: department || "Cardiology",
          availability: availability || "available",
        },
        update: {
          ...(specialization ? { specialization } : {}),
          ...(department ? { department } : {}),
          ...(availability ? { availability } : {}),
        },
      });
    }

    return NextResponse.json({
      message: "Doctor profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error("[api/doctor/profile] PATCH error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
