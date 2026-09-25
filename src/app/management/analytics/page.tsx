'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Users, DollarSign, Activity } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const REVENUE_DATA = [
  { month: 'Jan', revenue: 420 }, { month: 'Feb', revenue: 480 }, { month: 'Mar', revenue: 510 },
  { month: 'Apr', revenue: 490 }, { month: 'May', revenue: 560 }, { month: 'Jun', revenue: 620 }, { month: 'Jul', revenue: 680 },
];

const PATIENT_VOLUME = [
  { day: 'Mon', inpatients: 45, outpatients: 120 }, { day: 'Tue', inpatients: 52, outpatients: 135 },
  { day: 'Wed', inpatients: 48, outpatients: 110 }, { day: 'Thu', inpatients: 55, outpatients: 142 },
  { day: 'Fri', inpatients: 50, outpatients: 130 }, { day: 'Sat', inpatients: 60, outpatients: 80 }, { day: 'Sun', inpatients: 62, outpatients: 45 },
];

export default function ManagementAnalyticsPage() {
  return (
    <ManagementLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><TrendingUp className="h-6 w-6 text-purple-500" />Analytics & Performance</h1>
          <p className="text-muted-foreground">Hospital KPIs, revenue trends, and operational metrics</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Monthly Revenue', value: '₹68.4L', trend: '+12% vs last month', color: 'text-green-500', bg: 'bg-green-500/10', icon: DollarSign },
            { label: 'Patient Volume', value: '4,280', trend: '+5% vs last month', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: Users },
            { label: 'Avg Length of Stay', value: '3.2 days', trend: '-0.4 days (improved)', color: 'text-purple-500', bg: 'bg-purple-500/10', icon: Activity },
            { label: 'AI Diagnostic Rate', value: '64%', trend: '+18% adoption', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: TrendingUp },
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
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-green-500" />Revenue Trend (YTD)</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={REVENUE_DATA}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `₹${v}k`} />
                  <Tooltip formatter={v => [`₹${v}k`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#00C853" strokeWidth={2.5} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4 text-blue-500" />Weekly Patient Volume</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={PATIENT_VOLUME}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="outpatients" fill="#1565C0" radius={[4, 4, 0, 0]} stackId="a" name="Outpatients" />
                  <Bar dataKey="inpatients" fill="#9C27B0" radius={[4, 4, 0, 0]} stackId="a" name="Inpatients" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </ManagementLayout>
  );
}
