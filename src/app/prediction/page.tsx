'use client';

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { assessmentForm, initialForm } from "@/lib/assessment-form";
import type { Assessment } from "@/lib/dashboard-types";
import {useHydrated} from "@/lib/use-hydrated";
import {UnifiedClinicalReport} from "@/components/shared/unified-clinical-report";
import { predictionResult } from '@/lib/prediction-result';
import { ScoreExplanation, type Explanation } from '@/components/prediction/score-explanation';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { Activity, AlertTriangle, CheckCircle2, Heart, Dumbbell, User, FileText, Info, Download, Stethoscope, ShieldCheck, RefreshCw, Clock, Printer, ShieldAlert, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { generatePDF } from '@/lib/pdf';
import { ECGRecognitionPanel, type ECGResult } from '@/components/prediction/ecg-recognition-panel';
import { CareActionCard } from '@/components/prediction/care-action-card';
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

// ECG encoding lookup — maps form string → model integer
const RESTING_ECG = { normal: 0, 'st-abnormal': 1, 'lv-hypertrophy': 2 } as const;

type FormData = typeof initialForm;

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
  explanation?: Explanation;
  saveFailed?: boolean;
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
  return <React.Suspense fallback={<p className="p-24">Loading assessment...</p>}><AssessmentRoute /></React.Suspense>;
}

function AssessmentRoute() {
  const params = useSearchParams();
  const id = params.get("patientUserId");
  // A new selection unmounts all draft, result and ECG state, including on browser Back.
  return <AssessmentPage key={id === null ? "none" : "patient-" + id} target={id} />;
}

function AssessmentPage({ target }: { target: string | null }) {
  const router = useRouter();
  const [ready, setReady] = React.useState(false);
  const [loadError, setLoadError] = React.useState(false);
  const [latest, setLatest] = React.useState<Assessment | null>(null);
  const [fresh, setFresh] = React.useState(false);
  const [form, setForm] = React.useState<FormData>(initialForm);
  const [result, setResult] = React.useState<PredictionResponseData | null>(null);
  const [ecgResult, setEcgResult] = React.useState<ECGResult | null>(null);
  const [isComputing, setIsComputing] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'clinical' | 'ecg'>('clinical');

  // Authenticated context & patient selection
  const [authPatient, setAuthPatient] = React.useState<AuthenticatedPatient | null>(null);
  const [availablePatients, setAvailablePatients] = React.useState<{ id: string; userId: string; name: string; age: number; gender: string }[]>([]);
  const currentTarget=React.useRef("");
  const [selectedPatientUserId, setSelectedPatientUserId] = React.useState<string>('');
  const [isDoctorOrAdmin, setIsDoctorOrAdmin] = React.useState(false);
  const [historyRecords, setHistoryRecords] = React.useState<HistoricalRecord[]>([]);
  const [isBenchmarkSample, setIsBenchmarkSample] = React.useState(false);
  const [pendingAutoCompute, setPendingAutoCompute] = React.useState(false);

  const doctor = authPatient?.user.role === "doctor";
  const patient = availablePatients.find(p => p.userId === selectedPatientUserId);

  React.useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function get(path: string) {
      const res = await fetch(path, { signal, cache: "no-store" });
      if (!res.ok) throw Error();
      return res.json();
    }
    async function load() {
      const identity = await get("/api/auth/me");
      const role = identity.user?.role;
      if (target !== null && (!target || !["doctor", "admin"].includes(role))) throw Error();
      if (role === "doctor" || role === "admin") {
        const roster = await get(role === "doctor" ? "/api/doctor/patients" : "/api/admin/patients?take=50");
        const patients = roster.patients.filter((p: { clinicalAccessGranted?: boolean }) => role === "doctor" || p.clinicalAccessGranted);
        const selected = patients.find((p: { userId: string }) => p.userId === target);
        if (target !== null && !selected) throw Error();
        if (selected) {
          const history = await get("/api/patient/history?userId=" + encodeURIComponent(selected.userId));
          const records: Assessment[] = history.records;
          if (history.user.id !== selected.userId || records.some(r => r.userId !== selected.userId)) throw Error();
          if (signal.aborted) return;
          currentTarget.current = selected.userId;
          setSelectedPatientUserId(selected.userId);
          setHistoryRecords(records);
          setLatest(records[0] ?? null);
          setForm(assessmentForm(selected, records[0]));
        }
        if (signal.aborted) return;
        setAvailablePatients(patients);
        setAuthPatient(identity);
        setIsDoctorOrAdmin(true);
      } else if (role === "patient") {
        const profile = await get("/api/patient/profile");
        if (signal.aborted) return;
        setAuthPatient(profile);
        let restoredPending = false;
        try {
          const pendingRaw = sessionStorage.getItem("cardioai_pending_clinical_form");
          if (pendingRaw) {
            const pendingForm = JSON.parse(pendingRaw);
            sessionStorage.removeItem("cardioai_pending_clinical_form");
            setForm({ ...initialForm, ...pendingForm });
            setPendingAutoCompute(true);
            restoredPending = true;
          }
        } catch {}
        if (!restoredPending) {
          setForm({ ...initialForm, age: String(profile.patientProfile?.age ?? ""), gender: profile.patientProfile?.gender?.toLowerCase() ?? "" });
        }
        void get("/api/patient/history").then(data => {
          if (!signal.aborted) setHistoryRecords(data.records);
        }).catch(() => {});
      } else if (identity.user) setAuthPatient(identity);
      if (!signal.aborted) setReady(true);
    }
    void load().catch(() => { if (!signal.aborted) setLoadError(true); });
    return () => { controller.abort(); currentTarget.current = ""; };
  }, [target]);

  const handlePatientSelect = (userId: string) => {
    if (isComputing) return;
    router.push(userId ? "/prediction?patientUserId=" + encodeURIComponent(userId) : "/prediction");
  };

  function chooseAssessment(startNew: boolean) {
    if (!patient || isComputing) return;
    setFresh(startNew);
    setForm(assessmentForm(patient, startNew ? undefined : latest ?? undefined));
    setResult(null);
    setEcgResult(null);
    setError(null);
  }

  const setField = (k: keyof FormData, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setResult(null);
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
      ca: '0', // 0 major vessels colored by fluoroscopy
      thal: '3', // 3 = reversible defect
    });
    setIsBenchmarkSample(true);
    setError(null);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    const reportFilename = `CardioAI-Clinical-Report-${result?.id || ecgResult?.id || 'Assessment'}.pdf`;
    await generatePDF('clinical-printable-report', reportFilename);
    setIsDownloading(false);
  };

  const handleCompute = async () => {
    if (isComputing || (doctor && !selectedPatientUserId)) return;
    if (!form.bloodSugar || !form.exerciseAngina || !form.restingEcg || !form.stSlope) {
      setError("Choose a fasting blood sugar range, resting ECG, ST slope and exercise angina.");
      return;
    }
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
      setError('Select biological sex.');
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
      setError('Select the chest pain type.');
      setIsComputing(false);
      return;
    }

    const hrNum = parseInt(form.maxHeartRate, 10);
    if (isNaN(hrNum) || hrNum < 50 || hrNum > 230) {
      setError('Maximum exercise heart rate must be between 50 and 230 BPM.');
      setIsComputing(false);
      return;
    }

    const oldpeakNum = parseFloat(form.oldpeak);
    if (form.oldpeak === '' || isNaN(oldpeakNum) || !Number.isFinite(oldpeakNum) || oldpeakNum < -3 || oldpeakNum > 10) {
      setError('ST-segment depression (oldpeak) is required and must be between -3.0 and 10.0 mm.');
      setIsComputing(false);
      return;
    }

    const caNum = parseInt(form.ca, 10);
    if (form.ca === '' || isNaN(caNum) || caNum < 0 || caNum > 3) {
      setError('Please select the number of major vessels (ca: 0 to 3).');
      setIsComputing(false);
      return;
    }

    const thalNum = parseInt(form.thal, 10);
    if (form.thal === '' || isNaN(thalNum) || thalNum < 1 || thalNum > 3) {
      setError('Please select the Thal test result test result.');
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
        ca: caNum,
        thal: thalNum,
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
        throw new Error(data.error ?? 'Unable to complete the risk assessment. Please try again.');
      }

      const data = await res.json();
      if(currentTarget.current!==selectedPatientUserId)return;
      if (selectedPatientUserId && data.savedToDatabase) {
        const saved: Assessment = data.prediction;
        if (saved.userId !== selectedPatientUserId) throw Error("Please reload this patient.");
        setLatest(saved);
        setFresh(false);
        setHistoryRecords(previous => [saved, ...previous]);
      }
      setResult(predictionResult<PredictionResponseData>(data));

      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('assessment-results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error('Prediction request failed:', err);
      setError(err instanceof Error ? err.message : 'Unable to reach the assessment service right now. Please try again in a moment.');
    } finally {
      setIsComputing(false);
    }
  };

  // Derived patient identifiers
  const patientDisplayName = selectedPatientUserId
    ? availablePatients.find((p) => p.userId === selectedPatientUserId)?.name || 'Assigned Patient'
    : authPatient?.user?.name || (isBenchmarkSample ? 'Research Cohort Sample #14 (UCI Cleveland)' : 'Guest Patient');

  const patientDisplayId = selectedPatientUserId
    ? `P-${selectedPatientUserId.slice(0, 8).toUpperCase()}`
    : authPatient?.user?.id
      ? `P-${authPatient.user.id.slice(0, 8).toUpperCase()}`
      : (isBenchmarkSample ? 'UCI-CLEV-014' : 'TEMP-GUEST');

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

  React.useEffect(() => {
    if (ready && pendingAutoCompute && authPatient?.user?.role === 'patient') {
      setPendingAutoCompute(false);
      void handleCompute();
    }
  }, [ready, pendingAutoCompute, authPatient]);

  const isMounted = useHydrated();

  if (loadError) return <div className="mx-auto max-w-xl space-y-5 px-5 py-32">
    <p role="alert">We couldn’t open this assessment. Check your connection and patient assignment.</p>
    <Button onClick={() => window.location.reload()}>Try again</Button>
    <Link className="ml-4 text-primary" href="/doctor/patients">Back to patients</Link>
  </div>;
  if (!ready) return <p role="status" className="px-6 py-32 text-center">Loading assessment...</p>;
  if (doctor && !patient) return <div className="mx-auto max-w-xl space-y-4 px-5 py-32">
    <h1 className="text-xl font-semibold">Choose a patient</h1>
    {availablePatients.length ? <select aria-label="Patient" className="w-full rounded-lg border bg-card p-3" value="" onChange={e => handlePatientSelect(e.target.value)}>
      <option value="" disabled>Select an assigned patient</option>
      {availablePatients.map(p => <option key={p.userId} value={p.userId}>{p.name} ({p.userId.slice(0,8)})</option>)}
    </select> : <p>No active patients assigned.</p>}
    <Link href="/doctor/patients" className="block text-primary">Back to patients</Link>
  </div>;

  const reportContent=(result||ecgResult)?<UnifiedClinicalReport {...{result,ecgResult,patientDisplayName,patientDisplayId,assessmentDate}}/>:null;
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
                <span className="text-xs font-medium text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-primary" />
                  Cardiovascular Risk Assessment
                </span>
                {authPatient ? (
                  <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
                    <Check className="h-3 w-3 mr-1" />
                    Signed in
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/5">
                    Guest Session (Not Saved)
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
                Heart Risk Assessment
              </h1>
              <p className="text-sm sm:text-sm text-muted-foreground mt-1 max-w-3xl leading-relaxed">
                Review all 13 answers before calculating the risk estimate.
              </p>
            </div>
            {doctor ? <Link href="/doctor/patients" className="text-primary hover:underline">Back to patients</Link> :
              !selectedPatientUserId && <Button type="button" variant="outline" size="sm" onClick={loadResearchBenchmarkSample}>
                <RefreshCw className="size-4" />Try sample answers
              </Button>}
          </div>

          {/* Research provenance notice if loaded */}
          {isBenchmarkSample && (
            <div className="mt-4 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 flex items-start gap-2.5 text-xs text-blue-800 dark:text-blue-300">
              <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <span className="font-semibold">Dataset Provenance Citation:</span> Loaded authentic research sample from the <strong>UCI Machine Learning Repository Heart Disease Corpus</strong> (Cleveland Sub-cohort #14, Detrano et al. 1989).
                <div className="text-xs opacity-80 mt-0.5">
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
            <span>Risk Assessment</span>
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
            <span>12-Lead ECG Analysis</span>
          </button>
        </div>

        {activeTab === 'clinical' ? (
          <>
            {/* ============================================================
            SECTION 2: PATIENT IDENTIFICATION & CLINICAL ROSTER BRIDGE
        ============================================================ */}
            <Card className="mb-8 border-border bg-card shadow-xs">
              <CardHeader className="py-3 px-5 border-b border-border/60 bg-muted/20">
                <CardTitle className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-primary" />
                    Patient Information
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                {isDoctorOrAdmin && availablePatients.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <Label className="text-sm font-semibold">Patient</Label>
                        <p className="text-xs text-muted-foreground">
                          Saving adds a new record. Older assessments stay in the patient’s history.
                        </p>
                      </div>
                      <select
                        aria-label="Patient" disabled={isComputing} value={selectedPatientUserId}
                        onChange={(e) => handlePatientSelect(e.target.value)}
                        className="h-9 px-3 text-xs rounded-lg border border-border bg-background text-foreground min-w-0 max-w-full focus:outline-hidden focus:ring-1 focus:ring-primary"
                      >
                        {!doctor && <option value="">Unlinked assessment</option>}
                        {availablePatients.map((p) => {
                          const genderStr = p.gender ? p.gender.toUpperCase() : 'N/A';
                          const ageStr = p.age ? `${p.age}y` : 'Age N/A';
                          const idStr = p.userId ? p.userId.slice(0, 6).toUpperCase() : 'UNKNOWN';
                          return (
                            <option key={p.userId || p.id} value={p.userId}>
                              {p.name || 'Unnamed Patient'} ({genderStr}, {ageStr}) &bull; ID: P-{idStr}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-border/40 text-xs">
                      <div>
                        <span className="text-muted-foreground block text-xs font-medium">Patient name</span>
                        <span className="font-semibold text-foreground">{patientDisplayName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs font-medium">Patient ID</span>
                        <span className="font-mono text-foreground">{patientDisplayId}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs font-medium">Doctor</span>
                        <span className="font-semibold text-foreground">{authPatient?.user?.name || 'Attending Physician'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs font-medium">Today</span>
                        <span className="font-mono text-muted-foreground text-xs">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                ) : authPatient?.user?.role === 'patient' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-xs font-medium">Patient Name</span>
                      <span className="font-bold text-foreground text-sm">{authPatient.user.name}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-xs font-medium">Patient ID</span>
                      <span className="font-mono text-foreground font-semibold">{patientDisplayId}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-xs font-medium">Known Medical History</span>
                      <span className="text-foreground">{authPatient.patientProfile?.medicalHistory || 'No prior CVD diagnoses recorded'}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-xs font-medium">Attending Cardiologist</span>
                      <span className="text-foreground font-medium">
                        {authPatient.patientProfile?.assignedDoctor?.user?.name ? `Dr. ${authPatient.patientProfile.assignedDoctor.user.name}` : 'No doctor assigned'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="font-semibold text-foreground">Guest Assessment</span>
                      <p className="text-muted-foreground text-xs mt-0.5">
                        You are running a guest assessment. Your results will be calculated now, but they won&apos;t be saved to a health record unless you sign in.
                      </p>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-xs px-2.5 py-1 rounded bg-muted text-muted-foreground border border-border">
                        ID: {patientDisplayId}
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Error notification banner */}
            {patient && <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 text-sm">
              <div>
                <h2 className="font-semibold">{fresh ? "New assessment" : latest ? "Latest assessment" : "No previous assessment"}</h2>
                {latest && !fresh ? <p>{new Date(latest.createdAt).toLocaleString()} · {(latest.confidence * 100).toFixed(1)}% · {latest.riskLevel} risk</p>
                  : <p>Check the patient details and enter the new measurements.</p>}
              </div>
              {latest && <Button variant="outline" disabled={isComputing} onClick={() => chooseAssessment(!fresh)}>
                {fresh ? "Load Latest Assessment" : "Start New Assessment"}
              </Button>}
            </section>}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/30 flex items-start gap-3 text-xs text-destructive">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block mb-0.5">Check your assessment</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* ============================================================
            SECTION 3: CLINICAL INPUT DATA — 13 VALIDATED PARAMETERS
        ============================================================ */}
            <fieldset disabled={isComputing} className="min-w-0 space-y-6 mb-8">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <h2 className="text-sm font-bold font-mediumr text-foreground font-mono flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Assessment details
                </h2>
                <span className="text-xs text-muted-foreground">All fields required</span>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {/* Card 1: Hemodynamics & Lipids */}
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                    <CardTitle className="text-xs font-semibold flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 text-primary" />
                      Blood pressure and cholesterol
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {/* Resting Blood Pressure */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <Label className="text-sm font-medium">Resting blood pressure (top number)</Label>
                        <span className="text-xs text-muted-foreground">mmHg (60–260)</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="e.g. 130"
                        name="bloodPressure" value={form.bloodPressure}
                        onChange={(e) => setField('bloodPressure', e.target.value)}
                        className="h-9 text-xs"
                      />
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Ref: Optimal &lt;120 | Stage 1 HTN 130–139 | Stage 2 &ge;140
                      </span>
                    </div>

                    {/* Serum Cholesterol */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <Label className="text-sm font-medium">Total cholesterol</Label>
                        <span className="text-xs text-muted-foreground">mg/dL (80–700)</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="e.g. 210"
                        name="cholesterol" value={form.cholesterol}
                        onChange={(e) => setField('cholesterol', e.target.value)}
                        className="h-9 text-xs"
                      />
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Ref: Desirable &lt;200 | Borderline 200–239 | High &ge;240
                      </span>
                    </div>

                    {/* Fasting Blood Sugar */}
                    <div>
                      <Label className="text-sm font-medium block mb-1.5">Fasting Blood Glucose</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          aria-pressed={form.bloodSugar === 'normal'} onClick={() => setField('bloodSugar', 'normal')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.bloodSugar === 'normal'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          &le; 120 mg/dL
                        </button>
                        <button
                          type="button"
                          aria-pressed={form.bloodSugar === 'high'} onClick={() => setField('bloodSugar', 'high')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.bloodSugar === 'high'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          &gt; 120 mg/dL
                        </button>
                      </div>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Select the range from the fasting test.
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
                      <Label className="text-sm font-medium block mb-1.5">Resting 12-Lead ECG</Label>
                      <select
                        name="restingEcg" value={form.restingEcg}
                        onChange={(e) => setField('restingEcg', e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Select ECG</option>
                        <option value="normal">Normal Baseline Rhythm</option>
                        <option value="st-abnormal">ST-T Wave Abnormality (T-inversion)</option>
                        <option value="lv-hypertrophy">Left Ventricular Hypertrophy (Estes)</option>
                      </select>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Use the result on your ECG report.
                      </span>
                    </div>

                    {/* Maximum Heart Rate */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <Label className="text-sm font-medium">Max Exercise Heart Rate</Label>
                        <span className="text-xs text-muted-foreground">BPM (50–230)</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="e.g. 150"
                        name="maxHeartRate" value={form.maxHeartRate}
                        onChange={(e) => setField('maxHeartRate', e.target.value)}
                        className="h-9 text-xs"
                      />
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Highest heart rate during the exercise test
                      </span>
                    </div>

                    {/* ST Depression (oldpeak) & Slope */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-sm font-medium block mb-1">ST depression (oldpeak)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="e.g. 1.2"
                          name="oldpeak" value={form.oldpeak}
                          onChange={(e) => setField('oldpeak', e.target.value)}
                          className="h-9 text-xs"
                        />
                        <span className="text-xs text-muted-foreground mt-0.5 block">mm</span>
                      </div>
                      <div>
                        <Label className="text-sm font-medium block mb-1">ST Slope</Label>
                        <select
                          name="stSlope" value={form.stSlope}
                          onChange={(e) => setField('stSlope', e.target.value)}
                          className="w-full h-9 px-2 text-xs rounded-lg border border-border bg-background text-foreground"
                        >
                          <option value="">Select slope</option>
                          <option value="upsloping">Upsloping</option>
                          <option value="flat">Flat</option>
                          <option value="downsloping">Downsloping</option>
                        </select>
                        <span className="text-xs text-muted-foreground mt-0.5 block">Peak stress slope</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Card 3: Symptoms & Demographics */}
                <Card className="border-border bg-card shadow-xs">
                  <CardHeader className="py-3 px-4 border-b border-border/60 bg-muted/20">
                    <CardTitle className="text-xs font-semibold flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-primary" />
                      Symptoms and Patient Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    {/* Chest Pain Classification */}
                    <div>
                      <Label className="text-sm font-medium block mb-1.5">Chest Pain Type</Label>
                      <select
                        name="chestPain" value={form.chestPain}
                        onChange={(e) => setField('chestPain', e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                      >
                        <option value="">-- Select Chest Pain Presentation --</option>
                        <option value="typical">Typical Angina (Retrosternal exertional)</option>
                        <option value="atypical">Atypical Angina (Non-classic triggers)</option>
                        <option value="non-anginal">Non-Anginal Chest Pain (Pleuritic/Musculoskeletal)</option>
                        <option value="asymptomatic">Asymptomatic (Silent / Screening Presentation)</option>
                      </select>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Diagnostic Diamond-Forrester classification standard
                      </span>
                    </div>

                    {/* Exercise-Induced Angina */}
                    <div>
                      <Label className="text-sm font-medium block mb-1.5">Exercise-Induced Angina</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          aria-pressed={form.exerciseAngina === 'no'} onClick={() => setField('exerciseAngina', 'no')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.exerciseAngina === 'no'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          No (Negative)
                        </button>
                        <button
                          type="button"
                          aria-pressed={form.exerciseAngina === 'yes'} onClick={() => setField('exerciseAngina', 'yes')}
                          className={`h-9 px-3 rounded-lg border text-xs font-medium transition-colors ${form.exerciseAngina === 'yes'
                              ? 'border-primary bg-primary/10 text-primary font-semibold'
                              : 'border-border bg-background hover:bg-muted text-foreground'
                            }`}
                        >
                          Yes (Exertional)
                        </button>
                      </div>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        Precipitated by myocardial demand ischemia
                      </span>
                    </div>

                    {/* Age & Gender */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-sm font-medium block mb-1">Age (Years)</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 55"
                          name="age" value={form.age}
                          onChange={(e) => setField('age', e.target.value)}
                          className="h-9 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium block mb-1">Biological Sex</Label>
                        <select
                          name="gender" value={form.gender}
                          onChange={(e) => setField('gender', e.target.value)}
                          className="w-full h-9 px-2 text-xs rounded-lg border border-border bg-background text-foreground"
                        >
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>

                    {/* Fluoroscopy Major vessels (ca) & Thal test result */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <Label className="text-sm font-medium block mb-1">Major vessels (ca)</Label>
                        <select
                          name="ca" value={form.ca}
                          onChange={(e) => setField('ca', e.target.value)}
                          className="w-full h-9 px-2 text-xs rounded-lg border border-border bg-background text-foreground"
                        >
                          <option value="">Select (0–3)</option>
                          <option value="0">0 Vessels</option>
                          <option value="1">1 Vessel</option>
                          <option value="2">2 Vessels</option>
                          <option value="3">3 Vessels</option>
                        </select>
                      </div>
                      <div>
                        <Label className="text-sm font-medium block mb-1">Thal test result</Label>
                        <select
                          name="thal" value={form.thal}
                          onChange={(e) => setField('thal', e.target.value)}
                          className="w-full h-9 px-2 text-xs rounded-lg border border-border bg-background text-foreground"
                        >
                          <option value="">Select</option>
                          <option value="1">1 — Normal</option>
                          <option value="2">2 — Fixed Defect</option>
                          <option value="3">3 — Reversible Defect</option>
                        </select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </fieldset>

            {/* ============================================================
            SECTION 4: PREDICTION CONTROLS & INFERENCE INVOCATION
        ============================================================ */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border border-border bg-card mb-12 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Ready to Calculate Risk
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Check the answers before continuing.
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
                      <span>Checking your answers...</span>
                    </>
                  ) : (
                    <>
                      <Activity className="h-4 w-4" />
                      <span>{patient ? "Calculate and Save" : "Check my risk"}</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* ============================================================
            SECTION 5: COMPREHENSIVE CLINICAL ASSESSMENT RESULTS
        ============================================================ */}
            {doctor && result && <section id="assessment-results-section" className="space-y-3 rounded-xl border bg-card p-5">
              <h2 className="text-lg font-semibold">Risk Results for {patientDisplayName}</h2>
              <p>{riskPct}% · {result.riskLevel} risk · {assessmentDate}</p>
              <p role="status">{result.savedToDatabase ? "Assessment saved. Previous results are unchanged." : "This result was not saved. Check your connection and try again."}</p>
              <p className="text-sm text-muted-foreground">This estimate is not a diagnosis. Review it alongside the patient’s medical history and examination.</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={handlePrint}>Print</Button>
                <Button variant="outline" disabled={isDownloading} onClick={handleDownloadPDF}>Download PDF</Button>
                <Link className="p-1 text-primary" href="/doctor/reports">Review reports</Link>
              </div>
            </section>}
            {!doctor && result && (
              <div id="assessment-results-section" className="space-y-8 animate-in fade-in-50 duration-500">
                {/* Action Bar: Download & Print */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/40 border border-border">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Completed {assessmentDate}</span>
                    {result.savedToDatabase ? (
                      <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5">
                        Saved to your record
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/5">
                        {result.saveFailed ? 'Could not save assessment. Check your session and retry.' : 'Not saved'}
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
                      <span>Print report</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleDownloadPDF}
                      disabled={isDownloading}
                      className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{isDownloading ? 'Preparing PDF...' : 'Download PDF'}</span>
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
                        <span className="text-xs font-bold font-mediumr px-2.5 py-0.5 rounded-full bg-background/80 border border-current">
                          Risk level: {result.riskLevel}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Heart artery narrowing
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        {result.prediction === 1
                          ? 'Higher chance of narrowed heart arteries'
                          : 'Lower chance of narrowed heart arteries'}
                      </h3>
                      <p className="text-sm sm:text-sm text-muted-foreground mt-1.5 max-w-3xl leading-relaxed">
                        Based on your answers, the estimated chance of at least 50% narrowing in a major heart artery is{' '}
                        <strong className="font-semibold">{riskPct}%.</strong>
                      </p>
                    </div>

                    <div className="text-center md:text-right shrink-0 p-4 rounded-xl bg-card border border-border/80 min-w-[160px]">
                      <div className="text-xs font-medium text-muted-foreground">Risk score</div>
                      <div className="text-4xl font-extrabold tracking-tight font-mono text-foreground mt-0.5 tabular-metrics">
                        {riskPct}%
                      </div>
                      <div className="text-xs font-medium text-muted-foreground mt-1">
                        Scores of 60% or more are high or critical.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clinical Decision Support Disclaimer */}
                <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-xs text-muted-foreground flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                  <div>
                    <strong className="text-foreground">This is a screening estimate, not a diagnosis.</strong> A qualified doctor should review your results, medical history, examination and any further tests.
                  </div>
                </div>

                {isDoctorOrAdmin && <ScoreExplanation explanation={result.explanation} score={result.risk_probability} />}

                {/* ============================================================
                SECTION 7: RECOMMENDED NEXT STEPS & ACTION PLAN
            ============================================================ */}
                <div className="space-y-4">
                  <div className="pb-2 border-b border-border">
                    <h3 className="text-base font-bold text-foreground">Recommended Next Steps</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Discuss these steps with your doctor.
                    </p>
                  </div>

                  {/* Emergency Red-Flag Banner */}
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                    <div className="text-xs text-red-950 dark:text-red-200">
                      <span className="font-bold text-sm block mb-1 text-red-600 dark:text-red-400">
                        When to get emergency help
                      </span>
                      <p className="leading-relaxed">
                        Call your local emergency number right away for crushing chest pain or tightness, pain spreading to the jaw or arm, sudden severe shortness of breath, unexplained fainting or cold sweats.
                      </p>
                      <p className="mt-1 font-semibold text-red-600 dark:text-red-400 text-xs">
                        Even a low or moderate score cannot rule out a heart attack or other urgent heart problem.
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
                      <CardContent className="p-4 text-sm space-y-3 text-muted-foreground leading-relaxed">
                        <div>
                          <strong className="text-foreground block mb-0.5">Food</strong>
                          Ask your doctor about eating more vegetables, beans and whole grains and how much salt is right for you.
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Exercise</strong>
                          Ask your doctor what level of activity is safe before starting an exercise plan.
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Smoking and sleep</strong>
                          Talk with your care team about stopping smoking or vaping and getting enough sleep.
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
                      <CardContent className="p-4 text-sm space-y-3 text-muted-foreground leading-relaxed">
                        <div>
                          <strong className="text-foreground block mb-0.5">
                            {isHighOrCritical ? 'Heart specialist' : 'Doctor visit'}
                          </strong>
                          {isHighOrCritical
                            ? 'Contact a heart specialist promptly to review this result.'
                            : 'Review the results with your regular doctor.'}
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Further tests</strong>
                          Ask if you need an exercise test or a scan of your heart arteries.
                        </div>
                        <div>
                          <strong className="text-foreground block mb-0.5">Medicines</strong>
                          Do not start, stop or change the dose of any prescribed medicine without talking to your doctor.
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
                    <h3 className="text-base font-bold text-foreground">Your results over time</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Compare your saved risk scores by date.
                    </p>
                  </div>

                  {historyRecords.length > 1 ? (
                    <Card className="border-border bg-card shadow-xs p-5">
                      <div className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" />
                        Saved assessments ({historyRecords.length})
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
                        <span className="font-semibold text-foreground block mb-0.5">No comparison yet</span>
                        <span>
                          You need at least two saved assessments to compare scores. Past scores cannot predict how your health will change.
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
                      Your results at a glance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 text-sm text-muted-foreground space-y-2 leading-relaxed">
                    <p>
                      <strong>What did the test check?</strong> Your heart rate, blood pressure, cholesterol and other answers help estimate the chance of narrowed heart arteries.
                    </p>
                    <p>
                      <strong>Your estimated risk is {riskPct}% ({result.riskLevel}).</strong> Only a doctor can confirm what this means for you.
                    </p>
                    <p>
                      <strong>What should you do next?</strong> Share this report with your doctor at your next appointment. If you are experiencing sudden chest tightness, shortness of breath, or dizziness, seek medical attention immediately regardless of your score.
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        ) : (
          <>
          {isDoctorOrAdmin && (
            <label className="mb-4 block text-sm">Patient for ECG upload
              <select className="mt-2 block w-full rounded border bg-card p-2" aria-label="Patient" disabled={isComputing} value={selectedPatientUserId}
                onChange={e => handlePatientSelect(e.target.value)}>
                {!doctor && <option value="">Select patient</option>}
                {availablePatients.map(p => <option key={p.id} value={p.userId}>{p.name} ({p.id.slice(0, 8)})</option>)}
              </select>
            </label>
          )}
          <ECGRecognitionPanel
            key={selectedPatientUserId}
            targetPatientUserId={selectedPatientUserId}
            result={ecgResult}
            onResultChange={value=>{if(currentTarget.current===selectedPatientUserId)setEcgResult(value)}}
            onPrintReport={handlePrint}
            onDownloadPDF={handleDownloadPDF}
            isDownloading={isDownloading}
          />
          </>
        )}

        {(result || ecgResult) && !isDoctorOrAdmin && (
          <div className="mt-8">
            <CareActionCard
              isAuthenticatedPatient={authPatient?.user?.role === 'patient'}
              assessmentSummary={[
                result ? `Clinical Risk: ${riskPct}% (${result.riskLevel.toUpperCase()})` : null,
                ecgResult ? `ECG AI: ${ecgResult.diagnosis_title} (${ecgResult.confidence}% confidence)` : null,
              ]
                .filter(Boolean)
                .join(' | ')}
              onSavePendingAndNavigate={(href) => {
                try {
                  if (form.age || form.bloodPressure || form.cholesterol) {
                    sessionStorage.setItem('cardioai_pending_clinical_form', JSON.stringify(form));
                  }
                } catch {}
                router.push(href);
              }}
            />
          </div>
        )}

        {/* ============================================================
            SECTION 10: DEDICATED PRINTABLE UNIFIED CLINICAL REPORT
            (Includes both Clinical Risk Assessment & 12-Lead ECG AI Recognition)
        ============================================================ */}
        {(result || ecgResult) && (
          <div className="pt-8 mt-8 border-t border-border">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-foreground">Assessment Report</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Review the results before printing or saving a PDF.
                </p>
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
                  <span>Print Document</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadPDF}
                  disabled={isDownloading}
                  className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{isDownloading ? 'Preparing PDF...' : 'Download PDF'}</span>
                </Button>
              </div>
            </div>

            {/* On-screen Printable Preview Container (also used by Download PDF) */}
            <div
              id="clinical-printable-report"
              className="overflow-x-auto p-4 sm:p-8 md:p-12 rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-sm print:hidden"
            >
              {reportContent}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Print-Only Portal mounted directly under <body> for strict A4 isolation */}
      {isMounted && reportContent && createPortal(
        <div
          id="clinical-report-print"
          className="hidden print:block bg-white text-slate-900 p-0 m-0"
        >
          {reportContent}
        </div>,
        document.body
      )}
    </div>
  );
}
