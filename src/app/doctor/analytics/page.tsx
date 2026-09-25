'use client';

import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, Users, Brain, Activity, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const MONTHLY_PREDICTIONS = [
  { month: 'Jan', predictions: 45, highRisk: 12 }, { month: 'Feb', predictions: 52, highRisk: 15 },
  { month: 'Mar', predictions: 48, highRisk: 11 }, { month: 'Apr', predictions: 61, highRisk: 18 },
  { month: 'May', predictions: 55, highRisk: 16 }, { month: 'Jun', predictions: 70, highRisk: 22 },
  { month: 'Jul', predictions: 71, highRisk: 24 },
];

const AGE_DIST = [
  { age: '20-30', count: 8 }, { age: '31-40', count: 15 }, { age: '41-50', count: 28 },
  { age: '51-60', count: 42 }, { age: '61-70', count: 35 }, { age: '71+', count: 14 },
];

const RISK_BREAKDOWN = [
  { name: 'Low (0-35%)', value: 38, color: '#00C853' },
  { name: 'Medium (35-65%)', value: 65, color: '#FFB300' },
  { name: 'High (65%+)', value: 39, color: '#E53935' },
];

const ACCURACY_TREND = [
  { month: 'Jan', accuracy: 92 }, { month: 'Feb', accuracy: 91 }, { month: 'Mar', accuracy: 93 },
  { month: 'Apr', accuracy: 94 }, { month: 'May', accuracy: 95 }, { month: 'Jun', accuracy: 94 }, { month: 'Jul', accuracy: 96 },
];

export default function DoctorAnalyticsPage() {
  return (
    <DoctorLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="h-6 w-6 text-blue-500" />Analytics</h1>
          <p className="text-muted-foreground">Performance metrics and patient outcome analytics for your practice</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Predictions Run', value: '402', trend: '+71 this month', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: Brain },
            { label: 'High Risk Flagged', value: '118', trend: '+24 this month', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertTriangle },
            { label: 'Patients Monitored', value: '142', trend: '8 new this month', color: 'text-purple-500', bg: 'bg-purple-500/10', icon: Users },
            { label: 'Avg Prediction Accuracy', value: '94.8%', trend: '+1.2% vs last month', color: 'text-green-500', bg: 'bg-green-500/10', icon: Activity },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50">
              <CardContent className="p-5">
                <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-sm font-medium">{s.label}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.trend}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-blue-500" />Monthly Predictions & High-Risk Cases</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={MONTHLY_PREDICTIONS}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="predictions" fill="#1565C0" radius={[4, 4, 0, 0]} name="Total Predictions" />
                  <Bar dataKey="highRisk" fill="#E53935" radius={[4, 4, 0, 0]} name="High Risk" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4 text-purple-500" />Patient Age Distribution</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={AGE_DIST}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="age" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#9C27B0" radius={[4, 4, 0, 0]} name="Patients" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base">Risk Distribution — All Patients</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={RISK_BREAKDOWN} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                    {RISK_BREAKDOWN.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1.5 mt-2">
                {RISK_BREAKDOWN.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="h-3 w-3 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="flex-1">{d.name}</span>
                    <span className="font-semibold">{d.value} patients</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-green-500" />AI Prediction Accuracy (Your Cohort)</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={ACCURACY_TREND}>
                  <defs>
                    <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis domain={[85, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => [`${v}%`, 'Accuracy']} />
                  <Area type="monotone" dataKey="accuracy" stroke="#00C853" strokeWidth={2} fill="url(#accGrad)" name="Accuracy" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </DoctorLayout>
  );
}
