'use client';

import type { AdminSummary, Health, Metrics } from "@/lib/dashboard-types";
import { clinicalMetrics } from '@/lib/clinical-metrics';
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Brain, Database, ScrollText, Server, Activity, Shield, Loader2 } from 'lucide-react';
import { AdminLayout } from '@/components/layout/admin-layout';
import Link from 'next/link';

export default function AdminDashboard() {
  const [loading, setLoading] = React.useState(true);
  const [analytics, setAnalytics] = React.useState<AdminSummary | null>(null);
  const [serverInfo, setServerInfo] = React.useState<Health | null>(null);
  const [modelsData, setModelsData] = React.useState<Metrics | null>(null);

  React.useEffect(() => {
    async function loadAdminData() {
      try {
        setLoading(true);
        const [anaRes, srvRes, modRes] = await Promise.all([
          fetch('/api/admin/analytics'),
          fetch('/api/admin/server'),
          fetch('/api/models'),
        ]);

        if (anaRes.ok) {
          const ad = await anaRes.json();
          setAnalytics(ad);
        }
        if (srvRes.ok) {
          const sd = await srvRes.json();
          setServerInfo(sd);
        }
        if (modRes.ok) {
          const md = await modRes.json();
          setModelsData(md);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Loading system overview and service health...</p>
        </div>
      </AdminLayout>
    );
  }

  const userDistribution = [
    { role: 'Registered Patients', count: analytics?.users.patients ?? 0, color: '#DC2626' },
    { role: 'Attending Cardiologists', count: analytics?.users.doctors ?? 0, color: '#0284C7' },
    { role: 'Management & Directors', count: analytics?.users.management ?? 0, color: '#7C3AED' },
    { role: 'System Administrators', count: analytics?.users.administrators ?? 0, color: '#16A34A' },
  ];

  const recentPredictions = analytics?.predictions.monthlyTrends || [];
  const services = serverInfo?.services || [];

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Administrator Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-muted-foreground font-semibold">
                Administration
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-sans">
              System overview
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Check service availability, accounts and assessment activity.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/admin/server">
              <Button size="sm" variant="outline" className="h-8 text-xs font-semibold gap-1.5">
                <Server className="h-3.5 w-3.5" />
                <span>Service status</span>
              </Button>
            </Link>
            <Link href="/admin/models">
              <Button size="sm" className="h-8 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                <Brain className="h-3.5 w-3.5" />
                <span>Models</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* 4 Primary Clinical KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-xs font-medium font-semibold">Users</span>
                <Database className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-foreground font-mono tabular-metrics">
                {(analytics?.users.patients ?? 0) + (analytics?.users.doctors ?? 0) + (analytics?.users.administrators ?? 0) + (analytics?.users.management ?? 0)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Registered accounts
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-xs font-medium font-semibold">Assessments</span>
                <Brain className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-foreground font-mono tabular-metrics">
                {analytics?.predictions.total ?? 0}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Saved results
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-xs font-medium font-semibold">Database response time</span>
                <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-foreground font-mono tabular-metrics">
                {serverInfo?.dbLatencyMs !== undefined ? `${serverInfo.dbLatencyMs}ms` : 'Unavailable'}
              </div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                {serverInfo?.dbStatus === 'healthy' ? 'Operational' : 'Degraded'}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-xs font-medium font-semibold">Model Accuracy</span>
                <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-semibold tracking-tight text-foreground font-mono tabular-metrics">
                {modelsData?.accuracy || clinicalMetrics.accuracy}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Accuracy on test records
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Row: Active Infrastructure Services & User Roster */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Real Services Telemetry */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-medium font-semibold flex items-center gap-2">
                <Server className="h-4 w-4 text-primary" />
                Services
              </CardTitle>
              <Badge variant="outline" className="text-xs text-emerald-600">
                ACTIVE
              </Badge>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {services.map((svc, idx: number) => (
                <div key={idx} className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{svc.name}</div>
                    <div className="text-xs text-muted-foreground">{svc.details}</div>
                  </div>
                  <div className="text-right">
                    <Badge variant={svc.status === 'healthy' ? 'outline' : 'destructive'} className="text-xs font-medium">
                      {svc.status}
                    </Badge>
                    <div className="text-xs text-muted-foreground font-mono mt-0.5">{svc.latency}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* User Distribution */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-medium font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Accounts by role
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                Accounts
              </Badge>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {userDistribution.map((item) => (
                <div key={item.role} className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.role}
                  </span>
                  <span className="font-mono font-bold text-foreground text-sm">{item.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ScrollText size={16}/>Recent assessment activity</CardTitle></CardHeader>
          <CardContent>
            {recentPredictions.map(row=><div className="flex justify-between border-b py-2 text-sm" key={row.month}>
              <strong>{row.month}</strong><span>{row.predictions} assessments</span><span>{row.highRisk} high risk</span>
            </div>)}
            {!recentPredictions.length && <p>No assessments recorded.</p>}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
