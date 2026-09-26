'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { HeartPulse, Mail, CheckCircle2, Shield, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/lib/constants';

export default function ForgotPasswordPage() {
  const [sent, setSent] = React.useState(false);
  const [email, setEmail] = React.useState('');

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Institutional Brandmark */}
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="inline-flex items-center gap-2 mb-4 group">
            <span className="h-8 w-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-mono font-bold text-sm tracking-tight">
              C+
            </span>
            <div className="text-left">
              <span className="font-semibold tracking-tight text-foreground text-sm block">CardioAI</span>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest block -mt-1">
                Clinical Platform
              </span>
            </div>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Account Recovery
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Enter your institutional email to generate a cryptographic password reset token
          </p>
        </div>

        {/* Form Container */}
        <div className="border border-border bg-card rounded-lg p-6 sm:p-8 shadow-xs">
          {sent ? (
            <div className="text-center py-4 space-y-4">
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Recovery Dispatch Initiated</h2>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  If an account exists for <span className="font-mono text-foreground font-medium">{email}</span>, a secure one-time password reset link has been dispatched.
                </p>
              </div>

              <div className="pt-4">
                <Link href={ROUTES.LOGIN} className="w-full block">
                  <Button variant="outline" className="w-full h-10 text-xs font-mono uppercase tracking-wider">
                    <ArrowLeft className="h-3.5 w-3.5 mr-2" /> Return to Authentication
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">Institutional Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="email" 
                    placeholder="physician@cardio.ai" 
                    className="pl-9 h-10 text-sm font-mono" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    required 
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-10 text-xs font-mono uppercase tracking-wider font-semibold">
                Dispatch Reset Token
              </Button>

              <div className="pt-2 text-center">
                <Link href={ROUTES.LOGIN} className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors">
                  <ArrowLeft className="h-3 w-3" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>

        {/* Security Notice */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground font-mono">
          <Shield className="h-3.5 w-3.5 text-primary" />
          <span>ZERO TELEMETRY // 256-BIT ENCRYPTION</span>
        </div>
      </div>
    </div>
  );
}
