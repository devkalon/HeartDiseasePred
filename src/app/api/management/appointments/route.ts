import {slotMinutes} from "@/lib/appointment-time";
import { NextRequest } from "next/server";
import { scoped, Problem } from "@/lib/atomic";
import prisma from "@/lib/db";


export function GET(req: NextRequest) {
  return scoped(req, ["management"], async user => {
    const administrationId = user.administrationId;
    if (!administrationId) throw new Problem(403);
    const appointments = await prisma.appointment.findMany({
      where: { administrationId, administration: { status: "active" }, doctor: { administrationId, role: "doctor" }, patient: { administrationId } },
      orderBy: [{ date: "desc" }, { time: "asc" }],
      select: { id: true, date: true, time: true, status: true, doctor: { select: { name: true, doctorProfile: { select: { department: true } } } } }
    });
    appointments.sort((a,b)=>b.date.getTime()-a.date.getTime()||slotMinutes(a.time)-slotMinutes(b.time));
    return { appointments };
  });
}
