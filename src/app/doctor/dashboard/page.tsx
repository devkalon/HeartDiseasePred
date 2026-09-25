'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HeartPulse, Activity, Calendar, FileText, Settings, Users, Bell, BarChart3, MessageSquare, Stethoscope, Search, ArrowRight, AlertTriangle, TrendingUp, CheckCircle2, Clock, User, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import { BarChart, Bar, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const SIDEBAR_LINKS = [
  { icon: Activity, label: 'Dashboard', href: '/doctor/dashboard' },
  { icon: Users, label: 'My Patients', href: '/doctor/patients' },
  { icon: FileText, label: 'Reports', href: '/doctor/reports' },
  { icon: BarChart3, label: 'Analytics', href: '/doctor/analytics' },
  { icon: Calendar, label: 'Appointments', href: '/doctor/appointments' },
  { icon: MessageSquare, label: 'Messages', href: '/doctor/messages' },
  { icon: User, label: 'Profile', href: '/doctor/profile' },
  { icon: Settings, label: 'Settings', href: '/doctor/settings' },
];

const PATIENTS = [
  { id: 'p1', name: 'John Doe', age: 55, risk: 68, riskLevel: 'high', lastSeen: '2 days ago', condition: 'Hypertension, T2DM', status: 'requires_attention' },
  { id: 'p2', name: 'Emily Davis', age: 62, risk: 72, riskLevel: 'high', lastSeen: '1 week ago', condition: 'Hyperlipidemia', status: 'requires_attention' },
  { id: 'p3', name: 'Robert Chen', age: 48, risk: 38, riskLevel: 'medium', lastSeen: '3 days ago', condition: 'Obesity', status: 'stable' },
  { id: 'p4', name: 'Priya Kumar', age: 55, risk: 22, riskLevel: 'low', lastSeen: 'Today', condition: 'Annual checkup', status: 'good' },
  { id: 'p5', name: 'James Wilson', age: 70, risk: 81, riskLevel: 'high', lastSeen: '5 days ago', condition: 'Atrial Fibrillation', status: 'critical' },
];

const RISK_DIST = [
  { name: 'Low Risk', value: 38, color: '#00C853' },
  { name: 'Medium Risk', value: 65, color: '#FFB300' },
  { name: 'High Risk', value: 39, color: '#E53935' },
];

const WEEKLY_PREDICTIONS = [
  { day: 'Mon', count: 12 }, { day: 'Tue', count: 8 }, { day: 'Wed', count: 15 },
  { day: 'Thu', count: 10 }, { day: 'Fri', count: 18 }, { day: 'Sat', count: 5 }, { day: 'Sun', count: 3 },
];

const APPOINTMENTS = [
  { time: '09:00', patient: 'John Doe', type: 'Follow-up', duration: '30 min', risk: 'high' },
  { time: '10:00', patient: 'Priya Kumar', type: 'Checkup', duration: '45 min', risk: 'low' },
  { time: '11:30', patient: 'Robert Chen', type: 'Consultation', duration: '30 min', risk: 'medium' },
  { time: '14:00', patient: 'Emily Davis', type: 'Review', duration: '30 min', risk: 'high' },
];

function DoctorSidebar({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (v: boolean) => void }) {
  return (
    <aside className={`fixed top-0 left-0 z-40 h-full bg-card border-r border-border transition-all duration-300 ${isOpen ? 'w-64' : 'w-16'}`}>
      <div className="flex items-center gap-3 p-4 border-b border-border h-16">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <HeartPulse className="h-5 w-5 text-primary" />
        </div>
        {isOpen && <span className="font-bold text-lg">Cardio<span className="text-primary">AI</span></span>}
      </div>
      <div className="p-3 border-b border-border">
        {isOpen && (
          <div className="flex items-center gap-3 p-2">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white font-bold text-sm shrink-0">SW</div>
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">Dr. Sarah Wilson</div>
              <div className="flex items-center gap-1"><span className="flex h-1.5 w-1.5 rounded-full bg-green-500" /><Badge className="bg-blue-500/10 text-blue-500 border-0 text-xs">Cardiologist</Badge></div>
            </div>
          </div>
        )}
      </div>
      <nav className="p-3 flex flex-col gap-1">
        {SIDEBAR_LINKS.map((link, i) => (
          <a key={i} href={link.href} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-blue-500/10 hover:text-blue-500 text-muted-foreground">
            <link.icon className="h-4 w-4 shrink-0" />
            {isOpen && <span>{link.label}</span>}
          </a>
        ))}
      </nav>
      <div className="absolute bottom-4 left-3 right-3">
        <a href={ROUTES.HOME} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-muted transition-colors">
          <ArrowRight className="h-4 w-4 shrink-0 rotate-180" />
          {isOpen && <span>Back to Site</span>}
        </a>
      </div>
    </aside>
  );
}

export default function DoctorDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [search, setSearch] = React.useState('');

  const filteredPatients = PATIENTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen flex bg-background">
      <DoctorSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-muted rounded-lg">
            <div className="space-y-1.5">{[...Array(3)].map((_, i) => <span key={i} className="block h-0.5 w-5 bg-foreground rounded" />)}</div>
          </button>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search patients..." className="pl-9 w-64 bg-background/50" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="relative p-2 hover:bg-muted rounded-lg">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white font-bold text-sm">SW</div>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Doctor Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, Dr. Wilson. You have <span className="text-red-500 font-semibold">3 high-risk patients</span> requiring immediate attention.</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Total Patients', value: '142', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10', sub: '+8 this month' },
              { title: 'High Risk', value: '39', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500/10', sub: '27% of roster' },
              { title: "Today's Appointments", value: '8', icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10', sub: '2 pending confirmation' },
              { title: 'Reports Generated', value: '24', icon: FileText, color: 'text-green-500', bg: 'bg-green-500/10', sub: 'This month' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card className="glass-card border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                    </div>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-sm font-medium">{s.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="glass-card border-border/50 lg:col-span-2">
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><BarChart3 className="h-4 w-4 text-blue-500" />Predictions Run This Week</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={WEEKLY_PREDICTIONS}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1565C0" radius={[4, 4, 0, 0]} name="Predictions" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50">
              <CardHeader><CardTitle className="text-base font-semibold">Patient Risk Distribution</CardTitle></CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={RISK_DIST} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                      {RISK_DIST.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2">
                  {RISK_DIST.map((d, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-muted-foreground">{d.name}: {d.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Patient Table */}
          <Card className="glass-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2"><Users className="h-4 w-4 text-blue-500" />High Priority Patients</CardTitle>
              <Link href="/doctor/patients"><Button variant="outline" size="sm" className="text-xs rounded-full">View All 142</Button></Link>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground">Patient</th>
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground">Age</th>
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground">Risk Score</th>
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground">Condition</th>
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground">Last Seen</th>
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                      <th className="pb-3 text-left text-xs font-medium text-muted-foreground"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {filteredPatients.map((p, i) => (
                      <tr key={i} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {p.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="font-medium">{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3 text-muted-foreground">{p.age}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${p.risk}%`, background: p.riskLevel === 'high' ? '#E53935' : p.riskLevel === 'medium' ? '#FFB300' : '#00C853' }} />
                            </div>
                            <span className={`font-semibold text-xs ${p.riskLevel === 'high' ? 'text-red-500' : p.riskLevel === 'medium' ? 'text-amber-500' : 'text-green-500'}`}>{p.risk}%</span>
                          </div>
                        </td>
                        <td className="py-3 text-muted-foreground text-xs">{p.condition}</td>
                        <td className="py-3 text-muted-foreground text-xs">{p.lastSeen}</td>
                        <td className="py-3">
                          <Badge className={`text-xs ${p.status === 'critical' ? 'bg-red-500/20 text-red-500 border-red-500/30' : p.status === 'requires_attention' ? 'bg-amber-500/20 text-amber-500 border-amber-500/30' : p.status === 'stable' ? 'bg-blue-500/20 text-blue-500 border-blue-500/30' : 'bg-green-500/20 text-green-500 border-green-500/30'}`}>
                            {p.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <Button variant="ghost" size="sm" className="h-7 text-xs rounded-full">View <ChevronRight className="h-3 w-3 ml-1" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Today's Schedule */}
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Clock className="h-4 w-4 text-purple-500" />Today&apos;s Schedule</CardTitle></CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-3">
              {APPOINTMENTS.map((apt, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 border border-border/50">
                  <div className="text-xs font-mono font-semibold text-muted-foreground w-12 shrink-0">{apt.time}</div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{apt.patient}</div>
                    <div className="text-xs text-muted-foreground">{apt.type} · {apt.duration}</div>
                  </div>
                  <Badge className={`text-xs shrink-0 ${apt.risk === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : apt.risk === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'}`}>
                    {apt.risk} risk
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
