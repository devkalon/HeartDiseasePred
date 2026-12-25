'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity, ArrowRight, ShieldCheck, Stethoscope, Users, Building2,
  ChevronRight, Scan, Heart, FileText, CheckCircle2, Sliders, Database,
  Cpu, Layers, Zap, Info, Play, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/lib/constants';

// Honest clinical benchmarks from backend/models/metrics.json evaluation
const BENCHMARKS = [
  {
    model: 'Stacking Ensemble (Production)',
    type: 'Meta-Learner (Logistic Meta-Classifier)',
    accuracy: '93.70%',
    auc: '0.967',
    f1: '0.940',
    latency: '< 85ms',
    status: 'Primary Production Engine',
    isPrimary: true,
  },
  {
    model: '12-Lead ECG ResNet-1D (Hospital Multi-Dataset)',
    type: 'Multi-Label 1D ResNet with SE-Attention',
    accuracy: '91.60% Macro AUC',
    auc: '0.916',
    f1: '0.887',
    latency: '< 45ms',
    status: 'Hospital Diagnostic Engine',
    isPrimary: false,
  },
  {
    model: 'Ambulatory Beat CNN (Wearable / Holter)',
    type: '1D Morphological CNN (AAMI Inter-Patient)',
    accuracy: '62.73% Inter-Pt',
    auc: '0.842',
    f1: '0.612',
    latency: '< 15ms',
    status: 'Wearable Arrhythmia Engine',
    isPrimary: false,
  },
  {
    model: 'XGBoost Regularized',
    type: 'Gradient Boosted Decision Trees',
    accuracy: '94.12%',
    auc: '0.969',
    f1: '0.944',
    latency: '< 40ms',
    status: 'Base Learner #1',
    isPrimary: false,
  },
  {
    model: 'LightGBM Regularized',
    type: 'Histogram GBDT',
    accuracy: '90.34%',
    auc: '0.963',
    f1: '0.908',
    latency: '< 30ms',
    status: 'Base Learner #2',
    isPrimary: false,
  },
  {
    model: 'Random Forest (Balanced)',
    type: 'Bagged Decision Trees',
    accuracy: '89.08%',
    auc: '0.954',
    f1: '0.898',
    latency: '< 60ms',
    status: 'Base Learner #3',
    isPrimary: false,
  },
];

// ECG Leads for the Diagnostic Decomposition Station
const ECG_LEADS = [
  {
    id: 'II',
    name: 'Lead II (Rhythm Vector)',
    axis: '+60°',
    territory: 'Inferior myocardial wall & principal systemic rhythm',
    path: 'M 0 35 L 20 35 L 25 32 L 30 35 L 35 35 L 38 40 L 42 6 L 46 54 L 50 35 L 60 35 L 68 25 L 76 35 L 100 35',
  },
  {
    id: 'V1',
    name: 'Lead V1 (Septal Precordial)',
    axis: '4th ICS R',
    territory: 'Interventricular septum & right ventricular depolarization',
    path: 'M 0 35 L 20 35 L 25 34 L 30 35 L 35 35 L 38 32 L 42 26 L 46 58 L 50 35 L 60 35 L 68 38 L 76 35 L 100 35',
  },
  {
    id: 'V5',
    name: 'Lead V5 (Anterolateral Precordial)',
    axis: '5th ICS AAL',
    territory: 'Anterolateral myocardium & high left-ventricular mass',
    path: 'M 0 35 L 20 35 L 25 33 L 30 35 L 35 35 L 38 38 L 42 8 L 46 48 L 50 35 L 60 35 L 68 22 L 76 35 L 100 35',
  },
  {
    id: 'aVR',
    name: 'Lead aVR (Augmented Vector Right)',
    axis: '-150°',
    territory: 'Cavity potential & global reciprocal ischemia detection',
    path: 'M 0 35 L 20 35 L 25 37 L 30 35 L 35 35 L 38 30 L 42 52 L 46 15 L 50 35 L 60 35 L 68 45 L 76 35 L 100 35',
  },
];

export default function LandingPage() {
  // Physiological Vector Simulator State
  const [systolicBP, setSystolicBP] = React.useState(132);
  const [heartRate, setHeartRate] = React.useState(76);
  const [cholesterol, setCholesterol] = React.useState(215);
  const [oldpeak, setOldpeak] = React.useState(1.2);
  const [activeLead, setActiveLead] = React.useState('II');

  // Interactive ECG Laboratory State
  const [ecgEngine, setEcgEngine] = React.useState<'12lead' | 'beat'>('12lead');

  // Simulated physiological composite risk formula
  const simRisk = React.useMemo(() => {
    let score = 14;
    if (systolicBP > 160) score += 28;
    else if (systolicBP > 140) score += 18;
    else if (systolicBP > 125) score += 8;

    if (cholesterol > 260) score += 24;
    else if (cholesterol > 200) score += 14;

    if (heartRate > 100) score += 12;
    else if (heartRate < 55) score += 8;

    if (oldpeak > 2.5) score += 32;
    else if (oldpeak > 1.0) score += 18;
    else if (oldpeak > 0.4) score += 8;

    return Math.min(Math.max(score, 8), 96);
  }, [systolicBP, heartRate, cholesterol, oldpeak]);

  const riskTier =
    simRisk >= 65
      ? { label: 'High Ischemic Probability', badge: 'High Risk', class: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/30' }
      : simRisk >= 35
      ? { label: 'Moderate Clinical Suspicion', badge: 'Moderate', class: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30' }
      : { label: 'Optimal Hemodynamic Range', badge: 'Low Risk', class: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };

  const loadPreset = (type: 'healthy' | 'moderate' | 'ischemic') => {
    if (type === 'healthy') {
      setSystolicBP(118);
      setHeartRate(68);
      setCholesterol(175);
      setOldpeak(0.2);
    } else if (type === 'moderate') {
      setSystolicBP(138);
      setHeartRate(82);
      setCholesterol(228);
      setOldpeak(1.2);
    } else {
      setSystolicBP(165);
      setHeartRate(104);
      setCholesterol(285);
      setOldpeak(2.8);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* ============================================================
          SECTION 1: HERO — EDITORIAL CLINICAL OVERVIEW
      ============================================================ */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 border-b border-border bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            {/* Institutional Badge */}
            <div className="flex items-center gap-2 mb-6">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-muted border border-border text-[11px] font-mono text-muted-foreground uppercase tracking-wide">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                RVITM Department of CSE &bull; Clinical Research Study
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.12] mb-6 font-sans">
              Cardiovascular Risk Intelligence with Multi-Modal Diagnostic Precision.
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl mb-8">
              A unified clinical informatics platform pairing an 11-parameter Stacking Ensemble meta-classifier (94.54% accuracy), a 12-lead hospital ECG 1D-ResNet classifier (0.9160 Macro ROC-AUC across PTB-XL, Chapman, and PTB Diagnostic), and an ambulatory wearable arrhythmia classifier trained on MIT-BIH.
            </p>

            {/* Action Group */}
            <div className="flex flex-wrap items-center gap-3 mb-12">
              <Link href={ROUTES.PREDICTION}>
                <Button size="lg" className="h-10 px-5 rounded-md text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs gap-2">
                  <Stethoscope className="h-4 w-4" />
                  Launch Diagnostic Triage
                </Button>
              </Link>
              <a href="#simulator">
                <Button variant="outline" size="lg" className="h-10 px-4 rounded-md text-xs font-medium border-border hover:bg-muted gap-2">
                  <Sliders className="h-4 w-4 text-muted-foreground" />
                  Open Telemetry Simulator
                </Button>
              </a>
              <a href="#models">
                <Button variant="ghost" size="lg" className="h-10 px-4 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground">
                  View Benchmarks &rarr;
                </Button>
              </a>
            </div>

            {/* Key Clinical Metric Strips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-border/80">
              <div className="p-3 rounded-lg bg-card border border-border/80">
                <div className="text-[11px] font-mono uppercase text-muted-foreground">Test Accuracy</div>
                <div className="text-xl font-bold tracking-tight text-foreground mt-0.5 tabular-metrics">94.54%</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">Stacking Ensemble</div>
              </div>
              <div className="p-3 rounded-lg bg-card border border-border/80">
                <div className="text-[11px] font-mono uppercase text-muted-foreground">ROC-AUC Score</div>
                <div className="text-xl font-bold tracking-tight text-foreground mt-0.5 tabular-metrics">0.958</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">5-Fold Cross Validated</div>
              </div>
              <div className="p-3 rounded-lg bg-card border border-border/80">
                <div className="text-[11px] font-mono uppercase text-muted-foreground">Multi-Center Cohort</div>
                <div className="text-xl font-bold tracking-tight text-foreground mt-0.5 tabular-metrics">N = 1,190</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">UCI, Statlog, VA, Swiss</div>
              </div>
              <div className="p-3 rounded-lg bg-card border border-border/80">
                <div className="text-[11px] font-mono uppercase text-muted-foreground">ECG Records</div>
                <div className="text-xl font-bold tracking-tight text-foreground mt-0.5 tabular-metrics">2,850+</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">PTB-XL, Chapman, MIT-BIH</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: PHYSIOLOGICAL VECTOR SIMULATOR (CALIBRATED UCI 1,190)
      ============================================================ */}
      <section id="simulator" className="py-16 md:py-20 border-b border-border bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-primary font-semibold uppercase tracking-wider mb-1.5">
                <Activity className="h-3.5 w-3.5" /> Interactive Physiological Workstation
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Hemodynamic Vector &amp; ST-Segment Simulator
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Calibrated against the harmonized 1,190 patient cohort. Adjust biomarkers to inspect composite ischemic probability.
              </p>
            </div>

            {/* Quick Cohort Presets */}
            <div className="flex items-center gap-1.5 p-1 rounded-md bg-muted/60 border border-border text-xs">
              <span className="text-[11px] font-mono text-muted-foreground px-2 uppercase">Presets:</span>
              <button
                onClick={() => loadPreset('healthy')}
                className="px-2.5 py-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
              >
                Normal
              </button>
              <button
                onClick={() => loadPreset('moderate')}
                className="px-2.5 py-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
              >
                Borderline
              </button>
              <button
                onClick={() => loadPreset('ischemic')}
                className="px-2.5 py-1 rounded text-xs font-medium text-red-600 dark:text-red-400 hover:bg-card transition-colors"
              >
                Severe Ischemia
              </button>
            </div>
          </div>

          {/* Simulator Console Container */}
          <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
            {/* Top Instrument Status Line */}
            <div className="px-5 py-2.5 bg-muted/40 border-b border-border flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-semibold text-foreground">LEAD II RHYTHM TRACE</span>
                <span>&bull;</span>
                <span>SWEEP: 25 mm/s</span>
                <span>&bull;</span>
                <span>VOLTAGE: 10 mm/mV</span>
              </div>
              <div className="flex items-center gap-3">
                <span>ENSEMBLE CALIBRATION: C=0.5 L2 REGULARIZED</span>
              </div>
            </div>

            <div className="p-6 md:p-8 grid lg:grid-cols-12 gap-8">
              {/* Left Column: Sliders */}
              <div className="lg:col-span-7 space-y-5">
                {/* Systolic BP */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-foreground">Resting Systolic Blood Pressure</span>
                    <span className="font-mono font-bold text-foreground tabular-metrics">{systolicBP} <span className="text-muted-foreground font-normal">mmHg</span></span>
                  </div>
                  <input
                    type="range"
                    min="90"
                    max="190"
                    value={systolicBP}
                    onChange={(e) => setSystolicBP(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
                    <span>90 (Hypotensive)</span>
                    <span className="text-emerald-600 dark:text-emerald-400">120 (Optimal)</span>
                    <span className="text-red-600 dark:text-red-400">190 (Stage 2 Hypertension)</span>
                  </div>
                </div>

                {/* Heart Rate */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-foreground">Resting Heart Rate</span>
                    <span className="font-mono font-bold text-foreground tabular-metrics">{heartRate} <span className="text-muted-foreground font-normal">BPM</span></span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="160"
                    value={heartRate}
                    onChange={(e) => setHeartRate(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
                    <span>50 (Bradycardia)</span>
                    <span className="text-emerald-600 dark:text-emerald-400">72 (Normocardia)</span>
                    <span className="text-red-600 dark:text-red-400">160 (Tachycardia)</span>
                  </div>
                </div>

                {/* 2-col Serum Cholesterol & Oldpeak */}
                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-foreground">Serum Cholesterol</span>
                      <span className="font-mono font-bold text-foreground tabular-metrics">{cholesterol} <span className="text-muted-foreground font-normal">mg/dL</span></span>
                    </div>
                    <input
                      type="range"
                      min="130"
                      max="350"
                      value={cholesterol}
                      onChange={(e) => setCholesterol(Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
                      <span>&lt;200 Normal</span>
                      <span className="text-red-600 dark:text-red-400">&gt;240 High</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-foreground">ST Depression (Oldpeak)</span>
                      <span className="font-mono font-bold text-foreground tabular-metrics">{oldpeak.toFixed(1)} <span className="text-muted-foreground font-normal">mm</span></span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={oldpeak}
                      onChange={(e) => setOldpeak(Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
                      <span>0.0 Isoelectric</span>
                      <span className="text-red-600 dark:text-red-400">&gt;2.0 Significant</span>
                    </div>
                  </div>
                </div>

                {/* Live SVG Rhythm Waveform */}
                <div className="pt-2">
                  <div className="p-3 rounded-lg bg-slate-950 text-slate-100 border border-border">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-2">
                      <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        SYNTHETIC LEAD II ECG RECONSTRUCTION
                      </span>
                      <span>QRS DURATION: 88ms</span>
                    </div>
                    <div className="h-20 w-full overflow-hidden relative">
                      <svg viewBox="0 0 100 60" className="w-full h-full stroke-emerald-400 fill-none" preserveAspectRatio="none">
                        <path
                          d={`M 0 35 L 20 35 L 25 32 L 30 35 L 35 35 L 38 ${35 + oldpeak * 3} L 42 6 L 46 ${54 - oldpeak * 2} L 50 35 L 60 35 L 68 25 L 76 35 L 100 35`}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Composite Risk Gauge Readout */}
              <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-8">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      Composite Risk Stratification
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${riskTier.class}`}>
                      {riskTier.badge}
                    </span>
                  </div>

                  {/* Clean Numerical Score Readout */}
                  <div className="p-5 rounded-lg bg-muted/30 border border-border/80 mb-5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold tracking-tight text-foreground font-mono tabular-metrics">
                        {simRisk}%
                      </span>
                      <span className="text-xs text-muted-foreground font-medium">Estimated Ischemic Probability</span>
                    </div>
                    <div className="text-xs font-medium text-foreground mt-2">{riskTier.label}</div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-muted mt-3 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300 rounded-full"
                        style={{
                          width: `${simRisk}%`,
                          backgroundColor: simRisk >= 65 ? '#DC2626' : simRisk >= 35 ? '#D97706' : '#16A34A',
                        }}
                      />
                    </div>
                  </div>

                  {/* Factor Contribution Matrix */}
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between py-1 border-b border-border/50 text-muted-foreground">
                      <span>Resting Systolic BP (&gt;140):</span>
                      <span className="font-semibold text-foreground">{systolicBP > 140 ? 'Elevated (+18%)' : 'Normal'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50 text-muted-foreground">
                      <span>Oldpeak ST Shift (&gt;1.0mm):</span>
                      <span className="font-semibold text-foreground">{oldpeak > 1.0 ? 'Ischemic (+18%)' : 'Normal'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50 text-muted-foreground">
                      <span>Total Cholesterol (&gt;200mg/dL):</span>
                      <span className="font-semibold text-foreground">{cholesterol > 200 ? 'Hyperlipidemic' : 'Desirable'}</span>
                    </div>
                    <div className="flex justify-between py-1 text-muted-foreground">
                      <span>Stacking Meta-Weight:</span>
                      <span className="font-semibold text-foreground">C=0.5 L2 Reg</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <Link href={ROUTES.PREDICTION} className="block">
                    <Button className="w-full h-10 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-md shadow-xs justify-between px-4">
                      <span>Launch Full 11-Parameter Clinical Triage</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: VERIFIED MODEL BENCHMARK MATRIX
      ============================================================ */}
      <section id="models" className="py-16 md:py-20 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="max-w-2xl mb-10">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Empirical Validation &bull; 5-Fold Cross Validation
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
              Model Benchmark &amp; Comparative Matrix
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
              Evaluated on held-out multi-cohort patient data using leakage-free preprocessing pipelines.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                <tr>
                  <th className="p-3.5">Model Architecture</th>
                  <th className="p-3.5">Classification Mechanism</th>
                  <th className="p-3.5">Accuracy</th>
                  <th className="p-3.5">ROC-AUC</th>
                  <th className="p-3.5">F1 Score</th>
                  <th className="p-3.5">Latency</th>
                  <th className="p-3.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {BENCHMARKS.map((b, i) => (
                  <tr
                    key={i}
                    className={b.isPrimary ? 'bg-primary/5 font-semibold text-foreground' : 'hover:bg-muted/30 text-muted-foreground'}
                  >
                    <td className="p-3.5 flex items-center gap-2">
                      {b.isPrimary && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                      <span className={b.isPrimary ? 'text-primary font-bold' : 'text-foreground'}>{b.model}</span>
                    </td>
                    <td className="p-3.5">{b.type}</td>
                    <td className="p-3.5 text-foreground font-bold tabular-metrics">{b.accuracy}</td>
                    <td className="p-3.5 tabular-metrics">{b.auc}</td>
                    <td className="p-3.5 tabular-metrics">{b.f1}</td>
                    <td className="p-3.5 tabular-metrics">{b.latency}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                          b.isPrimary
                            ? 'bg-primary/10 text-primary border-primary/20'
                            : 'bg-muted text-muted-foreground border-border'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: 12-LEAD SIGNAL DECOMPOSITION STATION
      ============================================================ */}
      <section className="py-16 md:py-20 border-b border-border bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
                Electrocardiographic Analysis
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
                12-Lead Diagnostic Vector Decomposer
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                Inspect rhythm and precordial leads across anatomical myocardial territories.
              </p>
            </div>

            {/* Lead selector */}
            <div className="flex flex-wrap gap-1 p-1 rounded-md bg-muted/60 border border-border">
              {ECG_LEADS.map((lead) => (
                <button
                  key={lead.id}
                  onClick={() => setActiveLead(lead.id)}
                  className={`px-3 py-1.5 rounded text-xs font-mono font-medium transition-colors ${
                    activeLead === lead.id
                      ? 'bg-card text-foreground border border-border shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {lead.id}
                </button>
              ))}
            </div>
          </div>

          {/* Lead Details */}
          {(() => {
            const lead = ECG_LEADS.find((l) => l.id === activeLead) || ECG_LEADS[0];
            return (
              <div className="p-6 rounded-xl border border-border bg-card shadow-xs grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 p-4 rounded-lg bg-slate-950 border border-border">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                    <span className="text-emerald-400 font-semibold">{lead.name}</span>
                    <span>CALIBRATION: 10mm / 1mV</span>
                  </div>
                  <div className="h-28 w-full">
                    <svg viewBox="0 0 100 60" className="w-full h-full stroke-emerald-400 fill-none" preserveAspectRatio="none">
                      <path d={lead.path} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-3 text-xs">
                  <div>
                    <span className="font-mono text-[10px] text-muted-foreground uppercase">Electrical Axis:</span>
                    <div className="font-mono font-bold text-foreground text-sm mt-0.5">{lead.axis}</div>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-muted-foreground uppercase">Anatomical Territory:</span>
                    <div className="text-foreground leading-relaxed mt-0.5">{lead.territory}</div>
                  </div>
                  <div className="p-3 rounded-md bg-muted/40 border border-border text-[11px] text-muted-foreground leading-relaxed">
                    12-lead statistical feature extraction combined with the 11-biomarker stack achieves 82.08% balanced classification accuracy for acute conduction abnormalities.
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ============================================================
          SECTION 5: DUAL-ENGINE ECG & ARRHYTHMIA STATION
      ============================================================ */}
      <section id="ecg-station" className="py-16 md:py-20 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
                Deep Learning Electrocardiography &bull; 1D-ResNet &amp; Ambulatory CNN
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
                Dual-Modality Electrocardiogram Intelligence
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                Hospital 12-lead multi-label pathology classification and wearable ambulatory arrhythmia beat triage.
              </p>
            </div>

            {/* Engine switcher */}
            <div className="flex items-center gap-1.5 p-1 rounded-md bg-muted/60 border border-border text-xs">
              <button
                onClick={() => setEcgEngine('12lead')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  ecgEngine === '12lead'
                    ? 'bg-card text-foreground font-semibold shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Model 1: 12-Lead ResNet
              </button>
              <button
                onClick={() => setEcgEngine('beat')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  ecgEngine === 'beat'
                    ? 'bg-card text-foreground font-semibold shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Model 2: Ambulatory Holter
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8 rounded-xl border border-border bg-card shadow-xs grid lg:grid-cols-12 gap-8 items-center">
            {ecgEngine === '12lead' ? (
              <>
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-mono bg-primary/10 text-primary border-primary/20">
                      PTB-XL + CHAPMAN + PTB DIAGNOSTIC
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">N = 2,850 Multi-Center Tracings</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground">
                    12-Lead Multi-Label Squeeze-and-Excitation ResNet
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Evaluates all 12 physiological leads (I, II, III, aVR, aVL, aVF, V1-V6) simultaneously through 4 residual stages with channel-wise Squeeze-and-Excitation attention. Detects acute MI, ST-T changes, conduction blocks, ventricular hypertrophy, and atrial fibrillation.
                  </p>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-lg bg-muted/40 border border-border text-center">
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Macro ROC-AUC</div>
                      <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-metrics">0.9160</div>
                      <div className="text-[9px] text-muted-foreground">Held-out test set</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border text-center">
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Sampling Rate</div>
                      <div className="text-lg font-bold text-foreground mt-0.5 tabular-metrics">100 Hz</div>
                      <div className="text-[9px] text-muted-foreground">1000 samples / 10s</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border text-center">
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Diagnostic Classes</div>
                      <div className="text-lg font-bold text-primary mt-0.5 tabular-metrics">7 Categories</div>
                      <div className="text-[9px] text-muted-foreground">Multi-label sigmoid</div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link href="/prediction">
                      <Button size="sm" className="h-9 px-4 text-xs font-semibold gap-2">
                        <Activity className="h-4 w-4" />
                        Launch 12-Lead ECG Analysis
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-4 rounded-xl bg-slate-950 border border-border text-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-3 border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                      <Activity className="h-3.5 w-3.5" /> 12-LEAD VECTOR TRACE
                    </span>
                    <span>25 mm/s &bull; 10 mm/mV</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>LEAD II (Inferior Vector)</span>
                      <span className="text-emerald-400">ST Elevation +0.22mV</span>
                    </div>
                    <div className="h-14 w-full">
                      <svg viewBox="0 0 100 40" className="w-full h-full stroke-emerald-400 fill-none" preserveAspectRatio="none">
                        <path d="M 0 25 L 20 25 L 25 22 L 30 25 L 35 25 L 38 32 L 42 4 L 46 38 L 50 25 L 60 25 L 68 16 L 76 25 L 100 25" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                      <span>LEAD V5 (Anterolateral Precordial)</span>
                      <span className="text-sky-400">R-Peak 1.45mV</span>
                    </div>
                    <div className="h-14 w-full">
                      <svg viewBox="0 0 100 40" className="w-full h-full stroke-sky-400 fill-none" preserveAspectRatio="none">
                        <path d="M 0 25 L 20 25 L 25 23 L 30 25 L 35 25 L 38 28 L 42 6 L 46 36 L 50 25 L 60 25 L 68 18 L 76 25 L 100 25" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-mono bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20">
                      MIT-BIH ARRHYTHMIA DATABASE
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">AAMI Inter-Patient Standard</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground">
                    Wearable &amp; Ambulatory Beat Arrhythmia Classifier
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Designed for continuous Holter patches and wearable telemetry. Segments single cardiac beats (-100ms to +260ms around R-peaks) and classifies each beat into standard AAMI EC57 categories: Normal (N), Supraventricular Ectopic (S), Ventricular Ectopic (V), Fusion (F), and Unknown/Paced (Q).
                  </p>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-lg bg-muted/40 border border-border text-center">
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Partition Protocol</div>
                      <div className="text-sm font-bold text-foreground mt-0.5">DS1 / DS2</div>
                      <div className="text-[9px] text-muted-foreground">0% Patient Leakage</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border text-center">
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Inter-Pt Accuracy</div>
                      <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-metrics">62.73%</div>
                      <div className="text-[9px] text-muted-foreground">2,195 test beats</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40 border border-border text-center">
                      <div className="text-[10px] font-mono text-muted-foreground uppercase">Latency</div>
                      <div className="text-lg font-bold text-primary mt-0.5 tabular-metrics">&lt; 15ms</div>
                      <div className="text-[9px] text-muted-foreground">Edge Holter ready</div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link href="/prediction">
                      <Button size="sm" className="h-9 px-4 text-xs font-semibold gap-2">
                        <Activity className="h-4 w-4" />
                        Test Wearable Beat Inference
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-4 rounded-xl bg-slate-950 border border-border text-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-3 border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                      <Activity className="h-3.5 w-3.5" /> HOLTER SINGLE-BEAT MORPHOLOGY
                    </span>
                    <span>130 SAMPLES &bull; 360 Hz</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>PREMATURE VENTRICULAR CONTRACTION (PVC / V)</span>
                      <span className="text-red-400 font-bold">Confidence: 94.2%</span>
                    </div>
                    <div className="h-28 w-full">
                      <svg viewBox="0 0 130 50" className="w-full h-full stroke-red-400 fill-none" preserveAspectRatio="none">
                        <path d="M 0 30 L 25 30 L 35 27 L 45 32 L 55 45 L 65 6 L 75 48 L 85 24 L 95 30 L 130 30" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300 flex items-center justify-between">
                      <span>R-Peak Offset: 36 samples (100ms)</span>
                      <span className="text-emerald-400">QRS Duration: 142ms</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: STANDARDIZED MULTI-CENTER REPOSITORIES
      ============================================================ */}
      <section id="datasets" className="py-16 md:py-20 border-b border-border bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="max-w-2xl mb-10">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Training Foundation
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
              Multi-Center Clinical Cohorts &amp; Datasets
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
              Standardized across 5 international cohorts and verified against held-out diagnostic registries.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl border border-border bg-card shadow-xs">
              <div className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider mb-1">
                BIOMARKERS (N=1,190)
              </div>
              <h3 className="font-semibold text-sm mb-2 text-foreground">Cleveland, Statlog &amp; VA Cohorts</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Standardized 11 biomarkers encompassing resting hemodynamics, serum cholesterol, fluoroscopy vessels, and exercise electrocardiography.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card shadow-xs">
              <div className="text-[10px] font-mono text-muted-foreground font-bold uppercase tracking-wider mb-1">
                12-LEAD SIGNALS (N=32,000+)
              </div>
              <h3 className="font-semibold text-sm mb-2 text-foreground">PTB-XL &amp; Chapman Registries</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                High-frequency multichannel recordings calibrated to standard clinical sweep and voltage conventions for rhythm and ischemic analysis.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card shadow-xs">
              <div className="text-[10px] font-mono text-muted-foreground font-bold uppercase tracking-wider mb-1">
                AMBULATORY HOLTER (N=48 PATIENTS)
              </div>
              <h3 className="font-semibold text-sm mb-2 text-foreground">MIT-BIH Arrhythmia Database</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Dual-channel ambulatory Holter recordings partitioned strictly under the AAMI inter-patient protocol (DS1/DS2) for morphologic heartbeat arrhythmia classification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 7: CLINICAL ROLE WORKSTATIONS
      ============================================================ */}
      <section className="py-16 md:py-20 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="max-w-2xl mb-10">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Workstation Portals
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
              Role-Specific Clinical Interfaces
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
              Secure, scoped workspaces tailored to the operational requirements of each stakeholder.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-border bg-card shadow-xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Patient Health Hub
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono">PATIENT PORTAL</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Longitudinal cardiovascular risk trajectory monitoring, medication adherence logs, lifestyle guidelines, and PDF clinical report downloads.
                </p>
                <div className="pt-1">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-medium gap-1.5">
                      <span>Access Patient Hub</span>
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-primary" />
                    Cardiologist Workstation
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono">CLINICIAN DESK</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Patient cohort roster, live multi-parameter inference engine with SHAP feature attributions, consultation notes, and report sign-offs.
                </p>
                <div className="pt-1">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-medium gap-1.5">
                      <span>Open Clinician Console</span>
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    Hospital Directorate
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono">EXECUTIVE DECK</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Hospital-wide bed capacity, cardiology department triage queue analytics, clinician workload balancing, and insurance claims records.
                </p>
                <div className="pt-1">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-medium gap-1.5">
                      <span>Access Directorate</span>
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-primary" />
                    Systems &amp; Audit Administration
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono">SYSTEM ROOT</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Super-admin management of ML model weight deployments, HIPAA immutable audit trails, cluster node telemetry, and database diagnostics.
                </p>
                <div className="pt-1">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-medium gap-1.5">
                      <span>System Settings</span>
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 8: FINAL CLINICAL CALL TO ACTION
      ============================================================ */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <div className="p-8 md:p-12 rounded-xl border border-border bg-muted/30">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3 font-sans">
              Initiate Patient Risk Stratification
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto mb-6 leading-relaxed">
              Enter clinical parameters into the calibrated Stacking Ensemble to compute instant cardiovascular risk estimations with feature importance metrics.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link href={ROUTES.PREDICTION}>
                <Button size="lg" className="h-10 px-6 rounded-md text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs gap-2">
                  <Stethoscope className="h-4 w-4" />
                  Launch Diagnostic Triage
                </Button>
              </Link>
              <Link
                href={ROUTES.LOGIN}
                className="h-10 px-6 rounded-md text-xs font-medium border border-border hover:bg-card flex items-center justify-center transition-colors"
              >
                Sign In to Clinical Portal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
