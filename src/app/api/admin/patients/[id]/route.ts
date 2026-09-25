import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const patient = await prisma.patientProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        administration: true,
        assignedDoctor: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        predictions: {
          orderBy: { createdAt: "desc" },
        },
        appointments: {
          orderBy: { date: "desc" },
          take: 5,
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    return NextResponse.json({ patient });
  } catch (err) {
    console.error("[api/admin/patients/[id]] GET Error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload || !["admin", "doctor", "management"].includes(payload.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const updated = await prisma.patientProfile.update({
      where: { id },
      data: {
        ...(body.riskLevel ? { riskLevel: body.riskLevel } : {}),
        ...(body.status ? { status: body.status } : {}),
        ...(body.healthScore !== undefined ? { healthScore: Number(body.healthScore) } : {}),
        ...(body.currentDiagnosis !== undefined ? { currentDiagnosis: body.currentDiagnosis } : {}),
        ...(body.medicalHistory !== undefined ? { medicalHistory: body.medicalHistory } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
        ...(body.assignedDoctorId !== undefined ? { assignedDoctorId: body.assignedDoctorId || null } : {}),
        ...(body.administrationId !== undefined ? { administrationId: body.administrationId || null } : {}),
      },
      include: {
        user: { select: { name: true, email: true } },
        administration: true,
      },
    });

    return NextResponse.json({ message: "Patient updated successfully", patient: updated });
  } catch (err) {
    console.error("[api/admin/patients/[id]] PATCH Error:", err);
    return NextResponse.json({ error: "Failed to update patient" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Superadmin access required" }, { status: 403 });
    }

    const patient = await prisma.patientProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    // Delete user (cascades to patientProfile & predictions)
    await prisma.user.delete({ where: { id: patient.userId } });

    return NextResponse.json({ message: "Patient and user record deleted successfully" });
  } catch (err) {
    console.error("[api/admin/patients/[id]] DELETE Error:", err);
    return NextResponse.json({ error: "Failed to delete patient" }, { status: 500 });
  }
}
