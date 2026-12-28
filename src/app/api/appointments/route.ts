import { availableSlots, clinicClock, isFutureSlot, patientSlots, slotMinutes } from "@/lib/appointment-time";
import { serial, scoped, Problem } from "@/lib/atomic";
import { notify } from "@/lib/notifications";
import { publish } from "@/lib/events";
import { writeAuditLog } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { z } from "zod";

export const dynamic = "force-dynamic";

const timeZone = process.env.CLINIC_TIME_ZONE || "Asia/Kolkata";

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

    const day = req.nextUrl.searchParams.get("date");
    if (day !== null && payload.role === "patient") {
      const doctorId = req.nextUrl.searchParams.get("doctorId");
      const org = payload.administrationId;
      if (!doctorId || !z.iso.date().safeParse(day).success)
        return NextResponse.json({ error: "Choose a doctor and date." }, { status: 400 });
      const doctor = await prisma.doctorProfile.findFirst({
        where: {
          userId: doctorId,
          availability: "available",
          ...(org ? { administrationId: org } : {}),
          administration: { status: "active" },
          user: { role: "doctor", isActive: true, ...(org ? { administrationId: org } : {}), administration: { status: "active" } },
        },
        select: { id: true }
      });
      if (!doctor) return NextResponse.json({ error: "Doctor unavailable." }, { status: 403 });
      const start = new Date(day);
      const taken = await prisma.appointment.findMany({
        where: { doctorId, date: { gte: start, lt: new Date(start.getTime() + 86400000) }, status: { not: "cancelled" } },
        select: { time: true }
      });
      return NextResponse.json({ slots: availableSlots(day, taken, clinicClock(timeZone)) },
        { headers: { "Cache-Control": "private, no-store" } });
    }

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
        select: {
          id: true, date: true, time: true, status: true, revision: true, type: true, doctorId: true,
          doctor: { select: { name: true, doctorProfile: { select: { specialization: true, department: true } } } },
        },
        orderBy: { date: "asc" },
      });
    }

    // Fetch active available doctors (scoped to patient's org if assigned, or active orgs for unassigned patients)
    const availableDoctors = await prisma.user.findMany({
      where: {
        role: "doctor",
        isActive: true,
        ...(payload.administrationId ? { administrationId: payload.administrationId } : {}),
        administration: { status: "active" },
        ...(payload.role === "patient"
          ? {
              doctorProfile: {
                ...(payload.administrationId ? { administrationId: payload.administrationId } : {}),
                availability: "available",
              },
            }
          : { id: payload.id }),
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
      timeZone,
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

const move = z.strictObject({
  appointmentId: z.string().uuid(), revision: z.number().int().nonnegative(),
  date: z.iso.date(), time: appointmentCreateSchema.shape.time
});

function mutate(req: NextRequest, creating: boolean) {
  return scoped(req, ["patient", "doctor"], async user => {
    const input = await req.json();
    const booking = creating ? appointmentCreateSchema.strict().parse(input) : null;
    const change = creating ? null : z.union([transition, move]).parse(input);
    const patch = change && "status" in change ? change : null;
    const reschedule = change && "date" in change ? change : null;
    if (reschedule && user.role !== "patient") throw new Problem(403);
    if (patch && user.role === "patient" && (patch.status !== "cancelled" || patch.notes !== undefined)) throw new Problem(403);
    const { appointment, event } = await serial(async tx => {
      const dbUser = await tx.user.findFirstOrThrow({
        where: { id: user.id, isActive: true, role: user.role, tokenVersion: user.tokenVersion },
        select: { id: true, administrationId: true },
      });
      let org = dbUser.administrationId;
      if (!creating && !org) throw new Problem(403);

      const old = change ? await tx.appointment.findFirst({
        where: {
          id: change.appointmentId, administrationId: org!,
          ...(user.role === "doctor" ? { doctorId: user.id } : { patient: { userId: user.id } })
        }
      }) : null;
      if (change && !old) throw new Problem(404, "Appointment unavailable");
      const doctorId = user.role === "doctor" ? user.id : old?.doctorId || booking?.doctorId;
      if (!doctorId) throw new Problem(403);

      // Resolve target doctor profile & organization
      const targetDoctor = await tx.doctorProfile.findFirst({
        where: {
          userId: doctorId,
          ...(org ? { administrationId: org } : {}),
          administration: { status: "active" },
          user: { role: "doctor", isActive: true, ...(org ? { administrationId: org } : {}) },
        },
        select: { id: true, administrationId: true, availability: true },
      });
      if (!targetDoctor || !targetDoctor.administrationId) throw new Problem(403, "Doctor unavailable.");
      if (!org && user.role === "patient") {
        org = targetDoctor.administrationId;
      }
      if (!org) throw new Problem(403);

      let patient = await tx.patientProfile.findFirst({
        where: {
          id: old?.patientId ?? (user.role === "doctor" ? booking?.patientId || "" : undefined),
          userId: user.role === "patient" ? user.id : undefined,
          user: { isActive: true, role: "patient" },
          ...(user.role === "doctor"
            ? {
                administrationId: org,
                administration: { status: "active" },
                assignedDoctor: { userId: doctorId, administrationId: org },
              }
            : {}),
        }
      });
      if (!patient) throw new Problem(403);
      if (patient.administrationId && patient.administrationId !== org) {
        throw new Problem(403, "Doctor belongs to a different organization.");
      }

      // If patient is self-requesting an appointment and is not yet linked to an org/doctor, assign them
      if (creating && user.role === "patient" && (!patient.administrationId || !patient.assignedDoctorId)) {
        if (!dbUser.administrationId) {
          await tx.user.update({ where: { id: user.id }, data: { administrationId: org } });
        }
        patient = await tx.patientProfile.update({
          where: { id: patient.id },
          data: {
            administrationId: patient.administrationId || org,
            assignedDoctorId: patient.assignedDoctorId || targetDoctor.id,
          },
        });
      }
      const requested = booking || reschedule;
      let time = requested?.time;
      if (requested && !isFutureSlot(requested.date, requested.time, clinicClock(timeZone)))
        throw new Problem(400, "Choose a future date and time.");
      if (requested && user.role === "patient") {
        time = patientSlots.find(t => slotMinutes(t) === slotMinutes(requested.time));
        if (!time) throw new Problem(400, "Choose an available time.");
        const provider = await tx.doctorProfile.findFirst({
          where: { userId: doctorId, administrationId: org, availability: "available" }, select: { id: true }
        });
        if (!provider) throw new Problem(409, "This doctor is unavailable.");
        if (old && old.date.toISOString().slice(0, 10) === requested.date && slotMinutes(old.time) === slotMinutes(time))
          throw new Problem(409, "Choose a different time.");
      }
      if (old && user.role === "patient" && !isFutureSlot(old.date.toISOString(), old.time, clinicClock(timeZone)))
        throw new Problem(409, "This appointment has already started.");
      if (old && (old.status !== "scheduled" && !(old.status === "in-progress" && patch?.status === "completed")
        || change?.revision !== undefined && old.revision !== change.revision)) throw new Problem(409, "Appointment changed");
      const appointment = booking ? await tx.appointment.create({
        data: {
          patientId: patient.id, doctorId, administrationId: org, date: new Date(booking.date), time: time!, type: booking.type, notes: booking.notes
        }, include: { doctor: { select: { id: true, name: true, email: true } } }
      }) :
        await tx.appointment.update({
          where: { id: old!.id, status: old!.status, revision: old!.revision },
          data: {
            ...(reschedule ? { date: new Date(reschedule.date), time } : { status: patch!.status, notes: patch!.notes }),
            revision: { increment: 1 }
          }
        });
      await writeAuditLog({ userId: user.id, category: "system", entityId: appointment.id, action: booking ? "BOOK_APPOINTMENT" : reschedule ? "RESCHEDULE_APPOINTMENT" : "UPDATE_APPOINTMENT" }, tx);
      return { appointment, event: await publish(tx, patient.userId, "appointment") };
    });
    await notify(event);
    return { appointment };
  }, creating ? 201 : 200);
}
export function POST(req: NextRequest) { return mutate(req, true) }
export function PATCH(req: NextRequest) { return mutate(req, false) }
