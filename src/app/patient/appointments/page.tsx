'use client';

import React from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, Plus, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const APPOINTMENTS = [
  { id: 'apt-001', date: 'Jul 28, 2025', time: '10:00 AM', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', type: 'Follow-up', status: 'scheduled', notes: 'Review AI risk assessment results. Discuss medication adjustments.' },
  { id: 'apt-002', date: 'Aug 12, 2025', time: '2:30 PM', doctor: 'Dr. Rajesh Kumar', dept: 'General Medicine', type: 'Checkup', status: 'scheduled', notes: 'Routine health checkup and blood work.' },
  { id: 'apt-003', date: 'Sep 5, 2025', time: '11:00 AM', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', type: 'Consultation', status: 'scheduled', notes: 'Stress ECG follow-up.' },
];

const PAST_APPOINTMENTS = [
  { id: 'apt-p1', date: 'Apr 15, 2025', time: '9:30 AM', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', type: 'Consultation', status: 'completed', notes: 'Discussed cholesterol levels. Prescribed statins.' },
  { id: 'apt-p2', date: 'Jan 8, 2025', time: '11:00 AM', doctor: 'Dr. Rajesh Kumar', dept: 'General Medicine', type: 'Checkup', status: 'completed', notes: 'Annual health checkup. All parameters in normal range.' },
  { id: 'apt-p3', date: 'Oct 3, 2024', time: '3:00 PM', doctor: 'Dr. Sarah Wilson', dept: 'Cardiology', type: 'Follow-up', status: 'completed', notes: 'Post-medication review. Blood pressure improved.' },
  { id: 'apt-p4', date: 'Aug 20, 2024', time: '10:30 AM', doctor: 'Dr. Meena Iyer', dept: 'Dietetics', type: 'Consultation', status: 'cancelled', notes: 'Patient cancelled due to scheduling conflict.' },
];

const statusStyle = (s: string) => s === 'scheduled' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : s === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20';
const statusIcon = (s: string) => s === 'scheduled' ? Clock : s === 'completed' ? CheckCircle2 : XCircle;

export default function AppointmentsPage() {
  const [showForm, setShowForm] = React.useState(false);

  return (
    <PatientLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Calendar className="h-6 w-6 text-purple-500" /> Appointments</h1>
            <p className="text-muted-foreground">Manage your upcoming and past medical appointments</p>
          </div>
          <Button className="rounded-full shadow-md" onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-2 h-4 w-4" /> Book Appointment
          </Button>
        </div>

        {/* Booking Form */}
        {showForm && (
          <Card className="glass-card border-primary/30 ring-1 ring-primary/20">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Plus className="h-4 w-4 text-primary" />Schedule New Appointment</CardTitle></CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { label: 'Select Doctor', type: 'select', options: ['Dr. Sarah Wilson (Cardiology)', 'Dr. Rajesh Kumar (General)', 'Dr. Meena Iyer (Dietetics)'] },
                  { label: 'Appointment Type', type: 'select', options: ['Follow-up', 'Consultation', 'Checkup', 'Emergency'] },
                  { label: 'Preferred Date', type: 'date' },
                  { label: 'Preferred Time', type: 'select', options: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'] },
                ].map((f, i) => (
                  <div key={i} className="space-y-1.5">
                    <label className="text-sm font-medium">{f.label}</label>
                    {f.type === 'select' ? (
                      <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                        <option value="">Select...</option>
                        {f.options?.map(o => <option key={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type="date" className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    )}
                  </div>
                ))}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-sm font-medium">Reason / Notes</label>
                  <textarea className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Describe your symptoms or reason for visit..." />
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <Button className="flex-1 rounded-full">Confirm Booking</Button>
                  <Button variant="outline" className="rounded-full" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upcoming */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertCircle className="h-4 w-4 text-blue-500" />Upcoming Appointments ({APPOINTMENTS.length})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {APPOINTMENTS.map(apt => {
              const Icon = statusIcon(apt.status);
              return (
                <div key={apt.id} className="flex items-start gap-4 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
                  <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                    <Calendar className="h-6 w-6 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold">{apt.date}</span>
                      <span className="text-muted-foreground text-sm">·</span>
                      <span className="text-muted-foreground text-sm flex items-center gap-1"><Clock className="h-3 w-3" />{apt.time}</span>
                      <Badge className={`text-xs border ml-auto ${statusStyle(apt.status)}`}><Icon className="h-3 w-3 mr-1" />{apt.status}</Badge>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium text-sm">{apt.doctor}</span>
                      <span className="text-xs text-muted-foreground">· {apt.dept} · {apt.type}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{apt.notes}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <Button variant="outline" size="sm" className="text-xs rounded-full h-7">Reschedule</Button>
                    <Button variant="ghost" size="sm" className="text-xs rounded-full h-7 text-red-500 hover:text-red-600">Cancel</Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Past */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" />Past Appointments</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {PAST_APPOINTMENTS.map(apt => {
              const Icon = statusIcon(apt.status);
              return (
                <div key={apt.id} className="flex items-start gap-4 p-4 rounded-xl bg-muted/40 border border-border/50 opacity-80">
                  <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold">{apt.date}</span>
                      <span className="text-muted-foreground text-sm">· {apt.time}</span>
                      <Badge className={`text-xs border ml-auto ${statusStyle(apt.status)}`}><Icon className="h-3 w-3 mr-1" />{apt.status}</Badge>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium text-sm">{apt.doctor}</span>
                      <span className="text-xs text-muted-foreground">· {apt.dept} · {apt.type}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{apt.notes}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs rounded-full shrink-0">Notes</Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </PatientLayout>
  );
}
