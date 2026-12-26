'use client';

import {useRequest} from "@/lib/use-request";
import {useLive} from "@/components/shared/live";
import React, { useState } from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Plus, CheckCircle2, Play, Check, X, AlertCircle, Loader2 } from 'lucide-react';

interface AppointmentRecord {
  id: string;
  date: string;
  time: string;
  type: string;
  status: string;
  notes?: string | null;
  patient: {
    id: string;
    riskLevel?: string;
    healthScore?: number;
    user: {
      id: string;
      name: string;
      email: string;
      phone?: string | null;
    };
  };
}

const statusBadge = (s: string) => {
  switch (s) {
    case 'completed':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    case 'in-progress':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
    case 'cancelled':
      return 'bg-destructive/10 text-destructive border-destructive/20';
    default:
      return 'bg-muted text-muted-foreground border-border/60';
  }
};

export default function DoctorAppointmentsPage() {
  const {indicator,revision}=useLive();
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApt, setSelectedApt] = useState<AppointmentRecord | null>(null);

  // New Appointment Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [patients, setPatients] = useState<{ id: string; user: { name: string } }[]>([]);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('10:00');
  const [newType, setNewType] = useState('Follow-up Review');
  const [newNotes, setNewNotes] = useState('');
  const [modalMsg, setModalMsg] = useState('');

  const fetchAppointments = React.useCallback(async (signal?:AbortSignal) => {
    try {
      const res = await fetch('/api/appointments',{signal});
      const data = await res.json();
      if (Array.isArray(data.appointments)) {
        setAppointments(data.appointments);
        setPatients(data.assignedPatients || []);
      }
    } catch (err) {
      if(signal?.aborted)return;
      console.error('Error fetching appointments:', err);
    } finally {
      if(!signal?.aborted)setIsLoading(false);
    }
  }, []);

  useRequest(fetchAppointments, revision);

  const handleUpdateStatus = async (appointmentId: string, status: string) => {
    try {
      const res = await fetch('/api/appointments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId, status }),
      });
      if (res.ok) {
        setAppointments((prev) =>
          prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt))
        );
        if (selectedApt && selectedApt.id === appointmentId) {
          setSelectedApt((prev) => (prev ? { ...prev, status } : null));
        }
      }
    } catch (err) {
      console.error('Error updating appointment:', err);
    }
  };

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setModalMsg('');

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId,
          doctorId: 'me', // auto-resolved on backend if doctor
          date: newDate,
          time: newTime,
          type: newType,
          notes: newNotes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setModalMsg('Consultation scheduled successfully.');
        setTimeout(() => {
          setShowNewModal(false);
          setModalMsg('');
          fetchAppointments();
        }, 1200);
      } else {
        setModalMsg(data.error || 'Failed to schedule appointment.');
      }
    } catch {
      setModalMsg('Network error while scheduling.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const inProgressCount = appointments.filter((a) => a.status === 'in-progress').length;
  const scheduledCount = appointments.filter((a) => a.status === 'scheduled').length;

  return (
    <DoctorLayout>
      {indicator}
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Calendar className="h-6 w-6 text-primary" />
              Appointments
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Manage your patient schedule, upcoming visits, and consultation notes.
            </p>
          </div>

          <Button
            onClick={() => setShowNewModal(true)}
            className="rounded-full shadow-xs px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Appointment</span>
          </Button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="glass-card border-border/60">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">{scheduledCount}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Scheduled Sessions</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <Clock className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/60">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-500">{inProgressCount}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Active / In-Progress</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Play className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/60">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-emerald-500">{completedCount}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Completed Visits</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Consultation List */}
        <Card className="glass-card border-border/60">
          <CardHeader className="py-3 px-4 border-b border-border/50">
            <CardTitle className="text-sm font-semibold text-foreground">
              Clinical Schedule Registry
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 space-y-3">
            {isLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Loading clinical appointments...
              </div>
            ) : appointments.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
                <Calendar className="h-8 w-8 mx-auto opacity-40" />
                <p>No appointments scheduled yet. Click &quot;New Appointment&quot; to book a visit.</p>
              </div>
            ) : (
              appointments.map((apt) => {
                const patientName = apt.patient?.user?.name || 'Assigned Patient';
                const formattedDate = new Date(apt.date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <div
                    key={apt.id}
                    className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border transition-all flex-wrap ${
                      apt.status === 'in-progress'
                        ? 'bg-blue-500/5 border-blue-500/30 ring-1 ring-blue-500/20'
                        : 'bg-muted/30 border-border/50 hover:border-primary/30'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="font-mono text-xs font-semibold text-muted-foreground w-16 shrink-0">
                        {apt.time}
                      </div>
                      <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {patientName
                          .split(' ')
                          .filter(Boolean)
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs sm:text-sm text-foreground truncate">
                          {patientName}
                        </div>
                        <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-2 mt-0.5">
                          <span>{apt.type}</span>
                          <span>•</span>
                          <span>{formattedDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={`text-xs border capitalize ${statusBadge(apt.status)}`}>
                        {apt.status === 'completed' && <Check className="mr-1 h-3 w-3" />}
                        {apt.status.replace('-', ' ')}
                      </Badge>

                      {apt.status === 'scheduled' && (
                        <Button
                          size="sm"
                          onClick={() => handleUpdateStatus(apt.id, 'in-progress')}
                          className="h-8 px-3 text-xs rounded-full bg-blue-600 hover:bg-blue-700 text-white gap-1"
                        >
                          <Play className="h-3 w-3" />
                          <span>Start</span>
                        </Button>
                      )}

                      {apt.status === 'in-progress' && (
                        <Button
                          size="sm"
                          onClick={() => handleUpdateStatus(apt.id, 'completed')}
                          className="h-8 px-3 text-xs rounded-full bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                        >
                          <Check className="h-3 w-3" />
                          <span>Complete</span>
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedApt(apt)}
                        className="text-xs rounded-full h-8 px-3"
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Appointment Details Modal */}
        {selectedApt && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">Consultation Details</h3>
                    <span className="text-[11px] text-muted-foreground">ID: {selectedApt.id.slice(0, 8)}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedApt(null)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
                  <span className="text-[10px] uppercase font-semibold text-muted-foreground">Patient Information</span>
                  <div className="font-semibold text-sm text-foreground">{selectedApt.patient?.user?.name}</div>
                  <div className="text-muted-foreground">{selectedApt.patient?.user?.email}</div>
                  {selectedApt.patient?.user?.phone && (
                    <div className="text-muted-foreground">Phone: {selectedApt.patient.user.phone}</div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <span className="text-muted-foreground text-[10px] block">Date &amp; Time</span>
                    <span className="font-medium text-foreground">
                      {new Date(selectedApt.date).toLocaleDateString()} at {selectedApt.time}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border/60">
                    <span className="text-muted-foreground text-[10px] block">Consultation Type</span>
                    <span className="font-medium text-foreground">{selectedApt.type}</span>
                  </div>
                </div>

                {selectedApt.notes && (
                  <div className="p-3 rounded-xl bg-muted/30 border border-border/60 space-y-1">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground">Clinical Brief</span>
                    <p className="text-muted-foreground leading-relaxed">{selectedApt.notes}</p>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-between gap-2 border-t border-border/60">
                <div className="flex gap-2">
                  {selectedApt.status === 'scheduled' && (
                    <Button
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedApt.id, 'in-progress')}
                      className="rounded-xl text-xs bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Start Consultation
                    </Button>
                  )}
                  {selectedApt.status === 'in-progress' && (
                    <Button
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedApt.id, 'completed')}
                      className="rounded-xl text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      Mark Completed
                    </Button>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedApt(null)}
                  className="rounded-xl text-xs"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Schedule New Appointment Modal */}
        {showNewModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">Schedule Consultation</h3>
                    <span className="text-[11px] text-muted-foreground">Add to your clinic schedule</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowNewModal(false)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {modalMsg && (
                <div className="p-2.5 rounded-lg bg-muted text-xs font-medium text-foreground flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-primary shrink-0" />
                  <span>{modalMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateAppointment} className="space-y-3.5">
                <label className="block text-xs">Assigned patient
                  <select required value={patientId} onChange={e => setPatientId(e.target.value)} className="mt-1 w-full rounded border bg-card p-2">
                    <option value="">{patients.length ? 'Select patient' : 'No assigned patients'}</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.user.name} ({p.id.slice(0, 8)})</option>)}
                  </select>
                </label>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-muted/30 border border-border/80 text-xs text-foreground focus:outline-hidden focus:border-primary/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-foreground">Time</label>
                    <input
                      type="time"
                      required
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-muted/30 border border-border/80 text-xs text-foreground focus:outline-hidden focus:border-primary/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-foreground">Consultation Type</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-muted/30 border border-border/80 text-xs text-foreground focus:outline-hidden focus:border-primary/50"
                    >
                      <option value="Follow-up Review">Follow-up Review</option>
                      <option value="Cardiac Screening">Cardiac Screening</option>
                      <option value="Treadmill ECG Review">Treadmill ECG Review</option>
                      <option value="Medication Adjustment">Medication Adjustment</option>
                      <option value="Post-Angiogram Checkup">Post-Angiogram Checkup</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">Clinical Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Chief complaint or required diagnostic lab work..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-muted/30 border border-border/80 text-xs text-foreground focus:outline-hidden focus:border-primary/50"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewModal(false)}
                    disabled={isSubmitting}
                    className="rounded-xl text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isSubmitting || !newDate}
                    className="rounded-xl text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
                  >
                    {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    <span>{isSubmitting ? 'Booking...' : 'Confirm Consultation'}</span>
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}
