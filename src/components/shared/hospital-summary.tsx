"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Summary } from "@/lib/dashboard-types";
import { useData } from "./use-data";
import { useLive } from "./live";

export function HospitalSummary({ report = false }: { report?: boolean }) {
  const { revision, indicator } = useLive();
  const { data, status } = useData<Summary>("/api/management/overview", revision);
  if (!data) return status;

  const totals = [
    ["Active patients", data.patientCount],
    ["Saved assessments", data.totalPredictions],
    ...(report ? [["Doctors", data.doctorCount], ["Management staff", data.managementCount]] : []),
  ];
  const levels = [
    ["Low", data.lowRiskCount],
    ["Moderate", data.mediumRiskCount],
    ["High or critical", data.highRiskCount],
  ];

  return <div className="mx-auto max-w-5xl space-y-6">
    {indicator}
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-semibold">{report ? "Hospital report" : "Patient overview"}</h1>
      {report && <Button onClick={() => window.print()}>Print or save PDF</Button>}
    </header>
    <p className="text-muted-foreground">Totals for your hospital. Individual patient details are private.</p>
    <dl className="grid gap-4 sm:grid-cols-2">
      {totals.map(([label, value]) => <Card key={label}><CardContent>
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="text-2xl font-semibold">{value}</dd>
      </CardContent></Card>)}
    </dl>
    {!data.patientCount ? <p>No active patients.</p> : !data.totalPredictions ? <p>No saved assessments yet.</p> :
      <Card><CardContent>
        <h2 className="text-lg font-semibold">Risk levels on patient profiles</h2>
        <dl className="mt-3 divide-y">{levels.map(([label, value]) =>
          <div key={label} className="flex justify-between py-3"><dt>{label}</dt><dd>{value}</dd></div>
        )}</dl>
      </CardContent></Card>}
  </div>;
}
