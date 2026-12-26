'use client';

import { useCloudSettings } from '@/lib/use-cloud-settings';
import React, { useState, useEffect } from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Bell, Shield, Save, Trash2, UserX, Check, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function PatientSettingsPage() {
  const { logout } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [assessmentCount, setAssessmentCount] = useState<number | null>(null);

  // Modal states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState('');

  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  // Preference state
  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    appointmentReminders: true,
    weeklyDigest: false,
    doctorMessages: true,
    twoFactor: true,
    shareData: true,
    anonymisedResearch: false,
    darkMode: true,
    compactSidebar: false,
    animations: true,
    autoSyncWearables: false,
    fhirExport: true,
  });

  // Load existing count and saved preferences
  const cloud = useCloudSettings('patient', 'cardioai_patient_prefs', setPrefs);

  useEffect(() => {
    fetch('/api/patient/history')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.records)) {
          setAssessmentCount(data.count ?? data.records.length);
        }
      })
      .catch(() => {});
  }, []);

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

  const handleDeleteHistory = async () => {
    setIsDeleting(true);
    setDeleteMsg('');
    try {
      const res = await fetch('/api/predictions', { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setAssessmentCount(0);
        setDeleteMsg(data.message || 'All prediction records permanently deleted.');
        setTimeout(() => {
          setShowDeleteConfirm(false);
          setDeleteMsg('');
        }, 2000);
      } else {
        setDeleteMsg(data.error || 'Failed to delete records.');
      }
    } catch {
      setDeleteMsg('Network error while requesting deletion.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeactivate = async () => {
    setIsDeactivating(true);
    try {
      const res = await fetch('/api/patient/deactivate', { method: 'POST' });
      if (res.ok) {
        await logout('manual');
      }
    } catch {
      setIsDeactivating(false);
      setShowDeactivateConfirm(false);
    }
  };

  return (
    <PatientLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Settings className="h-6 w-6 text-muted-foreground" />
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Manage your notifications, privacy preferences, and account settings.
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
                  Save All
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
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: 'emailAlerts', label: 'Email Alerts for High Risk Predictions', desc: 'Get emailed when your AI risk score crosses 60%' },
              { key: 'appointmentReminders', label: 'Consultation Reminders', desc: 'SMS and email notifications 24 hours prior to cardiological consultation' },
              { key: 'weeklyDigest', label: 'Weekly Cardiovascular Digest', desc: 'Receive a weekly progress summary of your blood pressure and biomarker trends' },
              { key: 'doctorMessages', label: 'Attending Clinician Messages', desc: 'Instant notifications when your doctor attaches clinical notes to your assessment' },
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
              Privacy &amp; Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { key: 'twoFactor', label: 'Two-Factor Authentication', desc: 'Require authentication verification on new device logins' },
              { key: 'shareData', label: 'Share EHR with Assigned Attending Cardiologist', desc: 'Allow your authorized cardiologist to review your complete assessment history' },
              { key: 'anonymisedResearch', label: 'Anonymized Research Contribution', desc: 'Contribute de-identified clinical features to cross-center model validation' },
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

        {/* Danger Zone */}
        <Card className="glass-card border-destructive/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-destructive">
              <Shield className="h-4 w-4" />
              Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div>
                <div className="font-medium text-xs sm:text-sm text-foreground">Delete Prediction Assessment History</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  Permanently delete your {assessmentCount !== null ? `${assessmentCount} recorded` : 'stored'} AI clinical assessments from the institutional database. This cannot be undone.
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                className="text-destructive border-destructive/40 hover:bg-destructive/10 rounded-full shrink-0 text-xs gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete History</span>
              </Button>
            </div>

            <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div>
                <div className="font-medium text-xs sm:text-sm text-foreground">Deactivate Clinical Account</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  Disable your login access. Your attending physician can reactivate your account upon request.
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeactivateConfirm(true)}
                className="text-destructive border-destructive/40 hover:bg-destructive/10 rounded-full shrink-0 text-xs gap-1.5"
              >
                <UserX className="h-3.5 w-3.5" />
                <span>Deactivate</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="h-6 w-6" />
                <h3 className="font-semibold text-base text-foreground">Confirm Permanent Deletion</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Are you sure you want to delete all your recorded cardiovascular assessments? All risk scores, health measurements, and reports will be permanently deleted.
              </p>

              {deleteMsg && (
                <div className="p-2.5 rounded-lg bg-muted text-xs font-medium text-foreground">
                  {deleteMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="rounded-xl text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteHistory}
                  disabled={isDeleting}
                  className="rounded-xl text-xs gap-1.5"
                >
                  {isDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Deactivate Confirmation Modal */}
        {showDeactivateConfirm && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="h-6 w-6" />
                <h3 className="font-semibold text-base text-foreground">Deactivate Account</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                You will be immediately logged out. Your account status will be set to inactive in the hospital directory.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeactivateConfirm(false)}
                  disabled={isDeactivating}
                  className="rounded-xl text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeactivate}
                  disabled={isDeactivating}
                  className="rounded-xl text-xs gap-1.5"
                >
                  {isDeactivating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserX className="h-3.5 w-3.5" />}
                  <span>{isDeactivating ? 'Deactivating...' : 'Confirm Deactivation'}</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
