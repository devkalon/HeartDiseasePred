'use client';

import React from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Phone, MapPin, Droplets, HeartPulse, Edit2, Save, X } from 'lucide-react';

const PROFILE = {
  name: 'John Doe',
  email: 'john.doe@example.com',
  phone: '+91 98765 43210',
  dob: '1970-03-15',
  age: 55,
  gender: 'Male',
  bloodGroup: 'O+',
  address: '42, MG Road, Bengaluru, Karnataka 560001',
  assignedDoctor: 'Dr. Sarah Wilson (Cardiology)',
  medicalHistory: ['Hypertension (diagnosed 2019)', 'Type 2 Diabetes (diagnosed 2021)', 'Hyperlipidemia (diagnosed 2023)'],
  emergencyContact: 'Jane Doe · +91 98765 43211 · (Wife)',
  healthScore: 72,
  riskLevel: 'high',
};

export default function PatientProfilePage() {
  const [editing, setEditing] = React.useState(false);
  const [name, setName] = React.useState(PROFILE.name);
  const [phone, setPhone] = React.useState(PROFILE.phone);
  const [address, setAddress] = React.useState(PROFILE.address);

  return (
    <PatientLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><User className="h-6 w-6 text-blue-500" /> My Profile</h1>
            <p className="text-muted-foreground">View and manage your personal health information</p>
          </div>
          <Button variant={editing ? 'outline' : 'default'} className="rounded-full" onClick={() => setEditing(!editing)}>
            {editing ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Edit2 className="mr-2 h-4 w-4" />Edit Profile</>}
          </Button>
        </div>

        {/* Identity Card */}
        <Card className="glass-card border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary to-red-700 flex items-center justify-center text-white font-bold text-2xl shrink-0">JD</div>
              <div className="flex-1 min-w-0">
                {editing ? (
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} className="max-w-sm" />
                  </div>
                ) : (
                  <h2 className="text-2xl font-bold">{name}</h2>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge className="bg-primary/10 text-primary border-primary/20">Patient</Badge>
                  <Badge className="bg-red-500/10 text-red-500 border-red-500/20">High Risk</Badge>
                  <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Health Score: {PROFILE.healthScore}/100</Badge>
                </div>
              </div>
              {editing && (
                <Button className="rounded-full shadow-md" onClick={() => setEditing(false)}>
                  <Save className="mr-2 h-4 w-4" />Save Changes
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Info */}
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-primary" />Personal Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { icon: Mail, label: 'Email', value: PROFILE.email, editable: false },
                { icon: Phone, label: 'Phone', value: phone, editable: true, setter: setPhone },
                { icon: MapPin, label: 'Address', value: address, editable: true, setter: setAddress },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <f.icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground mb-0.5">{f.label}</div>
                    {editing && f.editable && f.setter ? (
                      <Input value={f.value} onChange={e => (f.setter as (v: string) => void)(e.target.value)} className="h-8 text-sm" />
                    ) : (
                      <div className="text-sm font-medium">{f.value}</div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Medical Info */}
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><HeartPulse className="h-4 w-4 text-primary" />Medical Information</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'DOB', value: '15 Mar 1970' },
                  { label: 'Age', value: `${PROFILE.age} yrs` },
                  { label: 'Gender', value: PROFILE.gender },
                ].map((s, i) => (
                  <div key={i} className="bg-muted/40 rounded-lg p-3 text-center">
                    <div className="font-semibold text-sm">{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <Droplets className="h-5 w-5 text-red-500 shrink-0" />
                <div>
                  <div className="font-bold text-red-500 text-lg">{PROFILE.bloodGroup}</div>
                  <div className="text-xs text-muted-foreground">Blood Group</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-2 font-medium">Assigned Doctor</div>
                <div className="text-sm font-medium">{PROFILE.assignedDoctor}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-2 font-medium">Emergency Contact</div>
                <div className="text-sm font-medium">{PROFILE.emergencyContact}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Medical History */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><HeartPulse className="h-4 w-4 text-red-500" />Medical History</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {PROFILE.medicalHistory.map((h, i) => (
                <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-sm">
                  <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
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
