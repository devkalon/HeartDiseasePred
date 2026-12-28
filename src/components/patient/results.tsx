"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { CalendarDays, HeartPulse, History } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Assessment } from "@/lib/dashboard-types";
import { useRequest } from "@/lib/use-request";
import { pageSize } from "@/lib/report-page";

type Result = Assessment & { reviewedAt: string | null };
type HistoryPage = { records: Result[]; count: number };
const dateLabel = (value: string) => new Date(value).toLocaleString(undefined, {
  dateStyle: "medium", timeStyle: "short",
});
const percent = (result: Result) => (result.confidence * 100).toFixed(1).replace(/\.0$/, "") + "%";

export function ResultDialog({ result, full = false, doctor = false }: { result: Result; full?: boolean; doctor?: boolean }) {
  const r = result;
  const fields = [
    ["Age", r.age], ["Sex", ["Female", "Male"][r.sex]],
    ["Chest pain", ["", "Typical angina", "Atypical angina", "Non-anginal pain", "No symptoms"][r.cp]],
    ["Resting blood pressure (mmHg)", r.trestbps], ["Cholesterol (mg/dL)", r.chol],
    ["Fasting blood sugar above 120 mg/dL", ["No", "Yes"][r.fbs]],
    ["Resting ECG", ["Normal", "ST-T changes", "Left ventricular hypertrophy"][r.restecg]],
    ["Maximum heart rate (bpm)", r.thalach], ["Chest pain during exercise", ["No", "Yes"][r.exang]],
    ["ST depression (oldpeak)", r.oldpeak], ["ST slope", ["", "Upsloping", "Flat", "Downsloping"][r.slope]],
    ["Major vessels", r.ca], ["Thalassemia", ["Not recorded", "Normal", "Fixed defect", "Reversible defect"][r.thal]],
  ];

  return <Dialog>
    <DialogTrigger className={buttonVariants({ variant: full ? "default" : "outline", size: "lg" })}>
      {full ? "View Full Results" : "View Results"}
    </DialogTrigger>
    <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-xl sm:p-6">
      <DialogTitle>Assessment results</DialogTitle>
      <DialogDescription>Saved on {dateLabel(r.createdAt)}. These answers are read-only.</DialogDescription>
      <div className="rounded-lg bg-muted p-3">
        <p className="font-semibold text-lg">{percent(r)} · <span className="capitalize">{r.riskLevel}</span> risk</p>
        <p className="text-muted-foreground">Model used: {r.modelUsed}</p>
      </div>
      {r.reviewedAt && <div className="break-words">
        <p className="font-semibold">Doctor review · {dateLabel(r.reviewedAt)}</p>
        <p className="whitespace-pre-wrap">{r.clinicalNotes}</p>
      </div>}
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([label, value]) => <label key={label} className="flex min-w-0 flex-col justify-end gap-1 text-muted-foreground">
          {label}
          <input readOnly value={value ?? "Not recorded"} className="w-full rounded-md border bg-muted/30 p-2 text-foreground" />
        </label>)}
      </div>
      <p className="text-muted-foreground">This estimate is not a diagnosis.{!doctor && " Discuss your results with your doctor."}</p>
      {!doctor && <Link className={buttonVariants({ variant: "outline", size: "lg" })} href="/prediction">New Risk Assessment</Link>}
    </DialogContent>
  </Dialog>;
}

function Summary({ result }: { result: Result }) {
  const elevated = ["high", "critical"].includes(result.riskLevel.toLowerCase());
  return <Card>
    <CardHeader><CardTitle className="flex items-center gap-2"><HeartPulse className="size-5 text-primary" />Recent Results</CardTitle></CardHeader>
    <CardContent className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 flex items-center gap-2 text-muted-foreground"><CalendarDays className="size-4" />{dateLabel(result.createdAt)}</p>
          <p className="flex flex-wrap items-center gap-3"><strong className="text-3xl tabular-nums">{percent(result)}</strong>
            <span className={elevated ? "font-semibold text-destructive" : "font-semibold"}><span className="capitalize">{result.riskLevel}</span> risk</span>
          </p>
        </div>
        <ResultDialog key={result.id} result={result} full />
      </div>
      <div className="grid gap-3 rounded-lg bg-muted/50 p-4 sm:grid-cols-3">
        {[["Blood pressure", result.trestbps + " mmHg"], ["Cholesterol", result.chol + " mg/dL"], ["Max heart rate", result.thalach + " bpm"]].map(([name, value]) =>
          <div key={name}><p className="text-muted-foreground">{name}</p><strong className="text-base">{value}</strong></div>)}
      </div>
      <p className={elevated ? "font-medium text-destructive" : "text-muted-foreground"}>
        {elevated ? "Please review this result with your doctor. " : ""}This heart risk estimate is not a diagnosis.
      </p>
    </CardContent>
  </Card>;
}

export function PatientResults({ revision, overview = false }: { revision: number; overview?: boolean }) {
  const [page, setPage] = useState(1);
  const [version, refresh] = useState(0);
  const [data, setData] = useState<HistoryPage>();
  const [error, setError] = useState(false);
  const load = useCallback(async (signal: AbortSignal) => {
    try {
      const response = await fetch("/api/patient/history?page=" + page, { signal, cache: "no-store" });
      if (!response.ok) throw Error();
      const history: HistoryPage = await response.json();
      if (signal.aborted) return;
      if (page > 1 && !history.records.length) setPage(1);
      else setData(history);
      setError(false);
    } catch {
      if (!signal.aborted) setError(true);
    }
  }, [page]);
  useRequest(load, revision + version);
  if (error) return <Card><CardContent role="alert">We couldn’t load your results. <Button variant="outline" onClick={() => refresh(v => v + 1)}>Try again</Button></CardContent></Card>;
  if (!data) return <p role="status">Loading your results…</p>;
  const latest = data.records[0];
  if (!latest) return <Card><CardContent className="space-y-3">
    <h2 className="font-semibold text-base">No saved assessments yet</h2>
    <p>Complete your first risk assessment to see your results here.</p>
    <Link href="/prediction" className={buttonVariants({ size: "lg" })}>Start Assessment</Link>
  </CardContent></Card>;

  const rows = overview ? data.records.slice(1, 4) : data.records;
  const go = (next: number) => { setData(undefined); setPage(next); };
  return <>
    {overview && <Summary result={latest} />}
    {rows.length > 0 && <Card className={overview ? "order-last lg:col-span-2" : undefined}>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="flex items-center gap-2"><History className="size-5 text-primary" />Assessment History</CardTitle>
        {overview && <Link href="/patient/history" className="text-primary hover:underline">View all</Link>}
      </CardHeader>
      <CardContent className="divide-y">
        {rows.map(r => <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div><p className="font-medium">{dateLabel(r.createdAt)}</p>
            <p className="text-muted-foreground">{percent(r)} · {r.riskLevel} risk</p></div>
          <ResultDialog result={r} />
        </div>)}
        {!overview && data.count > pageSize && <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
          <Button variant="outline" disabled={page === 1} onClick={() => go(page - 1)}>Newer</Button>
          Page {page} of {Math.ceil(data.count / pageSize)}
          <Button variant="outline" disabled={page * pageSize >= data.count} onClick={() => go(page + 1)}>Older</Button>
        </div>}
      </CardContent>
    </Card>}
  </>;
}
