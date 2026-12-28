"use client";

import { useState } from "react";
import { DoctorLayout } from "@/components/layout/doctor-layout";
import { useData } from "@/components/shared/use-data";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Profile = {
  name: string; email: string; phone: string;
  doctorProfile: { department: string; specialization: string; availability: string } | null;
};

export default function Page() {
  return <DoctorLayout><ProfileForm /></DoctorLayout>;
}

function ProfileForm() {
  const { refreshUser } = useAuth();
  const { data, status, reload } = useData<{ user: Profile }>("/api/doctor/profile");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (!data) return status;
  const { name, email, phone, doctorProfile } = data.user;
  const field = "block w-full mt-1 rounded-lg border p-2 bg-background";
  return <main className="mx-auto max-w-2xl space-y-6 break-words">
    <h1 className="text-2xl font-semibold">My Profile</h1>
    <Card>
      <CardHeader><CardTitle>{email}</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-5" key={JSON.stringify(data.user)} onSubmit={async event => {
          event.preventDefault();
          const body = Object.fromEntries(new FormData(event.currentTarget));
          setBusy(true);
          setMessage("");
          try {
            const res = await fetch("/api/doctor/profile", {
              method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
            });
            if (!res.ok) throw Error();
            setMessage("Profile saved.");
            reload();
            await refreshUser();
          } catch {
            setMessage("Could not confirm your changes. Please try again.");
          } finally {
            setBusy(false);
          }
        }}>
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2 min-w-0">
            <label>Name<input required name="name" minLength={2} maxLength={100} className={field} defaultValue={name} /></label>
            <label>Phone<input name="phone" type="tel" maxLength={30} className={field} defaultValue={phone} /></label>
            <label>Department<input required name="department" maxLength={100} className={field} defaultValue={doctorProfile?.department} /></label>
            <label>Specialty<input required name="specialization" maxLength={100} className={field} defaultValue={doctorProfile?.specialization} /></label>
            <label>Availability<select name="availability" className={field} defaultValue={doctorProfile?.availability}>
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="offline">Offline</option>
            </select></label>
          </fieldset>
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save changes"}</Button>
          <p role="status">{message}</p>
        </form>
      </CardContent>
    </Card>
  </main>;
}
