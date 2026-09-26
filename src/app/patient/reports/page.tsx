'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download, Eye, Clock, Loader2, Brain, Activity, HeartPulse, X, ShieldCheck } from 'lucide-react';
import { generatePDF } from '@/lib/pdf';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import React from 'react';

interface ReportItem {
  id: string;
  title: string;
  date: string;
  type: 'prediction' | 'clinical';
  status: 'ready' | 'generating' | 'failed';
  doctor: string;
  risk: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  modelUsed: string;
  biomarkers?: {
    bp: string;
    chol: string;
    hr: string;
    stDep: string;
    chestPain: string;
  };
  patientName: string;
  patientId: string;
  patientAge?: number;
  patientSex?: string;
}

const riskBadge = (level: string) =>
  level === 'high' || level === 'critical'
    ? 'bg-red-500/10 text-red-500 border-red-500/20'
    : level === 'medium'
    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';

export default function PatientReportsPage() {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [activeReport, setActiveReport] = React.useState<ReportItem | null>(null);
  const [reports, setReports] = React.useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadReports() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/patient/history');
        if (res.ok) {
          const data = await res.json();
          const records = data.records || [];
          const user = data.user || {};
          const mapped: ReportItem[] = records.map((r: any) => {
            const riskPct = Math.round((r.confidence ?? 0) * 100);
            const d = new Date(r.createdAt);
            const cpLabels: Record<number, string> = {
              1: 'Typical Angina (Type 1)',
              2: 'Atypical Angina (Type 2)',
              3: 'Non-anginal Pain (Type 3)',
              4: 'Asymptomatic (Type 4)',
            };
            return {
              id: r.id,
              title: `Cardiovascular Risk Evaluation (${r.modelUsed || 'Stacking Ensemble'})`,
              date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              type: 'prediction',
              status: 'ready',
              doctor: user?.patientProfile?.assignedDoctor?.user?.name || 'Attending Physician',
              risk: riskPct,
              riskLevel: (r.riskLevel?.toLowerCase() || 'low') as any,
              modelUsed: r.modelUsed || 'Stacking Ensemble',
              biomarkers: {
                bp: `${r.trestbps || 'N/A'} mmHg`,
                chol: `${r.chol || 'N/A'} mg/dL`,
                hr: `${r.thalach || 'N/A'} BPM`,
                stDep: `${r.oldpeak ?? 'N/A'} mm`,
                chestPain: cpLabels[r.cp] || `Type ${r.cp || 'N/A'}`,
              },
              patientName: user.name || 'Registered Patient',
              patientId: user.id ? `P-${user.id.slice(0, 8)}` : 'SESSION-TEMP',
              patientAge: r.age,
              patientSex: r.sex === 1 ? 'Male' : r.sex === 0 ? 'Female' : 'Unspecified',
            };
          });
          setReports(mapped);
        }
      } catch (err) {
        console.error('Failed to load patient reports:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadReports();
  }, []);

  const handleDownload = async (rpt: ReportItem) => {
    setDownloadingId(rpt.id);
    setActiveReport(rpt);

    setTimeout(async () => {
      await generatePDF('printable-clinical-report', `${rpt.title.replace(/\s+/g, '-').toLowerCase()}-${rpt.date.replace(/,\s*/g, '-')}.pdf`);
      setDownloadingId(null);
    }, 150);
  };

  return (
    <PatientLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" /> Diagnostic Reports
          </h1>
          <p className="text-muted-foreground text-sm">
            Clinical evaluation summaries and validated ML ensemble risk reports
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Verified Reports on File', value: reports.length.toString(), icon: FileText, color: 'text-primary', bg: 'bg-primary/10' },
            { label: 'ML Risk Stratifications', value: reports.length.toString(), icon: Brain, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/10' },
            { label: 'High Triage Reports', value: reports.filter((r) => r.riskLevel === 'high' || r.riskLevel === 'critical').length.toString(), icon: Activity, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-500/10' },
          ].map((s, i) => (
            <Card key={i} className="border-border bg-card shadow-xs">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg ${s.bg} flex items-center justify-center shrink-0`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <div className="text-xl font-bold font-mono">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Report List */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold">
              Available Clinical Assessment Reports
            </CardTitle>
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {reports.length > 0 ? (
              reports.map((rpt) => (
                <div key={rpt.id} className="flex items-center gap-4 p-4 rounded-lg bg-muted/20 border border-border flex-wrap text-xs">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Brain className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-foreground">{rpt.title}</div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-2 flex-wrap mt-0.5">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="h-3 w-3" />
                        {rpt.date}
                      </span>
                      <span>·</span>
                      <span>Attending: {rpt.doctor}</span>
                      <span>·</span>
                      <span className="font-mono">ID: {rpt.id.slice(0, 8)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <Badge className={`text-[10px] font-mono border uppercase ${riskBadge(rpt.riskLevel)}`}>
                      Score: {rpt.risk}%
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => setActiveReport(rpt)} className="text-xs h-8">
                      <Eye className="mr-1.5 h-3.5 w-3.5" /> View
                    </Button>
                    <Button size="sm" onClick={() => handleDownload(rpt)} disabled={downloadingId === rpt.id} className="text-xs h-8">
                      {downloadingId === rpt.id ? (
                        <>
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Compiling...
                        </>
                      ) : (
                        <>
                          <Download className="mr-1.5 h-3.5 w-3.5" /> Download PDF
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center border border-dashed border-border rounded-lg space-y-3">
                <FileText className="h-7 w-7 text-muted-foreground mx-auto" />
                <p className="text-xs font-semibold text-foreground">No Diagnostic Reports On File</p>
                <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                  Diagnostic reports are generated when you run a cardiovascular risk assessment. Run an assessment to generate your printable report.
                </p>
                <Link href={ROUTES.PREDICTION}>
                  <Button size="sm" className="h-7 text-xs font-semibold">
                    Run Risk Assessment
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Structured Clinical Report Modal & PDF Capture Target */}
        {activeReport && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setActiveReport(null)}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Printable Template */}
              <div id="printable-clinical-report" className="p-6 bg-white text-slate-900 rounded-lg space-y-6">
                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 font-sans">
                      CARDIOAI CLINICAL ASSESSMENT
                    </h2>
                    <p className="text-xs text-slate-600 font-mono uppercase tracking-wider">
                      Center for Predictive Cardiovascular Intelligence
                    </p>
                  </div>
                  <div className="text-right text-xs font-mono text-slate-600">
                    <div>Document: {activeReport.id.toUpperCase().slice(0, 12)}</div>
                    <div>Date: {activeReport.date}</div>
                  </div>
                </div>

                {/* Patient Summary */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-500 font-semibold uppercase">Patient Identification</span>
                    <div className="font-bold text-sm text-slate-900">{activeReport.patientName}</div>
                    <div className="text-slate-600">
                      ID: {activeReport.patientId} · Age: {activeReport.patientAge || 'Unrecorded'} · Sex: {activeReport.patientSex}
                    </div>
                  </div>
                  <div className="space-y-1 text-right">
                    <span className="text-slate-500 font-semibold uppercase">Attending Specialist</span>
                    <div className="font-bold text-sm text-slate-900">{activeReport.doctor}</div>
                    <div className="text-slate-600">Department of Cardiology</div>
                  </div>
                </div>

                {/* Diagnostic Findings */}
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Ensemble Risk Stratification</span>
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-bold font-mono ${
                        activeReport.riskLevel === 'high' || activeReport.riskLevel === 'critical'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {activeReport.risk}% PROBABILITY ({activeReport.riskLevel.toUpperCase()} RISK)
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Automated clinical prediction ({activeReport.modelUsed}) indicates {activeReport.riskLevel} cardiovascular risk.
                    Findings reflect baseline hemodynamic biomarkers and exercise stress response.
                  </p>
                </div>

                {/* Biomarkers Table */}
                {activeReport.biomarkers && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Evaluated Clinical Biomarkers</span>
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-left text-slate-600">
                          <th className="py-1.5 font-medium">Biomarker</th>
                          <th className="py-1.5 font-medium">Recorded Value</th>
                          <th className="py-1.5 font-medium">Reference Target</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        <tr>
                          <td className="py-1.5 text-slate-700">Resting Blood Pressure</td>
                          <td className="py-1.5 font-mono font-bold text-slate-900">{activeReport.biomarkers.bp}</td>
                          <td className="py-1.5 text-slate-500">&lt; 120/80 mmHg</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 text-slate-700">Serum Cholesterol</td>
                          <td className="py-1.5 font-mono font-bold text-slate-900">{activeReport.biomarkers.chol}</td>
                          <td className="py-1.5 text-slate-500">&lt; 200 mg/dL</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 text-slate-700">Max Heart Rate</td>
                          <td className="py-1.5 font-mono font-bold text-slate-900">{activeReport.biomarkers.hr}</td>
                          <td className="py-1.5 text-slate-500">Age-predicted range</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 text-slate-700">ST Depression (Oldpeak)</td>
                          <td className="py-1.5 font-mono font-bold text-slate-900">{activeReport.biomarkers.stDep}</td>
                          <td className="py-1.5 text-slate-500">&lt; 1.0 mm (planar)</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 text-slate-700">Chest Pain Symptom</td>
                          <td className="py-1.5 font-mono font-bold text-slate-900">{activeReport.biomarkers.chestPain}</td>
                          <td className="py-1.5 text-slate-500">Asymptomatic</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Regulatory Disclaimer */}
                <div className="pt-4 border-t border-slate-200 text-[10px] text-slate-500 leading-normal">
                  <p>
                    <strong>Clinical Notice:</strong> This document is generated by an artificial intelligence decision-support platform (CardioAI) and is intended for clinical triage guidance only. It does not replace a definitive medical diagnosis or treatment plan. A certified cardiologist must verify all recommendations.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-3">
                <Button variant="outline" size="sm" onClick={() => setActiveReport(null)}>
                  Close
                </Button>
                <Button size="sm" onClick={() => handleDownload(activeReport)} disabled={downloadingId === activeReport.id}>
                  {downloadingId === activeReport.id ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Compiling...
                    </>
                  ) : (
                    <>
                      <Download className="mr-1.5 h-3.5 w-3.5" /> Download PDF
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
