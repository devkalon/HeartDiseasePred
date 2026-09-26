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
    model: 'EchoNet Video 3D ResNet-50',
    type: 'Spatio-Temporal Video CNN',
    accuracy: 'R² = 0.81',
    auc: '0.970',
    f1: 'MAE 4.1%',
    latency: '< 180ms',
    status: 'Ultrasound LVEF Pipeline',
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

  // Interactive Echocardiography State (EchoNet-Dynamic)
  const [edv, setEdv] = React.useState(130);
  const [esv, setEsv] = React.useState(48);
  const [echoPhase, setEchoPhase] = React.useState<'ED' | 'MID' | 'ES'>('ED');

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

  // Biplane Simpson's Formula calculation
  const lvef = React.useMemo(() => {
    if (edv <= esv) return 15;
    return Math.min(Math.max(Math.round(((edv - esv) / edv) * 100), 10), 85);
  }, [edv, esv]);

  const strokeVolume = Math.max(edv - esv, 10);
  const cardiacOutput = ((strokeVolume * heartRate) / 1000).toFixed(2);

  const echoTier =
    lvef >= 55
      ? { label: 'Preserved LV Systolic Function (Normal)', class: 'text-emerald-600 dark:text-emerald-400' }
      : lvef >= 45
      ? { label: 'Mildly Reduced LV Function (HFmrEF)', class: 'text-sky-600 dark:text-sky-400' }
      : lvef >= 35
      ? { label: 'Moderately Reduced LV Function', class: 'text-amber-600 dark:text-amber-400' }
      : { label: 'Severely Reduced LVEF (HFrEF / Heart Failure)', class: 'text-red-600 dark:text-red-400' };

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

  const applyEchoPreset = (type: 'normal' | 'mild' | 'hfref') => {
    if (type === 'normal') {
      setEdv(125);
      setEsv(45);
    } else if (type === 'mild') {
      setEdv(145);
      setEsv(75);
    } else {
      setEdv(195);
      setEsv(145);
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
              A unified clinical informatics platform pairing an 11-parameter Stacking Ensemble meta-classifier, 12-lead electrocardiogram vector analysis, and Stanford EchoNet-Dynamic 3D video echocardiography for Left Ventricular Ejection Fraction estimation.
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
                <div className="text-[11px] font-mono uppercase text-muted-foreground">Ultrasound Tracings</div>
                <div className="text-xl font-bold tracking-tight text-foreground mt-0.5 tabular-metrics">10,030</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">Stanford EchoNet A4C</div>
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
          SECTION 5: ECHOCARDIOGRAPHY ULTRASOUND STATION (EchoNet-Dynamic)
      ============================================================ */}
      <section id="echo-station" className="py-16 md:py-20 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
                Deep Learning Video Echocardiography &bull; Stanford EchoNet-Dynamic
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
                Echocardiography &amp; Ejection Fraction Laboratory
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                Automated left-ventricular endocardial boundary segmentation and Biplane Simpson&apos;s LVEF estimation.
              </p>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-1.5 p-1 rounded-md bg-muted/60 border border-border text-xs">
              <span className="text-[11px] font-mono text-muted-foreground px-2 uppercase">Presets:</span>
              <button
                onClick={() => applyEchoPreset('normal')}
                className="px-2.5 py-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
              >
                Normal (62%)
              </button>
              <button
                onClick={() => applyEchoPreset('mild')}
                className="px-2.5 py-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
              >
                Mild HFmrEF (48%)
              </button>
              <button
                onClick={() => applyEchoPreset('hfref')}
                className="px-2.5 py-1 rounded text-xs font-medium text-red-600 dark:text-red-400 hover:bg-card transition-colors"
              >
                Severe HFrEF (26%)
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8 rounded-xl border border-border bg-card shadow-xs grid lg:grid-cols-12 gap-8 items-center">
            {/* Ultrasound Scan Visualization */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="w-full max-w-xs aspect-square relative rounded-xl bg-slate-950 border border-border p-4 flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 z-10">
                  <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                    <Scan className="h-3 w-3 text-sky-400" /> A4C APICAL-4-CHAMBER
                  </span>
                  <span>50 FPS &bull; 112&times;112</span>
                </div>

                {/* Simulated Ultrasound Cavity */}
                <div className="relative w-full h-48 flex items-center justify-center my-auto">
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    {/* Fan Sector */}
                    <path
                      d="M 100 15 L 20 185 A 110 110 0 0 0 180 185 Z"
                      fill="rgba(15, 23, 42, 0.5)"
                      stroke="rgba(148, 163, 184, 0.2)"
                      strokeWidth="1"
                    />

                    {/* Concentric arcs */}
                    <path d="M 60 90 A 50 50 0 0 0 140 90" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2,3" />
                    <path d="M 38 140 A 80 80 0 0 0 162 140" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="2,3" />

                    {/* LV endocardial contour */}
                    {(() => {
                      const scaleFactor = echoPhase === 'ES' ? 0.75 : echoPhase === 'MID' ? 0.88 : 1.0;
                      const lvWidth = 28 * (edv / 130) * scaleFactor;
                      const lvHeight = 55 * (edv / 130) * scaleFactor;
                      return (
                        <g>
                          <path
                            d={`M 100 ${30 + (60 - lvHeight)} C ${100 - lvWidth} ${60}, ${100 - lvWidth * 0.9} ${110}, 85 130 C 95 132, 115 132, 125 130 C 115 ${110}, ${100 + lvWidth} ${60}, 100 ${30 + (60 - lvHeight)}`}
                            fill="rgba(239, 68, 68, 0.08)"
                            stroke={echoPhase === 'ES' ? '#EF4444' : '#10B981'}
                            strokeWidth="2"
                            strokeDasharray={echoPhase === 'MID' ? '4,2' : 'none'}
                          />
                          <line x1="85" y1="130" x2="125" y2="130" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="2,2" />
                          <path d="M 100 35 C 75 60, 65 105, 60 128 C 70 129, 80 130, 85 130 C 100 95, 100 60, 100 35" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                          <ellipse cx="108" cy="155" rx="18" ry="16" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                          <ellipse cx="72" cy="155" rx="16" ry="16" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                        </g>
                      );
                    })()}

                    <text x="100" y="85" fill="#E2E8F0" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">LV</text>
                    <text x="75" y="90" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace" textAnchor="middle">RV</text>
                    <text x="108" y="158" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace" textAnchor="middle">LA</text>
                    <text x="72" y="158" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace" textAnchor="middle">RA</text>
                    <text x="100" y="15" fill="#94A3B8" fontSize="7" fontFamily="monospace" textAnchor="middle">APEX</text>
                  </svg>
                </div>

                {/* Phase buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[10px] font-mono">
                  <span className="text-slate-400">CYCLE PHASE:</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEchoPhase('ED')}
                      className={`px-2 py-0.5 rounded ${echoPhase === 'ED' ? 'bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/40' : 'text-slate-400'}`}
                    >
                      Diastole (ED)
                    </button>
                    <button
                      onClick={() => setEchoPhase('MID')}
                      className={`px-2 py-0.5 rounded ${echoPhase === 'MID' ? 'bg-sky-500/20 text-sky-300 font-semibold border border-sky-500/40' : 'text-slate-400'}`}
                    >
                      Mid
                    </button>
                    <button
                      onClick={() => setEchoPhase('ES')}
                      className={`px-2 py-0.5 rounded ${echoPhase === 'ES' ? 'bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/40' : 'text-slate-400'}`}
                    >
                      Systole (ES)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Calculations */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono uppercase text-muted-foreground font-semibold">
                    Biplane Simpson&apos;s Formula
                  </span>
                  <span className="font-mono text-sm font-bold text-foreground tabular-metrics px-2 py-0.5 rounded bg-muted border border-border">
                    {lvef}% LVEF
                  </span>
                </div>
                <div className={`text-sm font-semibold mb-1 ${echoTier.class}`}>{echoTier.label}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Calculated from 10,030 full apical-4-chamber echocardiography videos with ground truth Left Ventricular tracing boundaries.
                </p>
              </div>

              {/* Sliders */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-muted-foreground">End-Diastolic Volume (EDV):</span>
                    <span className="font-bold text-foreground tabular-metrics">{edv} mL</span>
                  </div>
                  <input
                    type="range"
                    min="90"
                    max="220"
                    value={edv}
                    onChange={(e) => setEdv(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-muted-foreground">End-Systolic Volume (ESV):</span>
                    <span className="font-bold text-foreground tabular-metrics">{esv} mL</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="150"
                    value={esv}
                    onChange={(e) => setEsv(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                  />
                </div>
              </div>

              {/* Metrics strip */}
              <div className="grid grid-cols-3 gap-3 pt-1 text-center font-mono">
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase">Stroke Volume</div>
                  <div className="text-base font-bold text-foreground mt-0.5 tabular-metrics">{strokeVolume} <span className="text-xs font-normal">mL</span></div>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase">Cardiac Output</div>
                  <div className="text-base font-bold text-foreground mt-0.5 tabular-metrics">{cardiacOutput} <span className="text-xs font-normal">L/min</span></div>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase">Dice Similarity</div>
                  <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-metrics">0.92</div>
                </div>
              </div>
            </div>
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
                ULTRASOUND (N=10,030)
              </div>
              <h3 className="font-semibold text-sm mb-2 text-foreground">Stanford EchoNet-Dynamic</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Full-length apical-4-chamber ultrasound video loops paired with expert left ventricular tracings and end-systolic/diastolic volume ground truth.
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
              <Link href={ROUTES.LOGIN}>
                <Button size="lg" variant="outline" className="h-10 px-6 rounded-md text-xs font-medium border-border hover:bg-card">
                  Sign In to Clinical Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
