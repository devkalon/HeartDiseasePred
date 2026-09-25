'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HeartPulse, Building2, Users, Stethoscope, Calendar, FileText, CreditCard, Package, TrendingUp, Settings, Bell, ArrowRight, Activity, DollarSign, BarChart3, AlertCircle } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ROUTES } from '@/lib/constants';

const SIDEBAR_LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/management/dashboard' },
  { icon: Stethoscope, label: 'Doctors', href: '/management/doctors' },
  { icon: Users, label: 'Patients', href: '/management/patients' },
  { icon: Building2, label: 'Departments', href: '/management/departments' },
  { icon: Calendar, label: 'Appointments', href: '/management/appointments' },
  { icon: FileText, label: 'Reports', href: '/management/reports' },
  { icon: CreditCard, label: 'Billing', href: '/management/billing' },
  { icon: Package, label: 'Inventory', href: '/management/inventory' },
  { icon: TrendingUp, label: 'Analytics', href: '/management/analytics' },
  { icon: Settings, label: 'Settings', href: '/management/settings' },
];

const MONTHLY_REVENUE = [
  { month: 'Jan', revenue: 120000, target: 130000 }, { month: 'Feb', revenue: 145000, target: 130000 },
  { month: 'Mar', revenue: 138000, target: 140000 }, { month: 'Apr', revenue: 162000, target: 140000 },
  { month: 'May', revenue: 155000, target: 150000 }, { month: 'Jun', revenue: 178000, target: 150000 },
  { month: 'Jul', revenue: 190000, target: 160000 },
];

const DEPT_PERFORMANCE = [
  { dept: 'Cardiology', patients: 142, revenue: 85000, occupancy: 92 },
  { dept: 'General', patients: 380, revenue: 62000, occupancy: 78 },
  { dept: 'Radiology', patients: 215, revenue: 43000, occupancy: 65 },
  { dept: 'ICU', patients: 28, revenue: 95000, occupancy: 88 },
  { dept: 'Oncology', patients: 94, revenue: 71000, occupancy: 74 },
];

const PATIENT_FLOW = [
  { day: 'Mon', admitted: 18, discharged: 14, outpatient: 45 },
  { day: 'Tue', admitted: 22, discharged: 19, outpatient: 52 },
  { day: 'Wed', admitted: 15, discharged: 21, outpatient: 38 },
  { day: 'Thu', admitted: 28, discharged: 16, outpatient: 61 },
  { day: 'Fri', admitted: 20, discharged: 23, outpatient: 55 },
  { day: 'Sat', admitted: 12, discharged: 18, outpatient: 30 },
  { day: 'Sun', admitted: 8, discharged: 11, outpatient: 22 },
];

const ALERTS = [
  { type: 'warning', msg: 'ICU beds at 88% capacity — consider overflow protocol', time: '2h ago' },
  { type: 'error', msg: 'Cardiology department billing backlog: 34 pending invoices', time: '5h ago' },
  { type: 'info', msg: 'Monthly performance report ready for review', time: '1d ago' },
];

export default function ManagementDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="min-h-screen flex bg-background">
      <aside className={`fixed top-0 left-0 z-40 h-full bg-card border-r border-border transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className="flex items-center gap-3 p-4 border-b border-border h-16">
          <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
            <HeartPulse className="h-5 w-5 text-purple-500" />
          </div>
          {isSidebarOpen && <span className="font-bold text-lg">Cardio<span className="text-primary">AI</span></span>}
        </div>
        <div className="p-3 border-b border-border">
          {isSidebarOpen && (
            <div className="flex items-center gap-3 p-2">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">EC</div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">Emily Chen</div>
                <Badge className="bg-purple-500/10 text-purple-500 border-0 text-xs">Hospital Director</Badge>
              </div>
            </div>
          )}
        </div>
        <nav className="p-3 flex flex-col gap-1">
          {SIDEBAR_LINKS.map((link, i) => (
            <a key={i} href={link.href} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-purple-500/10 hover:text-purple-500 text-muted-foreground">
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
            <button className="relative p-2 hover:bg-muted rounded-lg"><Bell className="h-5 w-5 text-muted-foreground" /><span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" /></button>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">EC</div>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Hospital Management</h1>
            <p className="text-muted-foreground">Operational overview for City Heart Hospital — July 2025</p>
          </div>

          {/* Alerts */}
          <div className="space-y-2">
            {ALERTS.map((alert, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border text-sm ${alert.type === 'error' ? 'bg-red-500/10 border-red-500/20' : alert.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-blue-500/10 border-blue-500/20'}`}>
                <AlertCircle className={`h-4 w-4 shrink-0 mt-0.5 ${alert.type === 'error' ? 'text-red-500' : alert.type === 'warning' ? 'text-amber-500' : 'text-blue-500'}`} />
                <span className="flex-1">{alert.msg}</span>
                <span className="text-muted-foreground text-xs shrink-0">{alert.time}</span>
              </div>
            ))}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Monthly Revenue', value: '₹19.0L', icon: DollarSign, color: 'text-green-500', bg: 'bg-green-500/10', sub: '+12% vs target' },
              { title: 'Total Patients', value: '859', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10', sub: '28 admitted today' },
              { title: 'Active Doctors', value: '47', icon: Stethoscope, color: 'text-purple-500', bg: 'bg-purple-500/10', sub: '5 departments' },
              { title: 'Bed Occupancy', value: '78%', icon: Building2, color: 'text-amber-500', bg: 'bg-amber-500/10', sub: 'ICU critical at 88%' },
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

          {/* Revenue Chart */}
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-green-500" />Monthly Revenue vs Target</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={MONTHLY_REVENUE}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v / 1000}K`} />
                  <Tooltip formatter={v => [`₹${Number(v).toLocaleString()}`, '']} />
                  <Area type="monotone" dataKey="revenue" stroke="#00C853" strokeWidth={2} fill="url(#revGrad)" name="Revenue" />
                  <Line type="monotone" dataKey="target" stroke="#FFB300" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Target" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Patient Flow + Dept */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="glass-card border-border/50">
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Activity className="h-4 w-4 text-blue-500" />Weekly Patient Flow</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={PATIENT_FLOW}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="admitted" fill="#E53935" radius={[3, 3, 0, 0]} name="Admitted" />
                    <Bar dataKey="discharged" fill="#00C853" radius={[3, 3, 0, 0]} name="Discharged" />
                    <Bar dataKey="outpatient" fill="#1565C0" radius={[3, 3, 0, 0]} name="Outpatient" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><BarChart3 className="h-4 w-4 text-purple-500" />Department Performance</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {DEPT_PERFORMANCE.map((dept, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="w-24 text-sm font-medium shrink-0">{dept.dept}</div>
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{dept.patients} patients</span>
                          <span>{dept.occupancy}% occupancy</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${dept.occupancy}%`, background: dept.occupancy > 85 ? '#E53935' : dept.occupancy > 70 ? '#FFB300' : '#00C853' }} />
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-muted-foreground w-20 text-right shrink-0">₹{(dept.revenue / 1000).toFixed(0)}K</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
