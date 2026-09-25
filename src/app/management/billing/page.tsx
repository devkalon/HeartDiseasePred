'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CreditCard, TrendingUp, CheckCircle2, Clock, AlertTriangle, Download } from 'lucide-react';

const INVOICES = [
  { id: 'INV-2025-001', patient: 'John Doe', dept: 'Cardiology', amount: 12500, status: 'paid', date: 'Jul 23, 2025', due: 'Jul 30, 2025' },
  { id: 'INV-2025-002', patient: 'Emily Davis', dept: 'Cardiology', amount: 8200, status: 'pending', date: 'Jul 20, 2025', due: 'Jul 27, 2025' },
  { id: 'INV-2025-003', patient: 'James Wilson', dept: 'ICU', amount: 45000, status: 'pending', date: 'Jul 18, 2025', due: 'Jul 25, 2025' },
  { id: 'INV-2025-004', patient: 'Priya Kumar', dept: 'General', amount: 3500, status: 'paid', date: 'Jul 10, 2025', due: 'Jul 17, 2025' },
  { id: 'INV-2025-005', patient: 'Robert Chen', dept: 'Cardiology', amount: 7800, status: 'overdue', date: 'Jun 28, 2025', due: 'Jul 5, 2025' },
  { id: 'INV-2025-006', patient: 'Ahmed Hassan', dept: 'General', amount: 5200, status: 'paid', date: 'Jun 25, 2025', due: 'Jul 2, 2025' },
];

const statusStyle = (s: string) => s === 'paid' ? 'bg-green-500/10 text-green-500 border-green-500/20' : s === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20';
const StatusIcon = ({ s }: { s: string }) => s === 'paid' ? <CheckCircle2 className="h-3.5 w-3.5" /> : s === 'pending' ? <Clock className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />;

export default function ManagementBillingPage() {
  const total = INVOICES.reduce((a, b) => a + b.amount, 0);
  const paid = INVOICES.filter(i => i.status === 'paid').reduce((a, b) => a + b.amount, 0);
  const pending = INVOICES.filter(i => i.status === 'pending').reduce((a, b) => a + b.amount, 0);
  const overdue = INVOICES.filter(i => i.status === 'overdue').reduce((a, b) => a + b.amount, 0);

  return (
    <ManagementLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><CreditCard className="h-6 w-6 text-purple-500" />Billing</h1>
            <p className="text-muted-foreground">Hospital invoicing and revenue tracking</p>
          </div>
          <Button className="rounded-full shadow-md">Generate Invoice</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Billed', value: `₹${(total / 1000).toFixed(1)}K`, color: 'text-foreground' },
            { label: 'Collected', value: `₹${(paid / 1000).toFixed(1)}K`, color: 'text-green-500' },
            { label: 'Pending', value: `₹${(pending / 1000).toFixed(1)}K`, color: 'text-amber-500' },
            { label: 'Overdue', value: `₹${(overdue / 1000).toFixed(1)}K`, color: 'text-red-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Invoices</CardTitle>
            <Button variant="outline" size="sm" className="text-xs rounded-full"><Download className="mr-1 h-3.5 w-3.5" />Export CSV</Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  {['Invoice ID', 'Patient', 'Department', 'Amount', 'Date', 'Due', 'Status', ''].map(h => (
                    <th key={h} className="pb-3 text-left text-xs font-medium text-muted-foreground pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {INVOICES.map((inv, i) => (
                  <tr key={i} className="hover:bg-muted/30">
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{inv.id}</td>
                    <td className="py-3 pr-4 font-medium">{inv.patient}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{inv.dept}</td>
                    <td className="py-3 pr-4 font-bold">₹{inv.amount.toLocaleString()}</td>
                    <td className="py-3 pr-4 text-muted-foreground text-xs">{inv.date}</td>
                    <td className={`py-3 pr-4 text-xs font-medium ${inv.status === 'overdue' ? 'text-red-500' : 'text-muted-foreground'}`}>{inv.due}</td>
                    <td className="py-3 pr-4">
                      <Badge className={`text-xs border flex items-center gap-1 w-fit ${statusStyle(inv.status)}`}><StatusIcon s={inv.status} />{inv.status}</Badge>
                    </td>
                    <td className="py-3">
                      <Button variant="ghost" size="sm" className="text-xs h-7 rounded-full">View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
