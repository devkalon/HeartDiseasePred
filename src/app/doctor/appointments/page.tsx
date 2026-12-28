"use client";

import { useState } from "react";
import { DoctorLayout } from "@/components/layout/doctor-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLive } from "@/components/shared/live";
import { useSchedule, VisitSummary, type Visit } from "@/components/doctor/data";

export default function Page() {
  return <DoctorLayout><Appointments /></DoctorLayout>;
}

const field = "block mt-1 border rounded-lg p-2 w-full bg-background";
function Appointments() {
  const { indicator, revision } = useLive();
  const { data, status, upcoming, past, clock, reload } = useSchedule(revision);
  const [booking, setBooking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function save(body: object, create = false) {
    if (busy) return;
    setBusy(true);
    setFeedback("");
    try {
      const response = await fetch("/api/appointments", {
        method: create ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
      });
      if (response.ok) {
        setFeedback(create ? "Appointment booked." : "Appointment updated.");
        if (create) setBooking(false);
      } else if (response.status === 409) setFeedback("This time or appointment is no longer available. Check the schedule and try again.");
      else setFeedback("Could not save. Check the patient, date and time.");
    } catch {
      setFeedback("Could not confirm the change. Check the schedule before trying again.");
    } finally {
      setBusy(false);
      reload();
    }
  }

  function visitRow(v: Visit) {
    function update(status: string) {
      if (status === "cancelled" && !window.confirm("Cancel this appointment for " + v.patient.user.name + "?")) return;
      void save({ appointmentId: v.id, revision: v.revision, status });
    }
    return <article key={v.id} className="flex items-center justify-between gap-4 flex-wrap py-4">
      <div>
        <VisitSummary visit={v} />
        {v.notes && <p className="mt-2 whitespace-pre-line">{v.notes}</p>}
      </div>
      <div className="flex gap-2 flex-wrap">
        {v.status === "scheduled" && <>
          <Button disabled={busy} onClick={() => update("in-progress")}>Start visit</Button>
          <Button disabled={busy} variant="outline" onClick={() => update("cancelled")}>Cancel</Button>
        </>}
        {v.status === "in-progress" && <Button disabled={busy} onClick={() => update("completed")}>Complete visit</Button>}
      </div>
    </article>;
  }

  return <main className="max-w-5xl mx-auto space-y-6 break-words">
    {indicator}
    <header className="flex items-center flex-wrap gap-3 justify-between">
      <div><h1 className="font-semibold text-2xl">Appointments</h1>
        {data && <p className="text-muted-foreground">Clinic time ({data.timeZone})</p>}</div>
      <Button disabled={busy || !data?.assignedPatients.length} onClick={() => { setBooking(!booking); setFeedback(""); }}>
        {booking ? "Close form" : "Book Appointment"}
      </Button>
    </header>
    {status}
    {data && !data.assignedPatients.length && <p>No patients assigned yet.</p>}
    {feedback && <p role="status" className="sticky top-16 z-10 bg-muted p-3 rounded-xl">{feedback}</p>}
    {booking && data && <Card><CardContent>
      <form onSubmit={e => {
        e.preventDefault();
        void save({ ...Object.fromEntries(new FormData(e.currentTarget)), doctorId: "me" }, true);
      }}>
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2 min-w-0">
          <label>Patient<select name="patientId" required className={field}>
            <option value="">Choose patient</option>
            {data.assignedPatients.map(p => <option key={p.id} value={p.id}>{p.user.name} ({p.id.slice(0, 8)})</option>)}
          </select></label>
          <label>Visit type<input className={field} name="type" defaultValue="Consultation" maxLength={100} required /></label>
          <label>Date<input className={field} name="date" type="date" min={clock.day} required /></label>
          <label>Time<input className={field} name="time" type="time" required /></label>
          <label className="sm:col-span-2">Notes (optional)<textarea className={field} name="notes" maxLength={500} /></label>
          <Button type="submit">{busy ? "Saving..." : "Confirm booking"}</Button>
        </fieldset>
      </form>
    </CardContent></Card>}
    {data && [upcoming, past].map((list, i) => <Card key={i}>
      <CardHeader><CardTitle>{i ? "Appointment History" : "Upcoming Appointments"}</CardTitle></CardHeader>
      <CardContent className="divide-y">{list.length ? list.map(visitRow) : <p>No appointments here.</p>}</CardContent>
    </Card>)}
  </main>;
}
