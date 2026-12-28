"use client";

import { useEffect, useState } from "react";
import { useData } from "@/components/shared/use-data";
import { clinicClock, isFutureSlot } from "@/lib/appointment-time";
import type { Booking } from "@/lib/dashboard-types";

export type Visit = Booking & { patient: { user: { id: string; name: string } } };
export type Schedule = {
  appointments: Visit[];
  timeZone: string;
  assignedPatients: { id: string; user: { name: string } }[];
};

export function useSchedule(revision: number) {
  const schedule = useData<Schedule>("/api/appointments", revision);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  const visits = schedule.data?.appointments ?? [];
  const clock = clinicClock(schedule.data?.timeZone ?? "UTC", now);
  const today = visits.filter(a => a.date.startsWith(clock.day) && a.status !== "cancelled");
  const upcoming: Visit[] = [], past: Visit[] = [];
  for (const a of visits) {
    if (a.status === "in-progress" || (a.status === "scheduled" && isFutureSlot(a.date, a.time, clock))) upcoming.push(a);
    else past.unshift(a);
  }
  return { ...schedule, clock, today, visits, upcoming, past };
}

export function VisitSummary({ visit }: { visit: Visit }) {
  return <div>
    <strong>{visit.patient.user.name}</strong>
    <p>{new Date(visit.date).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" })} at {visit.time}</p>
    <p className="text-muted-foreground">{visit.type} &middot; <span className="capitalize">{visit.status.replace("-", " ")}</span></p>
  </div>;
}
