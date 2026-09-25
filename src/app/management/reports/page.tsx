'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download, Eye, Clock, Activity, Building2 } from 'lucide-react';

const REPORTS = [
  { id: 'rep-01', title: 'Monthly Department Performance', date: 'Jul 01, 2025', dept: 'All', type: 'financial', size: '1.2 MB' },
  { id: 'rep-02', title: 'Cardiology AI Risk Summary', date: 'Jul 24, 2025', dept: 'Cardiology', type: 'clinical', size: '3.4 MB' },
  { id: 'rep-03', title: 'ICU Capacity and Resource Utilization', date: 'Jul 22, 2025', dept: 'ICU', type: 'operational', size: '850 KB' },
  { id: 'rep-04', title: 'Annual Healthcare Outcomes', date: 'Jan 01, 2025', dept: 'All', type: 'clinical', size: '5.6 MB' },
  { id: 'rep-05', title: 'Weekly Staffing & Shift Report', date: 'Jul 20, 2025', dept: 'Administration', type: 'operational', size: '420 KB' },
];

const typeBg = (t: string) => t === 'financial' ? 'bg-green-500/10 text-green-500 border-green-500/20' : t === 'clinical' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20';
const TypeIcon = ({ t }: { t: string }) => t === 'financial' ? <FileText className="h-4 w-4" /> : t === 'clinical' ? <Activity className="h-4 w-4" /> : <Building2 className="h-4 w-4" />;

export default function ManagementReportsPage() {
  return (
    <ManagementLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><FileText className="h-6 w-6 text-purple-500" />Hospital Reports</h1>
            <p className="text-muted-foreground">Operational, financial, and clinical summary reports</p>
          </div>
          <Button className="rounded-full shadow-md">Generate Report</Button>
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base font-semibold">Generated Reports Archive</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {REPORTS.map(rpt => (
              <div key={rpt.id} className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 border border-border/50 flex-wrap">
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${typeBg(rpt.type)}`}>
                  <TypeIcon t={rpt.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{rpt.title}</div>
                  <div className="text-xs text-muted-foreground flex gap-2 mt-0.5 flex-wrap">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{rpt.date}</span>
                    <span>·</span>
                    <span>Dept: {rpt.dept}</span>
                    <span>·</span>
                    <span>{rpt.size}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge className={`text-xs border capitalize ${typeBg(rpt.type)}`}>{rpt.type}</Badge>
                  <Button variant="outline" size="sm" className="text-xs rounded-full h-8"><Eye className="mr-1.5 h-3.5 w-3.5" />View</Button>
                  <Button size="sm" className="text-xs rounded-full h-8"><Download className="mr-1.5 h-3.5 w-3.5" />PDF</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
