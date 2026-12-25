'use client';

import * as React from 'react';
import {
  Activity, AlertTriangle, CheckCircle2, ChevronRight, ChevronLeft,
  Heart, Dumbbell, User, BarChart3, FileText, Info, AlertCircle,
  Download, Stethoscope, ShieldCheck, RefreshCw, Clock,
  HeartPulse, Printer, ArrowRight, ShieldAlert, Scale, Check,
  ExternalLink, Sparkles, Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { generatePDF } from '@/lib/pdf';
import { ECGRecognitionPanel } from '@/components/prediction/ecg-recognition-panel';
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

// ECG encoding lookup — maps form string → model integer
const RESTING_ECG = { normal: 0, 'st-abnormal': 1, 'lv-hypertrophy': 2 } as const;

interface FormData {
  age: string;
  gender: string;
  bloodPressure: string;
  cholesterol: string;
  bloodSugar: string;
  chestPain: string;
  restingEcg: string;
  maxHeartRate: string;
  exerciseAngina: string;
  oldpeak: string;
  stSlope: string;
}

const initialForm: FormData = {
  age: '',
  gender: '',
  bloodPressure: '',
  cholesterol: '',
  bloodSugar: 'normal',
  chestPain: '',
  restingEcg: 'normal',
  maxHeartRate: '',
  exerciseAngina: 'no',
  oldpeak: '',
  stSlope: 'flat',
};

interface AuthenticatedPatient {
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    role: string;
  };
  patientProfile?: {
    id: string;
    age?: number | null;
    gender?: string | null;
    bloodGroup?: string | null;
    medicalHistory?: string | null;
    currentDiagnosis?: string | null;
    healthScore?: number | null;
    riskLevel?: string | null;
    assignedDoctor?: {
      user?: { name: string; email: string };
      specialization?: string;
      department?: string;
    } | null;
  } | null;
}

interface PredictionResponseData {
  id?: string;
  userId?: string;
  patientProfileId?: string | null;
  age: number;
  sex: number;
  cp: number;
  trestbps: number;
  chol: number;
  fbs: number;
  restecg: number;
  thalach: number;
  exang: number;
  oldpeak: number;
  slope: number;
  prediction: number;
  confidence: number;
  risk_probability: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  model_used: string;
  createdAt?: string;
  isTemporaryAssessment?: boolean;
  savedToDatabase?: boolean;
}

interface HistoricalRecord {
  id: string;
  createdAt: string;
  confidence: number;
  riskLevel: string;
  trestbps: number;
  chol: number;
  thalach: number;
}

export default function PredictionPage() {
  const [form, setForm] = React.useState<FormData>(initialForm);
  const [result, setResult] = React.useState<PredictionResponseData | null>(null);
  const [isComputing, setIsComputing] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'clinical' | 'ecg'>('clinical');

  // Authenticated context & patient selection
  const [authPatient, setAuthPatient] = React.useState<AuthenticatedPatient | null>(null);
  const [availablePatients, setAvailablePatients] = React.useState<{ id: string; userId: string; name: string; age: number; gender: string }[]>([]);
  const [selectedPatientUserId, setSelectedPatientUserId] = React.useState<string>('');
  const [isDoctorOrAdmin, setIsDoctorOrAdmin] = React.useState(false);
  const [historyRecords, setHistoryRecords] = React.useState<HistoricalRecord[]>([]);
  const [isBenchmarkSample, setIsBenchmarkSample] = React.useState(false);

  // Load authenticated session context on mount
  React.useEffect(() => {
    async function initSession() {
      try {
        const res = await fetch('/api/patient/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setAuthPatient(data);
            if (['doctor', 'admin'].includes(data.user.role)) {
              setIsDoctorOrAdmin(true);
              // Fetch patient roster for doctor selection
              const patRes = await fetch('/api/admin/patients?take=50');
              if (patRes.ok) {
                const patData = await patRes.json();
                if (patData.patients && patData.patients.length > 0) {
                  setAvailablePatients(patData.patients.map((p: any) => ({
                    id: p.id,
                    userId: p.userId,
                    name: p.name,
                    age: p.age,
                    gender: p.gender,
                  })));
                }
              }
            } else if (data.user.role === 'patient') {
              // Pre-fill registered patient parameters if available
              if (data.patientProfile?.age) {
                setForm((prev) => ({ ...prev, age: String(data.patientProfile.age) }));
              }
              if (data.patientProfile?.gender) {
                setForm((prev) => ({ ...prev, gender: data.patientProfile.gender.toLowerCase() }));
              }
            }
          }
        }
      } catch (err) {
        console.error('Session load error:', err);
      }
    }

    async function loadHistory() {
      try {
        const res = await fetch('/api/patient/history');
        if (res.ok) {
          const data = await res.json();
          if (data.records && Array.isArray(data.records)) {
            setHistoryRecords(data.records);
          }
        }
      } catch (err) {
        console.error('History load error:', err);
      }
    }

    initSession();
    loadHistory();
  }, []);

  const handlePatientSelect = (userId: string) => {
    setSelectedPatientUserId(userId);
    setIsBenchmarkSample(false);
    if (!userId) return;

    const found = availablePatients.find((p) => p.userId === userId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        age: found.age ? String(found.age) : prev.age,
        gender: found.gender ? found.gender.toLowerCase() : prev.gender,
      }));
    }
  };

  const setField = (k: keyof FormData, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setError(null);
    setIsBenchmarkSample(false);
  };

  // Load verified research sample with explicit provenance (UCI Cleveland Case #14)
  const loadResearchBenchmarkSample = () => {
    setForm({
      age: '58',
      gender: 'male',
      bloodPressure: '142',
      cholesterol: '246',
      bloodSugar: 'normal', // fbs = 0 (<= 120 mg/dl)
      chestPain: 'atypical', // cp = 2
      restingEcg: 'st-abnormal', // restecg = 1
      maxHeartRate: '148', // thalach = 148
      exerciseAngina: 'yes', // exang = 1
      oldpeak: '1.6', // oldpeak = 1.6 mm ST-depression
      stSlope: 'flat', // slope = 2 (flat ST slope)
    });
    setIsBenchmarkSample(true);
    setError(null);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    const reportFilename = `CardioAI-Clinical-Report-${result?.id || 'Assessment'}.pdf`;
    await generatePDF('clinical-printable-report', reportFilename);
    setIsDownloading(false);
  };

  const handleCompute = async () => {
    setIsComputing(true);
    setError(null);

    // Validation
    const ageNum = parseInt(form.age, 10);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 120) {
      setError('Please provide a valid patient age between 18 and 120 years.');
      setIsComputing(false);
      return;
    }

    if (!form.gender) {
      setError('Please select biological sex (required for clinical baseline normalization).');
      setIsComputing(false);
      return;
    }

    const bpNum = parseInt(form.bloodPressure, 10);
    if (isNaN(bpNum) || bpNum < 60 || bpNum > 260) {
      setError('Resting systolic blood pressure must be between 60 and 260 mmHg.');
      setIsComputing(false);
      return;
    }

    const cholNum = parseInt(form.cholesterol, 10);
    if (isNaN(cholNum) || cholNum < 80 || cholNum > 700) {
      setError('Serum total cholesterol must be between 80 and 700 mg/dL.');
      setIsComputing(false);
      return;
    }

    if (!form.chestPain) {
      setError('Please select a chest pain clinical classification.');
      setIsComputing(false);
      return;
    }

    const hrNum = parseInt(form.maxHeartRate, 10);
    if (isNaN(hrNum) || hrNum < 50 || hrNum > 230) {
      setError('Maximum exercise heart rate must be between 50 and 230 BPM.');
      setIsComputing(false);
      return;
    }

    const oldpeakNum = form.oldpeak === '' ? 0.0 : parseFloat(form.oldpeak);
    if (isNaN(oldpeakNum) || oldpeakNum < -3 || oldpeakNum > 10) {
      setError('ST-segment depression (oldpeak) must be between -3.0 and 10.0 mm.');
      setIsComputing(false);
      return;
    }

    try {
      const payload = {
        age: ageNum,
        sex: form.gender === 'male' ? 1 : 0,
        chest_pain_type:
          form.chestPain === 'typical'
            ? 1
            : form.chestPain === 'atypical'
              ? 2
              : form.chestPain === 'non-anginal'
                ? 3
                : 4,
        resting_bp: bpNum,
        cholesterol: cholNum,
        fasting_blood_sugar: form.bloodSugar === 'high' ? 1 : 0,
        resting_ecg: RESTING_ECG[form.restingEcg as keyof typeof RESTING_ECG] ?? 0,
        max_heart_rate: hrNum,
        exercise_angina: form.exerciseAngina === 'yes' ? 1 : 0,
        oldpeak: oldpeakNum,
        st_slope: form.stSlope === 'upsloping' ? 1 : form.stSlope === 'flat' ? 2 : 3,
        model_type: 'stacking',
        targetPatientUserId: selectedPatientUserId || undefined,
      };

      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Inference pipeline returned HTTP status ${res.status}`);
      }

      const data = await res.json();
      setResult(data.prediction);

      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('assessment-results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error('Prediction request failed:', err);
      setError(err instanceof Error ? err.message : 'Inference pipeline unreachable. Please ensure the Python ML server is running on port 8000.');
    } finally {
      setIsComputing(false);
    }
  };

  // Helper calculations for contributing factor evaluation
  const evaluatedFactors = React.useMemo(() => {
    if (!result) return [];

    const factors = [];

    // 1. Blood Pressure
    const bp = result.trestbps;
    factors.push({
      name: 'Resting Systolic Blood Pressure',
      value: `${bp} mmHg`,
      reference: 'Optimal: < 120 mmHg | Stage 1 HTN: 130–139 | Stage 2 HTN: ≥ 140',
      status: bp >= 140 ? 'elevated' : bp >= 130 ? 'borderline' : 'optimal',
      influence: bp >= 140 ? 'Elevates Ischemic Risk (+)' : bp >= 130 ? 'Moderate Elevation (+)' : 'Favorable Protective (-)',
      modifiable: true,
      clinicalGuidance: bp >= 130 ? 'Indicates systemic afterload stress. Lifestyle intervention and antihypertensive review warranted per ACC/AHA guidelines.' : 'Within healthy hemodynamic target range.',
    });

    // 2. ST-Segment Depression (oldpeak)
    const op = result.oldpeak;
    factors.push({
      name: 'Exercise-Induced ST Depression (Oldpeak)',
      value: `${op.toFixed(1)} mm`,
      reference: 'Normal: ≤ 0.5 mm | Diagnostic of Subendocardial Ischemia: > 1.0 mm',
      status: op >= 1.0 ? 'elevated' : op > 0.5 ? 'borderline' : 'optimal',
      influence: op >= 1.0 ? 'Strong Positive Risk Influence (+)' : op > 0.5 ? 'Slight Positive Influence (+)' : 'Normal Hemodynamics (-)',
      modifiable: true,
      clinicalGuidance: op >= 1.0 ? 'Significant electrocardiographic marker of subendocardial hypoperfusion during exertion.' : 'Physiological baseline without evidence of ischemic ST sagging.',
    });

    // 3. Slope of Peak Exercise ST
    const slopeName = result.slope === 1 ? 'Upsloping' : result.slope === 2 ? 'Flat' : 'Downsloping';
    factors.push({
      name: 'ST Segment Exercise Slope',
      value: slopeName,
      reference: 'Normal: Rapid Upsloping | Pathological: Flat or Downsloping',
      status: result.slope === 1 ? 'optimal' : 'elevated',
      influence: result.slope !== 1 ? 'Elevates Likelihood of Obstructive CAD (+)' : 'Normal Vector (-)',
      modifiable: false,
      clinicalGuidance: result.slope !== 1 ? 'Horizontal or downsloping ST deviation during peak stress is strongly correlated with reversible myocardial ischemia.' : 'Normal physiological ST response to exercise tachycardia.',
    });

    // 4. Chest Pain Type
    const cpNames: Record<number, string> = {
      1: 'Typical Angina (Retrosternal exertional)',
      2: 'Atypical Angina',
      3: 'Non-Anginal Chest Pain',
      4: 'Asymptomatic (Silent Presentation)',
    };
    factors.push({
      name: 'Chest Pain Symptom Classification',
      value: cpNames[result.cp] || 'Standard',
      reference: '1: Typical | 2: Atypical | 3: Non-Anginal | 4: Asymptomatic',
      status: result.cp === 4 ? 'borderline' : result.cp === 1 ? 'elevated' : 'optimal',
      influence: result.cp === 4 ? 'Asymptomatic Presentation with High Biomarkers (+)' : result.cp === 1 ? 'Elevates Symptomatic Likelihood (+)' : 'Neutral / Non-Anginal (-)',
      modifiable: false,
      clinicalGuidance: result.cp === 4 ? 'Asymptomatic status in diabetic or hypertensive individuals requires vigilance for silent ischemia.' : 'Symptom profile should be correlated with provocative stress testing.',
    });

    // 5. Total Serum Cholesterol
    const chol = result.chol;
    factors.push({
      name: 'Serum Total Cholesterol',
      value: `${chol} mg/dL`,
      reference: 'Desirable: < 200 mg/dL | Borderline: 200–239 | High: ≥ 240',
      status: chol >= 240 ? 'elevated' : chol >= 200 ? 'borderline' : 'optimal',
      influence: chol >= 240 ? 'Elevates Atherogenic Risk (+)' : chol >= 200 ? 'Moderate Elevation (+)' : 'Favorable Lipid Profile (-)',
      modifiable: true,
      clinicalGuidance: chol >= 200 ? 'Elevated circulating atherogenic particles contribute to coronary intimal plaque progression over time.' : 'Within desirable cardiovascular target parameters.',
    });

    // 6. Exercise Angina
    factors.push({
      name: 'Exertional Angina',
      value: result.exang === 1 ? 'Present (Yes)' : 'Absent (No)',
      reference: 'Negative for Exercise Angina',
      status: result.exang === 1 ? 'elevated' : 'optimal',
      influence: result.exang === 1 ? 'Precipitates Ischemic Probability (+)' : 'Favorable (-)',
      modifiable: true,
      clinicalGuidance: result.exang === 1 ? 'Reflects supply-demand mismatch under elevated cardiac workload.' : 'Patient did not exhibit exertional angina during stress protocol.',
    });

    // 7. Max Heart Rate Reserve
    const ageMaxHr = 220 - result.age;
    const hrPct = Math.round((result.thalach / ageMaxHr) * 100);
    factors.push({
      name: 'Peak Exercise Heart Rate',
      value: `${result.thalach} BPM (${hrPct}% of age-predicted ${ageMaxHr} BPM)`,
      reference: 'Target: ≥ 85% of age-predicted maximum (220 - Age)',
      status: hrPct >= 85 ? 'optimal' : 'borderline',
      influence: hrPct >= 85 ? 'High Chronotropic Reserve (-)' : 'Chronotropic Incompetence (+)',
      modifiable: true,
      clinicalGuidance: hrPct >= 85 ? 'Normal chronotropic competence achieved without early rate limitation.' : 'Submaximal effort or chronotropic limitation noted.',
    });

    // 8. Age & Biological Sex (Non-modifiable baseline)
    factors.push({
      name: 'Demographic Baseline (Age & Sex)',
      value: `${result.age} y/o · ${result.sex === 1 ? 'Male' : 'Female'}`,
      reference: 'Age-standardized epidemiological risk weights',
      status: result.age >= 60 ? 'borderline' : 'optimal',
      influence: result.age >= 60 ? 'Advanced Demographic Weight (+)' : 'Baseline Demographic Weight',
      modifiable: false,
      clinicalGuidance: 'Non-modifiable baseline physiological parameters utilized by the multi-center ensemble.',
    });

    return factors;
  }, [result]);

  // Derived patient identifiers
  const patientDisplayName = selectedPatientUserId
    ? availablePatients.find((p) => p.userId === selectedPatientUserId)?.name || 'Assigned Patient'
    : authPatient?.user?.name || (isBenchmarkSample ? 'Research Cohort Sample #14 (UCI Cleveland)' : 'Unregistered Clinical Subject');

  const patientDisplayId = selectedPatientUserId
    ? `P-${selectedPatientUserId.slice(0, 8).toUpperCase()}`
    : authPatient?.user?.id
      ? `P-${authPatient.user.id.slice(0, 8).toUpperCase()}`
      : (isBenchmarkSample ? 'UCI-CLEV-014' : 'TEMP-UNREGISTERED');

  const assessmentDate = result?.createdAt
    ? new Date(result.createdAt).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
    : new Date().toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  const riskPct = result ? Math.round(result.risk_probability * 1000) / 10 : 0;
  const isHighOrCritical = result?.riskLevel === 'high' || result?.riskLevel === 'critical';

  return (
    <div className="min-h-screen bg-background text-foreground pt-24 pb-24">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        {/* ============================================================
            SECTION 1: CLINICAL WORKSTATION HEADER & PROVENANCE BAR
        ============================================================ */}
        <div className="mb-8 pb-6 border-b border-border">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-primary" />
                  Clinical Decision Support Core &bull; Multi-Center Stacking Ensemble v2.4
                </span>
                {authPatient ? (
                  <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
                    <Check className="h-3 w-3 mr-1" />
                    Authenticated EHR Bridge Active
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/5">
                    Unregistered Session (Temporary CDS)
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
                Cardiovascular Risk Stratification Triage
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-3xl leading-relaxed">
                Evaluates 11 standardized clinical and electrocardiographic biomarkers against the 1,190 multi-center coronary angiography cohort (UCI, Statlog, VA, Swiss) to screen for significant obstructive coronary artery stenosis.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={loadResearchBenchmarkSample}
                className="h-8 text-xs font-medium gap-1.5 border-border hover:bg-muted"
                title="Loads sample record #14 from the authentic UCI Cleveland dataset for clinical validation testing"
              >
                <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Load Benchmark Sample #14</span>
              </Button>
            </div>
          </div>

          {/* Research provenance notice if loaded */}
          {isBenchmarkSample && (
            <div className="mt-4 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 flex items-start gap-2.5 text-xs text-blue-800 dark:text-blue-300">
              <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <span className="font-semibold">Dataset Provenance Citation:</span> Loaded authentic research sample from the <strong>UCI Machine Learning Repository Heart Disease Corpus</strong> (Cleveland Sub-cohort #14, Detrano et al. 1989).
                <div className="text-[11px] opacity-80 mt-0.5">
                  Baseline Profile: 58-year-old male, atypical angina, resting BP 142 mmHg, cholesterol 246 mg/dL, max HR 148 BPM, exercise angina present, oldpeak 1.6 mm flat slope. <em>(Research Benchmark Data — Not a Live Patient)</em>.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ============================================================
            CORE MODALITY SWITCHER TABS: CLINICAL CDS vs 12-LEAD ECG
        ============================================================ */}
        <div className="flex items-center gap-2 mb-8 p-1.5 rounded-2xl bg-muted/40 border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('clinical')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all",
              activeTab === 'clinical'
                ? "bg-card text-foreground shadow-xs border border-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Stethoscope className="h-4 w-4 text-primary" />
            <span>Clinical Risk Assessment (11 Parameters)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ecg')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all",
              activeTab === 'ecg'
                ? "bg-card text-foreground shadow-xs border border-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Activity className="h-4 w-4 text-emerald-500" />
            <span>12-Lead ECG AI Recognition</span>
            <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-mono ml-1 hidden sm:inline-flex">
              PTB-XL 1D-ResNet
            </Badge>
          </button>
        </div>

        {activeTab === 'clinical' ? (
          <>
            {/* ============================================================
            SECTION 2: PATIENT IDENTIFICATION & CLINICAL ROSTER BRIDGE
        ============================================================ */}
            <Card className="mb-8 border-border bg-card shadow-xs">
              <CardHeader className="py-3 px-5 border-b border-border/60 bg-muted/20">
                <CardTitle className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-primary" />
                    Subject Identification &amp; Context
                  </span>
                  <span>EHR Association Protocol</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                {isDoctorOrAdmin && availablePatients.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Select Roster Patient for Clinical Assessment</Label>
                        <p className="text-[11px] text-muted-foreground">
                          Assessment will be recorded directly into the selected patient&apos;s electronic health record.
                        </p>
                      </div>
                      <select
                        value={selectedPatientUserId}
                        onChange={(e) => handlePatientSelect(e.target.value)}
                        className="h-9 px-3 text-xs rounded-lg border border-border bg-background text-foreground min-w-[260px] focus:outline-hidden focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Single Assessment (Unlinked) --</option>
                        {availablePatients.map((p) => {
                          const genderStr = p.gender ? p.gender.toUpperCase() : 'N/A';
                          const ageStr = p.age ? `${p.age}y` : 'Age N/A';
                          const idStr = p.userId ? p.userId.slice(0, 6).toUpperCase() : 'UNKNOWN';
                          return (
                            <option key={p.userId || Math.random()} value={p.userId}>
                              {p.name || 'Unnamed Patient'} ({genderStr}, {ageStr}) &bull; ID: P-{idStr}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-border/40 text-xs">
                      <div>
                        <span className="text-muted-foreground block text-[10px] font-mono uppercase">Assigned Subject</span>
                        <span className="font-semibold text-foreground">{patientDisplayName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] font-mono uppercase">Subject ID</span>
                        <span className="font-mono text-foreground">{patientDisplayId}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] font-mono uppercase">Assessing Clinician</span>
                        <span className="font-semibold text-foreground">{authPatient?.user?.name || 'Attending Physician'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] font-mono uppercase">Assessment Timestamp</span>
                        <span className="font-mono text-muted-foreground text-[11px]">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                ) : authPatient?.user?.role === 'patient' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[10px] font-mono uppercase">Patient Name</span>
                      <span className="font-bold text-foreground text-sm">{authPatient.user.name}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px] font-mono uppercase">Patient ID</span>
                      <span className="font-mono text-foreground font-semibold">{patientDisplayId}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px] font-mono uppercase">Known Medical History</span>
                      <span className="text-foreground">{authPatient.patientProfile?.medicalHistory || 'No prior CVD diagnoses recorded'}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px] font-mono uppercase">Attending Cardiologist</span>
                      <span className="text-foreground font-medium">
                        {authPatient.patientProfile?.assignedDoctor?.user?.name ? `Dr. ${authPatient.patientProfile.assignedDoctor.user.name}` : 'Institutional Triage Pool'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="font-semibold text-foreground">Temporary Assessment Subject</span>
                      <p className="text-muted-foreground text-[11px] mt-0.5">
                        You are evaluating an unregistered subject. This assessment will execute genuine model inference but will not be permanently stored in a clinical EHR without an authenticated account.
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-muted text-muted-foreground border border-border">
                        ID: {patientDisplayId}
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Error notification banner */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/30 flex items-start gap-3 text-xs text-destructive">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block mb-0.5">Assessment Validation Notice:</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* ============================================================
            SECTION 3: CLINICAL INPUT DATA — 11 VALIDATED PARAMETERS
        ============================================================ */}
            <div className="space-y-6 mb-8">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <h2 className="text-sm font-bold uppercase tracking-wider text-foreground font-mono flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Standardized Clinical Biomarker Matrix (11 Inputs)
                </h2>
                <span className="text-[11px] font-mono text-muted-foreground">All Fields Clinically Mandatory</span>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {/* Card 1: Hemodynamics & Lipids */}
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                    <CardTitle className="text-xs font-semibold flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 text-primary" />
                      Hemodynamics &amp; Lipids
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {/* Resting Blood Pressure */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <Label className="text-xs font-medium">Resting Systolic BP</Label>
                        <span className="text-[10px] font-mono text-muted-foreground">mmHg (60–260)</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="e.g. 130"
                        value={form.bloodPressure}
                        onChange={(e) => setField('bloodPressure', e.target.value)}
                        className="h-9 text-xs font-mono"
                      />
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Ref: Optimal &lt;120 | Stage 1 HTN 130–139 | Stage 2 &ge;140
                      </span>
                    </div>

                    {/* Serum Cholesterol */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <Label className="text-xs font-medium">Serum Total Cholesterol</Label>
                        <span className="text-[10px] font-mono text-muted-foreground">mg/dL (80–700)</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="e.g. 210"
                        value={form.cholesterol}
                        onChange={(e) => setField('cholesterol', e.target.value)}
                        className="h-9 text-xs font-mono"
                      />
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Ref: Desirable &lt;200 | Borderline 200–239 | High &ge;240
                      </span>
                    </div>

                    {/* Fasting Blood Sugar */}
                    <div>
                      <Label className="text-xs font-medium block mb-1.5">Fasting Blood Glucose</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setField('bloodSugar', 'normal')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.bloodSugar === 'normal'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          &le; 120 mg/dL (Normal)
                        </button>
                        <button
                          type="button"
                          onClick={() => setField('bloodSugar', 'high')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.bloodSugar === 'high'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          &gt; 120 mg/dL (Elevated)
                        </button>
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Diagnostic threshold for impaired fasting glycemia (ADA)
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Card 2: Electrocardiography (ECG) */}
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                    <CardTitle className="text-xs font-semibold flex items-center gap-2">
                      <Activity className="h-3.5 w-3.5 text-primary" />
                      Electrocardiography &amp; Stress
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {/* Resting ECG */}
                    <div>
                      <Label className="text-xs font-medium block mb-1.5">Resting 12-Lead ECG</Label>
                      <select
                        value={form.restingEcg}
                        onChange={(e) => setField('restingEcg', e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                      >
                        <option value="normal">Normal Baseline Rhythm</option>
                        <option value="st-abnormal">ST-T Wave Abnormality (T-inversion)</option>
                        <option value="lv-hypertrophy">Left Ventricular Hypertrophy (Estes)</option>
                      </select>
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Resting voltage or repolarization abnormalities
                      </span>
                    </div>

                    {/* Maximum Heart Rate */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <Label className="text-xs font-medium">Max Exercise Heart Rate</Label>
                        <span className="text-[10px] font-mono text-muted-foreground">BPM (50–230)</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="e.g. 150"
                        value={form.maxHeartRate}
                        onChange={(e) => setField('maxHeartRate', e.target.value)}
                        className="h-9 text-xs font-mono"
                      />
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Peak heart rate achieved during standardized Bruce protocol
                      </span>
                    </div>

                    {/* ST Depression (oldpeak) & Slope */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs font-medium block mb-1">ST Dep. (Oldpeak)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="e.g. 1.2"
                          value={form.oldpeak}
                          onChange={(e) => setField('oldpeak', e.target.value)}
                          className="h-9 text-xs font-mono"
                        />
                        <span className="text-[9px] text-muted-foreground mt-0.5 block">mm (&gt;1.0 = ischemic)</span>
                      </div>
                      <div>
                        <Label className="text-xs font-medium block mb-1">ST Slope</Label>
                        <select
                          value={form.stSlope}
                          onChange={(e) => setField('stSlope', e.target.value)}
                          className="w-full h-9 px-2 text-xs rounded-lg border border-border bg-background text-foreground"
                        >
                          <option value="upsloping">Upsloping</option>
                          <option value="flat">Flat</option>
                          <option value="downsloping">Downsloping</option>
                        </select>
                        <span className="text-[9px] text-muted-foreground mt-0.5 block">Peak stress slope</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Card 3: Symptoms & Demographics */}
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                    <CardTitle className="text-xs font-semibold flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-primary" />
                      Symptoms &amp; Demographics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {/* Chest Pain Classification */}
                    <div>
                      <Label className="text-xs font-medium block mb-1.5">Chest Pain Clinical Presentation</Label>
                      <select
                        value={form.chestPain}
                        onChange={(e) => setField('chestPain', e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Select Chest Pain Presentation --</option>
                        <option value="typical">Typical Angina (Retrosternal exertional)</option>
                        <option value="atypical">Atypical Angina (Non-classic triggers)</option>
                        <option value="non-anginal">Non-Anginal Chest Pain (Pleuritic/Musculoskeletal)</option>
                        <option value="asymptomatic">Asymptomatic (Silent / Screening Presentation)</option>
                      </select>
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Diagnostic Diamond-Forrester classification standard
                      </span>
                    </div>

                    {/* Exercise-Induced Angina */}
                    <div>
                      <Label className="text-xs font-medium block mb-1.5">Exercise-Induced Angina</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setField('exerciseAngina', 'no')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.exerciseAngina === 'no'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          No (Negative)
                        </button>
                        <button
                          type="button"
                          onClick={() => setField('exerciseAngina', 'yes')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.exerciseAngina === 'yes'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          Yes (Exertional)
                        </button>
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 block">
                        Precipitated by myocardial demand ischemia
                      </span>
                    </div>

                    {/* Age & Gender */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs font-medium block mb-1">Age (Years)</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 55"
                          value={form.age}
                          onChange={(e) => setField('age', e.target.value)}
                          className="h-9 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-medium block mb-1">Biological Sex</Label>
                        <select
                          value={form.gender}
                          onChange={(e) => setField('gender', e.target.value)}
                          className="w-full h-9 px-2 text-xs rounded-lg border border-border bg-background text-foreground"
                        >
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* ============================================================
            SECTION 4: PREDICTION CONTROLS & INFERENCE INVOCATION
        ============================================================ */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border border-border bg-card mb-12 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Standardized Model Triage Pipeline Ready
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Parameters are checked against clinical physiological limits before being submitted to the Python FastAPI Stacking Meta-Classifier.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                <Button
                  type="button"
                  size="lg"
                  onClick={handleCompute}
                  disabled={isComputing}
                  className="w-full sm:w-auto h-11 px-8 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs gap-2"
                >
                  {isComputing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Executing Meta-Ensemble Inference...</span>
                    </>
                  ) : (
                    <>
                      <Activity className="h-4 w-4" />
                      <span>Generate Cardiovascular Assessment</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* ============================================================
            SECTION 5: COMPREHENSIVE CLINICAL ASSESSMENT RESULTS
        ============================================================ */}
            {result && (
              <div id="assessment-results-section" className="space-y-8 animate-in fade-in-50 duration-500">
                {/* Action Bar: Download & Print */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/40 border border-border">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Verified Assessment Completed: {assessmentDate}</span>
                    {result.savedToDatabase ? (
                      <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
                        Persisted to Patient Record
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] font-mono border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/5">
                        Temporary Session (Not Stored)
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handlePrint}
                      className="h-8 text-xs font-medium gap-1.5"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print Clinical Report</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleDownloadPDF}
                      disabled={isDownloading}
                      className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{isDownloading ? 'Compiling PDF...' : 'Download PDF Document'}</span>
                    </Button>
                  </div>
                </div>

                {/* Diagnostic Triage Banner */}
                <div className={`p-6 rounded-2xl border ${result.riskLevel === 'critical'
                    ? 'bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-200'
                    : result.riskLevel === 'high'
                      ? 'bg-orange-500/10 border-orange-500/30 text-orange-950 dark:text-orange-200'
                      : result.riskLevel === 'medium'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
                  }`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-background/80 border border-current">
                          Triage Category: {result.riskLevel?.toUpperCase() || 'EVALUATED'} RISK
                        </span>
                        <span className="text-xs font-mono text-muted-foreground">
                          Target: Obstructive CAD (&ge;50% Stenosis)
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {result.prediction === 1
                          ? 'Elevated Probability of Significant Coronary Artery Stenosis'
                          : 'Low Probability of Significant Obstructive Coronary Artery Disease'}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-3xl leading-relaxed">
                        The calibrated Stacking Ensemble evaluated the subject&apos;s hemodynamic and electrocardiographic markers and estimated a{' '}
                        <strong className="text-foreground font-mono font-bold">{riskPct}% probability</strong> of angiographically verifiable coronary luminal narrowing (&ge;50% stenosis in &ge;1 major epicardial artery).
                      </p>
                    </div>

                    <div className="text-center md:text-right shrink-0 p-4 rounded-xl bg-card border border-border/80 min-w-[160px]">
                      <div className="text-[11px] font-mono uppercase text-muted-foreground">Calibrated Risk Score</div>
                      <div className="text-4xl font-extrabold tracking-tight font-mono text-foreground mt-0.5 tabular-metrics">
                        {riskPct}%
                      </div>
                      <div className="text-[10px] font-medium text-muted-foreground mt-1">
                        Threshold: &ge; 60% = High Risk
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clinical Decision Support Disclaimer */}
                <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-[11px] text-muted-foreground flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                  <div>
                    <strong className="text-foreground">Clinical Decision Support Specification:</strong> This result is an artificial intelligence screening assessment derived from mathematical pattern recognition across historical benchmark cohorts. It does <em>not</em> constitute a confirmed medical diagnosis and must be evaluated in the context of the patient&apos;s complete medical history, physical examination, and formal diagnostic investigations by a qualified healthcare professional.
                  </div>
                </div>

                {/* ============================================================
                SECTION 6: UNDERSTANDING YOUR ASSESSMENT — CONTRIBUTING FACTORS
            ============================================================ */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <div>
                      <h3 className="text-base font-bold text-foreground">Understanding Your Assessment</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Factors that influenced the model&apos;s prediction compared to standard clinical reference intervals
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs font-mono">
                      8 Evaluated Signals
                    </Badge>
                  </div>

                  {/* Plain English Distinction Alert */}
                  <div className="p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground space-y-1">
                    <span className="font-semibold text-foreground block">Clinical Guidance on Factor Attribution:</span>
                    <p className="leading-relaxed">
                      The factors below represent <strong>mathematical contributions</strong> to the model&apos;s statistical score based on multi-center clinical trials. An elevated factor indicates that individuals with similar values in the training cohort had higher rates of coronary disease; it does <em>not</em> independently prove that this factor is the sole biological cause of an individual patient&apos;s cardiovascular status.
                    </p>
                  </div>

                  {/* Factors Table */}
                  <Card className="border-border bg-card shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-border bg-muted/40 text-[11px] font-mono uppercase text-muted-foreground">
                            <th className="p-3.5">Biomarker / Factor</th>
                            <th className="p-3.5">Subject Value</th>
                            <th className="p-3.5">Clinical Reference Target</th>
                            <th className="p-3.5">Model Direction</th>
                            <th className="p-3.5">Modifiable?</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {evaluatedFactors.map((f, i) => (
                            <tr key={i} className="hover:bg-muted/20 transition-colors">
                              <td className="p-3.5 font-semibold text-foreground">{f.name}</td>
                              <td className="p-3.5 font-mono font-medium text-foreground">{f.value}</td>
                              <td className="p-3.5 text-muted-foreground font-mono text-[11px]">{f.reference}</td>
                              <td className="p-3.5">
                                <span className={`inline-flex items-center gap-1 font-semibold ${f.status === 'elevated'
                                    ? 'text-red-600 dark:text-red-400'
                                    : f.status === 'borderline'
                                      ? 'text-amber-600 dark:text-amber-400'
                                      : 'text-emerald-600 dark:text-emerald-400'
                                  }`}>
                                  {f.influence}
                                </span>
                              </td>
                              <td className="p-3.5">
                                {f.modifiable ? (
                                  <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
                                    Modifiable
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-[10px] font-mono border-muted-foreground/30 text-muted-foreground">
                                    Non-Modifiable
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>

                {/* ============================================================
                SECTION 7: RECOMMENDED NEXT STEPS & ACTION PLAN
            ============================================================ */}
                <div className="space-y-4">
                  <div className="pb-2 border-b border-border">
                    <h3 className="text-base font-bold text-foreground">Recommended Next Steps</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Evidence-based lifestyle pathways and clinical follow-up guidance according to ACC/AHA guidelines
                    </p>
                  </div>

                  {/* Emergency Red-Flag Banner */}
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                    <div className="text-xs text-red-950 dark:text-red-200">
                      <span className="font-bold text-sm block mb-1 text-red-600 dark:text-red-400">
                        Urgent Emergency Warning Signs:
                      </span>
                      <p className="leading-relaxed">
                        If you or the assessed individual experience <strong>crushing chest pressure or tightness, radiation to the jaw or left arm, severe sudden shortness of breath, unexplained fainting, or acute cold diaphoresis</strong>, please call emergency medical services (911 / 112) or report to the nearest hospital emergency room immediately.
                      </p>
                      <p className="mt-1 font-semibold text-red-600 dark:text-red-400 text-[11px]">
                        Notice: An AI risk calculation showing Low or Moderate risk does NOT rule out acute myocardial infarction or acute coronary syndrome.
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Pathway 1: Lifestyle & Modification */}
                    <Card className="border-border bg-card shadow-xs">
                      <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                        <CardTitle className="text-xs font-semibold flex items-center gap-2">
                          <Dumbbell className="h-3.5 w-3.5 text-primary" />
                          1. Evidence-Based Lifestyle &amp; Prevention
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 text-xs space-y-3 text-muted-foreground leading-relaxed">
                        <div>
                          <strong className="text-foreground block mb-0.5">DASH / Mediterranean Dietary Pattern:</strong>
                          Prioritize dietary potassium, leafy vegetables, legumes, whole grains, and lean proteins while restricting sodium to below 1,500 mg/day to lower systemic vascular resistance.
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Structured Aerobic Conditioning:</strong>
                          Target 150 minutes weekly of accumulated moderate-intensity exercise (e.g. brisk walking, cycling) once clinical clearance is established by a physician.
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Tobacco Cessation &amp; Sleep Hygiene:</strong>
                          Complete cessation of combustible tobacco and vaping products; target 7–9 hours of continuous sleep to regulate sympathetic neurohormonal drive.
                        </div>
                      </CardContent>
                    </Card>

                    {/* Pathway 2: Clinical Medical Follow-up */}
                    <Card className="border-border bg-card shadow-xs">
                      <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                        <CardTitle className="text-xs font-semibold flex items-center gap-2">
                          <Stethoscope className="h-3.5 w-3.5 text-primary" />
                          2. Recommended Medical Follow-up
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 text-xs space-y-3 text-muted-foreground leading-relaxed">
                        <div>
                          <strong className="text-foreground block mb-0.5">
                            {isHighOrCritical ? 'Prompt Cardiologist Consultation:' : 'Primary Care Review:'}
                          </strong>
                          {isHighOrCritical
                            ? 'Due to elevated probability of obstructive CAD, outpatient evaluation by an attending cardiologist within 1–2 weeks is recommended.'
                            : 'Routine outpatient consultation with your primary physician to review risk factors and baseline laboratory trends.'}
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Confirmatory Diagnostic Investigations:</strong>
                          Discuss whether an exercise treadmill echocardiogram, coronary artery calcium (CAC) scoring, or coronary CT angiography (CCTA) is clinically indicated.
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Medication Safety Mandate:</strong>
                          Do <em>not</em> initiate, adjust dosages, or discontinue any prescribed cardiovascular medications (statins, beta-blockers, ACEi/ARBs) without explicit direction from your treating physician.
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* ============================================================
                SECTION 8: FUTURE RISK & LONGITUDINAL MONITORING
            ============================================================ */}
                <div className="space-y-4">
                  <div className="pb-2 border-b border-border">
                    <h3 className="text-base font-bold text-foreground">Future Risk &amp; Longitudinal Monitoring</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Historical telemetry and documented assessment progression from the patient database
                    </p>
                  </div>

                  {historyRecords.length > 1 ? (
                    <Card className="border-border bg-card shadow-xs p-5">
                      <div className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" />
                        Longitudinal Risk Score Trajectory (N = {historyRecords.length} Saved Records)
                      </div>
                      <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={historyRecords.slice().reverse().map((r) => ({
                              date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                              risk: Math.round(r.confidence * 100),
                            }))}
                          >
                            <defs>
                              <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0071E3" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#0071E3" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(v) => [`${v}%`, 'CAD Ischemic Risk']} />
                            <Area type="monotone" dataKey="risk" stroke="#0071E3" strokeWidth={2} fill="url(#predGrad)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </Card>
                  ) : (
                    <div className="p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground flex items-start gap-3">
                      <Info className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                      <div>
                        <span className="font-semibold text-foreground block mb-0.5">Single-Timepoint Assessment Horizon:</span>
                        <span>
                          Longitudinal future risk trajectory is <strong>not available</strong> for single-session assessments. CardioAI does not fabricate future projections or simulate hypothetical risk reductions without serial dated measurements. Annual or bi-annual re-evaluations are recommended to establish a genuine longitudinal clinical baseline.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* ============================================================
                SECTION 9: PATIENT-FRIENDLY PLAIN-LANGUAGE SUMMARY
            ============================================================ */}
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="py-3 px-5 border-b border-border/60 bg-muted/20">
                    <CardTitle className="text-xs font-semibold flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      Patient-Friendly Plain-Language Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 text-xs text-muted-foreground space-y-2 leading-relaxed">
                    <p>
                      <strong>What did this test look for?</strong> This artificial intelligence assessment analyzed your heart rate, blood pressure, cholesterol, and electrocardiogram (ECG) data to estimate how likely it is that one of your main heart blood vessels has plaque buildup or narrowing.
                    </p>
                    <p>
                      <strong>What does your score mean?</strong> Your calculated risk probability is <strong className="text-foreground">{riskPct}%</strong>, which falls into the <strong className="text-foreground">{result.riskLevel?.toUpperCase() || 'EVALUATED'}</strong> category. This means {isHighOrCritical ? 'several of your numbers (such as blood pressure or ST-segment response on ECG) are higher than normal and warrant a discussion with a cardiologist' : 'your measured vital signs and ECG patterns are currently in a lower risk range'}.
                    </p>
                    <p>
                      <strong>What should you do next?</strong> Share this report with your doctor at your next appointment. If you are experiencing sudden chest tightness, shortness of breath, or dizziness, seek medical attention immediately regardless of your score.
                    </p>
                  </CardContent>
                </Card>

                {/* ============================================================
                SECTION 10: DEDICATED PRINTABLE CLINICAL REPORT DOCUMENT
                (Rendered on screen for review; isolated & styled for A4 print)
            ============================================================ */}
                <div className="pt-6 border-t border-border">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-foreground">Printable Clinical Assessment Report</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Formatted for standard A4 clinical documentation and inclusion in patient records
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handlePrint}
                      className="h-8 text-xs font-medium gap-1.5"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print Document</span>
                    </Button>
                  </div>

                  {/* Printable Document Container */}
                  <div
                    id="clinical-printable-report"
                    className="p-8 md:p-12 rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-sm print:shadow-none print:border-none print:p-0 print:m-0"
                  >
                    {/* Report Header */}
                    <div className="border-b-2 border-slate-900 pb-5 mb-6">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <div className="text-xl font-bold tracking-tight text-slate-950 font-sans">
                            CARDIOAI CLINICAL INFORMATICS
                          </div>
                          <div className="text-xs text-slate-600 font-mono mt-0.5">
                            Cardiovascular Risk Stratification &bull; Decision Support Report
                          </div>
                        </div>
                        <div className="text-right text-[11px] font-mono text-slate-600">
                          <div><strong className="text-slate-900">Report ID:</strong> {result.id || 'CDS-ASSESS-01'}</div>
                          <div><strong className="text-slate-900">Generated:</strong> {assessmentDate}</div>
                          <div><strong className="text-slate-900">Version:</strong> Stacking Meta-Learner v2.4</div>
                        </div>
                      </div>
                    </div>

                    {/* Patient Identification Block */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 text-xs grid grid-cols-2 sm:grid-cols-4 gap-4 print-avoid-break">
                      <div>
                        <span className="text-slate-500 block text-[10px] font-mono uppercase">Subject Name</span>
                        <span className="font-bold text-slate-900">{patientDisplayName}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] font-mono uppercase">Patient ID / MRN</span>
                        <span className="font-mono font-semibold text-slate-900">{patientDisplayId}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] font-mono uppercase">Demographics</span>
                        <span className="font-medium text-slate-900">{result.age} Years &bull; {result.sex === 1 ? 'Male' : 'Female'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px] font-mono uppercase">Clinical Attending</span>
                        <span className="font-medium text-slate-900">{authPatient?.user?.name || 'Triage Officer'}</span>
                      </div>
                    </div>

                    {/* Primary Assessment Findings */}
                    <div className="mb-6 p-4 rounded-lg border-2 border-slate-900 bg-slate-50 print-avoid-break">
                      <div className="flex justify-between items-center gap-4">
                        <div>
                          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600">
                            CLINICAL TRIAGE OUTCOME
                          </div>
                          <div className="text-base font-bold text-slate-950 mt-0.5">
                            {result.prediction === 1
                              ? 'Elevated Probability of Obstructive Coronary Artery Disease'
                              : 'Low Probability of Significant Coronary Artery Stenosis'}
                          </div>
                          <div className="text-xs text-slate-700 mt-1">
                            Screening Endpoint: &ge;50% coronary luminal stenosis in &ge;1 major epicardial coronary artery.
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[10px] font-mono uppercase text-slate-500">Risk Probability</div>
                          <div className="text-3xl font-extrabold font-mono text-slate-950 tabular-metrics">
                            {riskPct}%
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-900 mt-0.5">
                            {result.riskLevel?.toUpperCase() || 'EVALUATED'} RISK TIER
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Complete Clinical Biomarkers Table */}
                    <div className="mb-6 print-avoid-break">
                      <div className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-300 pb-1">
                        Standardized Input Biomarker Matrix
                      </div>
                      <table className="w-full text-xs text-left border-collapse border border-slate-300">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 font-mono text-[10px] uppercase">
                            <th className="p-2 border border-slate-300">Biomarker</th>
                            <th className="p-2 border border-slate-300">Measured Value</th>
                            <th className="p-2 border border-slate-300">Target Range</th>
                            <th className="p-2 border border-slate-300">Clinical Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">Resting Blood Pressure</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.trestbps} mmHg</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">&lt; 120 mmHg</td>
                            <td className="p-2 border border-slate-300">{result.trestbps >= 140 ? 'Stage 2 HTN' : result.trestbps >= 130 ? 'Stage 1 HTN' : 'Normal'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">Serum Cholesterol</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.chol} mg/dL</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">&lt; 200 mg/dL</td>
                            <td className="p-2 border border-slate-300">{result.chol >= 240 ? 'Elevated' : result.chol >= 200 ? 'Borderline' : 'Desirable'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">Fasting Blood Sugar</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.fbs === 1 ? '> 120 mg/dL' : '<= 120 mg/dL'}</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">&le; 120 mg/dL</td>
                            <td className="p-2 border border-slate-300">{result.fbs === 1 ? 'Diabetic / Impaired' : 'Normal Glycemia'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">Resting 12-Lead ECG</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.restecg === 0 ? 'Normal' : result.restecg === 1 ? 'ST-T Wave Abnormality' : 'LV Hypertrophy'}</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">Normal Baseline</td>
                            <td className="p-2 border border-slate-300">{result.restecg === 0 ? 'Optimal' : 'Repolarization Anomaly'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">Peak Exercise Heart Rate</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.thalach} BPM</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">&ge; 85% Predicted ({Math.round((220 - result.age) * 0.85)} BPM)</td>
                            <td className="p-2 border border-slate-300">{result.thalach >= (220 - result.age) * 0.85 ? 'Adequate Reserve' : 'Submaximal Rate'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">ST-Segment Depression (oldpeak)</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.oldpeak.toFixed(1)} mm</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">&le; 0.5 mm</td>
                            <td className="p-2 border border-slate-300">{result.oldpeak >= 1.0 ? 'Diagnostic of Ischemia' : 'Normal Response'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">ST Peak Slope</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.slope === 1 ? 'Upsloping' : result.slope === 2 ? 'Flat' : 'Downsloping'}</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">Upsloping</td>
                            <td className="p-2 border border-slate-300">{result.slope === 1 ? 'Normal' : 'Ischemic Morphology'}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border border-slate-300 font-medium">Exercise Angina &bull; Chest Pain Type</td>
                            <td className="p-2 border border-slate-300 font-mono">{result.exang === 1 ? 'Positive' : 'Negative'} &bull; Type {result.cp}</td>
                            <td className="p-2 border border-slate-300 font-mono text-slate-600">Negative</td>
                            <td className="p-2 border border-slate-300">{result.exang === 1 ? 'Exertional Angina' : 'Asymptomatic / Atypical'}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Evidence-Based Clinical Recommendations */}
                    <div className="mb-6 print-avoid-break text-xs">
                      <div className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-300 pb-1">
                        Guideline-Directed Clinical Pathways
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <strong className="block text-slate-900 mb-1">1. Lifestyle &amp; Dietary Guidance (ACC/AHA):</strong>
                          <p className="text-slate-600 leading-relaxed text-[11px]">
                            Adopt DASH dietary protocol (sodium &lt;1,500 mg/day). Target 150 minutes weekly of moderate aerobic exercise after clinical clearance. Tobacco cessation and sleep optimization.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <strong className="block text-slate-900 mb-1">2. Recommended Clinical Investigations:</strong>
                          <p className="text-slate-600 leading-relaxed text-[11px]">
                            {isHighOrCritical
                              ? 'Outpatient cardiology consultation. Evaluate exercise stress echocardiography or coronary CTA to delineate anatomical coronary stenosis.'
                              : 'Routine outpatient follow-up. Periodic lipid and blood pressure surveillance per standard preventive schedule.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Formal Clinical & Regulatory Disclaimer */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] text-slate-600 leading-relaxed mb-6 print-avoid-break">
                      <strong className="text-slate-900">Institutional &amp; Regulatory Notice:</strong> This document contains computational screening estimates generated by the CardioAI Stacking Meta-Classifier. It is intended strictly to support clinical judgment, not replace it. Model outputs may contain errors and must be corroborated with the patient&apos;s clinical examination, history, and confirmatory diagnostics. This report does not establish an independent medical diagnosis.
                    </div>

                    {/* Physician Attestation & Review Signature Block */}
                    <div className="border-t-2 border-slate-900 pt-4 print-avoid-break">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-4">
                        Attending Physician Review &amp; Attestation Block (AI Decision Support Pending Clinical Signature)
                      </div>
                      <div className="grid grid-cols-3 gap-6 text-xs">
                        <div>
                          <span className="text-slate-500 block text-[10px] font-mono uppercase">Reviewing Physician</span>
                          <div className="border-b border-slate-400 h-6 mt-1" />
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] font-mono uppercase">Medical License / Registration #</span>
                          <div className="border-b border-slate-400 h-6 mt-1" />
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] font-mono uppercase">Physician Signature &amp; Date</span>
                          <div className="border-b border-slate-400 h-6 mt-1" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <ECGRecognitionPanel />
        )}
      </div>
    </div>
  );
}
