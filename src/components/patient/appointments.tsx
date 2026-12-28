"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { clinicClock, isFutureSlot } from "@/lib/appointment-time";
import type { Booking } from "@/lib/dashboard-types";
import { useRequest } from "@/lib/use-request";

type Visit = Pick<Booking, "id" | "revision" | "doctorId" | "doctor" | "type" | "time" | "status" | "date">;
type Schedule = { appointments: Visit[]; availableDoctors: { id: string; name: string }[]; timeZone: string };
type Action = { mode: "new" } | { mode: "move" | "cancel"; visit: Visit };
const dayLabel = (day: string) => new Date(day).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" });
const field = "mt-1.5 h-11 w-full min-w-0 rounded-md border bg-background px-3 text-base";
const statusLabels: Record<string, string> = {
  scheduled: "Scheduled", pending: "Pending", "in-progress": "In progress", completed: "Completed", cancelled: "Cancelled",
};

function BookingForm({ action, schedule, revision, saved, close }: {
  action: Action; schedule: Schedule; revision: number; saved: (message: string) => void; close: () => void;
}) {
  const original = action.mode === "new" ? null : action.visit;
  const cancelling = action.mode === "cancel";
  const [doctorId, setDoctor] = useState(original?.doctorId ?? schedule.availableDoctors[0]?.id ?? "");
  const [date, setDate] = useState(action.mode === "move" ? action.visit.date.slice(0, 10) : "");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Consultation");
  const [slots, setSlots] = useState<string[]>();
  const [slotError, setSlotError] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, reload] = useState(0);
  const doctor = schedule.availableDoctors.find(d => d.id === doctorId);
  const load = useCallback(async (signal: AbortSignal) => {
    if (!doctorId || !date || cancelling) return;
    setSlotError(false);
    try {
      const query = new URLSearchParams({ doctorId, date });
      const res = await fetch("/api/appointments?" + query, { signal, cache: "no-store" });
      if (!res.ok) throw Error();
      const result: { slots: string[] } = await res.json();
      if (!signal.aborted) setSlots(result.slots);
    } catch {
      if (!signal.aborted) { setSlotError(true); setSlots(undefined); }
    }
  }, [doctorId, date, cancelling]);
  useRequest(load, revision + retry);

  const selected = slots?.includes(time) ? time : "";
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || (!cancelling && (!selected || !doctor || !date))) return;
    setBusy(true);
    setError("");
    const change = original && { appointmentId: original.id, revision: original.revision };
    const body = cancelling ? { ...change, status: "cancelled" }
      : original ? { ...change, date, time } : { doctorId, date, time, type };
    try {
      const res = await fetch("/api/appointments", {
        method: original ? "PATCH" : "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setError(res.status === 409 ? "This appointment or time has changed. Check your appointments or choose another time."
          : res.status === 403 || res.status === 404 ? "This appointment is unavailable. Please contact your clinic."
          : "We couldn’t save this change. Check your selection and try again.");
        setTime("");
        reload(v => v + 1);
        return;
      }
      saved(cancelling ? "Appointment cancelled." :
        "Appointment " + (original ? "rescheduled" : "booked") + " with " + doctor?.name + " for " + dayLabel(date) + " at " + time + ".");
    } catch {
      setError("We couldn’t confirm this change. Check your appointments before trying again.");
    } finally { setBusy(false); }
  }

  return <Dialog open onOpenChange={open => { if (!open && !busy) close(); }}>
    <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-md" showCloseButton={!busy}>
      <DialogTitle className="pr-6">{cancelling ? "Cancel appointment?" : original ? "Reschedule appointment" : "Schedule Appointment"}</DialogTitle>
      <DialogDescription>
        {original ? original.type + " with " + original.doctor?.name + " on " + dayLabel(original.date) + " at " + original.time + ". " : ""}
        {cancelling ? "This will release your time slot." : "Times are shown in clinic time (" + schedule.timeZone + ")."}
      </DialogDescription>
      <form onSubmit={submit} className="grid min-w-0 gap-4">
        {!cancelling && <>
          {!original && <>
            <label>Doctor
              <select required className={field} value={doctorId} onChange={e => {
                setDoctor(e.target.value); setTime(""); setSlots(undefined); setError("");
              }}>
                {schedule.availableDoctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
            <label>Appointment type
              <select required className={field} value={type} onChange={e => setType(e.target.value)}>
                {["Consultation", "Follow-up", "ECG Review", "Echocardiography Review"].map(t => <option key={t}>{t}</option>)}
              </select>
            </label>
          </>}
          <label>Date
            <input required className={field} type="date" min={clinicClock(schedule.timeZone).day} value={date}
              onChange={e => { setDate(e.target.value); setSlots(undefined); setTime(""); setSlotError(false); setError(""); }} />
          </label>
          <label>Available time
            <select required className={field} disabled={!slots?.length} value={selected} onChange={e => { setTime(e.target.value); setError(""); }}>
              <option value="">{!date ? "Choose a date first" : slotError ? "Times unavailable" : !slots ? "Checking times…" : slots.length ? "Choose a time" : "No times left on this date"}</option>
              {slots?.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          {slotError && <Button type="button" variant="outline" onClick={() => reload(v => v + 1)}>Retry loading times</Button>}
        </>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={close}>{cancelling ? "Keep appointment" : "Close form"}</Button>
          <Button type="submit" variant={cancelling ? "destructive" : "default"} disabled={busy || (!cancelling && (!selected || !doctor))}>
            {busy ? "Saving…" : cancelling ? "Yes, cancel" : original ? "Save changes" : "Book Appointment"}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}

export function PatientAppointments({ revision, overview = false }: { revision: number; overview?: boolean }) {
  const [schedule, setSchedule] = useState<Schedule>();
  const [action, setAction] = useState<Action>();
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [version, refresh] = useState(0);
  const [now, tick] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const load = useCallback(async (signal: AbortSignal) => {
    try {
      const res = await fetch("/api/appointments", { signal, cache: "no-store" });
      if (!res.ok) throw Error();
      const body = await res.json();
      if (!signal.aborted) { setSchedule(body); setFailed(false); tick(new Date()); }
    } catch { if (!signal.aborted) setFailed(true); }
  }, []);
  useRequest(load, revision + version);
  if (failed) return <Card><CardContent role="alert">We couldn’t load your appointments. <Button variant="outline" onClick={() => refresh(v => v + 1)}>Try again</Button></CardContent></Card>;
  if (!schedule) return <p role="status">Loading appointments…</p>;

  const clock = clinicClock(schedule.timeZone, now);
  const upcoming: Visit[] = [], past: Visit[] = [];
  for (const visit of schedule.appointments) {
    const active = (visit.status === "in-progress" && visit.date.slice(0, 10) >= clock.day) ||
      (["pending", "scheduled"].includes(visit.status) && isFutureSlot(visit.date, visit.time, clock));
    (active ? upcoming : past).push(visit);
  }
  const open = (a: Action) => { setNotice(""); setAction(a); };
  function list(visits: Visit[], future: boolean) {
    return visits.length ? <div className="divide-y">{visits.map(v =>
      <details key={v.id} className="group py-3 first:pt-0 last:pb-0">
        <summary className="cursor-pointer list-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <p className="font-semibold">{dayLabel(v.date)} · {v.time}</p>
              <p>{v.doctor?.name} · {v.type}</p>
            </div>
            <Badge variant={v.status === "cancelled" ? "secondary" : "outline"}>{statusLabels[v.status] ?? v.status}</Badge>
          </div>
          <span className="mt-2 inline-block font-medium text-primary group-open:hidden">See Details</span>
          <span className="mt-2 hidden font-medium text-primary group-open:inline-block">Hide Details</span>
        </summary>
        <p className="mt-2 text-muted-foreground">{v.doctor?.doctorProfile?.specialization || v.doctor?.doctorProfile?.department || "Doctor"} · {schedule?.timeZone}</p>
        {future && v.status === "scheduled" && <div className="mt-3 flex flex-wrap gap-2">
          {schedule?.availableDoctors.some(d => d.id === v.doctorId) &&
            <Button variant="outline" onClick={() => open({ mode: "move", visit: v })}>Reschedule</Button>}
          <Button variant="outline" onClick={() => open({ mode: "cancel", visit: v })}>Cancel appointment</Button>
        </div>}
      </details>
    )}</div> : <p className="text-muted-foreground">{future ? "You have no upcoming appointments." : "No past appointments yet."}</p>;
  }
  return <>
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2"><CalendarDays className="size-5 text-primary" />Upcoming Appointments</CardTitle>
        {overview && <Link className="text-primary hover:underline" href="/patient/appointments">View history</Link>}
      </CardHeader>
      <CardContent className="space-y-4">
        {notice && <p role="status" className="rounded-lg bg-primary/10 p-3">{notice}</p>}
        {schedule.availableDoctors.length ?
          <Button size="lg" onClick={() => open({ mode: "new" })}><Plus />Schedule Appointment</Button>
          : <p className="text-muted-foreground">No assigned doctor is available for booking. Please contact your clinic.</p>}
        {upcoming.length > 0 && <p className="text-muted-foreground">Clinic time ({schedule.timeZone})</p>}
        {list(upcoming, true)}
      </CardContent>
    </Card>
    {!overview && <Card>
      <CardHeader><CardTitle>Appointment History</CardTitle></CardHeader>
      <CardContent>{list(past.reverse(), false)}</CardContent>
    </Card>}
    {action && <BookingForm action={action} schedule={schedule} revision={revision} close={() => setAction(undefined)}
      saved={message => { setNotice(message); setAction(undefined); refresh(v => v + 1); }} />}
  </>;
}
