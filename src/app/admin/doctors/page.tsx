'use client';

import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Stethoscope } from 'lucide-react';

export default function AdminDoctorsPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Doctors</h1>
            <p className="text-muted-foreground">Manage registered medical staff</p>
          </div>
          <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">Coming Soon</Badge>
        </div>
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" /> Doctor Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Stethoscope className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Doctor directory not yet implemented</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                This page will list all registered doctors, their specializations, assigned patients, and allow admin promotion/demotion. Implementation is pending backend integration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
