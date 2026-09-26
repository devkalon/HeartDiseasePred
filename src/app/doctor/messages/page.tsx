'use client';

import React from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, ShieldCheck, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DoctorMessagesPage() {
  return (
    <DoctorLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            Clinical Communications Gateway
          </h1>
          <p className="text-muted-foreground text-sm">
            Secure, HIPAA-compliant physician-to-physician and patient triage messaging channel
          </p>
        </div>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="border-b border-border/70 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">
                  Module Status: Standby &bull; Awaiting Institutional FHIR Gateway Integration
                </CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono uppercase">
                Phase 4 Deployment
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-8 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-base font-bold text-foreground">
                No Simulated Chat Threads Active
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                In compliance with clinical data privacy protocols, CardioAI does not simulate or fabricate patient conversations. Live bidirectional messaging requires an authorized FHIR-compliant hospital communication adapter.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted/20 border border-border max-w-lg mx-auto text-left text-xs space-y-2">
              <div className="font-semibold text-foreground flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-primary" />
                Active Clinical Protocol
              </div>
              <p className="text-muted-foreground leading-relaxed text-[11px]">
                To review patient risk evaluations or coordinate treatment with attending cardiologists, please utilize verified clinical assessments, diagnostic dossiers, and scheduled consultations.
              </p>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <Link href="/doctor/patients">
                <Button variant="outline" size="sm" className="h-8 text-xs">
                  Inspect Patient Roster
                </Button>
              </Link>
              <Link href="/prediction">
                <Button size="sm" className="h-8 text-xs font-semibold gap-1.5">
                  <span>Launch Assessment</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
