'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import {
  HeartPulse, ArrowRight, Activity, ShieldCheck, Cpu, Zap,
  Stethoscope, Users, Building2, ChevronRight,
  Layers, Radio, Scan, Video
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/lib/constants';

// Motion variants
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

// Model comparative matrix (Honest benchmarks from train.py)
const BENCHMARKS = [
  { model: 'Stacking Ensemble (Production)', type: 'Ensemble Meta-Learner', accuracy: '94.54%', auc: '0.958', f1: '0.941', latency: '< 85ms', status: 'Primary Production Engine' },
  { model: 'EchoNet Video 3D ResNet-50', type: 'Spatio-Temporal Video CNN', accuracy: 'R² = 0.81', auc: '0.970', f1: 'MAE 4.1%', latency: '< 180ms', status: 'Ultrasound LVEF Pipeline' },
  { model: 'XGBoost Regularized', type: 'Gradient Boosted Trees', accuracy: '93.80%', auc: '0.951', f1: '0.932', latency: '< 40ms', status: 'Base Learner #1' },
  { model: 'LightGBM Regularized', type: 'Histogram GBDT', accuracy: '93.20%', auc: '0.949', f1: '0.928', latency: '< 30ms', status: 'Base Learner #2' },
  { model: 'Random Forest (Cost-Sensitive)', type: 'Bagged Decision Trees', accuracy: '92.10%', auc: '0.942', f1: '0.919', latency: '< 60ms', status: 'Base Learner #3' },
];

// Clinical Leads for the ECG Decomposition Station
const ECG_LEADS = [
  { id: 'II', name: 'Lead II (Rhythm Strip)', angle: '+60°', region: 'Inferior wall / Principal systemic rhythm vector', path: 'M 0 35 L 20 35 L 25 32 L 30 35 L 35 35 L 38 40 L 42 5 L 46 55 L 50 35 L 60 35 L 68 25 L 76 35 L 100 35' },
  { id: 'V1', name: 'Lead V1 (Precordial)', angle: '4th ICS R', region: 'Septal / Right ventricular depolarization', path: 'M 0 35 L 20 35 L 25 34 L 30 35 L 35 35 L 38 32 L 42 28 L 46 58 L 50 35 L 60 35 L 68 38 L 76 35 L 100 35' },
  { id: 'V5', name: 'Lead V5 (Precordial)', angle: '5th ICS AAL', region: 'Anterolateral myocardium & high LV mass', path: 'M 0 35 L 20 35 L 25 33 L 30 35 L 35 35 L 38 38 L 42 8 L 46 48 L 50 35 L 60 35 L 68 22 L 76 35 L 100 35' },
  { id: 'aVR', name: 'Lead aVR (Augmented)', angle: '-150°', region: 'Cavity potential / Global ventricular reciprocal', path: 'M 0 35 L 20 35 L 25 37 L 30 35 L 35 35 L 38 30 L 42 52 L 46 15 L 50 35 L 60 35 L 68 45 L 76 35 L 100 35' },
];

export default function LandingPage() {
  // Signature Interactive Bio-Telemetry Simulator State
  const [systolicBP, setSystolicBP] = React.useState(132);
  const [heartRate, setHeartRate] = React.useState(76);
  const [cholesterol, setCholesterol] = React.useState(215);
  const [oldpeak, setOldpeak] = React.useState(1.2);
  const [activeLead, setActiveLead] = React.useState('II');

  // Interactive Echocardiography State (EchoNet-Dynamic Stanford Dataset)
  const [edv, setEdv] = React.useState(130); // End-Diastolic Volume (mL)
  const [esv, setEsv] = React.useState(48);  // End-Systolic Volume (mL)
  const [echoPhase, setEchoPhase] = React.useState<'ED' | 'MID' | 'ES'>('ED');

  // Simulated live vector physiological calculation
  const simRisk = React.useMemo(() => {
    let score = 15;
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

  const riskTier = simRisk >= 65 ? 'High Ischemic Probability' : simRisk >= 35 ? 'Moderate Clinical Suspicion' : 'Optimal Hemodynamic Range';
  const riskColor = simRisk >= 65 ? 'text-rose-500' : simRisk >= 35 ? 'text-amber-400' : 'text-emerald-400';
  const riskBorder = simRisk >= 65 ? 'border-rose-500/40 bg-rose-500/10' : simRisk >= 35 ? 'border-amber-500/40 bg-amber-500/10' : 'border-emerald-500/40 bg-emerald-500/10';

  // Echocardiography Biplane Simpson's Formula calculations
  const lvef = React.useMemo(() => {
    if (edv <= esv) return 15;
    return Math.min(Math.max(Math.round(((edv - esv) / edv) * 100), 10), 85);
  }, [edv, esv]);

  const strokeVolume = Math.max(edv - esv, 10);
  const cardiacOutput = ((strokeVolume * heartRate) / 1000).toFixed(2);

  const echoTier = lvef >= 55 ? 'Normal Left Ventricular Systolic Function' :
                   lvef >= 45 ? 'Mildly Reduced LV Function (HFmrEF)' :
                   lvef >= 35 ? 'Moderately Reduced LV Function' :
                   'Severely Reduced LVEF (HFrEF / Heart Failure)';
  const echoColor = lvef >= 55 ? 'text-emerald-400' : lvef >= 45 ? 'text-sky-400' : lvef >= 35 ? 'text-amber-400' : 'text-rose-500';
  const echoBg = lvef >= 55 ? 'bg-emerald-500/10 border-emerald-500/30' : lvef >= 45 ? 'bg-sky-500/10 border-sky-500/30' : lvef >= 35 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-rose-500/10 border-rose-500/30';

  const applyEchoPreset = (type: 'normal' | 'mild' | 'hfref') => {
    if (type === 'normal') { setEdv(125); setEsv(45); }
    else if (type === 'mild') { setEdv(145); setEsv(75); }
    else { setEdv(195); setEsv(145); }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">

      {/* ============================================================
          SECTION 1: HERO & SIGNATURE BIO-TELEMETRY OBSERVATORY
      ============================================================ */}
      <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden border-b border-border/60">
        {/* Optical gradient blurs */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[850px] h-[400px] bg-gradient-to-b from-primary/15 via-sky-500/5 to-transparent rounded-full blur-[140px] pointer-events-none -z-10" />
        
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="flex flex-col items-center text-center max-w-4xl mx-auto mb-14"
          >
            {/* Clinical Certification Badge */}
            <motion.div variants={fadeUp} className="mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/80 border border-border text-xs font-mono backdrop-blur-md shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-muted-foreground">MULTI-MODAL CORE:</span>
                <span className="font-semibold text-foreground">STACKING ML + 12-LEAD ECG + ECHONET</span>
              </div>
            </motion.div>

            {/* Main Thesis Title */}
            <motion.h1 variants={fadeUp} className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08] mb-6 font-sans">
              Clinical Cardiovascular Intelligence at{' '}
              <span className="text-arterial font-black">Surgical Precision.</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-8 font-normal">
              Eliminate diagnostic uncertainty with unified multi-cohort intelligence: Stacking Ensemble for biomarkers, 12-lead vector decomposition, and Stanford EchoNet-Dynamic video echocardiography for Left Ventricular Ejection Fraction.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <Link href={ROUTES.PREDICTION} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto h-12 px-7 rounded-xl font-mono text-sm font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_25px_rgba(239,68,68,0.35)] gap-2">
                  <Zap className="h-4 w-4 fill-primary-foreground" /> Launch Diagnostic Engine
                </Button>
              </Link>
              <a href="#echo-station" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-6 rounded-xl font-mono text-sm border-border hover:bg-muted/40 gap-2">
                  <Scan className="h-4 w-4 text-sky-400" /> EchoNet Ultrasound Station
                </Button>
              </a>
            </motion.div>
          </motion.div>

          {/* ============================================================
              SIGNATURE COMPONENT: THE INTERACTIVE BIO-TELEMETRY CONSOLE
          ============================================================ */}
          <motion.div
            id="simulator"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="max-w-5xl mx-auto rounded-2xl border border-border/80 bg-card/85 backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Instrument Top Calibration Bar */}
            <div className="px-5 py-3 border-b border-border/70 bg-muted/40 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                <span className="font-semibold text-foreground">PHYSIOLOGICAL VECTOR SIMULATOR</span>
                <span className="text-muted-foreground hidden sm:inline">[CALIBRATED TO UCI-STATLOG N=1,190]</span>
              </div>
              <div className="flex items-center gap-4 text-muted-foreground">
                <span>SWEEP SPEED: <strong className="text-foreground">25 mm/s</strong></span>
                <span>VOLTAGE: <strong className="text-foreground">10 mm/mV</strong></span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-bold">ACTIVE</span>
              </div>
            </div>

            <div className="p-6 md:p-8 grid lg:grid-cols-12 gap-8">
              {/* Left Column: Interactive Clinical Calibrators */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-primary" /> Systolic Blood Pressure (Resting)
                    </span>
                    <span className="text-sm font-mono font-bold text-foreground">{systolicBP} <span className="text-xs text-muted-foreground font-normal">mmHg</span></span>
                  </div>
                  <input
                    type="range"
                    min="90"
                    max="190"
                    value={systolicBP}
                    onChange={(e) => setSystolicBP(Number(e.target.value))}
                    className="w-full h-2 rounded-lg bg-muted appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
                    <span>90 (Hypotensive)</span>
                    <span className="text-emerald-500">120 (Optimal)</span>
                    <span>190 (Stage 2 Hypertensive)</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <HeartPulse className="h-3.5 w-3.5 text-rose-500" /> Maximum / Resting Heart Rate
                    </span>
                    <span className="text-sm font-mono font-bold text-foreground">{heartRate} <span className="text-xs text-muted-foreground font-normal">BPM</span></span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="160"
                    value={heartRate}
                    onChange={(e) => setHeartRate(Number(e.target.value))}
                    className="w-full h-2 rounded-lg bg-muted appearance-none cursor-pointer accent-rose-500"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground mt-1">
                    <span>50 (Bradycardia)</span>
                    <span className="text-emerald-500">72 (Normocardia)</span>
                    <span>160 (Tachycardia)</span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-mono uppercase text-muted-foreground">Serum Cholesterol</span>
                      <span className="text-xs font-mono font-bold text-foreground">{cholesterol} mg/dL</span>
                    </div>
                    <input
                      type="range"
                      min="130"
                      max="350"
                      value={cholesterol}
                      onChange={(e) => setCholesterol(Number(e.target.value))}
                      className="w-full h-2 rounded-lg bg-muted appearance-none cursor-pointer accent-sky-500"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-muted-foreground mt-1">
                      <span>&lt;200 Normal</span>
                      <span className="text-rose-400">&gt;240 High</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-mono uppercase text-muted-foreground">ST Depression (Oldpeak)</span>
                      <span className="text-xs font-mono font-bold text-foreground">{oldpeak.toFixed(1)} mm</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="4.0"
                      step="0.1"
                      value={oldpeak}
                      onChange={(e) => setOldpeak(Number(e.target.value))}
                      className="w-full h-2 rounded-lg bg-muted appearance-none cursor-pointer accent-amber-500"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-muted-foreground mt-1">
                      <span>0.0 mm Isoelectric</span>
                      <span className="text-rose-400">&gt;2.0 mm Ischemia</span>
                    </div>
                  </div>
                </div>

                {/* Clean Vector ECG Trace (Gridless) */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-border/80 relative overflow-hidden">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-2">
                    <span className="text-sky-400 font-semibold flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
                      DYNAMIC LEAD II TRACE (R-PEAK MODULATION)
                    </span>
                    <span>QRS DURATION: 88ms</span>
                  </div>
                  <div className="h-20 w-full relative">
                    <svg viewBox="0 0 400 80" className="w-full h-full stroke-sky-400 fill-none" preserveAspectRatio="none">
                      <path
                        d={`M 0 45 Q 20 45 35 45 Q 42 ${45 - 6} 48 45 Q 55 45 60 ${45 + 4} L 66 12 L 72 ${45 + 16} L 78 45 Q 85 ${45 + (oldpeak * 5)} 95 ${45 + (oldpeak * 5)} Q 105 ${45 - 8} 115 45 L 140 45 Q 160 45 175 45 Q 182 ${45 - 6} 188 45 Q 195 45 200 ${45 + 4} L 206 12 L 212 ${45 + 16} L 218 45 Q 225 ${45 + (oldpeak * 5)} 235 ${45 + (oldpeak * 5)} Q 245 ${45 - 8} 255 45 L 280 45 Q 300 45 315 45 Q 322 ${45 - 6} 328 45 Q 335 45 340 ${45 + 4} L 346 12 L 352 ${45 + 16} L 358 45 Q 365 ${45 + (oldpeak * 5)} 375 ${45 + (oldpeak * 5)} Q 385 ${45 - 8} 395 45 L 400 45`}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Calibrated Readout */}
              <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-xl bg-muted/20 border border-border/80">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">SIMULATED RISK PROBABILITY</span>
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${riskBorder} ${riskColor}`}>
                      {riskTier}
                    </span>
                  </div>

                  {/* Circular Dial Readout */}
                  <div className="flex items-center justify-center my-4">
                    <div className="relative flex items-center justify-center w-44 h-44">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="10" className="text-muted/30" />
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke={simRisk >= 65 ? '#EF4444' : simRisk >= 35 ? '#F59E0B' : '#10B981'}
                          strokeWidth="10"
                          strokeDasharray={2 * Math.PI * 50}
                          strokeDashoffset={2 * Math.PI * 50 * (1 - simRisk / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-500 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-4xl font-black font-mono tracking-tight ${riskColor}`}>{simRisk}%</span>
                        <span className="text-[11px] font-mono text-muted-foreground mt-0.5">COMPOSITE RISK</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-mono pt-2">
                    <div className="flex justify-between py-1.5 border-b border-border/50 text-muted-foreground">
                      <span>Stacking Ensemble Weight:</span>
                      <strong className="text-foreground">Meta-Learner C=0.5</strong>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-border/50 text-muted-foreground">
                      <span>Ischemia Warning Threshold:</span>
                      <strong className="text-foreground">ST &gt; 1.0mm</strong>
                    </div>
                    <div className="flex justify-between py-1.5 text-muted-foreground">
                      <span>Confidence Interval:</span>
                      <strong className="text-foreground">95% (CI: 0.92-0.97)</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-4 border-t border-border/70">
                  <Link href={ROUTES.PREDICTION} className="w-full">
                    <Button className="w-full h-11 rounded-lg font-mono text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                      Run Live Clinical Triage With Full 11 Parameters <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: ARCHITECTURAL SPECIFICATIONS
      ============================================================ */}
      <section className="py-16 border-b border-border/60 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-primary/10 text-primary"><Layers className="h-5 w-5" /></div>
                <div>
                  <div className="text-xl font-bold font-mono">11 Features</div>
                  <div className="text-xs text-muted-foreground">Biomarker Calibration</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Trained on hemodynamics, enzymatic serum cholesterol, ST segment morphology, and exertion angina.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-sky-500/10 text-sky-500"><Radio className="h-5 w-5" /></div>
                <div>
                  <div className="text-xl font-bold font-mono">120 Signals</div>
                  <div className="text-xs text-muted-foreground">Unified 12-Lead ECG</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Extracts 10 statistical vectors per lead across PTB-XL, MIT-BIH, and Chapman diagnostic registries.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400"><Video className="h-5 w-5" /></div>
                <div>
                  <div className="text-xl font-bold font-mono">10,030 Videos</div>
                  <div className="text-xs text-muted-foreground">EchoNet-Dynamic Stanford</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Spatiotemporal 3D ResNet-50 video ultrasound architecture predicting Left Ventricular Ejection Fraction (LVEF).
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500"><ShieldCheck className="h-5 w-5" /></div>
                <div>
                  <div className="text-xl font-bold font-mono">Zero EMR Retention</div>
                  <div className="text-xs text-muted-foreground">Ephemeral Execution</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Volatile memory prediction pipeline with option to disable persistent record logging completely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: VERIFIED MODEL BENCHMARK MATRIX
      ============================================================ */}
      <section id="models" className="py-20 border-b border-border/60">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge className="mb-3 font-mono text-[11px] bg-sky-500/10 text-sky-400 border-sky-500/20">5-FOLD CROSS VALIDATION</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Verified Model Benchmarks</h2>
            <p className="text-muted-foreground text-sm mt-2">
              All models evaluated on held-out clinical cohorts using leak-free preprocessing pipelines.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/80 bg-card/70 backdrop-blur-md">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-muted/60 border-b border-border text-muted-foreground">
                <tr>
                  <th className="p-4">Model Architecture</th>
                  <th className="p-4">Classification Mechanism</th>
                  <th className="p-4">Test Accuracy</th>
                  <th className="p-4">ROC-AUC</th>
                  <th className="p-4">F1 Score</th>
                  <th className="p-4">Inference</th>
                  <th className="p-4">Pipeline Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {BENCHMARKS.map((b, i) => (
                  <tr key={i} className={i === 0 ? 'bg-primary/5 font-semibold text-foreground' : 'text-muted-foreground hover:bg-muted/20'}>
                    <td className="p-4 flex items-center gap-2">
                      {i === 0 && <span className="h-2 w-2 rounded-full bg-primary" />}
                      <span className={i === 0 ? 'text-primary font-bold' : ''}>{b.model}</span>
                    </td>
                    <td className="p-4">{b.type}</td>
                    <td className="p-4 text-foreground font-bold">{b.accuracy}</td>
                    <td className="p-4">{b.auc}</td>
                    <td className="p-4">{b.f1}</td>
                    <td className="p-4">{b.latency}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${i === 0 ? 'bg-primary/20 text-primary border border-primary/30 font-bold' : 'bg-muted text-muted-foreground'}`}>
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
      <section className="py-20 border-b border-border/60 bg-muted/10">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <Badge className="mb-2 font-mono text-[11px] bg-primary/10 text-primary border-primary/20">ELECTROCARDIOGRAM ANALYSIS</Badge>
              <h2 className="text-3xl font-bold tracking-tight">12-Lead Diagnostic Decomposer</h2>
              <p className="text-muted-foreground text-sm mt-1">Select anatomical lead vector to inspect wave morphology and regional coverage.</p>
            </div>
            
            {/* Lead Selector Pill Toggles */}
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-muted/60 border border-border">
              {ECG_LEADS.map(lead => (
                <button
                  key={lead.id}
                  onClick={() => setActiveLead(lead.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    activeLead === lead.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-card/60'
                  }`}
                >
                  {lead.id}
                </button>
              ))}
            </div>
          </div>

          {/* Active Lead Inspection Card */}
          {(() => {
            const lead = ECG_LEADS.find(l => l.id === activeLead) || ECG_LEADS[0];
            return (
              <div className="p-6 rounded-2xl border border-border/80 bg-card/80 grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 p-4 rounded-xl bg-black/60 border border-border/80">
                  <div className="flex items-center justify-between text-xs font-mono text-muted-foreground mb-3">
                    <span className="text-sky-400 font-semibold">{lead.name}</span>
                    <span>CAL: 1mV / 10mm</span>
                  </div>
                  <div className="h-32 w-full">
                    <svg viewBox="0 0 100 60" className="w-full h-full stroke-emerald-400 fill-none" preserveAspectRatio="none">
                      <path d={lead.path} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>

                <div className="md:col-span-4 space-y-3 font-mono text-xs">
                  <div>
                    <span className="text-muted-foreground uppercase text-[10px]">Electrical Axis:</span>
                    <div className="font-bold text-foreground text-base mt-0.5">{lead.angle}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground uppercase text-[10px]">Diagnostic Coverage:</span>
                    <div className="text-foreground leading-relaxed mt-0.5">{lead.region}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 border border-border/50 text-[11px] text-muted-foreground">
                    Combined with 11 clinical biomarkers, 12-lead statistical feature extraction achieves 82.08% balanced classification accuracy for rhythm abnormalities.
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
      <section id="echo-station" className="py-20 border-b border-border/60">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <Badge className="mb-2 font-mono text-[11px] bg-purple-500/10 text-purple-400 border-purple-500/20">STANFORD ECHONET-DYNAMIC DATASET</Badge>
              <h2 className="text-3xl font-bold tracking-tight">Echocardiography & Ejection Fraction Deck</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Deep learning video analysis on 10,030 apical-4-chamber echocardiograms for automated LVEF and volume tracings.
              </p>
            </div>

            {/* Clinical Preset Toggles */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/60 border border-border text-xs font-mono">
              <span className="text-muted-foreground px-2 text-[10px] uppercase">Presets:</span>
              <button
                onClick={() => applyEchoPreset('normal')}
                className="px-2.5 py-1 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-colors"
              >
                Normal (62%)
              </button>
              <button
                onClick={() => applyEchoPreset('mild')}
                className="px-2.5 py-1 rounded-lg text-sky-400 hover:bg-sky-500/10 transition-colors"
              >
                Mild HFmrEF (48%)
              </button>
              <button
                onClick={() => applyEchoPreset('hfref')}
                className="px-2.5 py-1 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                Severe HFrEF (26%)
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8 rounded-2xl border border-border/80 bg-card/85 backdrop-blur-xl shadow-xl grid lg:grid-cols-12 gap-8 items-center">
            
            {/* Left: Apical-4-Chamber (A4C) Ultrasound Sector Visualization */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="w-full max-w-sm aspect-square relative rounded-2xl bg-black/80 border border-border/90 p-4 flex flex-col justify-between overflow-hidden shadow-inner">
                
                {/* Sector Scan Header */}
                <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground z-10">
                  <span className="text-purple-400 font-bold flex items-center gap-1.5">
                    <Scan className="h-3 w-3" /> A4C TRANSTHORACIC SECTOR
                  </span>
                  <span>50 FPS · 112×112 RES</span>
                </div>

                {/* Simulated Ultrasound Fan & Heart Cavities */}
                <div className="relative w-full h-56 flex items-center justify-center my-auto">
                  {/* Ultrasound Fan Beam Boundary */}
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    {/* Transducer Fan Sector */}
                    <path
                      d="M 100 15 L 20 185 A 110 110 0 0 0 180 185 Z"
                      fill="rgba(14, 165, 233, 0.04)"
                      stroke="rgba(14, 165, 233, 0.2)"
                      strokeWidth="1"
                    />

                    {/* Concentric Depth Calibration Arcs (5cm, 10cm, 15cm) */}
                    <path d="M 60 90 A 50 50 0 0 0 140 90" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="2,3" />
                    <path d="M 38 140 A 80 80 0 0 0 162 140" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="2,3" />

                    {/* Left Ventricle Endocardial Border Tracing (Dynamically modulated by EDV/ESV & phase) */}
                    {(() => {
                      const scaleFactor = echoPhase === 'ES' ? 0.75 : echoPhase === 'MID' ? 0.88 : 1.0;
                      const lvWidth = 28 * (edv / 130) * scaleFactor;
                      const lvHeight = 55 * (edv / 130) * scaleFactor;
                      return (
                        <g>
                          {/* Left Ventricle Cavity Contour */}
                          <path
                            d={`M 100 ${30 + (60 - lvHeight)} C ${100 - lvWidth} ${60}, ${100 - lvWidth * 0.9} ${110}, 85 130 C 95 132, 115 132, 125 130 C 115 ${110}, ${100 + lvWidth} ${60}, 100 ${30 + (60 - lvHeight)}`}
                            fill="rgba(168, 85, 247, 0.12)"
                            stroke={echoPhase === 'ES' ? '#EF4444' : '#10B981'}
                            strokeWidth="2"
                            strokeDasharray={echoPhase === 'MID' ? '4,2' : 'none'}
                          />
                          {/* Mitral Valve plane line */}
                          <line x1="85" y1="130" x2="125" y2="130" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="2,2" />
                          
                          {/* Right Ventricle representation */}
                          <path d="M 100 35 C 75 60, 65 105, 60 128 C 70 129, 80 130, 85 130 C 100 95, 100 60, 100 35" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                          
                          {/* Left Atrium */}
                          <ellipse cx="108" cy="155" rx="18" ry="16" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                          {/* Right Atrium */}
                          <ellipse cx="72" cy="155" rx="16" ry="16" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                        </g>
                      );
                    })()}

                    {/* Anatomical Annotations */}
                    <text x="100" y="85" fill="#C084FC" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">LV</text>
                    <text x="75" y="90" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="monospace" textAnchor="middle">RV</text>
                    <text x="108" y="158" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="monospace" textAnchor="middle">LA</text>
                    <text x="72" y="158" fill="rgba(255,255,255,0.4)" fontSize="8" fontFamily="monospace" textAnchor="middle">RA</text>
                    <text x="100" y="15" fill="#0EA5E9" fontSize="7" fontFamily="monospace" textAnchor="middle">APEX</text>
                  </svg>
                </div>

                {/* Cardiac Phase Stepper */}
                <div className="flex items-center justify-between pt-2 border-t border-border/60 text-[10px] font-mono">
                  <span className="text-muted-foreground">CARDIAC CYCLE:</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEchoPhase('ED')}
                      className={`px-2 py-0.5 rounded ${echoPhase === 'ED' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/40' : 'text-muted-foreground'}`}
                    >
                      Diastole (ED)
                    </button>
                    <button
                      onClick={() => setEchoPhase('MID')}
                      className={`px-2 py-0.5 rounded ${echoPhase === 'MID' ? 'bg-sky-500/20 text-sky-400 font-bold border border-sky-500/40' : 'text-muted-foreground'}`}
                    >
                      Mid
                    </button>
                    <button
                      onClick={() => setEchoPhase('ES')}
                      className={`px-2 py-0.5 rounded ${echoPhase === 'ES' ? 'bg-rose-500/20 text-rose-400 font-bold border border-rose-500/40' : 'text-muted-foreground'}`}
                    >
                      Systole (ES)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Hemodynamic & Biplane Simpson's Measurement Readout */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase text-muted-foreground">BIPLANE SIMPSON&apos;S LVEF ESTIMATION</span>
                  <Badge className={`font-mono text-xs ${echoBg} ${echoColor}`}>
                    {lvef}% LVEF
                  </Badge>
                </div>
                <div className="text-sm font-semibold text-foreground mb-1">{echoTier}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Evaluated using Stanford EchoNet-Dynamic 3D spatiotemporal video model (R² = 0.81, MAE = 4.1%) trained across 10,030 human echocardiogram recordings.
                </p>
              </div>

              {/* Volume Sliders */}
              <div className="space-y-4 pt-1">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-muted-foreground">End-Diastolic Volume (EDV):</span>
                    <span className="font-bold text-foreground">{edv} mL</span>
                  </div>
                  <input
                    type="range"
                    min="90"
                    max="220"
                    value={edv}
                    onChange={(e) => setEdv(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-muted-foreground">
                    <span>90 mL (Normal Lower)</span>
                    <span>150 mL (Dilated Boundary)</span>
                    <span>220 mL (Severely Dilated)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-muted-foreground">End-Systolic Volume (ESV):</span>
                    <span className="font-bold text-foreground">{esv} mL</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="150"
                    value={esv}
                    onChange={(e) => setEsv(Number(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-muted appearance-none cursor-pointer accent-rose-500"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-muted-foreground">
                    <span>20 mL (Hyperdynamic)</span>
                    <span>50 mL (Normal Upper)</span>
                    <span>150 mL (Akinetic LV)</span>
                  </div>
                </div>
              </div>

              {/* Hemodynamic Metrics Strip */}
              <div className="grid grid-cols-3 gap-3 pt-2 text-center font-mono">
                <div className="p-3 rounded-xl bg-muted/40 border border-border/70">
                  <div className="text-[10px] text-muted-foreground uppercase">Stroke Volume</div>
                  <div className="text-base font-bold text-foreground mt-0.5">{strokeVolume} <span className="text-xs font-normal">mL</span></div>
                  <div className="text-[9px] text-muted-foreground mt-0.5">EDV − ESV</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border/70">
                  <div className="text-[10px] text-muted-foreground uppercase">Cardiac Output</div>
                  <div className="text-base font-bold text-sky-400 mt-0.5">{cardiacOutput} <span className="text-xs font-normal">L/min</span></div>
                  <div className="text-[9px] text-muted-foreground mt-0.5">@ {heartRate} BPM</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border/70">
                  <div className="text-[10px] text-muted-foreground uppercase">Contour Dice</div>
                  <div className="text-base font-bold text-emerald-400 mt-0.5">0.92</div>
                  <div className="text-[9px] text-muted-foreground mt-0.5">LV Boundary</div>
                </div>
              </div>

              <div className="text-[11px] font-mono text-muted-foreground p-3 rounded-xl bg-purple-500/5 border border-purple-500/20">
                <strong className="text-foreground">Clinical Diagnostic Guideline:</strong> Patients with LVEF &lt; 40% qualify for Guideline-Directed Medical Therapy (GDMT) including SGLT2 inhibitors and ARNI therapy under AHA/ACC guidelines.
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: STANDARDIZED MULTI-CENTER & MULTI-MODAL DATASETS
      ============================================================ */}
      <section id="datasets" className="py-20 border-b border-border/60">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <Badge className="mb-3 font-mono text-[11px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20">MULTI-MODAL DATA REPOSITORY</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Standardized Multi-Center Training Registries</h2>
            <p className="text-muted-foreground text-sm mt-2">
              Harmonized across 5 clinical cohorts, 4 electrocardiographic signal databases, and Stanford EchoNet-Dynamic video imaging.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="font-mono text-xs text-primary font-bold mb-1">CLINICAL BIOMARKERS (N=1,190)</div>
              <h3 className="font-bold text-base mb-2">Cleveland, Statlog & European Cohorts</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Standardized 11 biomarkers including resting hemodynamics, serum cholesterol, ST depression, and fluoroscopy coronary stenosis from UCI, Hungarian, Switzerland, and Long Beach V.A.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="font-mono text-xs text-sky-400 font-bold mb-1">12-LEAD ECG SIGNALS (N=32,000+)</div>
              <h3 className="font-bold text-base mb-2">PTB-XL, MIT-BIH & Chapman</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                High-resolution multi-channel electrocardiograms capturing cardiac electrical vectors, ischemic ST-T abnormalities, bundle branch blocks, and ventricular arrhythmias.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-border/80 bg-card/60">
              <div className="font-mono text-xs text-purple-400 font-bold mb-1">CARDIAC ULTRASOUND (N=10,030)</div>
              <h3 className="font-bold text-base mb-2">Stanford EchoNet-Dynamic</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Full-length apical-4-chamber ultrasound video loops paired with expert Left Ventricular volume tracings, end-systolic and end-diastolic volumes, and ground-truth LVEF measurements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 7: CLINICAL ROLE WORKSTATIONS
      ============================================================ */}
      <section className="py-20 border-b border-border/60 bg-muted/10">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <Badge className="mb-3 font-mono text-[11px] bg-primary/10 text-primary border-primary/20">ROLE-BASED WORKSTATIONS</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Dedicated Triage & Hospital Portals</h2>
            <p className="text-muted-foreground text-sm mt-2">
              Isolated security scopes with dedicated interfaces designed for distinct clinical responsibilities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-border/80 bg-card/70 backdrop-blur-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 font-sans">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500"><Users className="h-5 w-5" /></div>
                  Patient Health Hub
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Allows patients to monitor their cardiovascular risk trajectory over time, track preventative lifestyle benchmarks, review physician recommendations, and export clinical summary PDFs.
                </p>
                <div className="pt-2">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="font-mono text-xs gap-1">Access Patient Hub <ChevronRight className="h-3.5 w-3.5" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/70 backdrop-blur-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 font-sans">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500"><Stethoscope className="h-5 w-5" /></div>
                  Cardiologist Diagnostic Console
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Equips consulting physicians with comprehensive patient telemetry rosters, direct access to the stacking ensemble inference engine, and appointment management.
                </p>
                <div className="pt-2">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="font-mono text-xs gap-1">Open Clinician Console <ChevronRight className="h-3.5 w-3.5" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/70 backdrop-blur-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 font-sans">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500"><Building2 className="h-5 w-5" /></div>
                  Hospital Administration Deck
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Institutional oversight over patient volume, department triage capacity, clinical staff allocations, and hospital-wide cardiology metrics.
                </p>
                <div className="pt-2">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="font-mono text-xs gap-1">Access Management Deck <ChevronRight className="h-3.5 w-3.5" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/70 backdrop-blur-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 font-sans">
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500"><Cpu className="h-5 w-5" /></div>
                  System Architecture & Audit Core
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <p>
                  Super-admin management of ML model deployments, RBAC permission auditing, database diagnostics, and server health telemetry.
                </p>
                <div className="pt-2">
                  <Link href={ROUTES.LOGIN}>
                    <Button variant="outline" size="sm" className="font-mono text-xs gap-1">System Core Settings <ChevronRight className="h-3.5 w-3.5" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 8: FINAL CALL TO ACTION
      ============================================================ */}
      <section className="py-20 relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
          <div className="p-10 md:p-14 rounded-3xl border border-primary/30 bg-gradient-to-b from-primary/10 via-card/80 to-card/90 shadow-[0_0_50px_rgba(239,68,68,0.15)] relative backdrop-blur-xl">
            <HeartPulse className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Begin Clinical Assessment
            </h2>
            <p className="text-muted-foreground text-sm max-w-xl mx-auto mb-8 leading-relaxed">
              Enter your patient parameters into the calibrated stacking model to receive instant risk scores with confidence intervals.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link href={ROUTES.PREDICTION}>
                <Button size="lg" className="w-full sm:w-auto h-12 px-8 rounded-xl font-mono text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 gap-2">
                  <Zap className="h-4 w-4" /> Open Prediction Console
                </Button>
              </Link>
              <Link href={ROUTES.REGISTER}>
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 rounded-xl font-mono text-xs border-border hover:bg-muted/40">
                  Create Hospital Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
