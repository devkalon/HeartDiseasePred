'use client';

import React from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Shield, Server, Bell, Save } from 'lucide-react';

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
    title: 'Platform Security', icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10',
    settings: [
      { label: 'Require 2FA globally', desc: 'Force all users (including patients) to use 2FA', defaultOn: false },
      { label: 'Strict Rate Limiting', desc: 'Limit API requests to 100/min per IP to prevent DDoS', defaultOn: true },
      { label: 'Auto-ban suspicious IPs', desc: 'Automatically ban IPs with >5 failed logins', defaultOn: true },
    ],
  },
  {
    title: 'System & Maintenance', icon: Server, color: 'text-blue-500', bg: 'bg-blue-500/10',
    settings: [
      { label: 'Maintenance Mode', desc: 'Disable login for non-admins and show maintenance page', defaultOn: false },
      { label: 'Auto-Scaling', desc: 'Automatically spin up new prediction workers under load', defaultOn: true },
      { label: 'Nightly Database Backup', desc: 'Perform full Postgres dump at 02:00 UTC daily', defaultOn: true },
    ],
  },
];

export default function AdminSettingsPage() {
  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="h-6 w-6 text-muted-foreground" />System Settings</h1>
            <p className="text-muted-foreground">Global platform configurations and security policies</p>
          </div>
          <Button className="rounded-full shadow-md"><Save className="mr-2 h-4 w-4" />Save Config</Button>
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
    </AdminLayout>
  );
}
