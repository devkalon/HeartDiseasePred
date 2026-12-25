import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const profileUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(30).optional().nullable(),
  address: z.string().max(250).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  emergencyContact: z.string().max(150).optional().nullable(),
  emergencyPhone: z.string().max(30).optional().nullable(),
  bloodGroup: z.string().max(10).optional().nullable(),
  dateOfBirth: z.string().optional().nullable(),
  age: z.number().int().min(1).max(130).optional().nullable(),
  gender: z.string().max(20).optional().nullable(),
  height: z.number().min(30).max(300).optional().nullable(),
  weight: z.number().min(10).max(500).optional().nullable(),
  medicalHistory: z.string().max(500).optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        patientProfile: {
          include: {
            assignedDoctor: {
              include: {
                user: {
                  select: { name: true, email: true }
                }
              }
            }
          }
        },
        predictions: {
          take: 1,
          orderBy: { createdAt: "desc" },
          select: {
            riskLevel: true,
            confidence: true,
            createdAt: true,
          }
        }
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Ensure patientProfile exists if role is patient
    let patientProfile = user.patientProfile;
    if (!patientProfile && user.role === "patient") {
      const latest = user.predictions[0];
      patientProfile = await prisma.patientProfile.create({
        data: {
          userId: user.id,
          healthScore: latest ? Math.round(100 - (latest.confidence || 0) * 100) : 0,
          riskLevel: latest ? latest.riskLevel.toLowerCase() : "unassessed",
          status: latest ? (latest.riskLevel === "high" || latest.riskLevel === "critical" ? "requires_attention" : "stable") : "unassessed",
        },
        include: {
          assignedDoctor: {
            include: {
              user: {
                select: { name: true, email: true }
              }
            }
          }
        }
      });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      patientProfile,
      latestPrediction: user.predictions[0] || null,
    });
  } catch (err) {
    console.error("[api/patient/profile] GET error:", err);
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
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const {
      name,
      phone,
      address,
      city,
      emergencyContact,
      emergencyPhone,
      bloodGroup,
      dateOfBirth,
      age,
      gender,
      height,
      weight,
      medicalHistory,
    } = parsed.data;

    // Update User name / phone
    const updatedUser = await prisma.user.update({
      where: { id: payload.id },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
      },
    });

    const parsedDob = dateOfBirth ? new Date(dateOfBirth) : undefined;

    // Upsert PatientProfile fields
    const updatedProfile = await prisma.patientProfile.upsert({
      where: { userId: payload.id },
      update: {
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(emergencyContact !== undefined && { emergencyContact }),
        ...(emergencyPhone !== undefined && { emergencyPhone }),
        ...(bloodGroup !== undefined && { bloodGroup }),
        ...(parsedDob !== undefined && { dateOfBirth: parsedDob }),
        ...(age !== undefined && { age }),
        ...(gender !== undefined && { gender }),
        ...(height !== undefined && { height }),
        ...(weight !== undefined && { weight }),
        ...(medicalHistory !== undefined && { medicalHistory }),
      },
      create: {
        userId: payload.id,
        address: address || null,
        city: city || null,
        emergencyContact: emergencyContact || null,
        emergencyPhone: emergencyPhone || null,
        bloodGroup: bloodGroup || null,
        dateOfBirth: parsedDob || null,
        age: age || null,
        gender: gender || null,
        height: height || null,
        weight: weight || null,
        medicalHistory: medicalHistory || null,
        healthScore: 85,
        riskLevel: "low",
        status: "stable",
      },
    });

    return NextResponse.json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
      },
      patientProfile: updatedProfile,
    });
  } catch (err) {
    console.error("[api/patient/profile] PATCH error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
