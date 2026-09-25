'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { HeartPulse, Activity, Calendar, TrendingUp, AlertTriangle, ChevronRight, Brain } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import { LineChart, Line, AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { PatientLayout } from '@/components/layout/patient-layout';

const RISK_TREND = [
  { month: 'Jan', risk: 42 }, { month: 'Feb', risk: 45 }, { month: 'Mar', risk: 48 },
  { month: 'Apr', risk: 44 }, { month: 'May', risk: 51 }, { month: 'Jun', risk: 58 },
  { month: 'Jul', risk: 68 },
];

const VITALS_TREND = [
  { day: 'Mon', bp: 132, hr: 78 }, { day: 'Tue', bp: 128, hr: 74 },
  { day: 'Wed', bp: 138, hr: 82 }, { day: 'Thu', bp: 135, hr: 80 },
  { day: 'Fri', bp: 130, hr: 76 }, { day: 'Sat', bp: 127, hr: 72 },
  { day: 'Sun', bp: 133, hr: 79 },
];

const APPOINTMENTS = [
  { date: 'Jul 28, 2025', time: '10:00 AM', doctor: 'Dr. Sarah Wilson', type: 'Follow-up', status: 'scheduled' },
  { date: 'Aug 12, 2025', time: '2:30 PM', doctor: 'Dr. Rajesh Kumar', type: 'Checkup', status: 'scheduled' },
];

const PAST_PREDICTIONS = [
  { date: 'Jul 23, 2025', risk: 68, riskLevel: 'high', confidence: 94 },
  { date: 'Apr 15, 2025', risk: 42, riskLevel: 'medium', confidence: 88 },
  { date: 'Jan 8, 2025', risk: 35, riskLevel: 'medium', confidence: 91 },
];

export default function PatientDashboard() {
  return (
    <PatientLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Good morning, John! 👋</h1>
          <p className="text-muted-foreground">Here&apos;s your heart health overview for today.</p>
        </div>

        {/* Risk Alert */}
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-4 shadow-sm">
          <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-red-600 dark:text-red-400">High Risk Alert — Action Required</div>
            <p className="text-sm text-muted-foreground mt-0.5">Your latest AI assessment flagged a <strong className="text-red-500">68% cardiovascular risk</strong>. Please consult Dr. Sarah Wilson at your upcoming appointment on July 28.</p>
          </div>
          <Link href={ROUTES.PREDICTION}><Button size="sm" className="bg-red-500 hover:bg-red-600 rounded-full shrink-0 shadow-lg shadow-red-500/20">View Details</Button></Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Risk Score', value: '68%', icon: Brain, color: 'text-red-500', bg: 'bg-red-500/10', trend: '+10% this month' },
            { title: 'Health Score', value: '72/100', icon: HeartPulse, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: '-5 from last' },
            { title: 'BP Today', value: '133/85', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10', trend: 'Above target' },
            { title: 'Heart Rate', value: '79 bpm', icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10', trend: 'Normal range' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="glass-card border-border/50 hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                  </div>
                  <div className="text-2xl font-bold">{s.value}</div>
                  <div className="text-sm font-medium text-foreground">{s.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.trend}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Risk Trend */}
          <Card className="glass-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />Risk Score Trend</CardTitle>
              <Badge className="bg-red-500/10 text-red-500 border-red-500/20 text-xs">Increasing ↑</Badge>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={RISK_TREND}>
                  <defs>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E53935" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E53935" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Risk']} cursor={{ fill: 'transparent' }} />
                  <Area type="monotone" dataKey="risk" stroke="#E53935" strokeWidth={2.5} fill="url(#riskGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Vitals */}
          <Card className="glass-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2"><Activity className="h-4 w-4 text-blue-500" />Weekly Vitals</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={VITALS_TREND}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Line type="monotone" dataKey="bp" stroke="#1565C0" strokeWidth={2.5} dot={{ r: 3 }} name="Blood Pressure" />
                  <Line type="monotone" dataKey="hr" stroke="#00C853" strokeWidth={2.5} dot={{ r: 3 }} name="Heart Rate" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upcoming Appointments */}
          <Card className="glass-card border-border/50 flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-purple-500" />Upcoming Appointments</CardTitle>
              <Link href="/patient/appointments"><Button variant="ghost" size="sm" className="text-xs">View All</Button></Link>
            </CardHeader>
            <CardContent className="space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                {APPOINTMENTS.map((apt, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-muted/40 border border-border/50">
                    <div className="h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
                      <Calendar className="h-4 w-4 text-purple-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{apt.doctor}</div>
                      <div className="text-xs text-muted-foreground">{apt.date} · {apt.time} · {apt.type}</div>
                    </div>
                    <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-xs shrink-0">Scheduled</Badge>
                  </div>
                ))}
              </div>
              <Link href="/patient/appointments" className="block w-full mt-4">
                <Button className="w-full rounded-full" variant="outline">Schedule New Appointment <ChevronRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            </CardContent>
          </Card>

          {/* Quick Recommendations */}
          <Card className="glass-card border-border/50 flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2"><Brain className="h-4 w-4 text-amber-500" />Your AI Recommendations</CardTitle>
              <Link href="/patient/recommendations"><Button variant="ghost" size="sm" className="text-xs">View All</Button></Link>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-3">
              {[
                { icon: '🏥', title: 'See Cardiologist', desc: 'Schedule urgent consult with Dr. Wilson to review your 68% risk assessment.', priority: 'high' },
                { icon: '🥗', title: 'DASH Diet', desc: 'Reduce sodium to < 1500mg/day. Increase potassium-rich foods (bananas, spinach).', priority: 'medium' },
                { icon: '🚶', title: 'Daily Walking', desc: '20 minute brisk walks, 5 days/week. Start this week with doctor approval.', priority: 'medium' },
              ].map((rec, i) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${rec.priority === 'high' ? 'bg-red-500/5 border-red-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
                  <span className="text-2xl mt-0.5">{rec.icon}</span>
                  <div>
                    <div className="font-semibold text-sm">{rec.title}</div>
                    <p className="text-xs text-muted-foreground mt-0.5">{rec.desc}</p>
                  </div>
                </div>
              ))}
              <Link href="/patient/recommendations" className="block w-full mt-auto pt-4">
                <Button className="w-full rounded-full bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-0" variant="outline">View Full Health Plan <ChevronRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </PatientLayout>
  );
}
