'use client';

import { useCloudSettings } from '@/lib/use-cloud-settings';
import React, { useState } from 'react';
import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Shield, Users, Save, Check, Loader2 } from 'lucide-react';

export default function ManagementSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [policies, setPolicies] = useState({
    capacityWarnings: true,
    dailyRevenueSummary: true,
    staffingAlerts: false,
    enforce2FA: true,
    phiRedaction: true,
    auditLogging: true,
    autoApproveSwaps: false,
    publicDoctorProfiles: true,
  });

  const cloud = useCloudSettings('management', 'cardioai_management_policies', setPolicies);

  const handleToggle = (key: keyof typeof policies) => {
    setPolicies((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSavePolicies = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      if (!await cloud.save(policies)) return;
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ManagementLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Settings className="h-6 w-6 text-muted-foreground" />
              Institutional Policies &amp; Governance
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Configure hospital-wide clinical safety rules, PHI privacy policies, and operational thresholds.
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
                Policies Saved
              </span>
            )}
            <Button
              onClick={handleSavePolicies}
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
                  Save Policies
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Hospital Alerts */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Bell className="h-4 w-4" />
              </div>
              Operational Telemetry Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {[
              { key: 'capacityWarnings', label: 'Ward Capacity & Bed Threshold Warnings', desc: 'Trigger executive alerts when any critical department exceeds 90% bed occupancy' },
              { key: 'dailyRevenueSummary', label: 'Automated Daily Clinical Census & Revenue Summary', desc: 'Compile daily inpatient census and departmental billing summary at 18:00 IST' },
              { key: 'staffingAlerts', label: 'Doctor-to-Patient Ratio Alerts', desc: 'Notify Directorate when cardiologist triage queues exceed safety thresholds' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof policies)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${policies[item.key as keyof typeof policies] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${policies[item.key as keyof typeof policies] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Data Privacy & Compliance */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                <Shield className="h-4 w-4" />
              </div>
              Data Privacy &amp; HIPAA Governance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {[
              { key: 'enforce2FA', label: 'Mandate Two-Factor Authentication for Clinical Staff', desc: 'Enforce cryptographic secondary authentication on clinician consoles' },
              { key: 'phiRedaction', label: 'Automatic Protected Health Information (PHI) Redaction', desc: 'Anonymize patient names and identifiers in exported administrative analytics' },
              { key: 'auditLogging', label: 'Comprehensive EHR Access Audit Logging', desc: 'Record immutable audit logs for every patient record inspection by hospital staff' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof policies)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${policies[item.key as keyof typeof policies] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${policies[item.key as keyof typeof policies] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Staff Management */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
              Clinical Staff Operations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {[
              { key: 'autoApproveSwaps', label: 'Automated Shift Scheduling Approvals', desc: 'Permit attending physicians to exchange duty shifts within the same clinical department' },
              { key: 'publicDoctorProfiles', label: 'Public Clinician Registry Directory', desc: 'Display board certifications and availability on patient scheduling portal' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground">{item.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleToggle(item.key as keyof typeof policies)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${policies[item.key as keyof typeof policies] ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${policies[item.key as keyof typeof policies] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
