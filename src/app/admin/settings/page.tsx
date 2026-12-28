'use client';

import { useCloudSettings } from '@/lib/use-cloud-settings';
import React, { useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Shield, Server, Save, Check, Loader2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [config, setConfig] = useState({
    global2FA: false,
    rateLimiting: true,
    autoBanSuspicious: true,
    maintenanceMode: false,
    autoScaling: true,
    nightlyBackup: true,
  });

  const cloud = useCloudSettings('admin', 'cardioai_admin_config', setConfig);

  const handleToggle = (key: keyof typeof config) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      if (!await cloud.save(config)) return;
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Settings className="h-6 w-6 text-muted-foreground" />
              System settings
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Saving preferences records your choices. It does not turn on services or change access rules.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {cloud.error && <p role="alert" className="text-xs text-red-500">{cloud.error}</p>}
            {cloud.ready && cloud.legacy && (
              <div className="max-w-xs text-xs">
                {cloud.reviewing ? 'Review these older settings, then save to your account.' :
                  <button className="underline" onClick={cloud.review}>Review older browser settings only if they are yours</button>}
              </div>
            )}
            {saveSuccess && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                <Check className="h-3.5 w-3.5" />
                Settings saved.
              </span>
            )}
            <Button
              onClick={handleSaveConfig}
              disabled={isSaving || !cloud.ready}
              className="rounded-full shadow-xs px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-3.5 w-3.5" />
                  Save changes
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Security Parameters */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                <Shield className="h-4 w-4" />
              </div>
              Security and traffic limits
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {[
              { key: 'global2FA', label: 'Two-step sign-in', desc: 'Ask everyone for a second check at sign-in.' },
              { key: 'rateLimiting', label: 'Traffic limits', desc: 'Limit how many requests can come from one address.' },
              { key: 'autoBanSuspicious', label: 'Repeated sign-in failures', desc: 'Temporarily block an address after five failed attempts.' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof config)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${config[item.key as keyof typeof config] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${config[item.key as keyof typeof config] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Infrastructure & Maintenance */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Server className="h-4 w-4" />
              </div>
              Service maintenance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {[
              { key: 'maintenanceMode', label: 'Maintenance mode', desc: 'Show a notice and limit access to administrators.' },
              { key: 'autoScaling', label: 'Extra capacity', desc: 'Use more resources when many people run assessments.' },
              { key: 'nightlyBackup', label: 'Daily backup', desc: 'Back up the database at 02:00 UTC.' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof config)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${config[item.key as keyof typeof config] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${config[item.key as keyof typeof config] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
