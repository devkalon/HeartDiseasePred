'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Activity, ArrowRight, User, Calendar, Phone, MapPin, Heart,
  ShieldCheck, AlertCircle, Sparkles, Scale, Stethoscope, Droplet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { ROUTES } from '@/lib/constants';

const COMMON_CONDITIONS = [
  'Hypertension (High Blood Pressure)',
  'Type 2 Diabetes',
  'Dyslipidemia (High Cholesterol)',
  'Family History of Early CAD',
  'Previous Heart Surgery / Stent',
  'Asthma / Respiratory Condition',
  'Tobacco / Nicotine Use',
  'None / No Known Conditions',
];

export default function PatientOnboardingPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [isLoadingProfile, setIsLoadingProfile] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Form State
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [dateOfBirth, setDateOfBirth] = React.useState('');
  const [age, setAge] = React.useState<number | ''>('');
  const [gender, setGender] = React.useState('male');
  const [bloodGroup, setBloodGroup] = React.useState('O+');
  const [height, setHeight] = React.useState<number | ''>('');
  const [weight, setWeight] = React.useState<number | ''>('');
  const [address, setAddress] = React.useState('');
  const [city, setCity] = React.useState('');
  const [emergencyContact, setEmergencyContact] = React.useState('');
  const [emergencyPhone, setEmergencyPhone] = React.useState('');
  const [selectedConditions, setSelectedConditions] = React.useState<string[]>([]);

  // Calculate age dynamically when Date of Birth changes
  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDateOfBirth(val);
    if (!val) {
      setAge('');
      return;
    }
    const dob = new Date(val);
    const today = new Date();
    let calculatedAge = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      calculatedAge--;
    }
    if (calculatedAge >= 0 && calculatedAge <= 125) {
      setAge(calculatedAge);
    }
  };

  // Compute BMI dynamically
  const bmiInfo = React.useMemo(() => {
    if (typeof height === 'number' && typeof weight === 'number' && height > 50 && weight > 20) {
      const heightM = height / 100;
      const bmi = parseFloat((weight / (heightM * heightM)).toFixed(1));
      let category = 'Normal Weight';
      let color = 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
      if (bmi < 18.5) {
        category = 'Underweight';
        color = 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5';
      } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        color = 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5';
      } else if (bmi >= 30) {
        category = 'Obesity (Elevated ASCVD Risk)';
        color = 'text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/5';
      }
      return { bmi, category, color };
    }
    return null;
  }, [height, weight]);

  const toggleCondition = (cond: string) => {
    if (cond.includes('None')) {
      setSelectedConditions(['None / No Known Conditions']);
      return;
    }
    setSelectedConditions((prev) => {
      const filtered = prev.filter((c) => !c.includes('None'));
      if (filtered.includes(cond)) {
        return filtered.filter((c) => c !== cond);
      }
      return [...filtered, cond];
    });
  };

  // Pre-fetch initial name and email from database / session
  React.useEffect(() => {
    async function loadInitial() {
      try {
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
            if (p.age) setAge(p.age);
            if (p.gender) setGender(p.gender.toLowerCase());
            if (p.bloodGroup) setBloodGroup(p.bloodGroup);
            if (p.height) setHeight(p.height);
            if (p.weight) setWeight(p.weight);
            if (p.address) setAddress(p.address);
            if (p.city) setCity(p.city);
            if (p.emergencyContact) setEmergencyContact(p.emergencyContact);
            if (p.emergencyPhone) setEmergencyPhone(p.emergencyPhone);
            if (p.dateOfBirth) {
              const d = new Date(p.dateOfBirth);
              if (!isNaN(d.getTime())) {
                setDateOfBirth(d.toISOString().split('T')[0]);
              }
            }
          }
        }
      } catch (err) {
        console.error('Failed to load initial profile data:', err);
      } finally {
        setIsLoadingProfile(false);
      }
    }
    loadInitial();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!name.trim()) {
      setError('Full legal name is required.');
      setIsSubmitting(false);
      return;
    }

    if (!age || age < 1 || age > 125) {
      setError('Please provide a valid date of birth or age.');
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim() || null,
        dateOfBirth: dateOfBirth || null,
        age: typeof age === 'number' ? age : null,
        gender,
        bloodGroup,
        height: typeof height === 'number' ? height : null,
        weight: typeof weight === 'number' ? weight : null,
        address: address.trim() || null,
        city: city.trim() || null,
        emergencyContact: emergencyContact.trim() || null,
        emergencyPhone: emergencyPhone.trim() || null,
        medicalHistory: selectedConditions.length > 0 ? selectedConditions.join(', ') : null,
      };

      const res = await fetch('/api/patient/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save clinical profile.');
      }

      await refreshUser();
      router.push(ROUTES.PATIENT_DASHBOARD);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating profile. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 md:py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Link href={ROUTES.HOME} className="inline-flex items-center gap-2.5 mb-2 group">
            <div className="h-10 w-10 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-md transition-transform group-hover:scale-105">
              <Activity className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">
              Cardio<span className="text-primary font-bold">AI</span>
            </span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-mono text-primary font-semibold">
            <Sparkles className="h-3.5 w-3.5" /> Initial Patient Onboarding
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Complete Your Clinical Profile
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Welcome to CardioAI. Please provide your basic clinical and demographic parameters to calibrate your cardiovascular risk models and establish your longitudinal health record.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Identity & Demographics */}
          <Card className="border-border bg-card shadow-xs rounded-2xl">
            <CardHeader className="py-4 px-6 border-b border-border/70 bg-muted/20">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                1. Patient Identity &amp; Demographics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs font-medium text-foreground">
                    Full Legal Name <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    required
                    className="h-10 text-xs rounded-xl"
                  />
                  <span className="text-[10px] text-muted-foreground block">
                    Fetched from your authentication account
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-medium text-foreground">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      className="h-10 text-xs rounded-xl bg-muted/60 text-muted-foreground cursor-not-allowed pr-20"
                    />
                    <Badge variant="outline" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono border-emerald-500/30 text-emerald-600 bg-emerald-500/10">
                      Verified
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="dob" className="text-xs font-medium text-foreground">
                    Date of Birth <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="dob"
                    type="date"
                    value={dateOfBirth}
                    onChange={handleDobChange}
                    required
                    className="h-10 text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="age" className="text-xs font-medium text-foreground">
                    Age (Years) <span className="text-primary">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="age"
                      type="number"
                      min={1}
                      max={125}
                      value={age}
                      onChange={(e) => setAge(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                      required
                      placeholder="e.g. 54"
                      className="h-10 text-xs rounded-xl font-mono"
                    />
                    {typeof age === 'number' && age > 0 && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground">
                        Yrs
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="gender" className="text-xs font-medium text-foreground">
                    Biological Sex <span className="text-primary">*</span>
                  </Label>
                  <select
                    id="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-border bg-background text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="bloodGroup" className="text-xs font-medium text-foreground flex items-center gap-1.5">
                    <Droplet className="h-3.5 w-3.5 text-rose-500" /> Blood Group
                  </Label>
                  <select
                    id="bloodGroup"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-border bg-background text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                  >
                    <option value="A+">A Positive (A+)</option>
                    <option value="A-">A Negative (A-)</option>
                    <option value="B+">B Positive (B+)</option>
                    <option value="B-">B Negative (B-)</option>
                    <option value="AB+">AB Positive (AB+)</option>
                    <option value="AB-">AB Negative (AB-)</option>
                    <option value="O+">O Positive (O+)</option>
                    <option value="O-">O Negative (O-)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs font-medium text-foreground flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" /> Contact Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="h-10 text-xs rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Physiological & Anthropometric Measurements */}
          <Card className="border-border bg-card shadow-xs rounded-2xl">
            <CardHeader className="py-4 px-6 border-b border-border/70 bg-muted/20">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Scale className="h-4 w-4 text-primary" />
                2. Anthropometric Measurements
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="height" className="text-xs font-medium text-foreground">
                    Height (cm)
                  </Label>
                  <div className="relative">
                    <Input
                      id="height"
                      type="number"
                      min={50}
                      max={260}
                      value={height}
                      onChange={(e) => setHeight(e.target.value === '' ? '' : parseFloat(e.target.value))}
                      placeholder="e.g. 175"
                      className="h-10 text-xs rounded-xl font-mono"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground">
                      cm
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="weight" className="text-xs font-medium text-foreground">
                    Weight (kg)
                  </Label>
                  <div className="relative">
                    <Input
                      id="weight"
                      type="number"
                      min={20}
                      max={400}
                      value={weight}
                      onChange={(e) => setWeight(e.target.value === '' ? '' : parseFloat(e.target.value))}
                      placeholder="e.g. 74"
                      className="h-10 text-xs rounded-xl font-mono"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground">
                      kg
                    </span>
                  </div>
                </div>
              </div>

              {bmiInfo && (
                <div className="p-3.5 rounded-xl border border-border bg-muted/30 flex items-center justify-between gap-4">
                  <div className="text-xs">
                    <span className="text-muted-foreground font-mono">Calculated Body Mass Index (BMI):</span>
                    <span className="font-bold text-foreground font-mono ml-2 text-sm">
                      {bmiInfo.bmi} kg/m&sup2;
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${bmiInfo.color}`}>
                    {bmiInfo.category}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section 3: Residential & Emergency Contact */}
          <Card className="border-border bg-card shadow-xs rounded-2xl">
            <CardHeader className="py-4 px-6 border-b border-border/70 bg-muted/20">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                3. Address &amp; Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="address" className="text-xs font-medium text-foreground">
                    Street Address
                  </Label>
                  <Input
                    id="address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 452 Lexington Avenue"
                    className="h-10 text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="city" className="text-xs font-medium text-foreground">
                    City / Region
                  </Label>
                  <Input
                    id="city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. New York, NY"
                    className="h-10 text-xs rounded-xl"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyContact" className="text-xs font-medium text-foreground">
                    Emergency Contact Name
                  </Label>
                  <Input
                    id="emergencyContact"
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="e.g. Jane Doe (Spouse)"
                    className="h-10 text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="emergencyPhone" className="text-xs font-medium text-foreground">
                    Emergency Contact Phone
                  </Label>
                  <Input
                    id="emergencyPhone"
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="+1 (555) 999-1122"
                    className="h-10 text-xs rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Pre-Existing Cardiovascular History */}
          <Card className="border-border bg-card shadow-xs rounded-2xl">
            <CardHeader className="py-4 px-6 border-b border-border/70 bg-muted/20">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Heart className="h-4 w-4 text-primary" />
                4. Pre-Existing Cardiovascular Risk Factors
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-xs text-muted-foreground">
                Select any diagnosed conditions or historical risk factors that apply to you:
              </p>
              <div className="flex flex-wrap gap-2">
                {COMMON_CONDITIONS.map((cond) => {
                  const isSelected = selectedConditions.includes(cond);
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => toggleCondition(cond)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/10 text-primary font-semibold shadow-2xs'
                          : 'border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}
                      {cond}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Submit Action */}
          <div className="p-6 rounded-2xl border border-border bg-card shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>All clinical parameters are encrypted and stored in HIPAA-compliant tables.</span>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto h-11 px-8 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-background border-t-transparent animate-spin" />
                  <span>Saving Profile...</span>
                </>
              ) : (
                <>
                  <span>Save Profile &amp; Launch Health Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
