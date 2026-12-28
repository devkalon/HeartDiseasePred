"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import type { PredictionRecord, ECGRecord } from "@prisma/client";
import { UnifiedClinicalReport } from "./unified-clinical-report";
import { useLive } from "./live";
import { generatePDF } from "@/lib/pdf";

type Saved<T> = Omit<T, "createdAt" | "reviewedAt" | "reviewedBy" | "clinicalNotes"> & {
  user?: { name: string }, createdAt: string, reviewedAt?: string, reviewedBy?: string, clinicalNotes?: string
};
type Data = { more?:boolean, records: Saved<PredictionRecord>[], ecgRecords: Saved<ECGRecord>[], user?: { name: string } };
export function SavedReports({ doctor = false }: { doctor?: boolean }) {
  const [data, set] = useState<Data>({ records: [], ecgRecords: [] });
  const [loading, setLoading] = useState(true);
  const [selected, select] = useState("");
  const [extra, pair] = useState("");
  const [error, warn] = useState("");
  const [page,go]=useState(1);
  const [version, reload] = useState(0);
  const { revision, indicator } = useLive();
  useEffect(() => {
    const controller = new AbortController();
    fetch((doctor ? "/api/doctor/reports" : "/api/patient/history")+"?page="+page, { signal: controller.signal })
      .then(async r => { if (!r.ok) throw Error(); const d = await r.json(); if (!controller.signal.aborted) set({ records: d.records || [], ecgRecords: d.ecgRecords || [], user: d.user,more:d.more }) })
      .catch(() => { if (!controller.signal.aborted) { set({ records: [], ecgRecords: [] }); warn("Unable to load reports.") } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [doctor, revision, version,page]);
  const all = [...data.records, ...data.ecgRecords].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const current = all.find(r => r.id === selected);
  const matches = (r: { id: string, userId: string }) => current?.userId === r.userId && (r.id === extra || r.id === selected);
  const c = data.records.find(matches), e = data.ecgRecords.find(matches);
  const options = current ? ("age" in current ? data.ecgRecords : data.records).filter(r => r.userId === current.userId) : [];
  const report = current && <UnifiedClinicalReport patientDisplayName={current.user?.name || data.user?.name || "Patient"}
    patientDisplayId={current.userId} assessmentDate={new Date(current.createdAt).toLocaleString()}
    result={c && { ...c, risk_probability: c.confidence }}
    ecgResult={e && {
      ...e, source: e.filename || e.sourceType, model_used: "Saved ECG", modality: ["N", "V", "S", "Q", "F"].includes(e.primaryDiagnosis) ? "holter" : "12lead",
      diagnosis_title: e.diagnosisTitle, primary_diagnosis: e.primaryDiagnosis, risk_level: e.riskLevel, is_abnormal: e.isAbnormal,
      probabilities: e.probabilities as Record<string, number>, clinical_recommendation: e.aiRecommendation || "No saved suggestion."
    }} />;
  const button = "rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground";
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Clinical reports</h1>{indicator}
    {error && <p role="alert">{error} <button className="underline" onClick={() => { warn(""); reload(n => n + 1); }}>Reload reports</button></p>}
    {loading && <p role="status">Loading reports...</p>}
    {!loading && !error && !all.length && <p>No saved assessments.</p>}
    <div className="max-h-64 overflow-auto rounded-xl border bg-card">{all.map(r => <div key={r.id} className="flex items-center justify-between gap-2 border-b p-4">
      <span>{r.user?.name} {"age" in r ? "Clinical" : "ECG"} &middot; {new Date(r.createdAt).toLocaleString()} {r.reviewedAt ? "Signed" : "Pending"}</span>
      <button className={button} onClick={() => { select(r.id); pair(""); warn("") }}>View</button></div>)}</div>
    {(page>1||data.more)&&<div className="flex gap-4">
      <button disabled={page===1} onClick={()=>{select("");pair("");go(page-1)}}>Newer reports</button>
      <span>Page {page}</span>
      <button disabled={!data.more} onClick={()=>{select("");pair("");go(page+1)}}>Older reports</button>
    </div>}
    {current && <>
      <div className="flex flex-wrap gap-3">
        {!!options.length && <select className="max-w-full rounded-lg border bg-card p-2" value={extra} onChange={ev => pair(ev.target.value)}>
          <option value="">Selected assessment only</option>
          {options.map(r => <option key={r.id} value={r.id}>Include {"age" in r ? "clinical" : "ECG"} from {new Date(r.createdAt).toLocaleString()}</option>)}
        </select>}
        <button className={button} onClick={() => window.print()}>Print</button>
        <button className={button} onClick={() => generatePDF("clinical-printable-report", "CardioAI-" + selected + ".pdf")}>Download PDF</button>
      </div>
      {doctor && !current.reviewedAt && <form key={selected} className="space-y-2" onSubmit={async ev => {
        ev.preventDefault();
        const input = new FormData(ev.currentTarget);
        const clinicalNotes = input.get("notes"), status = input.get("status") || undefined;
        const r = await fetch("/api/doctor/reports/" + selected + "/review", { method: "PATCH", body: JSON.stringify({ clinicalNotes, status, type: "age" in current ? "clinical" : "ecg" }) }).catch(() => null);
        if (!r?.ok) warn("Review could not be signed. Check the current report.");
        reload(v => v + 1);
      }}>
        <textarea required maxLength={4000} className="w-full rounded-lg border p-3" name="notes" placeholder="Clinical notes" />
        <select className="mr-3 max-w-full rounded-lg border bg-card p-2" name="status" aria-label="Patient status after review">
          <option value="">Keep current patient status</option>
          <option value="stable">Stable</option>
          <option value="requires_attention">Requires attention</option>
          <option value="critical">Critical</option>
          <option value="good">Good</option>
          <option value="discharged">Discharged</option>
        </select>
        <button className={button}>Sign selected {"age" in current ? "clinical" : "ECG"} assessment</button>
      </form>}
      <div id="clinical-printable-report" className="overflow-x-auto rounded-xl border bg-white p-4 sm:p-8 text-slate-900 print:hidden">{report}</div>
      {createPortal(<div id="clinical-report-print" className="hidden bg-white text-slate-900 print:block">{report}</div>, document.body)}
    </>}
  </div>;
}
