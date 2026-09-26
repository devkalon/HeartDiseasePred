'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Activity, ArrowRight, Mail, Lock, Eye, EyeOff, ShieldCheck,
  CheckCircle2, Users, Stethoscope, Building2, Cpu, AlertCircle, Sparkles, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES, DEMO_ACCOUNTS } from '@/lib/constants';
import { useAuth } from '@/lib/auth-context';

const ROLE_ROUTES: Record<string, string> = {
  patient: '/patient/dashboard',
  doctor: '/doctor/dashboard',
  management: '/management/dashboard',
  admin: '/admin/dashboard',
};

const ROLE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  patient: Users,
  doctor: Stethoscope,
  management: Building2,
  admin: Cpu,
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  patient: 'Personal Health Records',
  doctor: 'Cardiologist Console',
  management: 'Hospital Operations',
  admin: 'Clinical Intelligence',
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, refreshUser } = useAuth();
  const reason = searchParams.get('reason');

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [loadingDemo, setLoadingDemo] = React.useState('');
  const [error, setError] = React.useState('');

  // If already authenticated and not here due to explicit logout or timeout, redirect to dashboard
  React.useEffect(() => {
    if (isAuthenticated && user && !reason) {
      router.replace(ROLE_ROUTES[user.role] || '/patient/dashboard');
    }
  }, [isAuthenticated, user, reason, router]);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid credentials. Select a quick demo account below or check your entry.');
        setIsLoading(false);
        setLoadingDemo('');
        return;
      }

      await refreshUser();
      const role = data.user?.role || 'patient';
      router.push(ROLE_ROUTES[role] || ROLE_ROUTES['patient']);
    } catch {
      setError('Unable to reach authentication service. Please verify your connection.');
      setIsLoading(false);
      setLoadingDemo('');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string, role: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoadingDemo(role);
    await performLogin(demoEmail, demoPassword);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 md:py-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto w-full">
        {/* Main Elevated Apple-Style Surface */}
        <div className="bg-card rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="grid lg:grid-cols-12 items-stretch">
            
            {/* Left Brand & Clinical Assurance Column */}
            <div className="lg:col-span-5 p-8 sm:p-10 bg-muted/40 border-b lg:border-b-0 lg:border-r border-border/70 flex flex-col justify-between">
              <div>
                {/* Brandmark */}
                <Link href={ROUTES.HOME} className="inline-flex items-center gap-2.5 mb-10 group">
                  <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-lg tracking-tight text-foreground">
                      Cardio<span className="text-primary font-bold">AI</span>
                    </span>
                    <span className="text-[11px] text-muted-foreground -mt-0.5">
                      Clinical Intelligence
                    </span>
                  </div>
                </Link>

                <div className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                    Cardiovascular Decision Support
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    Secure institutional access for attending cardiologists, healthcare directors, clinical researchers, and registered patients.
                  </p>
                </div>

                {/* Refined Feature List */}
                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-foreground">HIPAA Concordant Privacy</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Encrypted in-transit session tokens and cryptographic access control.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-foreground">Multi-Center Ensemble ML</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Calibrated Stacking models benchmarked on cross-validated cohorts.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="h-5 w-5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-medium text-foreground">Explainable SHAP Insights</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Transparent feature attributions and risk trajectory visualizations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Discreet Institutional Footer */}
              <div className="pt-8 mt-8 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between">
                <span>Enterprise v2.4</span>
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Systems Nominal
                </span>
              </div>
            </div>

            {/* Right Interactive Sign-In Column */}
            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    Institutional Sign In
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Enter your authorized credentials to launch your clinical workstation.
                  </p>
                </div>

                {reason === 'inactivity_timeout' && (
                  <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">
                      Your session expired after 30 minutes of inactivity. Please sign in again.
                    </span>
                  </div>
                )}

                {error && (
                  <div className="mb-5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs font-medium text-foreground">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="physician@cardioai.com"
                        className="pl-10 h-10 rounded-xl bg-muted/30 border-border/80 text-xs focus:bg-background transition-all"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-xs font-medium text-foreground">
                        Password
                      </Label>
                      <Link
                        href="/forgot-password"
                        className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                      >
                        Reset password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        className="pl-10 pr-10 h-10 rounded-xl bg-muted/30 border-border/80 text-xs font-mono focus:bg-background transition-all"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      className="w-full h-10 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs transition-all active:scale-[0.99] gap-1.5"
                      disabled={isLoading}
                    >
                      {isLoading && !loadingDemo ? (
                        <span className="flex items-center gap-2">
                          <span className="h-3.5 w-3.5 rounded-full border-2 border-background border-t-transparent animate-spin" />
                          Authenticating...
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          Sign In <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </Button>
                  </div>
                </form>

                {/* Apple-Style Demo Access Grid */}
                <div className="mt-8 pt-6 border-t border-border/70">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-medium text-muted-foreground tracking-wide">
                      Instant Demo Workstations
                    </span>
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      Testing Credentials
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const RoleIcon = ROLE_ICONS[acc.role] || Activity;
                      const isTargetLoading = isLoading && loadingDemo === acc.role;
                      return (
                        <button
                          key={acc.role}
                          onClick={() => handleDemoLogin(acc.email, acc.password, acc.role)}
                          disabled={isLoading}
                          className="p-3 rounded-xl border border-border/80 bg-background hover:bg-muted/50 hover:border-primary/40 text-left transition-all flex flex-col justify-between disabled:opacity-60 group shadow-2xs"
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="font-medium text-xs text-foreground capitalize flex items-center gap-1.5">
                              <RoleIcon className="h-3.5 w-3.5 text-primary transition-transform group-hover:scale-110" />
                              {acc.role}
                            </span>
                            {isTargetLoading ? (
                              <span className="h-3 w-3 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                            ) : (
                              <span className="text-[10px] text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                Launch &rarr;
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-muted-foreground truncate w-full">
                            {ROLE_DESCRIPTIONS[acc.role] || acc.email}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <p className="text-center text-xs text-muted-foreground mt-8">
                New clinical user?{' '}
                <Link href={ROUTES.REGISTER} className="text-primary hover:underline font-medium">
                  Register clinical account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
