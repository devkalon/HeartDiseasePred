'use client';

import React from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Shield, Eye, Save } from 'lucide-react';

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [on, setOn] = React.useState(defaultChecked);
  return (
    <button onClick={() => setOn(!on)} className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

const SECTIONS = [
  {
    title: 'Notifications', icon: Bell, color: 'text-blue-500', bg: 'bg-blue-500/10',
    settings: [
      { label: 'New Patient Alert', desc: 'Email when a new high-risk patient is assigned to you', defaultOn: true },
      { label: 'Prediction Completed', desc: 'Notify when an AI prediction finishes for your patients', defaultOn: true },
      { label: 'Appointment Reminders', desc: 'Receive 1-hour reminders before consultations', defaultOn: true },
      { label: 'Patient Messages', desc: 'Push notification for new messages from patients', defaultOn: false },
    ],
  },
  {
    title: 'Privacy & Access', icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10',
    settings: [
      { label: 'Two-Factor Authentication', desc: 'Require OTP at login', defaultOn: true },
      { label: 'Allow AI to use my notes for training', desc: 'Anonymously contribute clinical notes to improve SHAP', defaultOn: false },
      { label: 'Session Timeout (30 min)', desc: 'Auto-logout after 30 minutes of inactivity', defaultOn: true },
    ],
  },
  {
    title: 'Display', icon: Eye, color: 'text-purple-500', bg: 'bg-purple-500/10',
    settings: [
      { label: 'Dark Mode', desc: 'Use dark theme in the doctor portal', defaultOn: true },
      { label: 'Show SHAP Explanations by Default', desc: 'Always expand SHAP chart on prediction results', defaultOn: true },
      { label: 'Compact Patient List', desc: 'Show more patients per page with reduced row height', defaultOn: false },
    ],
  },
];

export default function DoctorSettingsPage() {
  return (
    <DoctorLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="h-6 w-6 text-muted-foreground" />Settings</h1>
            <p className="text-muted-foreground">Manage your doctor account preferences</p>
          </div>
          <Button className="rounded-full shadow-md"><Save className="mr-2 h-4 w-4" />Save All</Button>
        </div>
        {SECTIONS.map((section, si) => (
          <Card key={si} className="glass-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className={`h-8 w-8 rounded-lg ${section.bg} flex items-center justify-center`}><section.icon className={`h-4 w-4 ${section.color}`} /></div>
                {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {section.settings.map((s, i) => (
                <div key={i} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{s.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{s.desc}</div>
                  </div>
                  <Toggle defaultChecked={s.defaultOn} />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </DoctorLayout>
  );
}
