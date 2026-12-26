'use client';

import {useRequest} from "@/lib/use-request";
import type { Booking } from "@/lib/dashboard-types";
import {useLive} from "@/components/shared/live";
import React from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, Plus, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface AppointmentItem {
  id: string;
  date: string;
  time: string;
  doctor: string;
  dept: string;
  type: string;
  status: string;
  notes?: string;
}

interface DoctorOption {
  id: string;
  name: string;
  doctorProfile?: {
    specialization?: string;
    department?: string;
  };
}

const statusStyle = (s: string) =>
  s === 'scheduled'
    ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    : s === 'completed'
    ? 'bg-green-500/10 text-green-500 border-green-500/20'
    : 'bg-red-500/10 text-red-500 border-red-500/20';

const statusIcon = (s: string) => (s === 'scheduled' ? Clock : s === 'completed' ? CheckCircle2 : XCircle);

export default function AppointmentsPage() {
  const [showForm, setShowForm] = React.useState(false);
  const {indicator,revision}=useLive();
  const [appointments, setAppointments] = React.useState<AppointmentItem[]>([]);
  const [doctors, setDoctors] = React.useState<DoctorOption[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Form states
  const [doctorId, setDoctorId] = React.useState('');
  const [date, setDate] = React.useState('');
  const [time, setTime] = React.useState('10:00 AM');
  const [type, setType] = React.useState('Follow-up');
  const [notes, setNotes] = React.useState('');

  const fetchAppointments = React.useCallback(async (signal?:AbortSignal) => {
    try {

      const res = await fetch('/api/appointments',{signal});
      if (res.ok) {
        const data = await res.json();
        if (data.appointments) {
          const mapped: AppointmentItem[] = data.appointments.map((a: Booking) => ({
            id: a.id,
            date: new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: a.time,
            doctor: a.doctor?.name || 'Attending Cardiologist',
            dept: a.doctor?.doctorProfile?.department || a.doctor?.doctorProfile?.specialization || 'Cardiology',
            type: a.type || 'Consultation',
            status: a.status || 'scheduled',
            notes: a.notes || '',
          }));
          setAppointments(mapped);
        }
        if (data.availableDoctors && data.availableDoctors.length > 0) {
          setDoctors(data.availableDoctors);
          setDoctorId(data.availableDoctors[0].id);
        }
      }
    } catch (err) {
      if(signal?.aborted)return;
      console.error('Failed to load appointments', err);
    } finally {
      if(!signal?.aborted)setIsLoading(false);
    }
  }, []);

  useRequest(fetchAppointments, revision);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId && doctors.length > 0) {
      setError('Please select an attending physician from the roster');
      return;
    }
    if (!date) {
      setError('Please choose a preferred date');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId: doctorId || (doctors[0]?.id || ''),
          date,
          time,
          type,
          notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to book appointment');
      }

      const result = await res.json();
      const newApt: AppointmentItem = {
        id: result.appointment.id,
        date: new Date(result.appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: result.appointment.time,
        doctor: result.appointment.doctor?.name || 'Cardiologist',
        dept: 'Cardiology',
        type: result.appointment.type,
        status: result.appointment.status,
        notes: result.appointment.notes || '',
      };

      setAppointments((prev) => [newApt, ...prev]);
      setShowForm(false);
      setNotes('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error scheduling appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const upcomingAppointments = appointments.filter((a) => a.status === 'scheduled');
  const pastAppointments = appointments.filter((a) => a.status !== 'scheduled');

  return (
    <PatientLayout>
      {indicator}
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              Appointments
            </h1>
            <p className="text-muted-foreground text-sm">
              Book and manage appointments with your cardiology care team
            </p>
          </div>
          <Button className="rounded-md shadow-xs text-xs font-semibold" onClick={() => setShowForm(!showForm)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Book Appointment
          </Button>
        </div>

        {/* Booking Form */}
        {showForm && (
          <Card className="border border-primary/30 ring-1 ring-primary/20 bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                Book Cardiology Appointment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBooking} className="grid md:grid-cols-2 gap-4">
                {error && (
                  <div className="md:col-span-2 p-2.5 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Select Attending Cardiologist</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required
                  >
                    {doctors.length > 0 ? (
                      doctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name} {doc.doctorProfile?.department ? `(${doc.doctorProfile.department})` : ''}
                        </option>
                      ))
                    ) : (
                      <option value="">No physicians currently registered</option>
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Consultation Type</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="Follow-up">Post-Assessment Follow-up</option>
                    <option value="Diagnostic Consultation">Diagnostic Consultation</option>
                    <option value="ECG Review">ECG Holter Review</option>
                    <option value="Echocardiography Review">Echocardiography (EchoNet) Review</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Preferred Time</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-medium">Clinical Context / Patient Symptoms</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-20 rounded-md border border-input bg-background px-3 py-2 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                    placeholder="Describe symptoms, recent blood pressure readings, or referral notes..."
                  />
                </div>

                <div className="md:col-span-2 flex gap-3">
                  <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-md h-8 text-xs font-semibold">
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Booking Appointment...
                      </span>
                    ) : (
                      'Confirm Appointment'
                    )}
                  </Button>
                  <Button type="button" variant="outline" className="rounded-md h-8 text-xs" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Upcoming */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3 border-b border-border/70">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-primary" />
                Upcoming Appointments ({upcomingAppointments.length})
              </span>
              {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((apt) => {
                const Icon = statusIcon(apt.status);
                return (
                  <div key={apt.id} className="flex items-start gap-4 p-3.5 rounded-lg bg-primary/5 border border-primary/20 text-xs">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-foreground">{apt.date}</span>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-muted-foreground flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3" />
                          {apt.time}
                        </span>
                        <Badge className={`text-[10px] font-mono border ml-auto uppercase ${statusStyle(apt.status)}`}>
                          <Icon className="h-3 w-3 mr-1" />
                          {apt.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1.5 mb-1 text-muted-foreground">
                        <User className="h-3.5 w-3.5" />
                        <span className="font-medium text-foreground">{apt.doctor}</span>
                        <span>· {apt.dept} · {apt.type}</span>
                      </div>
                      {apt.notes && <p className="text-[11px] text-muted-foreground">{apt.notes}</p>}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center border border-dashed border-border rounded-lg space-y-2">
                <Calendar className="h-7 w-7 text-muted-foreground mx-auto" />
                <p className="text-xs font-semibold text-foreground">No Upcoming Appointments Scheduled</p>
                <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                  You have no upcoming appointments on record. Use the button above to book an appointment with a cardiologist.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Past */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3 border-b border-border/70">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Past Appointments ({pastAppointments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {pastAppointments.length > 0 ? (
              pastAppointments.map((apt) => {
                const Icon = statusIcon(apt.status);
                return (
                  <div key={apt.id} className="flex items-start gap-4 p-3.5 rounded-lg bg-muted/30 border border-border text-xs">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-foreground">{apt.date}</span>
                        <span className="text-muted-foreground">· {apt.time}</span>
                        <Badge className={`text-[10px] font-mono border ml-auto uppercase ${statusStyle(apt.status)}`}>
                          <Icon className="h-3 w-3 mr-1" />
                          {apt.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <User className="h-3.5 w-3.5" />
                        <span className="font-medium text-foreground">{apt.doctor}</span>
                        <span>· {apt.dept} · {apt.type}</span>
                      </div>
                      {apt.notes && <p className="text-[11px] text-muted-foreground mt-1">{apt.notes}</p>}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center border border-dashed border-border rounded-lg space-y-1">
                <p className="text-xs font-medium text-muted-foreground">No historical appointment records found in your clinical record.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PatientLayout>
  );
}
