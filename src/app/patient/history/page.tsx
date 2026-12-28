"use client";

import { PatientLayout } from "@/components/layout/patient-layout";
import { useLive } from "@/components/shared/live";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PatientResults } from "@/components/patient/results";

export default function PatientHistoryPage() {
  const { revision, indicator } = useLive();
  return <PatientLayout>
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Past Results</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="[&>div]:mb-0">{indicator}</div>
          <Link className={buttonVariants({ variant: "outline", size: "lg" })} href="/prediction">New Risk Assessment</Link>
        </div>
      </div>
      <PatientResults revision={revision} />
    </div>
  </PatientLayout>;
}
