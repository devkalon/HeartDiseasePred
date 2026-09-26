'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText, Download, Eye, Clock, Brain, Activity, Plus, Search,
  X, AlertTriangle, ShieldCheck, Printer, Stethoscope
} from 'lucide-react';
import { ROUTES } from '@/lib/constants';

interface DoctorReport {
  id: string;
  patient: string;
  patientEmail: string;
  title: string;
  date: string;
  createdAt: string;
  type: string;
  status: string;
  risk: number;
  riskLevel: string;
  biomarkers: {
    age: number;
    sex: string;
    cp: number;
    trestbps: number;
    chol: number;
    fbs: number;
    restecg: number;
    thalach: number;
    exang: number;
    oldpeak: number;
    slope: number;
    ca: number;
  };
}

const riskBadge = (l: string) =>
  l === 'critical' || l === 'high'
    ? 'bg-red-500/10 text-red-500 border-red-500/20'
    : l === 'medium'
    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    : 'bg-green-500/10 text-green-500 border-green-500/20';

export default function DoctorReportsPage() {
  const [reports, setReports] = useState<DoctorReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedReport, setSelectedReport] = useState<DoctorReport | null>(null);

  useEffect(() => {
    fetch('/api/doctor/reports')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.reports)) {
          setReports(data.reports);
        }
      })
      .catch((err) => console.error('Error fetching reports:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredReports = reports.filter(
    (r) =>
      r.patient.toLowerCase().includes(search.toLowerCase()) ||
      r.patientEmail.toLowerCase().includes(search.toLowerCase()) ||
      r.title.toLowerCase().includes(search.toLowerCase())
  );

  const highRiskCount = reports.filter((r) => r.riskLevel === 'high' || r.riskLevel === 'critical').length;
  const mediumRiskCount = reports.filter((r) => r.riskLevel === 'medium').length;

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <DoctorLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <FileText className="h-6 w-6 text-primary" />
              Patient Diagnostic Reports
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Institutional archive of multi-center calibrated AI risk assessments and clinical biomarker panels.
            </p>
          </div>

          <Link href={ROUTES.PREDICTION}>
            <Button className="rounded-full shadow-xs px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span>Generate New Assessment</span>
            </Button>
          </Link>
        </div>

        {/* Telemetry Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="glass-card border-border/60">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-foreground">{reports.length}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Total Clinical Assessments</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Brain className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/60">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-red-500">{highRiskCount}</div>
                <div className="text-xs text-muted-foreground mt-0.5">High / Critical Triage</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/60">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-amber-500">{mediumRiskCount}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Moderate Risk Follow-Up</div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Activity className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filter Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by patient name, email, or report identifier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border/70 text-xs sm:text-sm text-foreground focus:outline-hidden focus:border-primary/50 shadow-2xs"
          />
        </div>

        {/* Reports Registry */}
        <Card className="glass-card border-border/60">
          <CardHeader className="py-3 px-4 border-b border-border/50">
            <CardTitle className="text-sm font-semibold text-foreground">
              Recorded Diagnostic Assessments
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 space-y-3">
            {isLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                Loading clinical records from database...
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No diagnostic reports match your query.
              </div>
            ) : (
              filteredReports.map((rpt) => (
                <div
                  key={rpt.id}
                  className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-muted/30 border border-border/50 hover:border-primary/30 transition-all flex-wrap"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Stethoscope className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-xs sm:text-sm text-foreground truncate">
                        {rpt.patient}
                      </div>
                      <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-2 mt-0.5">
                        <span>{rpt.title}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {rpt.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={`text-xs border capitalize ${riskBadge(rpt.riskLevel)}`}>
                      {rpt.riskLevel}: {rpt.risk}%
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedReport(rpt)}
                      className="text-xs rounded-full h-8 px-3 gap-1 hover:border-primary/50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedReport(rpt);
                        setTimeout(() => window.print(), 300);
                      }}
                      className="text-xs rounded-full h-8 px-3 gap-1 text-primary border-primary/30 hover:bg-primary/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Interactive Clinical Report Detail Modal */}
        {selectedReport && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border/70 flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">
                      Clinical Assessment: {selectedReport.patient}
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      Report ID: {selectedReport.id.slice(0, 8)} • Date: {selectedReport.date}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4">
                {/* Risk Banner */}
                <div className={`p-4 rounded-xl border flex items-center justify-between ${riskBadge(selectedReport.riskLevel)}`}>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6" />
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Stratified Risk Tier: {selectedReport.riskLevel}
                      </span>
                      <p className="text-xs mt-0.5 opacity-90">
                        Calibrated Stacking Classifier indicates a {selectedReport.risk}% probability of obstructive coronary disease.
                      </p>
                    </div>
                  </div>
                  <div className="text-2xl font-bold">{selectedReport.risk}%</div>
                </div>

                {/* Patient Biomarker Matrix */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Recorded Clinical Biomarkers
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Age / Sex</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.age} yrs • {selectedReport.biomarkers.sex}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Resting BP (trestbps)</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.trestbps} mmHg</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Serum Cholesterol (chol)</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.chol} mg/dL</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Max Heart Rate (thalach)</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.thalach} bpm</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">ST Depression (oldpeak)</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.oldpeak} mm</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Exercise Angina (exang)</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.exang === 1 ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Fasting Blood Sugar</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.fbs === 1 ? '> 120 mg/dL' : '< 120 mg/dL'}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-xs">
                      <span className="text-muted-foreground text-[10px] block">Major Vessels (ca)</span>
                      <span className="font-semibold text-foreground">{selectedReport.biomarkers.ca} vessels</span>
                    </div>
                  </div>
                </div>

                {/* Clinical Interpretation */}
                <div className="p-3.5 rounded-xl bg-muted/30 border border-border/60 text-xs space-y-1.5">
                  <span className="font-semibold text-foreground">Guideline Recommendation</span>
                  <p className="text-muted-foreground leading-relaxed">
                    Based on ACC/AHA and ESC 2024 standards: Correlate exercise ST-segment depression with patient exercise tolerance. Consider functional myocardial perfusion imaging and initiation of high-intensity statin therapy if confirmed.
                  </p>
                </div>
              </div>

              <div className="p-4 border-t border-border/70 bg-muted/30 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl text-xs"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={handlePrintReport}
                  className="rounded-xl text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Clinical Report</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}
