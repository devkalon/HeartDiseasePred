import {slotMinutes} from "@/lib/appointment-time";
import { serial, scoped, Problem } from "@/lib/atomic";
import { notify } from "@/lib/notifications";
import { publish } from "@/lib/events";
import { writeAuditLog } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { z } from "zod";

export const dynamic = "force-dynamic";

const appointmentCreateSchema = z.object({
  patientId: z.string().optional(),
  doctorId: z.string().min(1, "Doctor selection is required"),
  date: z.iso.date(),
  time: z.string().regex(/^(?:([01]\d|2[0-3]):[0-5]\d|(0?[1-9]|1[012]):[0-5]\d [AP]M)$/i),
  type: z.string().trim().min(1).max(100).optional().default("Consultation"),
  notes: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["patient", "doctor"]);
    if (auth.error) return auth.error;
    const payload = auth.user;

    let appointments = [];

    if (payload.role === "doctor") {
      appointments = payload.administrationId
        ? await prisma.appointment.findMany({
          where: {
            doctorId: payload.id,
            administrationId: payload.administrationId,
            patient: {
              administrationId: payload.administrationId, administration: { status: "active" },
              assignedDoctor: { userId: payload.id, administrationId: payload.administrationId },
              user: { isActive: true, role: "patient", administrationId: payload.administrationId },
            },
          },
          include: {
            patient: {
              include: {
                user: { select: { id: true, name: true, email: true, phone: true } },
              },
            },
          },
          orderBy: { date: "asc" },
        })
        : [];
    } else {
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

    // Fetch active doctors scoped to the user's organization if present
    const availableDoctors = await prisma.user.findMany({
      where: {
        role: "doctor",
        isActive: true,
        administrationId: payload.administrationId || "", administration: { status: "active" },
        ...(payload.role === "patient" ? { doctorProfile: { assignedPatients: { some: { userId: payload.id } } } } : { id: payload.id }),
      },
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

    const assignedPatients =
      payload.role === "doctor" && payload.administrationId
        ? await prisma.patientProfile.findMany({
          where: {
            administrationId: payload.administrationId,
            administration: { status: "active" }, assignedDoctor: { userId: payload.id, administrationId: payload.administrationId, user: { isActive: true } },
            user: { isActive: true, role: "patient", administrationId: payload.administrationId },
          },
          select: { id: true, user: { select: { name: true } } },
        })
        : [];
    return NextResponse.json({
      assignedPatients,
      appointments: appointments.sort((a,b)=>a.date.getTime()-b.date.getTime()||slotMinutes(a.time)-slotMinutes(b.time)),
      availableDoctors,
    });
  } catch (err) {
    console.error("[api/appointments] GET error:", err);
    return NextResponse.json({ error: "Failed to fetch appointments" }, { status: 500 });
  }
}

const transition = z.strictObject({
  appointmentId: z.string().uuid(), status: z.enum(["in-progress", "cancelled", "completed"]),
  notes: z.string().max(500).optional(), revision: z.number().int().nonnegative().optional()
});

function mutate(req: NextRequest, creating: boolean) {
  return scoped(req, ["patient", "doctor"], async user => {
    const input = await req.json();
    const booking = creating ? appointmentCreateSchema.strict().parse(input) : null;
    const patch = creating ? null : transition.parse(input);
    const org = user.administrationId;
    if (!org || (patch && user.role === "patient" && (patch.status !== "cancelled" || patch.notes !== undefined))) throw new Problem(403);
    const { appointment, event } = await serial(async tx => {
      await tx.user.findFirstOrThrow({ where: { id: user.id, isActive: true, role: user.role, tokenVersion: user.tokenVersion, administrationId: org }, select: { id: true } });
      const old = patch ? await tx.appointment.findFirst({
        where: {
          id: patch.appointmentId, administrationId: org,
          ...(user.role === "doctor" ? { doctorId: user.id } : { patient: { userId: user.id } })
        }
      }) : null;
      if (patch && !old) throw new Problem(404, "Appointment unavailable");
      const doctorId = user.role === "doctor" ? user.id : old?.doctorId || booking?.doctorId;
      if (!doctorId) throw new Problem(403);
      const patient = await tx.patientProfile.findFirst({
        where: {
          id: old?.patientId ?? (user.role === "doctor" ? booking?.patientId || "" : undefined),
          userId: user.role === "patient" ? user.id : undefined, administrationId: org, administration: { status: "active" },
          user: { isActive: true, role: "patient", administrationId: org },
          assignedDoctor: { userId: doctorId, administrationId: org, user: { role: "doctor", isActive: true, administrationId: org } }
        }
      });
      if (!patient) throw new Problem(403);
      if (old && (old.status !== "scheduled" && !(old.status === "in-progress" && patch?.status === "completed")
        || patch?.revision !== undefined && old.revision !== patch.revision)) throw new Problem(409, "Appointment changed");
      const appointment = booking ? await tx.appointment.create({
        data: {
          patientId: patient.id, doctorId, administrationId: org, date: new Date(booking.date), time: booking.time, type: booking.type, notes: booking.notes
        }, include: { doctor: { select: { id: true, name: true, email: true } } }
      }) :
        await tx.appointment.update({
          where: { id: old!.id, status: old!.status, revision: old!.revision },
          data: { status: patch!.status, notes: patch!.notes, revision: { increment: 1 } }
        });
      await writeAuditLog({ userId: user.id, category: "system", entityId: appointment.id, action: booking ? "BOOK_APPOINTMENT" : "UPDATE_APPOINTMENT" }, tx);
      return { appointment, event: await publish(tx, patient.userId, "appointment") };
    });
    await notify(event);
    return { appointment };
  }, creating ? 201 : 200);
}
export function POST(req: NextRequest) { return mutate(req, true) }
export function PATCH(req: NextRequest) { return mutate(req, false) }
