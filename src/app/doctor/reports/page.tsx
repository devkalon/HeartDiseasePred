'use client';

import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download, Eye, Clock, Loader2, Brain, Activity } from 'lucide-react';

const REPORTS = [
  { id: 'r1', patient: 'John Doe', title: 'AI Risk Assessment', date: 'Jul 23, 2025', type: 'prediction', status: 'ready', risk: 68, riskLevel: 'high' as const, size: '284 KB' },
  { id: 'r2', patient: 'Emily Davis', title: 'Cardiac Screening', date: 'Jul 20, 2025', type: 'clinical', status: 'ready', risk: 72, riskLevel: 'high' as const, size: '510 KB' },
  { id: 'r3', patient: 'James Wilson', title: 'AFib Risk Analysis', date: 'Jul 18, 2025', type: 'prediction', status: 'ready', risk: 81, riskLevel: 'high' as const, size: '302 KB' },
  { id: 'r4', patient: 'Robert Chen', title: 'Obesity Risk Profile', date: 'Jul 15, 2025', type: 'prediction', status: 'generating', risk: 38, riskLevel: 'medium' as const, size: '—' },
  { id: 'r5', patient: 'Priya Kumar', title: 'Annual Health Summary', date: 'Jul 10, 2025', type: 'clinical', status: 'ready', risk: 22, riskLevel: 'low' as const, size: '680 KB' },
  { id: 'r6', patient: 'Meena Sharma', title: 'Thyroid-Cardiac Report', date: 'Jul 8, 2025', type: 'prediction', status: 'ready', risk: 44, riskLevel: 'medium' as const, size: '290 KB' },
];

const riskBadge = (l: string) => l === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : l === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';

export default function DoctorReportsPage() {
  return (
    <DoctorLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><FileText className="h-6 w-6 text-green-500" />Patient Reports</h1>
            <p className="text-muted-foreground">All AI-generated and clinical reports across your patients</p>
          </div>
          <Button className="rounded-full shadow-md">Generate New Report</Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Reports', value: '6', color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'High Risk', value: '3', color: 'text-red-500', bg: 'bg-red-500/10' },
            { label: 'Generating', value: '1', color: 'text-amber-500', bg: 'bg-amber-500/10' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base font-semibold">All Reports</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {REPORTS.map(rpt => (
              <div key={rpt.id} className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 border border-border/50 flex-wrap">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${rpt.type === 'prediction' ? 'bg-purple-500/10 text-purple-500' : 'bg-blue-500/10 text-blue-500'}`}>
                  {rpt.type === 'prediction' ? <Brain className="h-5 w-5" /> : <Activity className="h-5 w-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{rpt.title}</div>
                  <div className="text-xs text-muted-foreground flex gap-2 mt-0.5">
                    <span>Patient: {rpt.patient}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{rpt.date}</span>
                    <span>·</span>
                    <span>{rpt.size}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Badge className={`text-xs border ${riskBadge(rpt.riskLevel)}`}>Risk: {rpt.risk}%</Badge>
                  {rpt.status === 'ready' ? (
                    <>
                      <Button variant="outline" size="sm" className="text-xs rounded-full h-7"><Eye className="mr-1 h-3.5 w-3.5" />View</Button>
                      <Button size="sm" className="text-xs rounded-full h-7"><Download className="mr-1 h-3.5 w-3.5" />Download</Button>
                    </>
                  ) : (
                    <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 gap-1.5"><Loader2 className="h-3 w-3 animate-spin" />Generating</Badge>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DoctorLayout>
  );
}
