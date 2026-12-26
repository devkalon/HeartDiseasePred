'use client';

import type { PatientRow, Summary, Booking } from "@/lib/dashboard-types";
import {useLive} from "@/components/shared/live";
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Activity, Calendar, Users, BarChart3, Stethoscope, Search, AlertTriangle, Clock, ChevronRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from 'recharts';
import { DoctorLayout } from '@/components/layout/doctor-layout';

export default function DoctorDashboard() {
  const [search, setSearch] = React.useState('');
  const {revision,indicator}=useLive();
  const [loading, setLoading] = React.useState(true);
  const [patients, setPatients] = React.useState<PatientRow[]>([]);
  const [analytics, setAnalytics] = React.useState<Summary | null>(null);
  const [appointments, setAppointments] = React.useState<Booking[]>([]);

  React.useEffect(() => {
    async function loadDoctorData() {
      try {

        const [patRes, anaRes, aptRes] = await Promise.all([
          fetch('/api/doctor/patients'),
          fetch('/api/doctor/analytics'),
          fetch('/api/appointments'),
        ]);

        if (patRes.ok) {
          const pd = await patRes.json();
          setPatients(pd.patients || []);
        }
        if (anaRes.ok) {
          const ad = await anaRes.json();
          setAnalytics(ad);
        }
        if (aptRes.ok) {
          const aptd = await aptRes.json();
          setAppointments(aptd.appointments || []);
        }
      } catch (err) {
        console.error('Failed to load doctor dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDoctorData();
  }, [revision]);

  const filteredPatients = patients.filter((p) => {
    const name = p.name || '';
    const diag = p.currentDiagnosis || '';
    const hist = p.medicalHistory || '';
    const q = search.toLowerCase();
    return name.toLowerCase().includes(q) || diag.toLowerCase().includes(q) || hist.toLowerCase().includes(q);
  });

  const highRiskPatients = patients.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'critical');

  const riskDistData = React.useMemo(() => {
    if (!analytics) return [];
    return [
      { name: 'Low Risk', value: analytics.lowRiskCount ?? 0, color: '#16A34A' },
      { name: 'Moderate Risk', value: analytics.mediumRiskCount ?? 0, color: '#D97706' },
      { name: 'High Risk', value: analytics.highRiskCount ?? 0, color: '#DC2626' },
    ].filter((item) => item.value > 0);
  }, [analytics]);

  if (loading) {
    return (
      <DoctorLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Loading patient roster and dashboard...</p>
        </div>
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout>
      {indicator}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Physician Console Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                Cardiology Department &bull; Care Overview
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
              Cardiologist Dashboard
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {highRiskPatients.length > 0
                ? `${highRiskPatients.length} patient${highRiskPatients.length === 1 ? '' : 's'} currently flagged with elevated ischemic risk in active roster.`
                : 'All monitored patients are currently at low or moderate risk.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href={ROUTES.PREDICTION}>
              <Button size="sm" className="h-8 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-md shadow-xs gap-1.5">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>New Assessment</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 Primary Clinical KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Active Patients</span>
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {analytics?.patientCount ?? patients.length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Registered clinical patients
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">High-Risk Flags</span>
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-red-600 dark:text-red-400 font-mono tabular-metrics">
                {analytics?.highRiskCount ?? highRiskPatients.length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Require priority review
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Evaluations Run</span>
                <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {analytics?.totalPredictions ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Verified ML inference runs
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Appointments</span>
                <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {appointments.length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Booked patient visits
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Row: Patient Roster Table & Risk Stratification */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Patient Roster Table (2 cols) */}
          <Card className="border-border bg-card shadow-xs lg:col-span-2">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold">
                  Active Clinical Roster ({filteredPatients.length})
                </CardTitle>
              </div>
              <div className="relative w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Filter roster..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-7 text-xs pl-8"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredPatients.length > 0 ? (
                <div className="divide-y divide-border text-xs">
                  {filteredPatients.map((p) => {
                    const latestPred = p.latestPrediction;
                    const riskPct = latestPred ? Math.round((latestPred.confidence ?? 0) * 100) : null;
                    const isHigh = p.riskLevel === 'high' || p.riskLevel === 'critical';

                    return (
                      <div key={p.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-muted/20 transition-colors">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-foreground flex items-center gap-2">
                            <span>{p.name || 'Registered Patient'}</span>
                            <span className="text-[10px] font-mono text-muted-foreground">
                              ID: {p.userId ? p.userId.slice(0, 8) : p.id.slice(0, 8)}
                            </span>
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.age ? `${p.age} Y` : 'Age unrecorded'} &bull; {p.gender || 'Sex unrecorded'} &bull;{' '}
                            {p.medicalHistory || p.currentDiagnosis || 'No active chronic diagnosis'}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {riskPct !== null ? (
                            <Badge
                              variant={isHigh ? 'destructive' : 'outline'}
                              className="text-[10px] font-mono uppercase"
                            >
                              {riskPct}% ({p.riskLevel || 'assessed'})
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] font-mono uppercase text-muted-foreground">
                              Unassessed
                            </Badge>
                          )}
                          <Link href={`/prediction?patientUserId=${p.userId}`}>
                            <Button size="sm" variant="ghost" className="h-7 text-xs px-2 gap-1 text-primary">
                              <span>Assess</span>
                              <ChevronRight className="h-3 w-3" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground text-xs">
                  No patients matching query in hospital registry.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Risk Distribution Breakdown (1 col) */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                Registry Risk Stratification
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {riskDistData.length > 0 ? (
                <>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={riskDistData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={3}
                        >
                          {riskDistData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-border text-xs">
                    {riskDistData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </span>
                        <span className="font-mono font-bold text-foreground">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-lg">
                  No evaluated patient records available to compute risk stratification.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Scheduled Appointments Row */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Upcoming Patient Appointments
            </CardTitle>
            <Badge variant="outline" className="text-[10px] font-mono">
              {appointments.length} SCHEDULED
            </Badge>
          </CardHeader>
          <CardContent className="p-4">
            {appointments.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {appointments.map((apt) => (
                  <div key={apt.id} className="p-3 rounded-lg border border-border bg-muted/20 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-foreground">
                      <span>{apt.patient?.user?.name || 'Assigned Patient'}</span>
                      <Badge variant="outline" className="text-[9px] font-mono uppercase">
                        {apt.status}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at {apt.time}</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground pt-1">
                      Type: {apt.type || 'Consultation'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-border rounded-lg text-xs text-muted-foreground space-y-1">
                <Calendar className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                <p className="font-semibold text-foreground">No Upcoming Appointments Scheduled</p>
                <p>No patients have currently booked appointments with this physician account.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
