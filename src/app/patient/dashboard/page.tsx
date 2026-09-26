'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Activity, Calendar, TrendingUp, AlertTriangle, ChevronRight,
  Brain, HeartPulse, Stethoscope, Clock, CheckCircle2, ShieldCheck, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import {
  AreaChart, Area, LineChart, Line, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { PatientLayout } from '@/components/layout/patient-layout';

export default function PatientDashboard() {
  const [loading, setLoading] = React.useState(true);
  const [profileData, setProfileData] = React.useState<any>(null);
  const [historyRecords, setHistoryRecords] = React.useState<any[]>([]);
  const [appointments, setAppointments] = React.useState<any[]>([]);

  React.useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [profRes, histRes, aptRes] = await Promise.all([
          fetch('/api/patient/profile'),
          fetch('/api/patient/history'),
          fetch('/api/appointments'),
        ]);

        if (profRes.ok) {
          const pd = await profRes.json();
          setProfileData(pd);
        }
        if (histRes.ok) {
          const hd = await histRes.json();
          setHistoryRecords(hd.records || []);
        }
        if (aptRes.ok) {
          const ad = await aptRes.json();
          setAppointments(ad.appointments || []);
        }
      } catch (err) {
        console.error('Failed to load patient dashboard telemetry:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const latestPred = historyRecords[0] || profileData?.latestPrediction;
  const user = profileData?.user;
  const patientProfile = profileData?.patientProfile;

  // Build genuine longitudinal risk trend from real historical records
  const riskTrendData = React.useMemo(() => {
    if (!historyRecords || historyRecords.length === 0) return [];
    // Sort chronological ascending
    return [...historyRecords]
      .reverse()
      .map((r: any) => {
        const d = new Date(r.createdAt);
        return {
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          risk: Math.round((r.confidence ?? 0) * 100),
          riskLevel: r.riskLevel,
        };
      });
  }, [historyRecords]);

  // Build genuine vitals trend from real historical records
  const vitalsTrendData = React.useMemo(() => {
    if (!historyRecords || historyRecords.length === 0) return [];
    return [...historyRecords]
      .reverse()
      .filter((r: any) => r.trestbps || r.thalach)
      .map((r: any) => {
        const d = new Date(r.createdAt);
        return {
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          bp: r.trestbps || null,
          hr: r.thalach || null,
        };
      });
  }, [historyRecords]);

  if (loading) {
    return (
      <PatientLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Retrieving verified clinical telemetry...</p>
        </div>
      </PatientLayout>
    );
  }

  const latestRiskPct = latestPred ? Math.round((latestPred.confidence ?? 0) * 100) : null;
  const latestRiskLevel = latestPred?.riskLevel?.toLowerCase() || patientProfile?.riskLevel?.toLowerCase() || 'unassessed';
  const latestBp = latestPred?.trestbps;
  const latestHr = latestPred?.thalach;
  const healthScore = patientProfile?.healthScore && patientProfile.healthScore > 0 ? patientProfile.healthScore : null;

  return (
    <PatientLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Patient Clinical Title Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                Patient Medical Record &bull; ID: {user?.id?.slice(0, 8) || 'SESSION-TEMP'}
              </span>
              {patientProfile?.status && (
                <Badge variant="outline" className="text-[10px] font-mono capitalize">
                  {patientProfile.status.replace('_', ' ')}
                </Badge>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
              Clinical Health Overview — {user?.name || 'Authorized Patient'}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {patientProfile?.assignedDoctor?.user?.name
                ? `Attending Cardiologist: ${patientProfile.assignedDoctor.user.name}`
                : 'Attending Physician: Awaiting departmental assignment'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href={ROUTES.PREDICTION}>
              <Button size="sm" className="h-8 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-md shadow-xs gap-1.5">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>New Risk Assessment</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Priority Triage Alert Box (conditional based on genuine model risk) */}
        {latestRiskLevel === 'high' || latestRiskLevel === 'critical' ? (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-red-600 dark:text-red-400 font-sans uppercase tracking-wide">
                  Elevated Ischemia Triage Flag — Clinical Consultation Recommended
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Latest validated assessment calculated a <strong className="text-foreground font-mono">{latestRiskPct}% ischemic probability</strong>. Please review findings with your attending cardiologist.
                </p>
              </div>
            </div>
            <Link href={ROUTES.PREDICTION} className="shrink-0">
              <Button variant="outline" size="sm" className="h-8 text-xs font-medium border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10">
                Inspect Diagnostic Dossier
              </Button>
            </Link>
          </div>
        ) : latestRiskPct !== null ? (
          <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Latest clinical assessment indicates <strong>{latestRiskLevel.toUpperCase()} risk</strong> ({latestRiskPct}% CAD probability). Maintain scheduled lifestyle and routine screenings.
              </span>
            </div>
            <Link href={ROUTES.PREDICTION} className="shrink-0">
              <Button variant="ghost" size="sm" className="h-7 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Review Dossier &rarr;
              </Button>
            </Link>
          </div>
        ) : (
          <div className="p-3.5 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2.5">
              <Brain className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>
                No cardiovascular evaluation recorded for this patient account yet. Run an initial 11-biomarker evaluation to populate your clinical risk profile.
              </span>
            </div>
            <Link href={ROUTES.PREDICTION} className="shrink-0">
              <Button size="sm" className="h-7 text-xs font-semibold bg-primary text-primary-foreground">
                Run Assessment
              </Button>
            </Link>
          </div>
        )}

        {/* 4 Clinical Telemetry Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">CAD Probability</span>
                <Brain className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {latestRiskPct !== null ? `${latestRiskPct}%` : 'Unassessed'}
              </div>
              <div className={`text-[11px] font-medium mt-1 ${latestRiskLevel === 'high' || latestRiskLevel === 'critical' ? 'text-red-600 dark:text-red-400' : latestRiskLevel === 'medium' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {latestRiskLevel !== 'unassessed' ? `Tier: ${latestRiskLevel.toUpperCase()}` : 'Awaiting baseline evaluation'}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Cardio Score</span>
                <HeartPulse className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {healthScore !== null ? (
                  <>
                    {healthScore}
                    <span className="text-xs text-muted-foreground font-normal">/100</span>
                  </>
                ) : (
                  'Pending'
                )}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                {healthScore !== null ? 'Derived from model calibration' : 'Calculated after assessment'}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Resting BP</span>
                <Activity className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {latestBp ? (
                  <>
                    {latestBp} <span className="text-xs text-muted-foreground font-normal">mmHg</span>
                  </>
                ) : (
                  'Unrecorded'
                )}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                {latestBp ? (latestBp > 130 ? 'Stage 1+ Hypertension range' : 'Normotensive range') : 'Requires measurement'}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Max Heart Rate</span>
                <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {latestHr ? (
                  <>
                    {latestHr} <span className="text-xs text-muted-foreground font-normal">BPM</span>
                  </>
                ) : (
                  'Unrecorded'
                )}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                {latestHr ? 'Recorded under stress test' : 'Requires clinical entry'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Longitudinal Risk Trend */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Longitudinal CAD Risk Trajectory
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                {riskTrendData.length} RECORD{riskTrendData.length === 1 ? '' : 'S'}
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-5">
              {riskTrendData.length >= 2 ? (
                <ResponsiveContainer width="100%" height={210}>
                  <AreaChart data={riskTrendData}>
                    <defs>
                      <linearGradient id="riskCleanGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#DC2626" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#DC2626" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '6px', fontSize: '11px', color: '#F8FAFC' }}
                      formatter={(v) => [`${v}%`, 'CAD Probability']}
                    />
                    <Area type="monotone" dataKey="risk" stroke="#DC2626" strokeWidth={2} fill="url(#riskCleanGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : riskTrendData.length === 1 ? (
                <div className="h-[210px] flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-md">
                  <Activity className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="text-xs font-semibold text-foreground">Single Baseline Assessment on Record</p>
                  <p className="text-[11px] text-muted-foreground mt-1 max-w-sm">
                    Current probability is <strong>{riskTrendData[0].risk}%</strong> on {riskTrendData[0].date}. Longitudinal trajectories require at least two sequential assessments.
                  </p>
                </div>
              ) : (
                <div className="h-[210px] flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-md">
                  <Brain className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="text-xs font-semibold text-foreground">No Historical Risk Assessments</p>
                  <p className="text-[11px] text-muted-foreground mt-1 max-w-xs">
                    Perform a risk evaluation to begin tracking longitudinal cardiovascular trends.
                  </p>
                  <Link href={ROUTES.PREDICTION} className="mt-3">
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Run Assessment
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ambulatory Vitals Trend */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Historical Vitals (Resting BP &amp; Stress HR)
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                {vitalsTrendData.length} POINT{vitalsTrendData.length === 1 ? '' : 'S'}
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-5">
              {vitalsTrendData.length >= 2 ? (
                <ResponsiveContainer width="100%" height={210}>
                  <LineChart data={vitalsTrendData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis domain={[50, 200]} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '6px', fontSize: '11px', color: '#F8FAFC' }}
                    />
                    <Line type="monotone" dataKey="bp" stroke="#0284C7" strokeWidth={2} dot={{ r: 3 }} name="Resting BP (mmHg)" />
                    <Line type="monotone" dataKey="hr" stroke="#16A34A" strokeWidth={2} dot={{ r: 3 }} name="Max Heart Rate (BPM)" />
                  </LineChart>
                </ResponsiveContainer>
              ) : vitalsTrendData.length === 1 ? (
                <div className="h-[210px] flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-md">
                  <Activity className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="text-xs font-semibold text-foreground">Baseline Vitals Recorded</p>
                  <p className="text-[11px] text-muted-foreground mt-1 max-w-sm">
                    Resting BP: <strong>{vitalsTrendData[0].bp || 'N/A'} mmHg</strong> &bull; Max Heart Rate: <strong>{vitalsTrendData[0].hr || 'N/A'} BPM</strong> on {vitalsTrendData[0].date}.
                  </p>
                </div>
              ) : (
                <div className="h-[210px] flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-md">
                  <Activity className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="text-xs font-semibold text-foreground">No Vitals History</p>
                  <p className="text-[11px] text-muted-foreground mt-1 max-w-xs">
                    Vitals captured during cardiovascular assessments will populate here automatically.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Details Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Scheduled Appointments */}
          <Card className="border-border bg-card shadow-xs flex flex-col justify-between">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Scheduled Consultations
              </CardTitle>
              <Link href="/patient/appointments" className="text-xs text-primary hover:underline font-medium">
                Manage
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {appointments && appointments.length > 0 ? (
                appointments.map((apt: any, i: number) => (
                  <div key={apt.id || i} className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-foreground">{apt.doctor?.name || 'Attending Physician'}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {apt.doctor?.doctorProfile?.specialization || 'Cardiology'} &bull; {apt.type || 'Consultation'}
                      </div>
                      <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5 pt-1">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at {apt.time}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-mono uppercase shrink-0">
                      {apt.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="p-6 rounded-lg border border-dashed border-border text-center space-y-2">
                  <Calendar className="h-6 w-6 text-muted-foreground mx-auto" />
                  <p className="text-xs font-semibold text-foreground">No Consultations Scheduled</p>
                  <p className="text-[11px] text-muted-foreground">
                    You have no upcoming appointments with an attending cardiologist.
                  </p>
                </div>
              )}
              <div className="pt-2">
                <Link href="/patient/appointments" className="block">
                  <Button variant="outline" size="sm" className="w-full h-8 text-xs font-medium justify-between">
                    <span>Schedule Consultation</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Clinical Protocol / Recommendations based on real patient findings */}
          <Card className="border-border bg-card shadow-xs flex flex-col justify-between">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-primary" />
                Active Clinical Protocol
              </CardTitle>
              <Link href={ROUTES.PREDICTION} className="text-xs text-primary hover:underline font-medium">
                View Full Assessment
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {latestPred ? (
                <>
                  <div className={`p-3 rounded-lg border text-xs ${latestRiskLevel === 'high' || latestRiskLevel === 'critical' ? 'border-red-500/20 bg-red-500/5' : 'border-border bg-muted/20'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        <Stethoscope className="h-3.5 w-3.5 text-primary" />
                        Clinical Physician Consultation
                      </span>
                      <Badge variant={latestRiskLevel === 'high' || latestRiskLevel === 'critical' ? 'destructive' : 'outline'} className="text-[9px] font-mono">
                        {latestRiskLevel === 'high' || latestRiskLevel === 'critical' ? 'PRIORITY' : 'ROUTINE'}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Discuss {latestRiskPct}% CAD risk probability, ST-depression markers ({latestPred.oldpeak ?? 'N/A'} mm), and functional stress response with attending physician.
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border border-border bg-muted/20 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-primary" />
                        Cardiovascular Risk Factor Management
                      </span>
                      <Badge variant="outline" className="text-[9px] font-mono">LIFESTYLE</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {latestPred.trestbps > 130
                        ? `Resting blood pressure (${latestPred.trestbps} mmHg) exceeds optimal guidelines (<120 mmHg). Adopt DASH dietary protocols and ambulatory BP logging.`
                        : `Maintain regular aerobic physical activity (≥150 min/week moderate-intensity) and heart-healthy dietary patterns.`}
                    </p>
                  </div>
                </>
              ) : (
                <div className="p-6 rounded-lg border border-dashed border-border text-center space-y-2">
                  <ShieldCheck className="h-6 w-6 text-muted-foreground mx-auto" />
                  <p className="text-xs font-semibold text-foreground">Protocol Pending Assessment</p>
                  <p className="text-[11px] text-muted-foreground">
                    Personalized lifestyle and clinical protocols will be synthesized once your baseline clinical biomarkers are evaluated.
                  </p>
                </div>
              )}

              <div className="pt-2">
                <Link href={ROUTES.PREDICTION} className="block">
                  <Button variant="outline" size="sm" className="w-full h-8 text-xs font-medium justify-between">
                    <span>Inspect Assessment Dossier</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PatientLayout>
  );
}
