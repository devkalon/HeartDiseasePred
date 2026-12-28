"use client";

import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { DoctorLayout } from "@/components/layout/doctor-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCloudSettings } from "@/lib/use-cloud-settings";

export default function Page() {
  return <DoctorLayout><Settings /></DoctorLayout>;
}

function Settings() {
  const [prefs, setPrefs] = useState({ attentionFirst: true });
  const cloud = useCloudSettings("doctor", "cardioai_doctor_prefs", setPrefs);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  return <main className="mx-auto max-w-2xl space-y-6">
    <h1 className="text-2xl font-semibold">Settings</h1>
    <Card>
      <CardHeader><CardTitle>Display</CardTitle></CardHeader>
      <CardContent className="space-y-5">
        <div className="flex justify-between items-center">Theme <ThemeToggle /></div>
        <label className="flex gap-3 items-center">
          <input type="checkbox" disabled={!cloud.ready || saving} checked={prefs.attentionFirst}
            onChange={e => { setPrefs({ ...prefs, attentionFirst: e.target.checked }); setSaved(false); }} />
          Show patients who need attention first
        </label>
        <Button disabled={!cloud.ready || saving} onClick={async () => {
          setSaving(true);
          setSaved(await cloud.save(prefs));
          setSaving(false);
        }}>{saving ? "Saving..." : "Save changes"}</Button>
        <p role="status">{cloud.error || (saved ? "Settings saved." : "")}</p>
      </CardContent>
    </Card>
  </main>;
}
