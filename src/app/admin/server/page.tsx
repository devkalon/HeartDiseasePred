'use client';

import {useRequest} from "@/lib/use-request";
import type { Health } from "@/lib/dashboard-types";
import {useLive} from "@/components/shared/live";
import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Server, Cpu, Activity, Database, RefreshCw, ShieldCheck, Loader2 } from 'lucide-react';
import React from 'react';

export default function AdminServerPage() {
  const {revision,indicator}=useLive();
  const [loading, setLoading] = React.useState(true);
  const [serverData, setServerData] = React.useState<Health | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);

  const fetchServerHealth = React.useCallback(async (signal?:AbortSignal) => {
    try {

      const res = await fetch('/api/admin/server',{signal});
      if (res.ok) {
        const data = await res.json();
        setServerData(data);
      }
    } catch (err) {
      if(signal?.aborted)return;
      console.error('Failed to load server telemetry:', err);
    } finally {
      if(!signal?.aborted)setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useRequest(fetchServerHealth, revision);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Gathering real-time host OS and database metrics...</p>
        </div>
      </AdminLayout>
    );
  }

  const services = serverData?.services || [];
  const system = serverData?.system;

  return (
    <AdminLayout>
      {indicator}
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Server className="h-6 w-6 text-primary" />
              Infrastructure &amp; Server Telemetry
            </h1>
            <p className="text-muted-foreground text-sm">
              Live operating system metrics, database connection status, and ML microservice latency
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={()=>{setRefreshing(true);void fetchServerHealth()}} disabled={refreshing} className="h-8 text-xs font-medium">
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* System KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Host CPU Cores</span>
                <Cpu className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-foreground font-mono tabular-metrics">
                {system?.cpuCount || 'N/A'} Cores
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Platform: {system?.platform || 'Windows'} ({system?.arch || 'x64'})
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">RAM Utilization</span>
                <Activity className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-foreground font-mono tabular-metrics">
                {system?.memoryPercent !== undefined ? `${system?.memoryPercent}%` : 'N/A'}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                {system?.usedMemoryGB} GB used / {system?.totalMemoryGB} GB total
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Database</span>
                <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-metrics">
                {serverData?.dbLatencyMs !== undefined ? `${serverData.dbLatencyMs}ms` : 'Active'}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Primary database pool
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">ML Engine</span>
                <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-foreground font-mono tabular-metrics">
                {serverData?.mlLatencyMs !== undefined ? `${serverData.mlLatencyMs}ms` : 'Active'}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Prediction service
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Service Architecture Table */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
              <Server className="h-4 w-4 text-primary" />
              Subsystem Health &amp; Runtime Latency
            </CardTitle>
            <Badge variant="outline" className="text-[10px] font-mono">
              LIVE PING
            </Badge>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {services.map((svc, idx: number) => (
              <div key={idx} className="p-3 rounded-lg border border-border bg-muted/20 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <div className="font-semibold text-foreground flex items-center gap-2">
                    <span>{svc.name}</span>
                    <Badge variant={svc.status === 'healthy' ? 'outline' : 'destructive'} className="text-[9px] font-mono uppercase">
                      {svc.status}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-muted-foreground">{svc.details}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-foreground">{svc.latency}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">Uptime: {svc.uptime}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
