'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download, Eye, Clock, CheckCircle2, Loader2, XCircle, Brain, Activity, HeartPulse } from 'lucide-react';
import { generatePDF } from '@/lib/pdf';
import React from 'react';

const REPORTS = [
  { id: 'rpt-001', title: 'AI Risk Assessment Report', date: 'Jul 23, 2025', type: 'prediction', status: 'ready', size: '284 KB', doctor: 'Dr. Sarah Wilson', risk: 68, riskLevel: 'high' as const },
  { id: 'rpt-002', title: 'Cardiac Screening Summary', date: 'Apr 15, 2025', type: 'clinical', status: 'ready', size: '512 KB', doctor: 'Dr. Rajesh Kumar', risk: 42, riskLevel: 'medium' as const },
  { id: 'rpt-003', title: 'AI Risk Assessment Report', date: 'Jan 8, 2025', type: 'prediction', status: 'ready', size: '271 KB', doctor: 'Dr. Sarah Wilson', risk: 35, riskLevel: 'medium' as const },
  { id: 'rpt-004', title: 'Annual Health Summary', date: 'Oct 3, 2024', type: 'clinical', status: 'ready', size: '680 KB', doctor: 'Dr. Sarah Wilson', risk: 28, riskLevel: 'low' as const },
  { id: 'rpt-005', title: 'Baseline Risk Assessment', date: 'Jul 12, 2024', type: 'prediction', status: 'ready', size: '258 KB', doctor: 'Dr. Rajesh Kumar', risk: 22, riskLevel: 'low' as const },
  { id: 'rpt-006', title: 'Detailed SHAP Analysis Report', date: 'Jul 23, 2025', type: 'prediction', status: 'generating', size: '—', doctor: 'System', risk: 68, riskLevel: 'high' as const },
];

const riskBadge = (level: 'low'|'medium'|'high') =>
  level === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : level === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';

const typeIcon = (type: string) => type === 'prediction' ? Brain : type === 'clinical' ? Activity : HeartPulse;
const typeBg = (type: string) => type === 'prediction' ? 'bg-purple-500/10 text-purple-500' : 'bg-blue-500/10 text-blue-500';

export default function PatientReportsPage() {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

  const handleDownload = async (id: string, title: string) => {
    setDownloadingId(id);
    // In a real app this would download the specific report from the server.
    // Here we will just snapshot the whole page as a demo.
    await generatePDF('reports-dashboard-view', `${title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
    setDownloadingId(null);
  };

  return (
    <PatientLayout>
      <div id="reports-dashboard-view" className="max-w-4xl mx-auto space-y-6 bg-background rounded-xl p-2">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><FileText className="h-6 w-6 text-blue-500" /> My Reports</h1>
          <p className="text-muted-foreground">All generated AI prediction reports and clinical summaries</p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Reports', value: '6', icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'Prediction Reports', value: '4', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            { label: 'Clinical Summaries', value: '2', icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <div className="text-xl font-bold">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Report List */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base font-semibold">All Reports</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {REPORTS.map((rpt) => {
              const Icon = typeIcon(rpt.type);
              return (
                <div key={rpt.id} className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 border border-border/50 flex-wrap">
                  <div className={`h-11 w-11 rounded-xl ${typeBg(rpt.type)} flex items-center justify-center shrink-0`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{rpt.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap mt-0.5">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{rpt.date}</span>
                      <span>·</span>
                      <span>By {rpt.doctor}</span>
                      <span>·</span>
                      <span>{rpt.size}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <Badge className={`text-xs border ${riskBadge(rpt.riskLevel)}`}>Risk: {rpt.risk}%</Badge>
                    {rpt.status === 'ready' ? (
                      <>
                        <Button variant="outline" size="sm" className="text-xs rounded-full h-8">
                          <Eye className="mr-1.5 h-3.5 w-3.5" />View
                        </Button>
                        <Button size="sm" onClick={() => handleDownload(rpt.id, rpt.title)} disabled={downloadingId === rpt.id} className="text-xs rounded-full h-8">
                          {downloadingId === rpt.id ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Download className="mr-1.5 h-3.5 w-3.5" />}
                          {downloadingId === rpt.id ? 'Saving...' : 'Download'}
                        </Button>
                      </>
                    ) : rpt.status === 'generating' ? (
                      <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 gap-1.5">
                        <Loader2 className="h-3 w-3 animate-spin" />Generating...
                      </Badge>
                    ) : (
                      <Badge className="bg-red-500/10 text-red-500 border-red-500/20 gap-1.5">
                        <XCircle className="h-3 w-3" />Failed
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </PatientLayout>
  );
}
