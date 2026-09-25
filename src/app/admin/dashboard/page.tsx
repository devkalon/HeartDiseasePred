'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HeartPulse, Users, Brain, Database, ScrollText, Server, Settings, Bell, ArrowRight, Activity, Shield, CheckCircle2, AlertTriangle, XCircle, Cpu, Globe, Lock } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ROUTES } from '@/lib/constants';

const SIDEBAR_LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/admin/dashboard' },
  { icon: Users, label: 'All Users', href: '/admin/users' },
  { icon: Brain, label: 'AI Models', href: '/admin/models' },
  { icon: Database, label: 'Datasets', href: '/admin/datasets' },
  { icon: ScrollText, label: 'Audit Logs', href: '/admin/logs' },
  { icon: Activity, label: 'Analytics', href: '/admin/analytics' },
  { icon: Server, label: 'Server Health', href: '/admin/server' },
  { icon: Settings, label: 'System Settings', href: '/admin/settings' },
];

const API_USAGE = [
  { hour: '00', calls: 120 }, { hour: '02', calls: 45 }, { hour: '04', calls: 30 },
  { hour: '06', calls: 280 }, { hour: '08', calls: 650 }, { hour: '10', calls: 920 },
  { hour: '12', calls: 1100 }, { hour: '14', calls: 980 }, { hour: '16', calls: 850 },
  { hour: '18', calls: 720 }, { hour: '20', calls: 450 }, { hour: '22', calls: 230 },
];

const MODEL_ACCURACY = [
  { month: 'Jan', xgb: 98.8, nn: 97.2, rf: 96.9 },
  { month: 'Feb', xgb: 99.0, nn: 97.5, rf: 97.1 },
  { month: 'Mar', xgb: 98.9, nn: 97.8, rf: 97.4 },
  { month: 'Apr', xgb: 99.1, nn: 97.8, rf: 97.2 },
  { month: 'May', xgb: 99.2, nn: 97.9, rf: 97.5 },
  { month: 'Jun', xgb: 99.1, nn: 97.9, rf: 97.2 },
  { month: 'Jul', xgb: 99.1, nn: 97.8, rf: 97.2 },
];

const SERVICES = [
  { name: 'API Gateway', status: 'operational', uptime: '99.99%', latency: '45ms', requests: '12.4K/hr' },
  { name: 'AI Prediction Engine', status: 'operational', uptime: '99.95%', latency: '820ms', requests: '1.2K/hr' },
  { name: 'PostgreSQL (Primary)', status: 'operational', uptime: '100%', latency: '8ms', requests: '48K/hr' },
  { name: 'PostgreSQL (Replica)', status: 'operational', uptime: '100%', latency: '11ms', requests: '22K/hr' },
  { name: 'Redis Cache', status: 'operational', uptime: '99.98%', latency: '2ms', requests: '88K/hr' },
  { name: 'PDF Worker', status: 'degraded', uptime: '98.5%', latency: '4.2s', requests: '140/hr' },
  { name: 'Email Service', status: 'operational', uptime: '99.9%', latency: '320ms', requests: '85/hr' },
  { name: 'Auth Service (JWT)', status: 'operational', uptime: '99.99%', latency: '38ms', requests: '3.5K/hr' },
];

const AUDIT_LOGS = [
  { user: 'admin@cardioai.com', action: 'Updated XGBoost model weights', type: 'admin', time: '10 min ago', ip: '192.168.1.4' },
  { user: 'patient@cardioai.com', action: 'Ran cardiovascular risk prediction', type: 'prediction', time: '18 min ago', ip: '103.56.8.21' },
  { user: 'doctor@cardioai.com', action: 'Generated PDF report for patient P-142', type: 'system', time: '32 min ago', ip: '192.168.1.15' },
  { user: 'john.doe@example.com', action: 'Failed login attempt (3/5)', type: 'auth', time: '1h ago', ip: '198.51.100.42' },
  { user: 'admin@cardioai.com', action: 'Added new hospital department: Neurology', type: 'admin', time: '2h ago', ip: '192.168.1.4' },
];

const USER_STATS = [
  { role: 'Patients', count: 10248, active: 8942, color: '#E53935' },
  { role: 'Doctors', count: 524, active: 487, color: '#1565C0' },
  { role: 'Management', count: 38, active: 36, color: '#9C27B0' },
  { role: 'Admins', count: 5, active: 5, color: '#FF6F00' },
];

export default function AdminDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="min-h-screen flex bg-background">
      <aside className={`fixed top-0 left-0 z-40 h-full bg-card border-r border-border transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className="flex items-center gap-3 p-4 border-b border-border h-16">
          <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
            <HeartPulse className="h-5 w-5 text-primary" />
          </div>
          {isSidebarOpen && <span className="font-bold text-lg">Cardio<span className="text-primary">AI</span></span>}
        </div>
        <div className="p-3 border-b border-border">
          {isSidebarOpen && (
            <div className="flex items-center gap-3 p-2">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-red-600 to-rose-800 flex items-center justify-center text-white font-bold text-sm shrink-0">AK</div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">Alex Kumar</div>
                <div className="flex items-center gap-1"><span className="flex h-1.5 w-1.5 rounded-full bg-red-400" /><Badge className="bg-red-500/10 text-red-500 border-0 text-xs">Super Admin</Badge></div>
              </div>
            </div>
          )}
        </div>
        <nav className="p-3 flex flex-col gap-1">
          {SIDEBAR_LINKS.map((link, i) => (
            <a key={i} href={link.href} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-red-500/10 hover:text-red-500 text-muted-foreground">
              <link.icon className="h-4 w-4 shrink-0" />
              {isSidebarOpen && <span>{link.label}</span>}
            </a>
          ))}
        </nav>
        <div className="absolute bottom-4 left-3 right-3">
          <a href={ROUTES.HOME} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-muted transition-colors">
            <ArrowRight className="h-4 w-4 shrink-0 rotate-180" />
            {isSidebarOpen && <span>Back to Site</span>}
          </a>
        </div>
      </aside>

      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-muted rounded-lg">
            <div className="space-y-1.5">{[...Array(3)].map((_, i) => <span key={i} className="block h-0.5 w-5 bg-foreground rounded" />)}</div>
          </button>
          <div className="flex items-center gap-3">
            <Badge className="bg-green-500/10 text-green-500 border-green-500/20"><span className="flex h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />All Systems Operational</Badge>
            <button className="relative p-2 hover:bg-muted rounded-lg"><Bell className="h-5 w-5 text-muted-foreground" /><span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-500" /></button>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-red-600 to-rose-800 flex items-center justify-center text-white font-bold text-sm">AK</div>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Admin Console</h1>
            <p className="text-muted-foreground">System health, AI model performance, user management, and security audit</p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Total Users', value: '10,815', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10', sub: '+124 this week' },
              { title: 'API Calls Today', value: '48.2K', icon: Globe, color: 'text-green-500', bg: 'bg-green-500/10', sub: '↑ 18% from yesterday' },
              { title: 'Model Accuracy', value: '99.1%', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-500/10', sub: 'XGBoost primary' },
              { title: 'Security Alerts', value: '3', icon: Shield, color: 'text-amber-500', bg: 'bg-amber-500/10', sub: '1 high severity' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card className="glass-card border-border/50">
                  <CardContent className="p-5">
                    <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-sm font-medium">{s.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="glass-card border-border/50">
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Globe className="h-4 w-4 text-green-500" />API Calls (Last 24 Hours)</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={API_USAGE}>
                    <defs>
                      <linearGradient id="apiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="hour" tick={{ fontSize: 10 }} tickFormatter={h => `${h}:00`} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={v => [v, 'API Calls']} />
                    <Area type="monotone" dataKey="calls" stroke="#00C853" strokeWidth={2} fill="url(#apiGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Brain className="h-4 w-4 text-purple-500" />Model Accuracy Trend</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={MODEL_ACCURACY}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis domain={[95, 100]} tick={{ fontSize: 10 }} />
                    <Tooltip formatter={v => [`${v}%`, '']} />
                    <Line type="monotone" dataKey="xgb" stroke="#E53935" strokeWidth={2} dot={false} name="XGBoost" />
                    <Line type="monotone" dataKey="nn" stroke="#1565C0" strokeWidth={2} dot={false} name="Neural Net" />
                    <Line type="monotone" dataKey="rf" stroke="#00C853" strokeWidth={2} dot={false} name="Random Forest" />
                  </LineChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2 justify-center">
                  {[['XGBoost', '#E53935'], ['Neural Net', '#1565C0'], ['Random Forest', '#00C853']].map(([name, color]) => (
                    <div key={name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="h-2 w-4 rounded" style={{ background: color }} />{name}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Services Status */}
          <Card className="glass-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2"><Server className="h-4 w-4 text-blue-500" />Service Health Monitor</CardTitle>
              <Button variant="outline" size="sm" className="text-xs rounded-full">Refresh</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {SERVICES.map((svc, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-muted/40 border border-border/50">
                    <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${svc.status === 'operational' ? 'bg-green-500' : svc.status === 'degraded' ? 'bg-amber-500 animate-pulse' : 'bg-red-500'}`} />
                    <div className="flex-1 font-medium text-sm">{svc.name}</div>
                    <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground">
                      <span>Uptime: <span className="text-foreground font-medium">{svc.uptime}</span></span>
                      <span>Latency: <span className="text-foreground font-medium">{svc.latency}</span></span>
                      <span>Load: <span className="text-foreground font-medium">{svc.requests}</span></span>
                    </div>
                    <Badge className={`text-xs shrink-0 ${svc.status === 'operational' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                      {svc.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Users & Audit Logs */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="glass-card border-border/50">
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Users className="h-4 w-4 text-blue-500" />User Base Overview</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {USER_STATS.map((u, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="h-3 w-3 rounded-full shrink-0" style={{ background: u.color }} />
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{u.role}</span>
                        <span className="text-muted-foreground">{u.active}/{u.count} active</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(u.active / u.count) * 100}%`, background: u.color }} />
                      </div>
                    </div>
                    <span className="text-sm font-bold w-12 text-right">{u.count.toLocaleString()}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2"><Lock className="h-4 w-4 text-amber-500" />Recent Audit Logs</CardTitle>
                <Button variant="ghost" size="sm" className="text-xs">View All</Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {AUDIT_LOGS.map((log, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/50">
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${log.type === 'auth' ? 'bg-amber-500/20 text-amber-500' : log.type === 'prediction' ? 'bg-blue-500/20 text-blue-500' : log.type === 'admin' ? 'bg-red-500/20 text-red-500' : 'bg-gray-500/20 text-gray-500'}`}>
                      {log.type === 'auth' ? <Shield className="h-3.5 w-3.5" /> : log.type === 'prediction' ? <Brain className="h-3.5 w-3.5" /> : <Settings className="h-3.5 w-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-muted-foreground truncate">{log.user}</div>
                      <div className="text-sm truncate">{log.action}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{log.time} · {log.ip}</div>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">{log.type}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
