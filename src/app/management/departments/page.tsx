'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const DEPARTMENTS = [
  { name: 'Cardiology', head: 'Dr. Sarah Wilson', doctors: 8, patients: 142, beds: 40, occupied: 37, revenue: '₹8.5L', occupancy: 92, status: 'critical' },
  { name: 'General Medicine', head: 'Dr. Rajesh Kumar', doctors: 12, patients: 380, beds: 80, occupied: 62, revenue: '₹6.2L', occupancy: 78, status: 'normal' },
  { name: 'Radiology', head: 'Dr. Arjun Patel', doctors: 6, patients: 215, beds: 10, occupied: 6, revenue: '₹4.3L', occupancy: 65, status: 'normal' },
  { name: 'ICU', head: 'Dr. Nandita Rao', doctors: 7, patients: 28, beds: 20, occupied: 18, revenue: '₹9.5L', occupancy: 88, status: 'warning' },
  { name: 'Oncology', head: 'Dr. Vikram Shah', doctors: 5, patients: 94, beds: 35, occupied: 26, revenue: '₹7.1L', occupancy: 74, status: 'normal' },
  { name: 'Dietetics', head: 'Dr. Meena Iyer', doctors: 3, patients: 95, beds: 0, occupied: 0, revenue: '₹1.2L', occupancy: 0, status: 'normal' },
];

const OCC_DATA = DEPARTMENTS.filter(d => d.beds > 0).map(d => ({ name: d.name.slice(0, 6), occupancy: d.occupancy }));

const statusStyle = (s: string) => s === 'critical' ? 'bg-red-500/10 text-red-500 border-red-500/20' : s === 'warning' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';

export default function ManagementDepartmentsPage() {
  return (
    <ManagementLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Building2 className="h-6 w-6 text-purple-500" />Departments</h1>
            <p className="text-muted-foreground">Overview of all hospital departments, capacity, and performance</p>
          </div>
          <Button className="rounded-full shadow-md">Add Department</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-purple-500" />Bed Occupancy by Department</CardTitle></CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={OCC_DATA}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => [`${v}%`, 'Occupancy']} />
                  <Bar dataKey="occupancy" fill="#9C27B0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base">Capacity Alerts</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {DEPARTMENTS.filter(d => d.status !== 'normal').map((d, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${statusStyle(d.status)}`}>
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{d.name}</div>
                    <div className="text-xs">{d.occupied}/{d.beds} beds ({d.occupancy}% occupancy)</div>
                  </div>
                  <Badge className={`text-xs border ${statusStyle(d.status)}`}>{d.status}</Badge>
                </div>
              ))}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <div className="flex-1 text-sm">All other departments operating normally</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3">
          {DEPARTMENTS.map((dept, i) => (
            <Card key={i} className="glass-card border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-5 flex-wrap">
                  <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
                    <Building2 className="h-6 w-6 text-purple-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-bold">{dept.name}</span>
                      <Badge className={`text-xs border ${statusStyle(dept.status)}`}>{dept.status}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">Head: {dept.head}</div>
                  </div>
                  <div className="flex gap-6 shrink-0 text-center">
                    <div><div className="font-bold text-sm">{dept.doctors}</div><div className="text-xs text-muted-foreground">Doctors</div></div>
                    <div><div className="font-bold text-sm">{dept.patients}</div><div className="text-xs text-muted-foreground">Patients</div></div>
                    <div><div className="font-bold text-sm">{dept.beds > 0 ? `${dept.occupied}/${dept.beds}` : 'OPD'}</div><div className="text-xs text-muted-foreground">Beds</div></div>
                    <div><div className="font-bold text-sm text-green-500">{dept.revenue}</div><div className="text-xs text-muted-foreground">Revenue</div></div>
                  </div>
                  {dept.beds > 0 && (
                    <div className="w-32 shrink-0">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Occupancy</span>
                        <span className="font-semibold">{dept.occupancy}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${dept.occupancy}%`, background: dept.occupancy > 85 ? '#E53935' : dept.occupancy > 70 ? '#FFB300' : '#00C853' }} />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ManagementLayout>
  );
}
