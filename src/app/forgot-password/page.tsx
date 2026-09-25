'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { HeartPulse, Mail, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/lib/constants';

export default function ForgotPasswordPage() {
  const [sent, setSent] = React.useState(false);
  const [email, setEmail] = React.useState('');

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden pt-16 pb-12">
      <div className="absolute inset-0 bg-background -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] -z-10" />
      <div className="container px-4 flex justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <Link href={ROUTES.HOME} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
              <HeartPulse className="h-8 w-8" />
            </Link>
            <h1 className="text-3xl font-bold">Reset Password</h1>
            <p className="text-muted-foreground mt-2 text-center">Enter your email and we&apos;ll send a reset link</p>
          </div>
          <div className="glass-card rounded-3xl p-8 border border-border/50 shadow-2xl">
            {sent ? (
              <div className="text-center">
                <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold mb-2">Reset Email Sent!</h2>
                <p className="text-muted-foreground mb-6">Check <strong>{email}</strong> for a link to reset your password.</p>
                <Link href={ROUTES.LOGIN}><Button className="rounded-full w-full">Back to Login</Button></Link>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-5">
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="email" placeholder="name@example.com" className="pl-10" value={email} onChange={e => setEmail(e.target.value)} required />
                  </div>
                </div>
                <Button type="submit" className="w-full rounded-full">Send Reset Link</Button>
                <p className="text-center text-sm text-muted-foreground">
                  Remember it? <Link href={ROUTES.LOGIN} className="text-primary hover:underline">Sign in</Link>
                </p>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
