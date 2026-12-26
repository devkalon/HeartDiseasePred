'use client';

import React from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Phone, MapPin, Droplets, HeartPulse, Edit2, Save, X, Loader2, Check } from 'lucide-react';

export default function PatientProfilePage() {
  const [editing, setEditing] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Form states
  const [name, setName] = React.useState('John Doe');
  const [email, setEmail] = React.useState('patient@cardioai.com');
  const [phone, setPhone] = React.useState('+91 98765 43210');
  const [address, setAddress] = React.useState('42, MG Road, Bengaluru, Karnataka 560001');
  const [emergencyContact, setEmergencyContact] = React.useState('Jane Doe · +91 98765 43211 · (Wife)');
  const [bloodGroup, setBloodGroup] = React.useState('O+');
  const [healthScore, setHealthScore] = React.useState(82);
  const [riskLevel, setRiskLevel] = React.useState('low');
  const [doctorName, setDoctorName] = React.useState('Dr. Sarah Wilson (Cardiology)');

  React.useEffect(() => {
    async function loadProfile() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/patient/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setName(data.user.name || '');
            setEmail(data.user.email || '');
            if (data.user.phone) setPhone(data.user.phone);
          }
          if (data.patientProfile) {
            const p = data.patientProfile;
            if (p.address) setAddress(p.address);
            if (p.emergencyContact) setEmergencyContact(p.emergencyContact);
            if (p.bloodGroup) setBloodGroup(p.bloodGroup);
            if (p.healthScore) setHealthScore(p.healthScore);
            if (p.riskLevel) setRiskLevel(p.riskLevel);
            if (p.assignedDoctor?.user?.name) {
              setDoctorName(`Dr. ${p.assignedDoctor.user.name}`);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/patient/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          address,
          emergencyContact,
          bloodGroup,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update profile');
      }

      setSaveSuccess(true);
      setEditing(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error saving profile');
    } finally {
      setIsSaving(false);
    }
  };

  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'PT';

  return (
    <PatientLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <User className="h-6 w-6 text-primary" /> My Profile
            </h1>
            <p className="text-muted-foreground">View and manage your personal health information</p>
          </div>
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                <Check className="h-3.5 w-3.5" /> Saved successfully
              </span>
            )}
            <Button
              variant={editing ? 'outline' : 'default'}
              className="rounded-full"
              onClick={() => {
                setEditing(!editing);
                setError(null);
              }}
            >
              {editing ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Edit2 className="mr-2 h-4 w-4" />Edit Profile</>}
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
            {error}
          </div>
        )}

        {/* Identity Card */}
        <Card className="glass-card border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-bold text-2xl shrink-0 shadow-sm">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                {editing ? (
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Full Legal Name</Label>
                    <Input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="max-w-sm h-9 text-sm"
                    />
                  </div>
                ) : (
                  <h2 className="text-2xl font-bold tracking-tight">{name}</h2>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge className="bg-primary/10 text-primary border-primary/20">Patient</Badge>
                  <Badge className={riskLevel === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}>
                    {riskLevel.toUpperCase()} RISK
                  </Badge>
                  <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Health Score: {healthScore}/100</Badge>
                </div>
              </div>
              {editing && (
                <Button className="rounded-full shadow-md" onClick={handleSave} disabled={isSaving || isLoading}>
                  {isSaving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="h-4 w-4" /> Save Changes
                    </span>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Info */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4 text-primary" /> Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground mb-0.5">Email Address</div>
                  <div className="text-sm font-medium font-mono">{email}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground mb-0.5">Contact Phone</div>
                  {editing ? (
                    <Input value={phone} onChange={e => setPhone(e.target.value)} className="h-8 text-sm" />
                  ) : (
                    <div className="text-sm font-medium">{phone || 'Not specified'}</div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground mb-0.5">Residential Address</div>
                  {editing ? (
                    <Input value={address} onChange={e => setAddress(e.target.value)} className="h-8 text-sm" />
                  ) : (
                    <div className="text-sm font-medium">{address || 'Not specified'}</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medical Info */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-primary" /> Medical Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                <Droplets className="h-5 w-5 text-primary shrink-0" />
                <div className="flex-1">
                  {editing ? (
                    <div className="space-y-1">
                      <Label className="text-xs">Blood Group</Label>
                      <Input
                        value={bloodGroup}
                        onChange={e => setBloodGroup(e.target.value)}
                        className="h-8 text-xs font-bold"
                        placeholder="e.g. O+, A+, B-"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="font-bold text-primary text-lg">{bloodGroup}</div>
                      <div className="text-xs text-muted-foreground">Blood Group Type</div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-1 font-medium">Assigned Cardiologist</div>
                <div className="text-sm font-medium">{doctorName}</div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-1 font-medium">Emergency Contact</div>
                {editing ? (
                  <Input
                    value={emergencyContact}
                    onChange={e => setEmergencyContact(e.target.value)}
                    className="h-8 text-sm"
                    placeholder="Name · Phone · Relation"
                  />
                ) : (
                  <div className="text-sm font-medium">{emergencyContact}</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Clinical History & Chronic Conditions */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-primary" /> Clinical Diagnostics &amp; Observations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2.5">
              {[
                'Hypertension (Blood Pressure Monitoring)',
                'Type 2 Diabetes Screening',
                'Hyperlipidemia Profiling',
                'Baseline Electrocardiogram Verified'
              ].map((h, i) => (
                <div key={i} className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  {h}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </PatientLayout>
  );
}
