'use client';

import React from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Search, ChevronRight, AlertTriangle, CheckCircle2, Minus } from 'lucide-react';

const PATIENTS = [
  { id: 'p1', name: 'John Doe', age: 55, gender: 'M', risk: 68, riskLevel: 'high' as const, condition: 'Hypertension, T2DM', lastSeen: '2 days ago', bp: '138/88', chol: 245, hr: 72, status: 'requires_attention' },
  { id: 'p2', name: 'Emily Davis', age: 62, gender: 'F', risk: 72, riskLevel: 'high' as const, condition: 'Hyperlipidemia', lastSeen: '1 week ago', bp: '145/92', chol: 268, hr: 80, status: 'requires_attention' },
  { id: 'p3', name: 'Robert Chen', age: 48, gender: 'M', risk: 38, riskLevel: 'medium' as const, condition: 'Obesity', lastSeen: '3 days ago', bp: '132/84', chol: 228, hr: 78, status: 'stable' },
  { id: 'p4', name: 'Priya Kumar', age: 45, gender: 'F', risk: 22, riskLevel: 'low' as const, condition: 'Annual checkup', lastSeen: 'Today', bp: '118/74', chol: 185, hr: 68, status: 'good' },
  { id: 'p5', name: 'James Wilson', age: 70, gender: 'M', risk: 81, riskLevel: 'high' as const, condition: 'Atrial Fibrillation', lastSeen: '5 days ago', bp: '152/96', chol: 280, hr: 88, status: 'critical' },
  { id: 'p6', name: 'Meena Sharma', age: 52, gender: 'F', risk: 44, riskLevel: 'medium' as const, condition: 'Hypothyroidism', lastSeen: '2 weeks ago', bp: '128/80', chol: 210, hr: 76, status: 'stable' },
  { id: 'p7', name: 'Ahmed Hassan', age: 60, gender: 'M', risk: 55, riskLevel: 'medium' as const, condition: 'T2DM, Hypertension', lastSeen: '4 days ago', bp: '138/86', chol: 232, hr: 82, status: 'stable' },
  { id: 'p8', name: 'Linda Park', age: 38, gender: 'F', risk: 15, riskLevel: 'low' as const, condition: 'Routine screening', lastSeen: 'Today', bp: '112/70', chol: 172, hr: 64, status: 'good' },
];

const riskBg = (l: string) => l === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : l === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';
const statusBg = (s: string) => s === 'critical' ? 'bg-red-600/20 text-red-600 border-red-600/30' : s === 'requires_attention' ? 'bg-amber-500/20 text-amber-600 border-amber-500/30' : s === 'stable' ? 'bg-blue-500/20 text-blue-500 border-blue-500/30' : 'bg-green-500/20 text-green-600 border-green-500/30';
const RiskIcon = ({ level }: { level: string }) => level === 'high' ? <AlertTriangle className="h-3.5 w-3.5" /> : level === 'low' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />;

export default function DoctorPatientsPage() {
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState('all');
  const [selected, setSelected] = React.useState<string | null>(null);

  const filtered = PATIENTS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.condition.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.riskLevel === filter || p.status === filter;
    return matchSearch && matchFilter;
  });

  const selectedPatient = PATIENTS.find(p => p.id === selected);

  return (
    <DoctorLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-blue-500" />My Patients</h1>
            <p className="text-muted-foreground">Manage and monitor your full patient roster — {PATIENTS.length} total</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patients..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {['all', 'high', 'medium', 'low', 'critical'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all capitalize ${filter === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}>{f}</button>
          ))}
          <Badge variant="outline" className="ml-auto">{filtered.length} shown</Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Patient List */}
          <div className="lg:col-span-2 space-y-3">
            {filtered.map(p => (
              <Card
                key={p.id}
                className={`glass-card border-border/50 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg ${selected === p.id ? 'ring-1 ring-primary/50 border-primary/30' : ''}`}
                onClick={() => setSelected(p.id === selected ? null : p.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {p.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{p.name}</span>
                        <span className="text-xs text-muted-foreground">{p.gender}, {p.age}y</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{p.condition}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={`text-xs border flex items-center gap-1 ${riskBg(p.riskLevel)}`}><RiskIcon level={p.riskLevel} />{p.risk}%</Badge>
                      <Badge className={`text-xs border hidden md:inline-flex ${statusBg(p.status)}`}>{p.status.replace('_',' ')}</Badge>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Detail Panel */}
          <div>
            {selectedPatient ? (
              <Card className="glass-card border-primary/30 ring-1 ring-primary/20 sticky top-24">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Patient Detail</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-lg flex items-center justify-center">
                      {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-bold text-lg">{selectedPatient.name}</div>
                      <div className="text-sm text-muted-foreground">{selectedPatient.gender}, {selectedPatient.age} years old</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { l: 'Risk Score', v: `${selectedPatient.risk}%`, c: selectedPatient.riskLevel === 'high' ? 'text-red-500' : selectedPatient.riskLevel === 'medium' ? 'text-amber-500' : 'text-green-500' },
                      { l: 'Last Seen', v: selectedPatient.lastSeen, c: '' },
                      { l: 'Blood Pressure', v: selectedPatient.bp, c: '' },
                      { l: 'Cholesterol', v: `${selectedPatient.chol} mg/dL`, c: '' },
                      { l: 'Heart Rate', v: `${selectedPatient.hr} bpm`, c: '' },
                      { l: 'Status', v: selectedPatient.status.replace('_',' '), c: '' },
                    ].map((item, i) => (
                      <div key={i} className="bg-muted/40 rounded-lg p-2 text-center">
                        <div className={`font-semibold text-sm capitalize ${item.c}`}>{item.v}</div>
                        <div className="text-xs text-muted-foreground">{item.l}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <div className="text-xs text-muted-foreground mb-1">Conditions</div>
                    <div className="font-medium text-sm">{selectedPatient.condition}</div>
                  </div>
                  <div className="space-y-2">
                    <Button className="w-full rounded-full" size="sm">Run AI Prediction</Button>
                    <Button variant="outline" className="w-full rounded-full" size="sm">Generate Report</Button>
                    <Button variant="ghost" className="w-full rounded-full" size="sm">Schedule Appointment</Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="glass-card border-border/50 sticky top-24">
                <CardContent className="p-8 text-center text-muted-foreground">
                  <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
                  <p className="text-sm">Select a patient from the list to view their details and take actions.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
}
