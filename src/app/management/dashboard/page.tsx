'use client';

import type { Summary, Metrics } from "@/lib/dashboard-types";
import {useLive} from "@/components/shared/live";
import { clinicalMetrics } from '@/lib/clinical-metrics';
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users, Stethoscope, Activity, Brain, Loader2 } from 'lucide-react';
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { ManagementLayout } from '@/components/layout/management-layout';

export default function ManagementDashboard() {
  const {revision,indicator}=useLive();
  const [loading, setLoading] = React.useState(true);
  const [analytics, setAnalytics] = React.useState<Summary | null>(null);
  const [modelsData, setModelsData] = React.useState<Metrics | null>(null);

  React.useEffect(() => {
    async function loadData() {
      try {

        const [anaRes, modRes] = await Promise.all([
          fetch('/api/management/overview'),
          fetch('/api/models'),
        ]);

        if (anaRes.ok) {
          const ad = await anaRes.json();
          setAnalytics(ad);
        }
        if (modRes.ok) {
          const md = await modRes.json();
          setModelsData(md);
        }
      } catch (err) {
        console.error('Failed to load management dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [revision]);

  const riskData = React.useMemo(() => {
    if (!analytics) return [];
    return [
      { name: 'Low Risk', value: analytics.lowRiskCount ?? 0, color: '#16A34A' },
      { name: 'Moderate Risk', value: analytics.mediumRiskCount ?? 0, color: '#D97706' },
      { name: 'High Risk', value: analytics.highRiskCount ?? 0, color: '#DC2626' },
    ].filter((item) => item.value > 0);
  }, [analytics]);

  const userDistribution = React.useMemo(() => {
    if (!analytics) return [];
    return [
      { role: 'Registered Patients', count: analytics.patientCount ?? 0, color: '#DC2626' },
      { role: 'Attending Cardiologists', count: analytics.doctorCount ?? 0, color: '#0284C7' },
      { role: 'Management & Directors', count: analytics.managementCount ?? 0, color: '#7C3AED' },
    ];
  }, [analytics]);

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Loading hospital operations overview...</p>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      {indicator}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Directorate Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                Hospital Management &bull; Operations Overview
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans">
              Clinical Operations &amp; Platform Utilization
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live database monitoring for cardiovascular clinical risk assessment deployment
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/management/analytics">
              <Button variant="outline" size="sm" className="h-8 text-xs font-medium">
                Hospital Analytics
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 Primary Directorate KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Clinical Cohort</span>
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {analytics?.patientCount ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Active patient medical records
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Medical Staff</span>
                <Stethoscope className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {analytics?.doctorCount ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Credentialed physicians
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Total Assessments</span>
                <Brain className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                {analytics?.totalPredictions ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Executed model predictions
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Model Accuracy</span>
                <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 font-mono tabular-metrics">
                {modelsData?.accuracy || clinicalMetrics.accuracy}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Verified test benchmark
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* User Distribution */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Hospital User Directory
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                LIVE REGISTRY
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-5">
              <div className="space-y-3 text-xs">
                {userDistribution.map((item) => (
                  <div key={item.role} className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.role}
                    </span>
                    <span className="font-mono font-bold text-foreground text-sm">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Registry Risk Breakdown */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Patient Triage Risk Distribution
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                {analytics?.totalPredictions ?? 0} ASSESSMENTS
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-5">
              {riskData.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={riskData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={3}
                        >
                          {riskData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 border-t border-border pt-3 text-xs">
                    {riskData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </span>
                        <span className="font-mono font-bold text-foreground">
                          {item.value} record{item.value === 1 ? '' : 's'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-44 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-md text-xs text-muted-foreground">
                  <Brain className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="font-semibold text-foreground">No Assessment Records Yet</p>
                  <p className="text-[11px] mt-1 max-w-xs">
                    Risk breakdown will populate as clinicians generate patient evaluations.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ManagementLayout>
  );
}
