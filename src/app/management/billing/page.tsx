'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CreditCard, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ManagementBillingPage() {
  return (
    <ManagementLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary" />
              Billing &amp; Insurance
            </h1>
            <p className="text-muted-foreground text-sm">
              Hospital billing, insurance claims, and payment tracking
            </p>
          </div>
          <Badge variant="outline" className="text-[10px] font-mono uppercase">
            Integration Pending
          </Badge>
        </div>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Billing Integration: Not Connected
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <CreditCard className="h-6 w-6" />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-base font-bold text-foreground">
                No Billing Transactions Yet
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Financial invoicing, reimbursement processing, and claims auditing require connecting your hospital&apos;s billing or ERP system.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted/20 border border-border max-w-lg mx-auto text-left text-xs space-y-2">
              <div className="font-semibold text-foreground flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-primary" />
                Operational Overview
              </div>
              <p className="text-muted-foreground leading-relaxed text-[11px]">
                Hospital administrators can review active physicians, registered patients, and assessment activity from the Management Overview.
              </p>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <Link href="/management/dashboard">
                <Button size="sm" className="h-8 text-xs font-semibold gap-1.5">
                  <span>Open Overview</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
