"use client";

import { PatientLayout } from "@/components/layout/patient-layout";
import { useLive } from "@/components/shared/live";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PatientResults } from "@/components/patient/results";
import { PatientAppointments } from "@/components/patient/appointments";
import { useAuth } from "@/lib/auth-context";

export default function PatientDashboardPage() {
  const { revision, indicator } = useLive();
  const { user } = useAuth();
  return <PatientLayout>
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Health</h1>
          <p className="mt-1 text-muted-foreground">Welcome back{user?.name && ", " + user.name}.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="[&>div]:mb-0">{indicator}</div>
          <Link className={buttonVariants({ variant: "outline", size: "lg" })} href="/prediction">New Risk Assessment</Link>
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <PatientResults revision={revision} overview />
        <PatientAppointments revision={revision} overview />
      </div>
    </div>
  </PatientLayout>;
}
