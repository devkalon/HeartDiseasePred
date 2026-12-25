'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity, ArrowRight, Mail, Lock, User, ShieldCheck,
  CheckCircle2, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/lib/constants';
import { SocialAuth } from '@/components/auth/social-auth';

export default function RegisterPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState('patient');
  const [error, setError] = React.useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      if (data.needsOnboarding) {
        window.location.href = '/patient/onboarding';
      } else {
        window.location.href = ROUTES.PATIENT_DASHBOARD;
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 md:py-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto w-full">
        {/* Main Elevated Apple Card */}
        <div className="bg-card rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="grid lg:grid-cols-12 items-stretch">
            
            {/* Left Column: Clinical Benefits Overview */}
            <div className="lg:col-span-5 p-8 sm:p-10 bg-muted/40 border-b lg:border-b-0 lg:border-r border-border/70 flex flex-col justify-between">
              <div>
                <Link href={ROUTES.HOME} className="inline-flex items-center gap-2.5 mb-10 group">
                  <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-lg tracking-tight text-foreground">
                      Cardio<span className="text-primary font-bold">AI</span>
                    </span>
                    <span className="text-[11px] text-muted-foreground -mt-0.5">
                      Account Provisioning
                    </span>
                  </div>
                </Link>

                <div className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                    Clinical Account Onboarding
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Create a secure identity to record longitudinal cardiovascular parameters, evaluate prediction ensembles, or collaborate with consulting cardiologists.
                  </p>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-foreground">Immediate Telemetry Access</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Access your personalized risk trajectory, ECG interpretation, and AI assistant.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-foreground">Encrypted Clinical Records</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        All biomarker entries are protected with hospital-grade cryptographic standards.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between">
                <span>Enterprise v2.4</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">HIPAA Concordant</span>
              </div>
            </div>

            {/* Right Column: Registration Form */}
            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    Create Account
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Fill in your credentials to provision your portal access.
                  </p>
                </div>

                {error && (
                  <div className="mb-5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{error}</span>
                  </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-xs font-medium text-foreground">
                      Full Legal Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Dr. Jordan Hayes or John Doe"
                        className="pl-10 h-10 rounded-xl bg-muted/30 border-border/80 text-xs focus:bg-background transition-all"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs font-medium text-foreground">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="name@cardioai.com"
                        className="pl-10 h-10 rounded-xl bg-muted/30 border-border/80 text-xs focus:bg-background transition-all"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-xs font-medium text-foreground">
                      Password (8+ characters)
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••••••"
                        className="pl-10 h-10 rounded-xl bg-muted/30 border-border/80 text-xs font-mono focus:bg-background transition-all"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="role" className="text-xs font-medium text-foreground">
                      Portal Account Role
                    </Label>
                    <select
                      id="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full h-10 rounded-xl border border-border/80 bg-muted/30 px-3 text-xs text-foreground focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="patient">Patient (Personal Health Record &amp; Assessment)</option>
                      <option value="doctor">Cardiologist (Attending Physician Console)</option>
                      <option value="management">Hospital Directorate (Administration &amp; Wards)</option>
                      <option value="admin">System Operations (Cluster &amp; AI Engineering)</option>
                    </select>
                    {role !== 'patient' && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1.5 leading-relaxed">
                        Notice: Self-service registration creates Patient credentials. Clinical staff and administration roles must be verified and provisioned by Hospital Administration.
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs transition-all active:scale-[0.99] gap-1.5"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <span className="h-3.5 w-3.5 rounded-full border-2 border-background border-t-transparent animate-spin" />
                          Provisioning account...
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          Register Account <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </Button>
                  </div>
                </form>

                <div className="mt-6">
                  <SocialAuth mode="register" />
                </div>
              </div>

              <p className="text-center text-xs text-muted-foreground mt-8">
                Already registered?{' '}
                <Link href={ROUTES.LOGIN} className="text-primary hover:underline font-medium">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
