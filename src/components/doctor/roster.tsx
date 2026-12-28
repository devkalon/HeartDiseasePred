"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ResultDialog } from "@/components/patient/results";
import { useLive } from "@/components/shared/live";
import { useAuth } from "@/lib/auth-context";
import { useCloudSettings } from "@/lib/use-cloud-settings";
import type { Assessment, PatientRow } from "@/lib/dashboard-types";
import { pageSize } from "@/lib/report-page";
import { useData } from "@/components/shared/use-data";
import { useSchedule, VisitSummary, type Visit } from "./data";

type Patient = PatientRow & {
  phone: string;
  latestEcg: { isAbnormal: boolean; createdAt: string; reviewedAt: string | null } | null;
};
type History = { records: (Assessment & { reviewedAt: string | null })[]; count: number };
const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });
function attention(p: Patient) {
  return ["requires_attention", "critical"].includes(p.status)
    || ["high", "critical"].includes(p.latestPrediction?.riskLevel.toLowerCase() ?? "")
    || Boolean(p.latestEcg?.isAbnormal && !p.latestEcg.reviewedAt);
}

function Launch({ patient }: { patient: Patient }) {
  return <Link className={buttonVariants()} href={"/prediction?patientUserId=" + encodeURIComponent(patient.userId)}>Launch Assessment</Link>;
}

function HistoryList({ userId, revision }: { userId: string; revision: number }) {
  const [page, setPage] = useState(1);
  return <HistoryPage key={page} {...{ userId, revision, page, setPage }} />;
}

function HistoryPage({ userId, revision, page, setPage }: {
  userId: string; revision: number; page: number; setPage: (page: number) => void;
}) {
  const { data, status } = useData<History>("/api/patient/history?userId=" + encodeURIComponent(userId) + "&page=" + page, revision);
  if (!data) return status;
  return <>
    {!data.count && <p>No previous assessment.</p>}
    {data.records.map(r => <div key={r.id} className="flex items-center flex-wrap gap-2 justify-between py-2 border-b">
      <div>{new Date(r.createdAt).toLocaleString()}<p className="capitalize">{r.riskLevel} risk &middot; {(r.confidence * 100).toFixed(1)}%</p></div>
      <ResultDialog result={r} doctor />
    </div>)}
    {data.count > pageSize && <div className="flex gap-2">
      <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
      <Button disabled={page * pageSize >= data.count} onClick={() => setPage(page + 1)}>Next</Button>
    </div>}
  </>;
}

function PatientItem({ patient: p, visits, revision }: { patient: Patient; visits?: Visit[]; revision: number }) {
  const result = p.latestPrediction;
  const details = [p.age != null && p.age + " years", p.gender, p.email].filter(Boolean).join(" / ");
  return <article className="flex flex-wrap items-center justify-between gap-4 py-5">
    <div className="min-w-0 space-y-1">
      <h3 className="font-semibold">{p.name}</h3>
      <p className="text-muted-foreground">{details}</p>
      {result ? <p><span className="capitalize">{result.riskLevel} risk</span> &middot; Last assessment {date(result.createdAt)}</p> : <p>No previous assessment</p>}
      {attention(p) && <p className="text-amber-700 dark:text-amber-400 font-medium">{p.latestEcg?.isAbnormal && !p.latestEcg.reviewedAt ? "Abnormal ECG awaiting review" : "Needs attention"}</p>}
    </div>
    <div className="flex gap-2 flex-wrap">
      <Dialog>
        <DialogTrigger className={buttonVariants({ variant: "outline" })}>View Patient</DialogTrigger>
        <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-2xl break-words">
          <DialogTitle>{p.name}</DialogTitle>
          <DialogDescription>{details} {p.phone}</DialogDescription>
          <Launch patient={p} />
          <h3 className="font-semibold">Patient Details</h3>
          <div>
            <p>Blood group: {p.bloodGroup || "Not recorded"}</p>
            <p>Medical history: {p.medicalHistory || "Not recorded"}</p>
            <p>Diagnosis: {p.currentDiagnosis || "Not recorded"}</p>
            {p.latestEcg && <p>ECG on {date(p.latestEcg.createdAt)}: {p.latestEcg.isAbnormal ? "Abnormal" : "Normal"}</p>}
          </div>
          <h3 className="font-semibold">Assessment History</h3>
          <HistoryList userId={p.userId} revision={revision} />
          <h3 className="font-semibold">Appointments</h3>
          {!visits ? <p>Appointments unavailable</p> : !visits.length ? <p>No appointments</p> : visits.map(v => <VisitSummary visit={v} key={v.id} />)}
        </DialogContent>
      </Dialog>
      <Launch patient={p} />
    </div>
  </article>;
}

export function Roster({ overview = false }: { overview?: boolean }) {
  const { user } = useAuth();
  const { indicator, revision } = useLive();
  const { data, status } = useData<{ patients: Patient[] }>("/api/doctor/patients", revision);
  const schedule = useSchedule(revision);
  const [query, setQuery] = useState("");
  const [prefs, setPrefs] = useState({ attentionFirst: true });
  useCloudSettings("doctor", "cardioai_doctor_prefs", setPrefs);
  const patients = data?.patients ?? [];
  const shown = patients.filter(p => (p.name + " " + p.email).toLowerCase().includes(query.trim().toLowerCase()));
  if (prefs.attentionFirst) shown.sort((a, b) => Number(attention(b)) - Number(attention(a)));
  const byPatient = new Map<string, Visit[]>();
  for (const visit of schedule.visits) {
    const list = byPatient.get(visit.patientId) ?? [];
    list.push(visit);
    byPatient.set(visit.patientId, list);
  }
  return <main className="mx-auto max-w-6xl space-y-6 break-words">
    <header>
      {indicator}
      <h1 className="text-2xl font-semibold tracking-tight">{overview ? "Welcome, " + user?.name : "My Patients"}</h1>
    </header>
    {overview && <>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["My patients", data?.patients.length], ["Need attention", data && patients.filter(attention).length],
          ["Today's appointments", schedule.data && schedule.today.length]
        ].map(([label, value]) => <Card key={label}><CardContent>
          <p className="text-muted-foreground">{label}</p><strong className="text-3xl">{value ?? "-"}</strong>
        </CardContent></Card>)}
      </div>
      <Card>
        <CardHeader className="flex flex-wrap justify-between items-center">
          <CardTitle>Upcoming Appointments</CardTitle>
          <Link href="/doctor/appointments" className="text-primary">All appointments</Link>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {schedule.status || (!schedule.upcoming.length ? <p>No upcoming appointments.</p> :
            schedule.upcoming.slice(0, 3).map(v => <VisitSummary key={v.id} visit={v} />))}
        </CardContent>
      </Card>
    </>}
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>{overview ? "My Patients" : "Assigned Patients"}</CardTitle>
        {overview ? <Link className="text-primary" href="/doctor/patients">All patients</Link> :
          <input aria-label="Search patients" type="search" className="w-full sm:max-w-xs rounded-lg border px-3 py-2" placeholder="Search by name or email" value={query} onChange={e => setQuery(e.target.value)} />}
      </CardHeader>
      <CardContent className="divide-y">
        {!overview && schedule.status}
        {status || (!shown.length ? <p>{query ? "No matching patients." : "No patients assigned yet."}</p> :
          (overview ? shown.slice(0, 5) : shown).map(p => <PatientItem key={p.userId} patient={p} revision={revision}
            visits={schedule.data ? byPatient.get(p.id) ?? [] : undefined} />))}
      </CardContent>
    </Card>
  </main>;
}
