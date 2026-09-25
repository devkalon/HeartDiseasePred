'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Search, ChevronRight, Activity, TrendingUp } from 'lucide-react';
import React from 'react';

const PATIENTS = [
  { id: 'p1', name: 'John Doe', age: 55, gender: 'M', risk: 'high' as const, condition: 'Hypertension', doctor: 'Dr. Sarah Wilson', admission: 'Outpatient' },
  { id: 'p2', name: 'Emily Davis', age: 62, gender: 'F', risk: 'high' as const, condition: 'Hyperlipidemia', doctor: 'Dr. Rajesh Kumar', admission: 'Inpatient (ICU)' },
  { id: 'p3', name: 'Robert Chen', age: 48, gender: 'M', risk: 'medium' as const, condition: 'Obesity', doctor: 'Dr. Meena Iyer', admission: 'Outpatient' },
  { id: 'p4', name: 'Priya Kumar', age: 45, gender: 'F', risk: 'low' as const, condition: 'Routine Checkup', doctor: 'Dr. Sarah Wilson', admission: 'Outpatient' },
  { id: 'p5', name: 'James Wilson', age: 70, gender: 'M', risk: 'high' as const, condition: 'Atrial Fibrillation', doctor: 'Dr. Nandita Rao', admission: 'Inpatient (Ward A)' },
  { id: 'p6', name: 'Ahmed Hassan', age: 60, gender: 'M', risk: 'medium' as const, condition: 'T2DM', doctor: 'Dr. Rajesh Kumar', admission: 'Outpatient' },
];

const riskBg = (l: string) => l === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : l === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';

export default function ManagementPatientsPage() {
  const [search, setSearch] = React.useState('');

  const filtered = PATIENTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.doctor.toLowerCase().includes(search.toLowerCase()));

  return (
    <ManagementLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-purple-500" />Patient Records</h1>
            <p className="text-muted-foreground">Hospital-wide patient registry and admission tracking</p>
          </div>
          <Button className="rounded-full shadow-md">Register Patient</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Active Patients', value: '1,248', color: 'text-purple-500' },
            { label: 'Inpatient Admissions', value: '142', color: 'text-blue-500' },
            { label: 'High Risk Alert', value: '84', color: 'text-red-500' },
            { label: 'Discharged Today', value: '12', color: 'text-green-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patients or assigned doctors..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <Card className="glass-card border-border/50">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  {['Patient', 'Age/Gender', 'Risk Level', 'Primary Condition', 'Assigned Doctor', 'Admission', ''].map(h => (
                    <th key={h} className="p-4 text-left text-xs font-medium text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="p-4 font-semibold">{p.name}</td>
                    <td className="p-4 text-muted-foreground">{p.age}y / {p.gender}</td>
                    <td className="p-4"><Badge className={`text-xs border ${riskBg(p.risk)}`}>{p.risk}</Badge></td>
                    <td className="p-4">{p.condition}</td>
                    <td className="p-4">{p.doctor}</td>
                    <td className="p-4">
                      <Badge variant="outline" className={`text-xs ${p.admission.includes('Inpatient') ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : ''}`}>{p.admission}</Badge>
                    </td>
                    <td className="p-4"><Button variant="ghost" size="sm" className="h-7 text-xs rounded-full">View <ChevronRight className="ml-1 h-3.5 w-3.5" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
