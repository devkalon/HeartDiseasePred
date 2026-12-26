'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, ShieldCheck, ArrowUpRight, Lock } from 'lucide-react';
import { ROUTES } from '@/lib/constants';

export function Footer() {
  const pathname = usePathname();

  const isDashboard =
    ['/login', '/register', '/forgot-password'].includes(pathname) ||
    pathname.includes('/dashboard') ||
    pathname.includes('/patient') ||
    pathname.includes('/doctor') ||
    pathname.includes('/management') ||
    pathname.includes('/admin');

  if (isDashboard) return null;

  return (
    <footer className="bg-muted/30 border-t border-black/[0.05] dark:border-white/[0.08] text-foreground pt-14 pb-12 transition-colors">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        {/* Clinical Protocol Callout */}
        <div className="p-4 sm:p-5 rounded-2xl bg-card border border-black/[0.05] dark:border-white/[0.08] mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="h-3.5 w-3.5" />
            </div>
            <div>
              <span className="font-semibold text-foreground">Clinical Decision Support Notice:</span>{' '}
              <span className="text-muted-foreground leading-relaxed">
                CardioAI is a clinical decision support tool designed for cardiovascular risk assessment and medical research. Risk estimates and model insights do not replace an in-person evaluation by a licensed physician.
              </span>
            </div>
          </div>
        </div>

        {/* 4-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12 text-xs">
          {/* Institutional Col */}
          <div className="lg:col-span-2 flex flex-col gap-3.5">
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5 w-fit">
              <div className="h-7 w-7 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold">
                <Activity className="h-4 w-4" />
              </div>
              <span className="text-base font-semibold tracking-tight">
                Cardio<span className="text-primary font-bold">AI</span>
              </span>
            </Link>
            <p className="text-muted-foreground leading-relaxed max-w-sm">
              Cardiovascular risk assessment platform combining standard clinical health metrics, 12-lead ECG analysis, and clear risk explanations to support care teams and patients.
            </p>
            <div className="flex flex-col gap-0.5 text-[11px] text-muted-foreground pt-2">
              <span className="font-medium text-foreground">Department of Computer Science &amp; Engineering</span>
              <span>RV Institute of Technology &amp; Management</span>
              <span>Bengaluru, Karnataka, India</span>
            </div>
          </div>

          {/* Clinical Diagnostic Engine */}
          <div className="flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold text-foreground">
              Clinical Platform
            </h4>
            <div className="flex flex-col gap-2">
              <Link href={ROUTES.PREDICTION} className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                Risk Assessment <ArrowUpRight className="h-3 w-3 opacity-60" />
              </Link>
              <Link href="/#simulator" className="text-muted-foreground hover:text-foreground transition-colors">
                Risk Simulator
              </Link>
              <Link href="/#models" className="text-muted-foreground hover:text-foreground transition-colors">
                Model Accuracy
              </Link>
              <Link href={ROUTES.TECHNOLOGY} className="text-muted-foreground hover:text-foreground transition-colors">
                How It Works
              </Link>
            </div>
          </div>

          {/* Role Portals */}
          <div className="flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold text-foreground">
              Account Access
            </h4>
            <div className="flex flex-col gap-2">
              <Link href={ROUTES.LOGIN} className="text-muted-foreground hover:text-foreground transition-colors">
                Sign In
              </Link>
              <Link href={ROUTES.REGISTER} className="text-muted-foreground hover:text-foreground transition-colors">
                Create Patient Account
              </Link>
            </div>
          </div>

          {/* Research & Publications */}
          <div className="flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold text-foreground">
              Research &amp; Education
            </h4>
            <div className="flex flex-col gap-2">
              <Link href={ROUTES.RESEARCH} className="text-muted-foreground hover:text-foreground transition-colors">
                Research &amp; Datasets
              </Link>
              <Link href={ROUTES.ABOUT} className="text-muted-foreground hover:text-foreground transition-colors">
                About CardioAI
              </Link>
              <Link href={ROUTES.EDUCATION} className="text-muted-foreground hover:text-foreground transition-colors">
                Heart Health Guide
              </Link>
              <Link href={ROUTES.CONTACT} className="text-muted-foreground hover:text-foreground transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Metadata & Compliance Bar */}
        <div className="pt-6 border-t border-black/[0.05] dark:border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-foreground font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>CardioAI</span>
            </span>
            <span>&bull;</span>
            <span>RVITM Research Initiative</span>
            <span>&bull;</span>
            <span>Privacy-First Design</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Lock className="h-3 w-3 text-muted-foreground" />
              Encrypted Data Transfer
            </span>
            <span>&bull;</span>
            <span>&copy; {new Date().getFullYear()} CardioAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
