'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';

export default function ManagementInventoryPage() {
  return (
    <ManagementLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Inventory</h1>
            <p className="text-muted-foreground">Manage medical supplies and equipment</p>
          </div>
          <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">Coming Soon</Badge>
        </div>
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" /> Inventory Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Package className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Inventory tracking not yet implemented</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                This page will track medical equipment, medications, and supplies with stock level alerts and reorder management. Implementation is pending backend integration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
