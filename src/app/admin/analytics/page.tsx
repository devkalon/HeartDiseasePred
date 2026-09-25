'use client';

import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Brain, Users, Server } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const PLATFORM_USAGE = [
  { day: 'Mon', predictions: 820, logins: 4100 }, { day: 'Tue', predictions: 850, logins: 4250 },
  { day: 'Wed', predictions: 810, logins: 4050 }, { day: 'Thu', predictions: 900, logins: 4500 },
  { day: 'Fri', predictions: 880, logins: 4400 }, { day: 'Sat', predictions: 520, logins: 2600 },
  { day: 'Sun', predictions: 490, logins: 2450 },
];

export default function AdminAnalyticsPage() {
  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Activity className="h-6 w-6 text-red-500" />Platform Analytics</h1>
          <p className="text-muted-foreground">Global usage statistics across the entire CardioAI platform</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Predictions (All Time)', value: '142.5K', color: 'text-purple-500', icon: Brain, bg: 'bg-purple-500/10' },
            { label: 'Active Users (Monthly)', value: '12.4K', color: 'text-blue-500', icon: Users, bg: 'bg-blue-500/10' },
            { label: 'API Requests (24h)', value: '845K', color: 'text-green-500', icon: Server, bg: 'bg-green-500/10' },
            { label: 'Avg Latency', value: '142ms', color: 'text-amber-500', icon: Activity, bg: 'bg-amber-500/10' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-5">
                <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mx-auto mb-3`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-red-500" />Weekly Platform Usage</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={PLATFORM_USAGE}>
                <defs>
                  <linearGradient id="loginGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1565C0" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1565C0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E53935" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#E53935" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area yAxisId="left" type="monotone" dataKey="logins" stroke="#1565C0" fill="url(#loginGrad)" name="User Logins" />
                <Area yAxisId="right" type="monotone" dataKey="predictions" stroke="#E53935" fill="url(#predGrad)" name="Predictions Run" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
