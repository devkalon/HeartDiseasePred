'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, Stethoscope } from 'lucide-react';

const APTS = [
  { id: 1, time: '09:00', patient: 'John Doe', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', status: 'completed' },
  { id: 2, time: '10:00', patient: 'Emily Davis', doctor: 'Dr. Rajesh Kumar', dept: 'General Medicine', status: 'completed' },
  { id: 3, time: '11:00', patient: 'Robert Chen', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', status: 'in-progress' },
  { id: 4, time: '12:30', patient: 'Priya Kumar', doctor: 'Dr. Meena Iyer', dept: 'Dietetics', status: 'scheduled' },
  { id: 5, time: '14:00', patient: 'Ahmed Hassan', doctor: 'Dr. Rajesh Kumar', dept: 'General Medicine', status: 'scheduled' },
  { id: 6, time: '15:30', patient: 'James Wilson', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', status: 'scheduled' },
];

const statusBadge = (s: string) => s === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : s === 'in-progress' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20';

export default function ManagementAppointmentsPage() {
  return (
    <ManagementLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Calendar className="h-6 w-6 text-purple-500" />Hospital Schedule Master</h1>
          <p className="text-muted-foreground">Today&apos;s appointments across all departments</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card className="glass-card border-border/50 text-center"><CardContent className="p-4"><div className="text-3xl font-bold text-purple-500">142</div><div className="text-xs text-muted-foreground">Total Today</div></CardContent></Card>
          <Card className="glass-card border-border/50 text-center"><CardContent className="p-4"><div className="text-3xl font-bold text-blue-500">45</div><div className="text-xs text-muted-foreground">In Progress / Waiting</div></CardContent></Card>
          <Card className="glass-card border-border/50 text-center"><CardContent className="p-4"><div className="text-3xl font-bold text-green-500">82</div><div className="text-xs text-muted-foreground">Completed</div></CardContent></Card>
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4" />Today — July 25, 2025</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {APTS.map((a) => (
              <div key={a.id} className={`flex items-center gap-4 p-4 rounded-xl border flex-wrap ${a.status === 'in-progress' ? 'bg-blue-500/5 border-blue-500/30' : 'bg-muted/40 border-border/50'}`}>
                <div className="font-mono text-sm font-semibold w-12 shrink-0 text-muted-foreground">{a.time}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-muted-foreground" /> {a.patient}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm flex items-center gap-1.5"><Stethoscope className="h-3.5 w-3.5 text-muted-foreground" /> {a.doctor}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 ml-5">{a.dept}</div>
                </div>
                <Badge className={`text-xs border shrink-0 ${statusBadge(a.status)}`}>{a.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
