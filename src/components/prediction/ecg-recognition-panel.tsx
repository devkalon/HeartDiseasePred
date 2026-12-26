'use client';

import {LiveMonitor} from "./live-monitor";
import ecgMetrics from '../../../backend/models/ecg/model1_12lead_metrics.json';
import React, { useState, useEffect } from 'react';
import { Upload, FileCode, CheckCircle2, AlertCircle, Sparkles, RefreshCw, HeartPulse, Stethoscope, Download, Printer, Radio, Hospital } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ECGLeadViewer } from '@/components/shared/ecg-lead-viewer';
import { ECGBeatViewer } from '@/components/shared/ecg-beat-viewer';
import { cn } from '@/lib/utils';

export interface ECGResult {
  modality?: '12lead' | 'holter';
  source: string;
  primary_diagnosis: string;
  diagnosis_title: string;
  is_abnormal: boolean;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  probabilities: Record<string, number>;
  findings?: Array<{ class: string; description: string; confidence: number }>;
  clinical_recommendation: string;
  leads?: Record<string, number[]>;
  beat_points?: number[];
  model_used: string;
  id?: string;
  savedToDatabase?: boolean;
  saveFailed?: boolean;
}

interface ECGRecognitionPanelProps {
  result?: ECGResult | null;
  targetPatientUserId?: string;
  onResultChange?: (result: ECGResult | null) => void;
  onPrintReport?: () => void;
  onDownloadPDF?: () => void;
  isDownloading?: boolean;
}

const CLASS_BADGE_COLORS: Record<string, string> = {
  NORM: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  MI: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  STTC: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  CD: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30",
  HYP: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
  AFIB: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  ARRH: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
  // Beat classes
  N: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  S: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  V: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  F: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30",
  Q: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
};

const RISK_BADGE_COLORS: Record<string, string> = {
  low: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  medium: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  high: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
  critical: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30 animate-pulse",
};

export function ECGRecognitionPanel({
  targetPatientUserId,
  result: controlledResult,
  onResultChange,
  onPrintReport,
  onDownloadPDF,
  isDownloading = false,
}: ECGRecognitionPanelProps = {}) {
  const [modality, setModality] = useState<'12lead' | 'holter'>('12lead');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [internalResult, setInternalResult] = useState<ECGResult | null>(null);
  const result = controlledResult !== undefined ? controlledResult : internalResult;
  const setResult = (next: ECGResult | null) => {
    setInternalResult(next);
    onResultChange?.(next);
  };
  const [error, setError] = useState<string | null>(null);

  const [samples12Lead, setSamples12Lead] = useState<Record<string, {signal:number[][]}>>({});
  const [samplesHolter, setSamplesHolter] = useState<Record<string, {beat_waveform:number[];record_id:string}>>({});
  const [activeBenchmarkKey, setActiveBenchmarkKey] = useState<string | null>(null);

  useEffect(() => {
    async function loadSamples() {
      try {
        const res = await fetch('/api/predictions/ecg/samples');
        if (res.ok) {
          const data = await res.json();
          if (data.samples_12lead) setSamples12Lead(data.samples_12lead);
          if (data.samples_holter) setSamplesHolter(data.samples_holter);
          // Fallback
          if (data.samples && !data.samples_12lead) setSamples12Lead(data.samples);
        }
      } catch (err) {
        console.warn('Could not load sample cases:', err);
      }
    }
    loadSamples();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
      setActiveBenchmarkKey(null);
    }
  };

  const handleAnalyzeFile = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (targetPatientUserId) formData.append('targetPatientUserId', targetPatientUserId);
      formData.append('modality', modality);

      const res = await fetch('/api/predictions/ecg', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Unable to complete ECG analysis. Please try again.');
      }

      const data: ECGResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze uploaded ECG file.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoad12LeadBenchmark = async (key: string) => {
    const sample = samples12Lead[key];
    if (!sample) return;

    setActiveBenchmarkKey(key);
    setSelectedFile(null);
    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch('/api/predictions/ecg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signal: sample.signal,
          source_name: `12-Lead Multi-Dataset Case (${key})`,
        }),
      });

      if (!res.ok) throw new Error('Benchmark analysis failed');
      const data: ECGResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze benchmark case.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoadHolterBenchmark = async (key: string) => {
    const sample = samplesHolter[key];
    if (!sample) return;

    setActiveBenchmarkKey(key);
    setSelectedFile(null);
    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch('/api/predictions/ecg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beat_waveform: sample.beat_waveform,
          source_name: `MIT-BIH Arrhythmia Record ${sample.record_id} (Beat ${key})`,
        }),
      });

      if (!res.ok) throw new Error('Holter beat analysis failed');
      const data: ECGResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze Holter beat.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* ============================================================
          TOP LEVEL DUAL-MODEL SYSTEM SELECTOR
      ============================================================ */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-muted/40 border border-border">
        <button
          type="button"
          onClick={() => {
            setModality('12lead');
            setActiveBenchmarkKey(null);
            setSelectedFile(null);
            setResult(null);
          }}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all",
            modality === '12lead'
              ? "bg-card text-foreground shadow-xs border border-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Hospital className="h-4 w-4 text-emerald-500" />
          <span>12-Lead Hospital ECG</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setModality('holter');
            setActiveBenchmarkKey(null);
            setSelectedFile(null);
            setResult(null);
          }}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all",
            modality === 'holter'
              ? "bg-card text-foreground shadow-xs border border-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Radio className="h-4 w-4 text-primary" />
          <span>Wearable &amp; Holter Monitor</span>
        </button>
      </div>

      {modality==='holter'&&<LiveMonitor samples={samplesHolter}/>}
      {modality === '12lead' && (
        <p role="note" className="rounded-lg border p-3 text-sm">
          Research use only. The 12-lead model detected {(ecgMetrics.class_metrics.HYP.recall * 100).toFixed(0)}% of hypertrophy cases in the internal test set.
        </p>
      )}

      {/* ============================================================
          SECTION 1: CLINICAL BENCHMARK PRESETS (1-CLICK EVALUATION)
      ============================================================ */}
      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              {modality === '12lead' ? (
                <>12-Lead Multi-Dataset Benchmark Cases (PTB-XL + Chapman + PTB)</>
              ) : (
                <>MIT-BIH Ambulatory Arrhythmia Beat Cases (AAMI Inter-Patient)</>
              )}
            </CardTitle>
            <span className="text-xs text-muted-foreground font-mono">1-Click Live AI Verification</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {modality === '12lead'
              ? "Evaluate full 12-lead waveforms across Ischemia, Infarction, Conduction Blocks, and Atrial Fibrillation/Flutter."
              : "Evaluate single-beat ambulatory telemetry from independent test patients across premature contractions, ventricular ectopy, and fusion beats."}
          </p>
        </CardHeader>
        <CardContent>
          {modality === '12lead' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { key: "NORM", label: "Normal Sinus Rhythm", sub: "PTB-XL / Chapman" },
                { key: "MI", label: "Myocardial Infarction", sub: "Infarction / Ischemia" },
                { key: "AFIB", label: "Atrial Fibrillation", sub: "Chapman ECG" },
                { key: "CD", label: "Conduction Block", sub: "LBBB / RBBB" },
                { key: "STTC", label: "ST/T Wave Changes", sub: "Repolarization" },
                { key: "HYP", label: "Ventricular Hypertrophy", sub: "Chamber Enlargement" },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => handleLoad12LeadBenchmark(btn.key)}
                  disabled={isAnalyzing}
                  className={cn(
                    "flex flex-col items-start p-3 rounded-xl border text-left transition-all",
                    activeBenchmarkKey === btn.key
                      ? "border-emerald-500 bg-emerald-500/10 shadow-sm ring-1 ring-emerald-500"
                      : "border-border hover:border-emerald-500/50 hover:bg-muted/60 bg-muted/20"
                  )}
                >
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-mono font-bold mb-1 border",
                    CLASS_BADGE_COLORS[btn.key] || "bg-muted text-foreground"
                  )}>
                    {btn.key}
                  </span>
                  <span className="text-xs font-medium text-foreground line-clamp-1">{btn.label}</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">{btn.sub}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {[
                { key: "N", label: "Normal Beat", sub: "MIT-BIH #100" },
                { key: "V", label: "Ventricular Ectopic (PVC)", sub: "MIT-BIH #200" },
                { key: "S", label: "Supraventricular (PAC)", sub: "MIT-BIH #209" },
                { key: "F", label: "Fusion Beat", sub: "MIT-BIH #213" },
                { key: "Q", label: "Paced / Ectopic Beat", sub: "MIT-BIH #217" },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => handleLoadHolterBenchmark(btn.key)}
                  disabled={isAnalyzing}
                  className={cn(
                    "flex flex-col items-start p-3 rounded-xl border text-left transition-all",
                    activeBenchmarkKey === btn.key
                      ? "border-blue-500 bg-blue-500/10 shadow-sm ring-1 ring-blue-500"
                      : "border-border hover:border-blue-500/50 hover:bg-muted/60 bg-muted/20"
                  )}
                >
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-mono font-bold mb-1 border",
                    CLASS_BADGE_COLORS[btn.key] || "bg-muted text-foreground"
                  )}>
                    Class {btn.key}
                  </span>
                  <span className="text-xs font-medium text-foreground line-clamp-1">{btn.label}</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">{btn.sub}</span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ============================================================
          SECTION 2: FILE UPLOAD ZONE (12-LEAD & HOLTER AMBULATORY MODES)
      ============================================================ */}
      <p className="text-xs text-muted-foreground">Signed-in uploads save the original ECG file and result to the patient record. Maximum file size is 10 MB. Guest assessments and benchmark cases are temporary.</p>
      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Upload className={cn("h-4 w-4", modality === '12lead' ? "text-emerald-500" : "text-primary")} />
            {modality === '12lead'
              ? "Upload 12-Lead Electrocardiogram File"
              : "Upload Ambulatory Beat File (Wearable / Holter Single Beat)"}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {modality === '12lead' ? (
              <>Supports <strong>.csv</strong> (PTB Diagnostic lead tables), <strong>.mat</strong> (Chapman format), or raw text matrix.</>
            ) : (
              <>Supports <strong>.csv</strong> (single-column heartbeat waveform, e.g. 128-sample AAMI beat) or raw text.</>
            )}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={cn(
            "relative border-2 border-dashed rounded-2xl p-6 text-center transition-colors bg-muted/10",
            modality === '12lead'
              ? "border-border/80 hover:border-emerald-500/60"
              : "border-border/80 hover:border-blue-500/60"
          )}>
            <input
              type="file"
              accept={modality === '12lead' ? ".csv,.mat,.txt,.tsv" : ".csv,.txt,.tsv"}
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <div className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full",
                modality === '12lead' ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-500"
              )}>
                <FileCode className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-foreground">
                {selectedFile
                  ? selectedFile.name
                  : (modality === '12lead'
                      ? "Drag & drop an ECG file here, or click to browse"
                      : "Drag & drop a Holter single-beat file here, or click to browse")}
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedFile
                  ? `${(selectedFile.size / 1024).toFixed(1)} KB — Ready to analyze`
                  : (modality === '12lead'
                      ? "12-Lead Hospital Recording (PTB, Chapman, or Generic Multi-Lead Table)"
                      : "Ambulatory Beat CSV (128-sample MIT-BIH format, e.g. sample_beat_v.csv)")}
              </p>
            </div>
          </div>

          {selectedFile && (
            <div className="flex items-center justify-end">
              <Button
                onClick={handleAnalyzeFile}
                disabled={isAnalyzing}
                className={cn(
                  "gap-2 text-white",
                  modality === '12lead'
                    ? "bg-emerald-600 hover:bg-emerald-500"
                    : "bg-blue-600 hover:bg-blue-500"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    {modality === '12lead' ? "Analyzing 12-Lead ECG..." : "Analyzing Heartbeat..."}
                  </>
                ) : (
                  <>
                    <HeartPulse className="h-4 w-4" />
                    {modality === '12lead' ? "Analyze 12-Lead ECG" : "Analyze Ambulatory Beat"}
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* ============================================================
          SECTION 3: DIAGNOSTIC REPORT & WAVEFORM VIEWER
      ============================================================ */}
      {result && (
        <div className="space-y-6">
          {/* Action Bar: Download & Print */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground flex-wrap">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>ECG Analysis Complete</span>
              {result.savedToDatabase ? (
                <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
                  Saved to Patient Record
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/5">
                  {result.saveFailed ? 'Cloud save failed. Retry the upload.' : 'Temporary Session (Not Saved)'}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onPrintReport}
                className="h-8 text-xs font-medium gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Clinical Report</span>
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={onDownloadPDF}
                disabled={isDownloading}
                className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isDownloading ? 'Compiling PDF...' : 'Download PDF Document'}</span>
              </Button>
            </div>
          </div>

          <Card className="border-border bg-card shadow-sm overflow-hidden">
            <div className={cn(
              "p-5 border-b flex flex-wrap items-center justify-between gap-4",
              result.risk_level === 'critical' ? "bg-red-500/10 border-red-500/20" :
              result.risk_level === 'high' ? "bg-orange-500/10 border-orange-500/20" :
              result.risk_level === 'medium' ? "bg-amber-500/10 border-amber-500/20" :
              "bg-emerald-500/10 border-emerald-500/20"
            )}>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={cn("font-mono text-xs uppercase px-2.5 py-0.5", RISK_BADGE_COLORS[result.risk_level])}>
                    {result.risk_level} Risk Tier
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono">
                    Source: {result.source}
                  </span>
                </div>
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  {result.diagnosis_title}
                </h3>
              </div>

              <div className="text-right">
                <div className="text-2xl font-mono font-bold text-foreground">
                  {result.confidence}%
                </div>
                <div className="text-[11px] text-muted-foreground font-mono uppercase">
                  Confidence Score
                </div>
              </div>
            </div>

            <CardContent className="p-5 space-y-5">
              {/* Clinical Protocol Guidance */}
              <div className="rounded-xl border border-border/80 bg-muted/30 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  Clinical Protocol &amp; Interpretation
                </div>
                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  {result.clinical_recommendation}
                </p>
              </div>

              {/* Multi-Class Probability Gauges */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Diagnostic Class Probabilities
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {Object.entries(result.probabilities || {}).map(([clsKey, prob]) => {
                    const pct = Math.round(prob * 100);
                    return (
                      <div key={clsKey} className="rounded-xl border border-border/70 p-3 bg-muted/15 space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-foreground">{clsKey}</span>
                          <span className={pct >= 50 ? "font-bold text-emerald-500" : "text-muted-foreground"}>
                            {pct}%
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              clsKey === 'NORM' || clsKey === 'N' ? "bg-emerald-500" :
                              clsKey === 'MI' || clsKey === 'V' ? "bg-red-500" :
                              clsKey === 'STTC' || clsKey === 'S' ? "bg-amber-500" :
                              clsKey === 'CD' || clsKey === 'F' ? "bg-purple-500" : "bg-blue-500"
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Waveform Visualization: 12-Lead vs Single Beat */}
              {result.modality === 'holter' && result.beat_points && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Holter Ambulatory Waveform Analysis
                  </h4>
                  <ECGBeatViewer
                    beatPoints={result.beat_points}
                    beatClass={result.primary_diagnosis}
                    source={result.source}
                  />
                </div>
              )}

              {result.leads && Object.keys(result.leads).length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Reconstructed 12-Lead Continuous Waveforms
                  </h4>
                  <ECGLeadViewer
                    leads={result.leads}
                    primaryDiagnosis={result.primary_diagnosis}
                    samplingRate={100}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
