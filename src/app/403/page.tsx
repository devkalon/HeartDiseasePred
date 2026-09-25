'use client';

import Link from 'next/link';
import { ShieldX, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * 403 Forbidden page — shown when an authenticated user navigates
 * to a route their role does not permit (H2).
 */
export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-red-500/5 rounded-full blur-[120px] -z-10" />

      <div className="text-center px-6 max-w-md">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-red-500/10 border border-red-500/20 mb-6 mx-auto">
          <ShieldX className="h-10 w-10 text-red-500" />
        </div>

        <h1 className="text-6xl font-bold mb-3 text-red-500">403</h1>
        <h2 className="text-2xl font-semibold mb-3">Access Denied</h2>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          You are signed in, but your account does not have permission to access this page.
          If you believe this is an error, contact your system administrator.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="outline" onClick={() => window.history.back()} className="rounded-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Go Back
          </Button>
          <Link href="/">
            <Button className="rounded-full gap-2">
              <Home className="h-4 w-4" /> Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
