"use client";

import { PatientLayout } from "@/components/layout/patient-layout";
import { useLive } from "@/components/shared/live";
import { PatientAppointments } from "@/components/patient/appointments";

export default function PatientAppointmentsPage() {
  const { revision, indicator } = useLive();
  return <PatientLayout>
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Appointments</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="[&>div]:mb-0">{indicator}</div>
        </div>
      </div>
      <PatientAppointments revision={revision} />
    </div>
  </PatientLayout>;
}
