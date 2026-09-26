'use client';

import React, { useState, useEffect } from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, Edit2, Save, X, Stethoscope, Award, Star, Check, Loader2, Phone, Mail, Building } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function DoctorProfilePage() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form states
  const [name, setName] = useState(user?.name || 'Dr. Sarah Wilson');
  const [email, setEmail] = useState(user?.email || 'sarah.wilson@cardioai.com');
  const [phone, setPhone] = useState('+91 98765 00001');
  const [specialization, setSpecialization] = useState('Attending Cardiologist');
  const [department, setDepartment] = useState('Cardiology & Intensive Care');
  const [availability, setAvailability] = useState('available');
  const [bio, setBio] = useState(
    'Senior Interventional Cardiologist with 12 years of experience in coronary diagnostics, non-invasive biomarker modeling, and clinical decision support systems.'
  );

  useEffect(() => {
    fetch('/api/doctor/profile')
      .then((r) => r.json())
      .then((data) => {
        if (data.user) {
          setName(data.user.name || 'Dr. Sarah Wilson');
          setEmail(data.user.email || 'sarah.wilson@cardioai.com');
          if (data.user.phone) setPhone(data.user.phone);
          if (data.user.doctorProfile?.specialization) {
            setSpecialization(data.user.doctorProfile.specialization);
          }
          if (data.user.doctorProfile?.department) {
            setDepartment(data.user.doctorProfile.department);
          }
          if (data.user.doctorProfile?.availability) {
            setAvailability(data.user.doctorProfile.availability);
          }
        }
      })
      .catch((err) => console.error('Error fetching doctor profile:', err));
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/doctor/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          specialization,
          department,
          availability,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setEditing(false);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'DR';

  return (
    <DoctorLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <User className="h-6 w-6 text-primary" />
              Physician Profile
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Institutional credentials, clinical appointment availability, and contact telemetry.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                <Check className="h-3.5 w-3.5" />
                Updated
              </span>
            )}
            <Button
              variant={editing ? 'outline' : 'default'}
              size="sm"
              className="rounded-full text-xs px-4"
              onClick={() => {
                if (editing) {
                  setEditing(false);
                } else {
                  setEditing(true);
                }
              }}
            >
              {editing ? (
                <>
                  <X className="mr-1.5 h-3.5 w-3.5" />
                  Cancel
                </>
              ) : (
                <>
                  <Edit2 className="mr-1.5 h-3.5 w-3.5" />
                  Edit Profile
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Identity Elevated Card */}
        <Card className="glass-card border-border/60">
          <CardContent className="p-6">
            <div className="flex items-center gap-5 flex-wrap">
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-blue-700 text-primary-foreground font-bold text-2xl flex items-center justify-center shrink-0 shadow-md">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                {editing ? (
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="font-bold text-xl max-w-sm mb-2"
                  />
                ) : (
                  <h2 className="text-2xl font-bold text-foreground">{name}</h2>
                )}

                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    <Stethoscope className="h-3 w-3 mr-1" />
                    {specialization}
                  </Badge>
                  <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 capitalize">
                    {availability}
                  </Badge>
                  <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                    <Star className="h-3 w-3 mr-1 fill-amber-500" />
                    4.9 / 5 Rating
                  </Badge>
                </div>
              </div>

              {editing && (
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="rounded-full px-5 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs gap-1.5"
                >
                  {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contact & Professional Details */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-card border-border/60">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Building className="h-4 w-4 text-primary" />
                Department &amp; Contact Telemetry
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3.5 text-xs">
              <div>
                <span className="text-muted-foreground block text-[11px] mb-1">Email (Institutional)</span>
                <div className="font-medium text-foreground flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  {email}
                </div>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-1">Phone Number</span>
                {editing ? (
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-8 text-xs max-w-sm"
                  />
                ) : (
                  <div className="font-medium text-foreground flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    {phone}
                  </div>
                )}
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-1">Clinical Department</span>
                {editing ? (
                  <Input
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="h-8 text-xs max-w-sm"
                  />
                ) : (
                  <div className="font-medium text-foreground">{department}</div>
                )}
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-1">Availability Status</span>
                {editing ? (
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full max-w-sm px-2.5 py-1.5 rounded-lg bg-muted/30 border border-border/80 text-xs text-foreground"
                  >
                    <option value="available">Available (Accepting Consultations)</option>
                    <option value="busy">Busy (In Surgical Theater / Catheterization)</option>
                    <option value="offline">Offline / Out of Clinic</option>
                  </select>
                ) : (
                  <div className="font-medium text-foreground capitalize">{availability}</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/60">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" />
                Board Certifications &amp; Accreditations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5">
              {[
                'MBBS — All India Institute of Medical Sciences (AIIMS)',
                'MD in General Medicine — Post Graduate Institute of Medical Education (PGIMER)',
                'DM in Cardiology — National Board of Examinations (DNB)',
                'Fellowship in Interventional Cardiology & Hemodynamics (ACC/SCAI)',
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-muted/30 text-xs">
                  <Award className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span className="text-foreground">{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Professional Bio */}
        <Card className="glass-card border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Clinical Scope of Practice</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            {editing ? (
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 rounded-xl bg-muted/30 border border-border/80 text-xs text-foreground focus:outline-hidden focus:border-primary/50"
              />
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {bio}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
