'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Phone, AlertCircle, CheckCircle2, ArrowRight, X, ShieldAlert, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth-context';
import { ROUTES } from '@/lib/constants';

interface SocialAuthProps {
  mode?: 'login' | 'register';
}

export function SocialAuth({ mode = 'login' }: SocialAuthProps) {
  const router = useRouter();
  const { refreshUser } = useAuth();

  // Dialog & notice states
  const [unavailableProvider, setUnavailableProvider] = React.useState<'apple' | 'facebook' | null>(null);
  const [showGoogleModal, setShowGoogleModal] = React.useState(false);
  const [showPhoneModal, setShowPhoneModal] = React.useState(false);

  // Google OAuth State
  const [googleName, setGoogleName] = React.useState('');
  const [googleEmail, setGoogleEmail] = React.useState('');
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);
  const [isGoogleOAuthLoading, setIsGoogleOAuthLoading] = React.useState(false);
  const [googleError, setGoogleError] = React.useState<string | null>(null);
  const [googleOAuthConfig, setGoogleOAuthConfig] = React.useState<{
    configured: boolean;
    redirectUri?: string;
  } | null>(null);

  // Phone Modal State
  const [phone, setPhone] = React.useState('');
  const [phoneName, setPhoneName] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [phoneStep, setPhoneStep] = React.useState<'input' | 'verify'>('input');
  const [isPhoneLoading, setIsPhoneLoading] = React.useState(false);
  const [phoneError, setPhoneError] = React.useState<string | null>(null);
  const [phoneHint, setPhoneHint] = React.useState<string | null>(null);

  // Apple handler
  const handleAppleClick = () => {
    setUnavailableProvider('apple');
  };

  // Facebook handler
  const handleFacebookClick = () => {
    setUnavailableProvider('facebook');
  };

  // Initiate Google OAuth 2.0
  const handleGoogleClick = async () => {
    setIsGoogleOAuthLoading(true);
    setGoogleError(null);
    try {
      const res = await fetch('/api/auth/google/url');
      const data = await res.json();

      if (data.configured && data.url) {
        // Redirect directly to official Google OAuth 2.0 authorization screen
        window.location.href = data.url;
        return;
      }

      // If credentials not configured in .env.local yet, show informative setup modal
      setGoogleOAuthConfig({
        configured: false,
        redirectUri: data.redirectUri || `${window.location.origin}/api/auth/google/callback`,
      });
      setShowGoogleModal(true);
    } catch (err) {
      console.error('Failed to initiate Google OAuth:', err);
      setShowGoogleModal(true);
    } finally {
      setIsGoogleOAuthLoading(false);
    }
  };

  // Execute Google Authentication (Sandbox / Direct API fallback)
  const handleGoogleSubmit = async (selectedEmail?: string, selectedName?: string) => {
    const emailToUse = selectedEmail || googleEmail;
    const nameToUse = selectedName || googleName;

    if (!emailToUse || !nameToUse) {
      setGoogleError('Please provide your name and Google account email.');
      return;
    }

    setIsGoogleLoading(true);
    setGoogleError(null);

    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailToUse,
          name: nameToUse,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(nameToUse)}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google authentication failed.');
      }

      await refreshUser();
      setShowGoogleModal(false);

      if (data.needsOnboarding) {
        window.location.href = '/patient/onboarding';
      } else {
        window.location.href = ROUTES.PATIENT_DASHBOARD;
      }
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : 'Google authentication failed.');
      setIsGoogleLoading(false);
    }
  };

  // Send Phone OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || phone.length < 7) {
      setPhoneError('Please enter a valid mobile phone number.');
      return;
    }

    setIsPhoneLoading(true);
    setPhoneError(null);

    try {
      const res = await fetch('/api/auth/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone.trim(), action: 'send_otp' }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to dispatch verification code.');
      }

      setPhoneStep('verify');
      setPhoneHint(data.hint || 'Enter the 6-digit code sent to your phone (Demo: 123456)');
      setOtp('123456'); // Pre-fill standard demo code for convenience
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setIsPhoneLoading(false);
    }
  };

  // Verify Phone OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim() || otp.length !== 6) {
      setPhoneError('Please enter the 6-digit verification code.');
      return;
    }

    setIsPhoneLoading(true);
    setPhoneError(null);

    try {
      const res = await fetch('/api/auth/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone.trim(),
          otp: otp.trim(),
          name: phoneName.trim() || undefined,
          action: 'verify_otp',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verification failed. Please check the code.');
      }

      await refreshUser();
      setShowPhoneModal(false);

      if (data.needsOnboarding) {
        window.location.href = '/patient/onboarding';
      } else {
        window.location.href = ROUTES.PATIENT_DASHBOARD;
      }
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : 'Phone authentication failed.');
      setIsPhoneLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Divider */}
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-wider">
          <span className="bg-card px-3 text-muted-foreground">
            Or {mode === 'register' ? 'sign up' : 'continue'} with
          </span>
        </div>
      </div>

      {/* Unavailable Notice Banner (Apple / Facebook) */}
      {unavailableProvider && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs flex items-start justify-between gap-3 animate-in fade-in-50">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">
                Login with {unavailableProvider === 'apple' ? 'Apple' : 'Facebook'} is not available as of now.
              </span>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Please continue using <strong>Google</strong>, <strong>Phone Number</strong>, or your email credentials.
              </p>
            </div>
          </div>
          <button
            onClick={() => setUnavailableProvider(null)}
            className="text-muted-foreground hover:text-foreground p-1 transition-colors"
            aria-label="Dismiss alert"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Social Provider Buttons Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Google Button */}
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={isGoogleOAuthLoading}
          className="h-10 px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium text-foreground transition-all flex items-center justify-center gap-2 shadow-2xs active:scale-[0.98] disabled:opacity-60 cursor-pointer"
        >
          {isGoogleOAuthLoading ? (
            <span className="h-3.5 w-3.5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          ) : (
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          <span>Google</span>
        </button>

        {/* Apple Button */}
        <button
          type="button"
          onClick={handleAppleClick}
          className="h-10 px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium text-foreground transition-all flex items-center justify-center gap-2 shadow-2xs active:scale-[0.98]"
        >
          <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.74 1.04-1.77.92-2.81-.92.04-2.02.62-2.66 1.36-.57.65-1.07 1.7-1.03 2.72 1.05.08 2.16-.53 2.77-1.27z" />
          </svg>
          <span>Apple</span>
        </button>

        {/* Facebook Button */}
        <button
          type="button"
          onClick={handleFacebookClick}
          className="h-10 px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium text-foreground transition-all flex items-center justify-center gap-2 shadow-2xs active:scale-[0.98]"
        >
          <svg className="h-4 w-4 shrink-0 fill-[#1877F2]" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          <span>Facebook</span>
        </button>

        {/* Phone Button */}
        <button
          type="button"
          onClick={() => {
            setPhoneError(null);
            setPhoneStep('input');
            setShowPhoneModal(true);
          }}
          className="h-10 px-3 rounded-xl border border-border/80 bg-background hover:bg-muted/60 text-xs font-medium text-foreground transition-all flex items-center justify-center gap-2 shadow-2xs active:scale-[0.98]"
        >
          <Phone className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Phone</span>
        </button>
      </div>

      {/* ============================================================
          GOOGLE AUTHENTICATION MODAL
      ============================================================ */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-xl p-6 relative">
            <button
              onClick={() => setShowGoogleModal(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Google Brand Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">Sign in with Google (OAuth 2.0)</h3>
                <p className="text-[11px] text-muted-foreground">Authenticate via Google Identity Services</p>
              </div>
            </div>

            {/* Google OAuth2 Notice when .env.local not configured */}
            {googleOAuthConfig && !googleOAuthConfig.configured && (
              <div className="mb-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-foreground space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400">
                  <Sparkles className="h-4 w-4" />
                  <span>Google Cloud OAuth 2.0 Setup</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  To connect live Google accounts, add your OAuth 2.0 Client credentials to <code>.env.local</code>:
                </p>
                <div className="p-2 rounded-lg bg-background/80 font-mono text-[10px] text-muted-foreground space-y-0.5 border border-border">
                  <div>GOOGLE_CLIENT_ID=&quot;your-id.apps.googleusercontent.com&quot;</div>
                  <div>GOOGLE_CLIENT_SECRET=&quot;your-secret&quot;</div>
                </div>
                <div className="text-[10px] text-muted-foreground pt-0.5">
                  Authorized redirect URI: <span className="font-mono text-foreground font-medium select-all">{googleOAuthConfig.redirectUri || 'http://localhost:3000/api/auth/google/callback'}</span>
                </div>
              </div>
            )}

            {googleError && (
              <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{googleError}</span>
              </div>
            )}

            {/* Quick Demo Google Accounts */}
            <div className="space-y-2 mb-4">
              <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                {googleOAuthConfig && !googleOAuthConfig.configured
                  ? 'Or test immediately with a simulated Google profile:'
                  : 'Select Google Profile:'}
              </span>
              <button
                type="button"
                onClick={() => handleGoogleSubmit('johndoe.cardio@gmail.com', 'Johnathan Doe')}
                disabled={isGoogleLoading}
                className="w-full p-2.5 rounded-xl border border-border/80 bg-muted/30 hover:bg-muted/70 text-left transition-all flex items-center gap-3 text-xs"
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                  JD
                </div>
                <div className="truncate">
                  <div className="font-medium text-foreground">Johnathan Doe</div>
                  <div className="text-[11px] text-muted-foreground">johndoe.cardio@gmail.com</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleGoogleSubmit('sarah.wilson.md@gmail.com', 'Dr. Sarah Wilson')}
                disabled={isGoogleLoading}
                className="w-full p-2.5 rounded-xl border border-border/80 bg-muted/30 hover:bg-muted/70 text-left transition-all flex items-center gap-3 text-xs"
              >
                <div className="h-8 w-8 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                  SW
                </div>
                <div className="truncate">
                  <div className="font-medium text-foreground">Dr. Sarah Wilson</div>
                  <div className="text-[11px] text-muted-foreground">sarah.wilson.md@gmail.com</div>
                </div>
              </button>
            </div>

            {/* Or custom Google account input */}
            <div className="pt-2 border-t border-border/60">
              <span className="text-[11px] font-medium text-muted-foreground block mb-2">
                Or enter your Google credentials:
              </span>
              <div className="space-y-2.5">
                <div>
                  <Label htmlFor="google-name" className="text-[11px] font-medium text-muted-foreground">
                    Google Account Name
                  </Label>
                  <Input
                    id="google-name"
                    type="text"
                    placeholder="e.g. Alex Morgan"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    className="h-9 text-xs rounded-lg mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="google-email" className="text-[11px] font-medium text-muted-foreground">
                    Google Gmail Address
                  </Label>
                  <Input
                    id="google-email"
                    type="email"
                    placeholder="alex.morgan@gmail.com"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    className="h-9 text-xs rounded-lg mt-1"
                  />
                </div>
                <Button
                  type="button"
                  onClick={() => handleGoogleSubmit()}
                  disabled={isGoogleLoading}
                  className="w-full h-9 text-xs font-medium rounded-lg mt-2 bg-primary text-primary-foreground gap-1.5"
                >
                  {isGoogleLoading ? 'Authenticating with Google...' : 'Continue with this Google Account'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          PHONE AUTHENTICATION MODAL
      ============================================================ */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-xl p-6 relative">
            <button
              onClick={() => setShowPhoneModal(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">Sign in with Phone Number</h3>
                <p className="text-[11px] text-muted-foreground">
                  {phoneStep === 'input' ? 'We will send a 6-digit verification code' : `Verification code sent to ${phone}`}
                </p>
              </div>
            </div>

            {phoneError && (
              <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{phoneError}</span>
              </div>
            )}

            {phoneHint && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 font-mono">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{phoneHint}</span>
              </div>
            )}

            {phoneStep === 'input' ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <Label htmlFor="phone-name" className="text-xs font-medium text-foreground">
                    Your Name (Optional for existing accounts)
                  </Label>
                  <Input
                    id="phone-name"
                    type="text"
                    placeholder="e.g. Michael Jordan"
                    value={phoneName}
                    onChange={(e) => setPhoneName(e.target.value)}
                    className="h-10 text-xs rounded-xl mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="phone-number" className="text-xs font-medium text-foreground">
                    Mobile Phone Number <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="phone-number"
                    type="tel"
                    placeholder="+1 (555) 234-5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="h-10 text-xs rounded-xl font-mono mt-1"
                  />
                  <span className="text-[10px] text-muted-foreground block mt-1">
                    Include country code (e.g. +1 for US, +91 for India)
                  </span>
                </div>

                <Button
                  type="submit"
                  disabled={isPhoneLoading}
                  className="w-full h-10 text-xs font-medium rounded-xl bg-primary text-primary-foreground gap-1.5 mt-2"
                >
                  {isPhoneLoading ? 'Dispatching SMS...' : 'Send Verification Code'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="otp-code" className="text-xs font-medium text-foreground">
                      6-Digit Security Code
                    </Label>
                    <button
                      type="button"
                      onClick={() => setPhoneStep('input')}
                      className="text-[11px] text-primary hover:underline"
                    >
                      Change phone
                    </button>
                  </div>
                  <Input
                    id="otp-code"
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    className="h-11 text-center font-mono text-base tracking-widest rounded-xl mt-1"
                  />
                  <span className="text-[10px] text-muted-foreground block mt-1">
                    Standard sandbox verification code is <strong>123456</strong>
                  </span>
                </div>

                <Button
                  type="submit"
                  disabled={isPhoneLoading}
                  className="w-full h-10 text-xs font-medium rounded-xl bg-primary text-primary-foreground gap-1.5 mt-2"
                >
                  {isPhoneLoading ? 'Verifying Code...' : 'Verify & Launch Portal'}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
