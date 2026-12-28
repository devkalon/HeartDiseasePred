'use client';

import * as React from 'react';
import Link from 'next/link';
import { CalendarDays, Send, LogIn, UserPlus, CheckCircle2, Stethoscope, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { clinicClock } from '@/lib/appointment-time';

interface CareActionCardProps {
  isAuthenticatedPatient: boolean;
  assessmentSummary: string;
  onSavePendingAndNavigate: (href: string) => void;
}

interface DoctorOption {
  id: string;
  name: string;
  doctorProfile?: {
    specialization?: string | null;
    department?: string | null;
  } | null;
}

export function CareActionCard({
  isAuthenticatedPatient,
  assessmentSummary,
  onSavePendingAndNavigate,
}: CareActionCardProps) {
  const [bookingOpen, setBookingOpen] = React.useState(false);
  const [doctors, setDoctors] = React.useState<DoctorOption[]>([]);
  const [timeZone, setTimeZone] = React.useState('Asia/Kolkata');
  const [doctorId, setDoctorId] = React.useState('');
  const [date, setDate] = React.useState('');
  const [time, setTime] = React.useState('');
  const [type, setType] = React.useState('Consultation');
  const [slots, setSlots] = React.useState<string[] | undefined>(undefined);
  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [bookingError, setBookingError] = React.useState('');
  const [bookedMsg, setBookedMsg] = React.useState('');

  const [sharing, setSharing] = React.useState(false);
  const [sharedMsg, setSharedMsg] = React.useState('');
  const [shareError, setShareError] = React.useState('');

  const openBookingModal = async () => {
    setBookingError('');
    setBookingOpen(true);
    try {
      const res = await fetch('/api/appointments', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const docs: DoctorOption[] = data.availableDoctors || [];
        setDoctors(docs);
        if (data.timeZone) setTimeZone(data.timeZone);
        if (docs.length > 0 && !doctorId) setDoctorId(docs[0].id);
      }
    } catch {
      setBookingError('Could not load available doctors.');
    }
  };

  React.useEffect(() => {
    if (!bookingOpen || !doctorId || !date) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSlots(undefined);
    setTime('');
    fetch(`/api/appointments?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setSlots(data.slots || []);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bookingOpen, doctorId, date]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !date || !time || submitting) return;
    setSubmitting(true);
    setBookingError('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId,
          date,
          time,
          type,
          notes: assessmentSummary.slice(0, 500),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBookingError(data.error || 'Could not submit appointment request.');
        return;
      }
      const docName = doctors.find((d) => d.id === doctorId)?.name || 'Doctor';
      setBookedMsg(`Appointment requested with ${docName} for ${date} at ${time}.`);
      setBookingOpen(false);
    } catch {
      setBookingError('Connection error while requesting appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShareWithDoctor = async () => {
    if (sharing) return;
    setSharing(true);
    setShareError('');
    try {
      const msgRes = await fetch('/api/messages', { cache: 'no-store' });
      if (!msgRes.ok) {
        await openBookingModal();
        return;
      }
      const msgData = await msgRes.json();
      const peers: Array<{ id: string; name: string }> = msgData.peers || [];
      if (peers.length === 0) {
        // Patient not yet linked to a doctor — open appointment request to connect & share
        await openBookingModal();
        return;
      }

      const targetDoctor = peers[0];
      const sendRes = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          peerId: targetDoctor.id,
          content: `Shared CardioAI Assessment Summary:\n${assessmentSummary}`,
        }),
      });
      if (!sendRes.ok) {
        setShareError('Could not send report to your doctor. Please try again.');
        return;
      }
      setSharedMsg(`Assessment summary shared with ${targetDoctor.name}.`);
    } catch {
      setShareError('Could not share report right now.');
    } finally {
      setSharing(false);
    }
  };

  if (!isAuthenticatedPatient) {
    return (
      <Card className="border-primary/30 bg-primary/5 shadow-xs">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Stethoscope className="h-4 w-4 text-primary" />
              <span>Want to book a cardiologist appointment or share this report?</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Sign in or create a patient account to save your results, request an appointment with a doctor, and share your report.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              type="button"
              size="sm"
              onClick={() => onSavePendingAndNavigate('/login?next=/prediction')}
              className="h-9 text-xs font-semibold gap-1.5"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In to Book &amp; Share</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSavePendingAndNavigate('/register?next=/prediction')}
              className="h-9 text-xs font-medium gap-1.5"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Create Account</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-emerald-500/30 bg-emerald-500/5 shadow-xs">
        <CardContent className="p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Stethoscope className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Next Step: Review with a Cardiologist</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Request an appointment or share this assessment summary directly with your doctor.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <Button
                type="button"
                size="sm"
                onClick={openBookingModal}
                className="h-9 text-xs font-semibold gap-1.5"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Book Appointment</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleShareWithDoctor}
                disabled={sharing}
                className="h-9 text-xs font-medium gap-1.5"
              >
                {sharing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                <span>{sharing ? 'Sharing...' : 'Share with Doctor'}</span>
              </Button>
            </div>
          </div>

          {bookedMsg && (
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {bookedMsg}
              </span>
              <Link href="/patient/appointments" className="font-semibold underline shrink-0">
                View Appointments
              </Link>
            </div>
          )}

          {sharedMsg && (
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {sharedMsg}
              </span>
              <Link href="/patient/messages" className="font-semibold underline shrink-0">
                Open Messages
              </Link>
            </div>
          )}

          {shareError && (
            <div className="text-xs text-destructive">{shareError}</div>
          )}
        </CardContent>
      </Card>

      <Dialog open={bookingOpen} onOpenChange={(open) => { if (!open && !submitting) setBookingOpen(false); }}>
        <DialogContent className="sm:max-w-md" showCloseButton={!submitting}>
          <DialogTitle>Request Doctor Appointment</DialogTitle>
          <DialogDescription>
            Your assessment summary will be attached to this appointment request ({timeZone}).
          </DialogDescription>
          <form onSubmit={handleBookAppointment} className="grid gap-3.5 pt-1">
            <label className="text-xs font-medium">
              Select Doctor
              <select
                required
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-xs"
              >
                {doctors.length === 0 ? (
                  <option value="">No available doctors found</option>
                ) : (
                  doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}{d.doctorProfile?.specialization ? ` — ${d.doctorProfile.specialization}` : ''}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="text-xs font-medium">
              Appointment Type
              <select
                required
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-xs"
              >
                <option value="Consultation">Consultation</option>
                <option value="Follow-up">Follow-up</option>
                <option value="ECG Review">ECG Review</option>
              </select>
            </label>

            <label className="text-xs font-medium">
              Date
              <input
                required
                type="date"
                min={clinicClock(timeZone).day}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-xs"
              />
            </label>

            <label className="text-xs font-medium">
              Available Time
              <select
                required
                disabled={loadingSlots || !slots?.length}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-xs"
              >
                <option value="">
                  {!date
                    ? 'Choose a date first'
                    : loadingSlots
                      ? 'Checking available times...'
                      : slots?.length
                        ? 'Choose a time'
                        : 'No times available on this date'}
                </option>
                {slots?.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <div className="rounded-md border bg-muted/30 p-2.5 text-[11px] text-muted-foreground">
              <Badge variant="outline" className="mb-1 text-[10px] font-mono">Attached Summary</Badge>
              <p className="line-clamp-3">{assessmentSummary}</p>
            </div>

            {bookingError && <p className="text-xs text-destructive">{bookingError}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" disabled={submitting} onClick={() => setBookingOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={submitting || !doctorId || !date || !time}>
                {submitting ? 'Submitting...' : 'Request Appointment'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
