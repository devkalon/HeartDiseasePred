'use client';

import { useCloudSettings } from '@/lib/use-cloud-settings';
import React, { useState } from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Shield, Eye, Save, Check, Loader2 } from 'lucide-react';

export default function DoctorSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [prefs, setPrefs] = useState({
    newPatientAlert: true,
    predictionCompleted: true,
    appointmentReminders: true,
    patientMessages: false,
    twoFactor: true,
    contributeNotes: false,
    sessionTimeout: true,
    darkMode: true,
    showShapByDefault: true,
    compactPatientList: false,
  });

  const cloud = useCloudSettings('doctor', 'cardioai_doctor_prefs', setPrefs);

  const handleToggle = (key: keyof typeof prefs) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      if (!await cloud.save(prefs)) return;
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DoctorLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Settings className="h-6 w-6 text-muted-foreground" />
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Manage clinical alerts, risk explanation display options, and security settings.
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
                Saved
              </span>
            )}
            <Button
              onClick={handleSaveAll}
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
                  Save Preferences
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Notifications */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Bell className="h-4 w-4" />
              </div>
              Clinical Alerts &amp; Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: 'newPatientAlert', label: 'New High-Risk Patient Assignment Alert', desc: 'Instant alert when a patient with >60% risk is assigned to your care' },
              { key: 'predictionCompleted', label: 'Assessment Completed Alert', desc: 'Real-time notification when CardioAI finishes ensemble ML inference for your patients' },
              { key: 'appointmentReminders', label: 'Cardiology Consultation Reminders', desc: 'Receive 1-hour pre-consultation briefings with automated baseline biomarker summary' },
              { key: 'patientMessages', label: 'Inbound Patient Inquiries', desc: 'Push notifications for patient questions regarding diagnostic reports' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof prefs)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${prefs[item.key as keyof typeof prefs] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[item.key as keyof typeof prefs] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                <Shield className="h-4 w-4" />
              </div>
              Clinical Security &amp; Audit Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: 'twoFactor', label: 'Institutional Two-Factor Authentication', desc: 'Enforce cryptographic secondary authentication on clinical login' },
              { key: 'sessionTimeout', label: 'Automatic 30-Minute Inactivity Sign-Out', desc: 'Automatically sign out of your session after 30 minutes of inactivity' },
              { key: 'contributeNotes', label: 'Contribute De-Identified Feedback to SHAP Recalibration', desc: 'Allow confirmed diagnoses to recalibrate ensemble feature attribution weights' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof prefs)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${prefs[item.key as keyof typeof prefs] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[item.key as keyof typeof prefs] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Display & Telemetry */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <Eye className="h-4 w-4" />
              </div>
              Diagnostic Visualization Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: 'showShapByDefault', label: 'Expand SHAP Feature Explanations by Default', desc: 'Automatically display waterfall feature contributions alongside prediction risk' },
              { key: 'compactPatientList', label: 'High-Density Patient Census View', desc: 'Display condensed rows in patient registry for multi-ward rounds' },
              { key: 'darkMode', label: 'Dark Mode Theme', desc: 'High-contrast dark mode optimized for clinical diagnostic monitors' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof prefs)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${prefs[item.key as keyof typeof prefs] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[item.key as keyof typeof prefs] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
