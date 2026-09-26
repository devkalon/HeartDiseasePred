import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const appointmentCreateSchema = z.object({
  doctorId: z.string().min(1, "Doctor selection is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  type: z.string().optional().default("Consultation"),
  notes: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let appointments = [];

    if (payload.role === "doctor") {
      appointments = await prisma.appointment.findMany({
        where: { doctorId: payload.id },
        include: {
          patient: {
            include: {
              user: { select: { id: true, name: true, email: true, phone: true } },
            },
          },
        },
        orderBy: { date: "asc" },
      });
    } else {
      // Patient or other roles
      appointments = await prisma.appointment.findMany({
        where: {
          patient: {
            userId: payload.id,
          },
        },
        include: {
          doctor: {
            select: { id: true, name: true, email: true, doctorProfile: true },
          },
        },
        orderBy: { date: "asc" },
      });
    }

    // Also fetch available doctors for scheduling
    const availableDoctors = await prisma.user.findMany({
      where: { role: "doctor" },
      select: {
        id: true,
        name: true,
        email: true,
        doctorProfile: {
          select: {
            specialization: true,
            department: true,
            availability: true,
          },
        },
      },
      take: 20,
    });

    return NextResponse.json({
      appointments,
      availableDoctors,
    });
  } catch (err) {
    console.error("[api/appointments] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch appointments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = appointmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { doctorId, date, time, type, notes } = parsed.data;

    // Verify doctor exists
    const doctor = await prisma.user.findFirst({
      where: { id: doctorId, role: "doctor" },
    });
    if (!doctor) {
      return NextResponse.json({ error: "Selected doctor was not found" }, { status: 404 });
    }

    // Ensure patient profile exists for the caller
    let patientProfile = await prisma.patientProfile.findUnique({
      where: { userId: payload.id },
    });

    if (!patientProfile) {
      patientProfile = await prisma.patientProfile.create({
        data: {
          userId: payload.id,
          assignedDoctorId: null,
          healthScore: 85,
          riskLevel: "low",
          status: "stable",
        },
      });
    }

    // Parse date
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Invalid appointment date format" }, { status: 400 });
    }

    const newAppointment = await prisma.appointment.create({
      data: {
        patientId: patientProfile.id,
        doctorId: doctor.id,
        date: parsedDate,
        time,
        type: type || "Consultation",
        notes: notes || null,
        status: "scheduled",
      },
      include: {
        doctor: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json({
      message: "Appointment booked successfully",
      appointment: newAppointment,
    }, { status: 201 });
  } catch (err) {
    console.error("[api/appointments] POST error:", err);
    return NextResponse.json({ error: "Failed to book appointment" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { appointmentId, status, notes } = body;

    if (!appointmentId || !status) {
      return NextResponse.json({ error: "appointmentId and status are required" }, { status: 400 });
    }

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status,
        ...(notes !== undefined ? { notes } : {}),
      },
    });

    return NextResponse.json({
      message: "Appointment updated successfully",
      appointment: updated,
    });
  } catch (err) {
    console.error("[api/appointments] PATCH error:", err);
    return NextResponse.json({ error: "Failed to update appointment" }, { status: 500 });
  }
}
