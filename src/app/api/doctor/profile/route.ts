import { z } from "zod";
import { serial, failure } from "@/lib/atomic";

import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["doctor"]);
    if (auth.error) return auth.error;
    const payload = auth.user;

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: {
        doctorProfile: {
          include: {
            assignedPatients: {
              select: { id: true }, where: {
                administrationId: payload.administrationId || "", administration: { status: "active" },
                user: { isActive: true, role: "patient", administrationId: payload.administrationId || "" }
              }
            },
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
        phone: user.phone || "",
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
    const auth = await requireAuth(req, ["doctor"]);
    if (auth.error) return auth.error;
    const payload = auth.user;

    const body = z.object({
      name: z.string().trim().min(2).max(100), phone: z.string().max(30),
      department: z.string().trim().min(1).max(100), specialization: z.string().trim().min(1).max(100), availability: z.enum(["available", "busy", "offline"])
    }).partial().parse(await req.json());
    const { name, phone, specialization, department, availability } = body;

    // Update User
    const { updatedUser } = await serial(async tx => {
      const updatedUser = await tx.user.update({
        where: { id: payload.id, tokenVersion: payload.tokenVersion },
        select: { id: true, name: true, email: true, phone: true },
        data: {
          ...(name ? { name } : {}),
          ...(phone !== undefined ? { phone } : {}),
        },
      });

      // Update DoctorProfile if exists
      if (payload.role === "doctor") {
        await tx.doctorProfile.upsert({
          where: { userId: payload.id },
          create: {
            userId: payload.id, administrationId: payload.administrationId,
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

      return { updatedUser };
    });
    return NextResponse.json({
      message: "Doctor profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    return failure(err);
  }
}
