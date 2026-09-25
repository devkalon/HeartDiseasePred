'use client';

import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, Plus, CheckCircle2, XCircle } from 'lucide-react';
import React from 'react';

const TODAY_APTS = [
  { time: '09:00', patient: 'John Doe', age: 55, type: 'Follow-up', duration: '30 min', risk: 'high' as const, status: 'completed' },
  { time: '10:00', patient: 'Priya Kumar', age: 45, type: 'Checkup', duration: '45 min', risk: 'low' as const, status: 'completed' },
  { time: '11:30', patient: 'Robert Chen', age: 48, type: 'Consultation', duration: '30 min', risk: 'medium' as const, status: 'in-progress' },
  { time: '14:00', patient: 'Emily Davis', age: 62, type: 'Review', duration: '30 min', risk: 'high' as const, status: 'scheduled' },
  { time: '15:30', patient: 'Ahmed Hassan', age: 60, type: 'Follow-up', duration: '30 min', risk: 'medium' as const, status: 'scheduled' },
];

const UPCOMING = [
  { date: 'Jul 28', patient: 'James Wilson', type: 'Emergency Review', risk: 'high' as const },
  { date: 'Jul 29', patient: 'Meena Sharma', type: 'Checkup', risk: 'medium' as const },
  { date: 'Jul 30', patient: 'Linda Park', type: 'Consultation', risk: 'low' as const },
  { date: 'Aug 1', patient: 'John Doe', type: 'ECG Review', risk: 'high' as const },
  { date: 'Aug 3', patient: 'Robert Chen', type: 'Weight Review', risk: 'medium' as const },
];

const riskBadge = (r: string) => r === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : r === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';
const statusBadge = (s: string) => s === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : s === 'in-progress' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20';

export default function DoctorAppointmentsPage() {
  return (
    <DoctorLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Calendar className="h-6 w-6 text-purple-500" />Appointments</h1>
            <p className="text-muted-foreground">Today&apos;s schedule and upcoming appointments</p>
          </div>
          <Button className="rounded-full shadow-md"><Plus className="mr-2 h-4 w-4" />New Appointment</Button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {[
            { label: "Today's Appointments", value: '5', color: 'text-purple-500' },
            { label: 'Completed', value: '2', color: 'text-green-500' },
            { label: 'Upcoming (this week)', value: '8', color: 'text-blue-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Today's Schedule */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4 text-purple-500" />Today — July 25, 2025</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {TODAY_APTS.map((apt, i) => (
              <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border flex-wrap ${apt.status === 'in-progress' ? 'bg-blue-500/10 border-blue-500/30 ring-1 ring-blue-500/20' : 'bg-muted/40 border-border/50'}`}>
                <div className="font-mono text-sm font-semibold w-12 shrink-0 text-muted-foreground">{apt.time}</div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {apt.patient.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{apt.patient}, {apt.age}y</div>
                  <div className="text-xs text-muted-foreground">{apt.type} · {apt.duration}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Badge className={`text-xs border ${riskBadge(apt.risk)}`}>{apt.risk} risk</Badge>
                  <Badge className={`text-xs border ${statusBadge(apt.status)}`}>
                    {apt.status === 'completed' ? <CheckCircle2 className="mr-1 h-3 w-3" /> : apt.status === 'in-progress' ? <Clock className="mr-1 h-3 w-3" /> : null}
                    {apt.status.replace('-', ' ')}
                  </Badge>
                  {apt.status === 'scheduled' && <Button size="sm" className="text-xs rounded-full h-7">Start</Button>}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4 text-blue-500" />Upcoming Appointments</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {UPCOMING.map((apt, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-muted/40 border border-border/50">
                <div className="text-sm font-semibold text-muted-foreground w-14 shrink-0">{apt.date}</div>
                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="flex-1 text-sm font-medium">{apt.patient}</div>
                <div className="text-xs text-muted-foreground">{apt.type}</div>
                <Badge className={`text-xs border shrink-0 ${riskBadge(apt.risk)}`}>{apt.risk}</Badge>
                <Button variant="ghost" size="sm" className="text-xs rounded-full h-7 shrink-0">Details</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
