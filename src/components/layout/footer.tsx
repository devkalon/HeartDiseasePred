'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HeartPulse, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { ROUTES } from '@/lib/constants';

export function Footer() {
  const pathname = usePathname();

  const isDashboard = pathname.includes('/dashboard') || 
                     pathname.includes('/patient') || 
                     pathname.includes('/doctor') || 
                     pathname.includes('/management') || 
                     pathname.includes('/admin');

  if (isDashboard) return null;

  return (
    <footer className="bg-card/70 border-t border-border/80 text-foreground pt-14 pb-8 overflow-hidden relative backdrop-blur-xl">
      {/* Background scanline gradient */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          
          {/* Institutional Brand Col */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link href={ROUTES.HOME} className="flex items-center gap-2.5 w-fit group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary border border-primary/30">
                <HeartPulse className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight font-sans">
                Cardio<span className="text-primary">AI</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-xs leading-relaxed max-w-sm">
              Clinical cardiovascular risk intelligence utilizing an 11-parameter Stacking Ensemble model and unified 12-lead ECG signal decomposition. Built for diagnostic rigor, transparency, and clinical utility.
            </p>
            <div className="flex flex-col gap-1.5 pt-2 text-[11px] font-mono text-muted-foreground">
              <span className="text-foreground font-semibold flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Department of Information Science & Engineering
              </span>
              <span>RV Institute of Technology & Management (RVITM)</span>
              <span>Bengaluru, Karnataka, India</span>
            </div>
          </div>

          {/* Platform Capabilities */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">Clinical Platform</h4>
            <div className="flex flex-col gap-2 text-xs">
              <Link href={ROUTES.PREDICTION} className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                Risk Calculator <ArrowUpRight className="h-3 w-3 opacity-60" />
              </Link>
              <Link href="/#telemetry-deck" className="text-muted-foreground hover:text-primary transition-colors">Interactive Telemetry</Link>
              <Link href="/#models" className="text-muted-foreground hover:text-primary transition-colors">Stacking Architecture</Link>
              <Link href="/#datasets" className="text-muted-foreground hover:text-primary transition-colors">5-Dataset Cohort</Link>
              <Link href={ROUTES.TECHNOLOGY} className="text-muted-foreground hover:text-primary transition-colors">System Architecture</Link>
            </div>
          </div>

          {/* Diagnostic Dashboards */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">Role Portals</h4>
            <div className="flex flex-col gap-2 text-xs">
              <Link href={ROUTES.LOGIN} className="text-muted-foreground hover:text-primary transition-colors">Patient Health Hub</Link>
              <Link href={ROUTES.LOGIN} className="text-muted-foreground hover:text-primary transition-colors">Cardiologist Console</Link>
              <Link href={ROUTES.LOGIN} className="text-muted-foreground hover:text-primary transition-colors">Hospital Management</Link>
              <Link href={ROUTES.LOGIN} className="text-muted-foreground hover:text-primary transition-colors">Administrative Core</Link>
              <Link href={ROUTES.REGISTER} className="text-muted-foreground hover:text-primary transition-colors">New Account Onboarding</Link>
            </div>
          </div>

          {/* Institutional & Research */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">Research & Ethics</h4>
            <div className="flex flex-col gap-2 text-xs">
              <Link href={ROUTES.ABOUT} className="text-muted-foreground hover:text-primary transition-colors">Clinical Background</Link>
              <Link href={ROUTES.RESEARCH} className="text-muted-foreground hover:text-primary transition-colors">Academic Validation</Link>
              <Link href={ROUTES.EDUCATION} className="text-muted-foreground hover:text-primary transition-colors">Physiology Guides</Link>
              <Link href={ROUTES.CONTACT} className="text-muted-foreground hover:text-primary transition-colors">Cardiology Inquiries</Link>
            </div>
          </div>

        </div>

        {/* Medical Regulatory Notice Ribbon */}
        <div className="p-4 rounded-xl bg-muted/40 border border-border/70 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs text-muted-foreground">
          <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-relaxed text-[11px]">
            <strong className="text-foreground">Clinical Diagnostic Notice:</strong> CardioAI is an academic research platform developed to assist clinical triage and educational risk assessment. Predictions generated by the stacking ensemble model do not constitute formal medical diagnoses and must be evaluated by licensed medical professionals.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-border/60 gap-4 text-[11px] font-mono text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
            <span>CARDIOAI v2.0.0-PROD</span>
            <span className="text-border">•</span>
            <span>RVITM RESEARCH FOUNDATION</span>
          </div>
          <div className="flex items-center gap-5">
            <span>ISO/IEEE 11073 ALIGNED</span>
            <span>ZERO CLIENT TELEMETRY LOGS</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
