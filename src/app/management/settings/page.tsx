'use client';

import React from 'react';
import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Shield, Users, Save } from 'lucide-react';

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
    title: 'Hospital Alerts', icon: Bell, color: 'text-purple-500', bg: 'bg-purple-500/10',
    settings: [
      { label: 'Capacity Warnings', desc: 'Alert when any department exceeds 90% bed occupancy', defaultOn: true },
      { label: 'Daily Revenue Summary', desc: 'Email daily billing and revenue report at 6 PM', defaultOn: true },
      { label: 'Staffing Alerts', desc: 'Notify when doctor-to-patient ratio drops below threshold', defaultOn: false },
    ],
  },
  {
    title: 'Data Privacy & Compliance', icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10',
    settings: [
      { label: 'Enforce 2FA for all Staff', desc: 'Require two-factor auth for all doctor and admin accounts', defaultOn: true },
      { label: 'Automatic PHI Redaction', desc: 'Anonymize patient names in exported financial reports', defaultOn: true },
      { label: 'Audit Logging', desc: 'Record all staff access to patient records', defaultOn: true },
    ],
  },
  {
    title: 'Staff Management', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10',
    settings: [
      { label: 'Auto-approve Shift Swaps', desc: 'Allow doctors to swap shifts without management approval', defaultOn: false },
      { label: 'Public Doctor Profiles', desc: 'Show doctor ratings and availability on patient portal', defaultOn: true },
    ],
  },
];

export default function ManagementSettingsPage() {
  return (
    <ManagementLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="h-6 w-6 text-muted-foreground" />Settings</h1>
            <p className="text-muted-foreground">Manage hospital policies and system configurations</p>
          </div>
          <Button className="rounded-full shadow-md"><Save className="mr-2 h-4 w-4" />Save Policies</Button>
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
    </ManagementLayout>
  );
}
