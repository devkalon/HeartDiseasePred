'use client';

import React from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Shield, Eye, Moon, Globe, Smartphone, Save } from 'lucide-react';

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [on, setOn] = React.useState(defaultChecked);
  return (
    <button
      onClick={() => setOn(!on)}
      className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-muted-foreground/30'}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

const SECTIONS = [
  {
    title: 'Notifications', icon: Bell, color: 'text-blue-500', bg: 'bg-blue-500/10',
    settings: [
      { label: 'Email Alerts for High Risk Predictions', desc: 'Get emailed when your AI risk score crosses 60%', defaultOn: true },
      { label: 'Appointment Reminders', desc: 'SMS and email reminders 24 hours before appointments', defaultOn: true },
      { label: 'Weekly Health Digest', desc: 'Receive a weekly summary of your health metrics', defaultOn: false },
      { label: 'Doctor Messages', desc: 'Notifications when your doctor sends you a message', defaultOn: true },
    ],
  },
  {
    title: 'Privacy & Security', icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10',
    settings: [
      { label: 'Two-Factor Authentication', desc: 'Require OTP when logging in from new devices', defaultOn: true },
      { label: 'Share Data with Assigned Doctor', desc: 'Allow your doctor to view your full prediction history', defaultOn: true },
      { label: 'Anonymised Research Contribution', desc: 'Allow anonymised data to improve AI model accuracy', defaultOn: false },
      { label: 'Activity Log Visibility', desc: 'Show a log of all logins and data access events', defaultOn: true },
    ],
  },
  {
    title: 'Appearance', icon: Eye, color: 'text-purple-500', bg: 'bg-purple-500/10',
    settings: [
      { label: 'Dark Mode', desc: 'Use the dark theme across the patient portal', defaultOn: true },
      { label: 'Compact Sidebar', desc: 'Show only icons in sidebar (collapsed by default)', defaultOn: false },
      { label: 'Animations', desc: 'Enable smooth transitions and animations', defaultOn: true },
    ],
  },
  {
    title: 'Data & Integrations', icon: Globe, color: 'text-green-500', bg: 'bg-green-500/10',
    settings: [
      { label: 'Auto-Sync with Wearables', desc: 'Connect Apple Watch / Google Fit for real-time vitals', defaultOn: false },
      { label: 'Export Health Data on Request', desc: 'Allow one-click FHIR-compliant health data export', defaultOn: true },
    ],
  },
];

export default function PatientSettingsPage() {
  return (
    <PatientLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="h-6 w-6 text-muted-foreground" />Settings</h1>
            <p className="text-muted-foreground">Manage your account preferences and privacy settings</p>
          </div>
          <Button className="rounded-full shadow-md"><Save className="mr-2 h-4 w-4" />Save All</Button>
        </div>

        {SECTIONS.map((section, si) => (
          <Card key={si} className="glass-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className={`h-8 w-8 rounded-lg ${section.bg} flex items-center justify-center`}>
                  <section.icon className={`h-4 w-4 ${section.color}`} />
                </div>
                {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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

        {/* Danger Zone */}
        <Card className="glass-card border-red-500/20">
          <CardHeader><CardTitle className="text-base flex items-center gap-2 text-red-500"><Shield className="h-4 w-4" />Danger Zone</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-red-500/5 border border-red-500/20">
              <div>
                <div className="font-medium text-sm">Delete All Prediction History</div>
                <div className="text-xs text-muted-foreground">Permanently delete all 5 AI assessments. This cannot be undone.</div>
              </div>
              <Button variant="outline" size="sm" className="text-red-500 border-red-500/40 hover:bg-red-500/10 rounded-full shrink-0">Delete</Button>
            </div>
            <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-red-500/5 border border-red-500/20">
              <div>
                <div className="font-medium text-sm">Deactivate Account</div>
                <div className="text-xs text-muted-foreground">Temporarily disable your account. You can reactivate anytime.</div>
              </div>
              <Button variant="outline" size="sm" className="text-red-500 border-red-500/40 hover:bg-red-500/10 rounded-full shrink-0">Deactivate</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PatientLayout>
  );
}
