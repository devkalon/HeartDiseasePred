'use client';

import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollText, Shield, Brain, Settings, Lock, Search } from 'lucide-react';
import React from 'react';
import { Input } from '@/components/ui/input';

const LOGS = [
  { time: '10:04 AM', user: 'admin@cardioai.in', action: 'Updated XGBoost model weights (v3.2.0 → v3.2.1)', type: 'admin', ip: '192.168.1.4', severity: 'info' },
  { time: '09:48 AM', user: 'patient@cardioai.com', action: 'Ran cardiovascular risk prediction — result: 68% (HIGH)', type: 'prediction', ip: '103.56.8.21', severity: 'warning' },
  { time: '09:32 AM', user: 'doctor@cardioai.com', action: 'Generated PDF report for patient ID P-142 (John Doe)', type: 'system', ip: '192.168.1.15', severity: 'info' },
  { time: '09:21 AM', user: 'john.doe@example.com', action: 'Failed login attempt (3 of 5) — account flagged', type: 'auth', ip: '198.51.100.42', severity: 'critical' },
  { time: '08:55 AM', user: 'admin@cardioai.in', action: 'Added new department: Neurology', type: 'admin', ip: '192.168.1.4', severity: 'info' },
  { time: '08:30 AM', user: 'emily.chen@hospital.com', action: 'Exported monthly billing report — July 2025', type: 'system', ip: '192.168.1.20', severity: 'info' },
  { time: '08:12 AM', user: 'sarah.wilson@cardioai.in', action: 'Viewed patient record: P-142 (John Doe)', type: 'access', ip: '192.168.1.15', severity: 'info' },
  { time: '07:55 AM', user: 'unknown', action: 'Brute force attempt detected on /api/auth/login — blocked', type: 'auth', ip: '45.33.32.156', severity: 'critical' },
  { time: '07:30 AM', user: 'system', action: 'AI prediction engine restarted after scheduled update', type: 'system', ip: 'localhost', severity: 'info' },
  { time: '07:15 AM', user: 'rajesh.kumar@cardioai.in', action: 'Signed in from new device (Chrome, Android)', type: 'auth', ip: '117.218.10.23', severity: 'warning' },
];

const typeIcon = (t: string) => t === 'auth' ? Lock : t === 'prediction' ? Brain : t === 'admin' ? Shield : Settings;
const typeBg = (t: string) => t === 'auth' ? 'bg-amber-500/10 text-amber-500' : t === 'prediction' ? 'bg-blue-500/10 text-blue-500' : t === 'admin' ? 'bg-red-500/10 text-red-500' : 'bg-gray-500/10 text-gray-500';
const severityBadge = (s: string) => s === 'critical' ? 'bg-red-500/10 text-red-500 border-red-500/20' : s === 'warning' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';

export default function AdminLogsPage() {
  const [search, setSearch] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('all');

  const filtered = LOGS.filter(l => {
    const matchS = l.user.includes(search) || l.action.toLowerCase().includes(search.toLowerCase());
    const matchT = typeFilter === 'all' || l.type === typeFilter;
    return matchS && matchT;
  });

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><ScrollText className="h-6 w-6 text-amber-500" />Audit Logs</h1>
            <p className="text-muted-foreground">Complete security and activity audit trail — Today, July 25, 2025</p>
          </div>
          <Button variant="outline" className="rounded-full">Export Logs</Button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Total Events', value: LOGS.length.toString(), color: 'text-foreground' },
            { label: 'Critical', value: LOGS.filter(l => l.severity === 'critical').length.toString(), color: 'text-red-500' },
            { label: 'Warnings', value: LOGS.filter(l => l.severity === 'warning').length.toString(), color: 'text-amber-500' },
            { label: 'Info', value: LOGS.filter(l => l.severity === 'info').length.toString(), color: 'text-green-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-3 items-center flex-wrap">
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search logs..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {['all', 'auth', 'prediction', 'admin', 'system', 'access'].map(f => (
            <button key={f} onClick={() => setTypeFilter(f)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all capitalize ${typeFilter === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}>{f}</button>
          ))}
        </div>

        <Card className="glass-card border-border/50">
          <CardContent className="p-0">
            <div className="divide-y divide-border/30">
              {filtered.map((log, i) => {
                const Icon = typeIcon(log.type);
                return (
                  <div key={i} className={`flex items-start gap-4 p-4 hover:bg-muted/30 transition-colors ${log.severity === 'critical' ? 'bg-red-500/5' : log.severity === 'warning' ? 'bg-amber-500/5' : ''}`}>
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${typeBg(log.type)}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-semibold text-xs text-muted-foreground">{log.time}</span>
                        <span className="font-medium text-sm truncate">{log.user}</span>
                        <Badge className={`text-xs border ml-auto ${severityBadge(log.severity)}`}>{log.severity}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{log.action}</p>
                      <div className="text-xs text-muted-foreground mt-0.5">IP: {log.ip} · Type: {log.type}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
