'use client';

import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Server, Cpu, Activity, Database, Wifi, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const CPU_DATA = Array.from({ length: 20 }, (_, i) => ({ t: i, cpu: Math.floor(30 + Math.random() * 40), mem: Math.floor(55 + Math.random() * 20) }));

const SERVICES = [
  { name: 'API Gateway', uptime: '99.99%', latency: '45ms', status: 'healthy', load: 42 },
  { name: 'AI Prediction Engine', uptime: '99.95%', latency: '820ms', status: 'healthy', load: 68 },
  { name: 'PostgreSQL Primary', uptime: '100%', latency: '8ms', status: 'healthy', load: 55 },
  { name: 'PostgreSQL Replica', uptime: '100%', latency: '11ms', status: 'healthy', load: 30 },
  { name: 'Redis Cache', uptime: '99.98%', latency: '2ms', status: 'healthy', load: 22 },
  { name: 'PDF Worker', uptime: '98.5%', latency: '4.2s', status: 'degraded', load: 85 },
  { name: 'Email Service', uptime: '99.9%', latency: '320ms', status: 'healthy', load: 12 },
  { name: 'Auth Service', uptime: '99.99%', latency: '38ms', status: 'healthy', load: 35 },
];

const statusStyle = (s: string) => s === 'healthy' ? 'text-green-500' : s === 'degraded' ? 'text-amber-500 animate-pulse' : 'text-red-500 animate-pulse';
const loadColor = (l: number) => l > 80 ? '#E53935' : l > 60 ? '#FFB300' : '#00C853';

export default function AdminServerPage() {
  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Server className="h-6 w-6 text-blue-500" />Server Health</h1>
            <p className="text-muted-foreground">Real-time infrastructure monitoring and service status</p>
          </div>
          <Button variant="outline" className="rounded-full"><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
        </div>

        {/* System KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'CPU Usage', value: '48%', icon: Cpu, color: 'text-blue-500', bg: 'bg-blue-500/10', sub: '4 cores @ 2.4GHz' },
            { label: 'Memory', value: '62%', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10', sub: '10.2 GB / 16 GB' },
            { label: 'Disk I/O', value: '24%', icon: Database, color: 'text-green-500', bg: 'bg-green-500/10', sub: '240 MB/s throughput' },
            { label: 'Network', value: '38%', icon: Wifi, color: 'text-amber-500', bg: 'bg-amber-500/10', sub: '380 Mbps / 1 Gbps' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50">
              <CardContent className="p-5">
                <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-sm font-medium">{s.label}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CPU/Mem chart */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Cpu className="h-4 w-4 text-blue-500" />CPU & Memory Load (Live)</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={CPU_DATA}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="t" tick={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip formatter={v => [`${v}%`, '']} />
                <Line type="monotone" dataKey="cpu" stroke="#1565C0" strokeWidth={2} dot={false} name="CPU %" />
                <Line type="monotone" dataKey="mem" stroke="#9C27B0" strokeWidth={2} dot={false} name="Memory %" />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="h-2 w-4 rounded bg-blue-500" />CPU</div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="h-2 w-4 rounded bg-purple-500" />Memory</div>
            </div>
          </CardContent>
        </Card>

        {/* Service Status */}
        <Card className="glass-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2"><Server className="h-4 w-4 text-blue-500" />Service Health Monitor</CardTitle>
            <Badge className="bg-green-500/10 text-green-500 border-green-500/20"><CheckCircle2 className="h-3 w-3 mr-1" />7/8 Healthy</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {SERVICES.map((svc, i) => (
              <div key={i} className={`flex items-center gap-4 p-3 rounded-xl border ${svc.status === 'degraded' ? 'bg-amber-500/5 border-amber-500/20' : 'bg-muted/40 border-border/50'}`}>
                <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${statusStyle(svc.status)}`} style={{ background: svc.status === 'healthy' ? '#00C853' : '#FFB300' }} />
                <div className="flex-1 font-medium text-sm">{svc.name}</div>
                <div className="hidden md:flex gap-6 text-xs text-muted-foreground">
                  <span>Uptime: <strong className="text-foreground">{svc.uptime}</strong></span>
                  <span>Latency: <strong className="text-foreground">{svc.latency}</strong></span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${svc.load}%`, background: loadColor(svc.load) }} />
                  </div>
                  <span className="text-xs font-medium w-8 text-right" style={{ color: loadColor(svc.load) }}>{svc.load}%</span>
                </div>
                {svc.status === 'degraded' && <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs"><AlertTriangle className="h-3 w-3 mr-1" />Degraded</Badge>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
