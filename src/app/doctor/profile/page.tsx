'use client';

import React from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Edit2, Save, X, Stethoscope, Award, Star } from 'lucide-react';

const DOCTOR = {
  name: 'Dr. Sarah Wilson', email: 'sarah.wilson@cardioai.in', phone: '+91 98765 00001',
  specialization: 'Cardiologist', department: 'Cardiology', experience: 12,
  license: 'MCI-2012-KA-4521', qualifications: ['MBBS — AIIMS Delhi (2010)', 'MD Cardiology — PGIMER (2013)', 'DNB Cardiology (2014)', 'Fellowship in Interventional Cardiology (USA, 2016)'],
  patients: 142, rating: 4.9, availability: 'available' as const,
  bio: 'Senior Interventional Cardiologist with 12 years of experience in complex cardiac procedures, cardiac imaging, and AI-assisted diagnosis. Published 8 research papers on AI in cardiology.',
};

export default function DoctorProfilePage() {
  const [editing, setEditing] = React.useState(false);
  const [phone, setPhone] = React.useState(DOCTOR.phone);
  const [bio, setBio] = React.useState(DOCTOR.bio);

  return (
    <DoctorLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><User className="h-6 w-6 text-blue-500" />My Profile</h1>
            <p className="text-muted-foreground">Your professional profile and credentials</p>
          </div>
          <Button variant={editing ? 'outline' : 'default'} className="rounded-full" onClick={() => setEditing(!editing)}>
            {editing ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Edit2 className="mr-2 h-4 w-4" />Edit Profile</>}
          </Button>
        </div>

        <Card className="glass-card border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 text-white font-bold text-2xl flex items-center justify-center shrink-0">SW</div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold">{DOCTOR.name}</h2>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap gap-y-2">
                  <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20"><Stethoscope className="h-3 w-3 mr-1" />{DOCTOR.specialization}</Badge>
                  <Badge className="bg-green-500/10 text-green-500 border-green-500/20">{DOCTOR.availability}</Badge>
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20"><Star className="h-3 w-3 mr-1 fill-amber-500" />{DOCTOR.rating}/5</Badge>
                  <Badge variant="outline">{DOCTOR.patients} patients</Badge>
                </div>
              </div>
              {editing && <Button className="rounded-full" onClick={() => setEditing(false)}><Save className="mr-2 h-4 w-4" />Save</Button>}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-blue-500" />Contact & Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Email', value: DOCTOR.email, editable: false },
                { label: 'Phone', value: phone, editable: true, setter: setPhone },
                { label: 'Department', value: DOCTOR.department, editable: false },
                { label: 'License No.', value: DOCTOR.license, editable: false },
                { label: 'Experience', value: `${DOCTOR.experience} years`, editable: false },
              ].map((f, i) => (
                <div key={i}>
                  <div className="text-xs text-muted-foreground mb-1">{f.label}</div>
                  {editing && f.editable && f.setter ? (
                    <Input value={f.value} onChange={e => (f.setter as (v: string) => void)(e.target.value)} className="h-8 text-sm" />
                  ) : (
                    <div className="font-medium text-sm">{f.value}</div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Award className="h-4 w-4 text-amber-500" />Qualifications</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {DOCTOR.qualifications.map((q, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/40">
                  <Award className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <span className="text-sm">{q}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base">Professional Bio</CardTitle></CardHeader>
          <CardContent>
            {editing ? (
              <textarea value={bio} onChange={e => setBio(e.target.value)} className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
            ) : (
              <p className="text-muted-foreground leading-relaxed">{bio}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
