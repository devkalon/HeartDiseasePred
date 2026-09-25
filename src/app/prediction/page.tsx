'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, AlertTriangle, CheckCircle2, ChevronRight, ChevronLeft, Activity, Heart, Dumbbell, User, BarChart3, FileText, Info, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generatePDF } from '@/lib/pdf';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';

const STEPS = [
  { id: 1, title: "Personal Info", icon: User, desc: "Basic demographic details" },
  { id: 2, title: "Cardiac Data", icon: Heart, desc: "Heart and blood parameters" },
  { id: 3, title: "Lifestyle", icon: Dumbbell, desc: "Exercise & habits" },
  { id: 4, title: "Results", icon: Brain, desc: "AI prediction & analysis" },
];

// ECG encoding lookup — maps form string → model integer (H6)
const RESTING_ECG = { normal: 0, "st-abnormal": 1, "lv-hypertrophy": 2 } as const;

interface FormData {
  age: string; gender: string; bmi: string;
  bloodPressure: string; cholesterol: string; bloodSugar: string;
  chestPain: string; restingEcg: string; maxHeartRate: string;
  exerciseAngina: string; oldpeak: string; stSlope: string;
  smoking: string; exerciseFrequency: string; familyHistory: string;
}

const initialForm: FormData = {
  age: '', gender: '', bmi: '',
  bloodPressure: '', cholesterol: '', bloodSugar: 'normal',
  chestPain: '', restingEcg: 'normal', maxHeartRate: '', exerciseAngina: 'no', oldpeak: '', stSlope: 'flat',
  smoking: 'no', exerciseFrequency: 'light', familyHistory: 'no'
};

interface PredictionResult {
  risk: number;
  riskLevel: 'low' | 'medium' | 'high';
  confidence: number;
  model_used: string;
}

function getRecommendations(riskLevel: 'low' | 'medium' | 'high') {
  const common = [
    { icon: '🥗', title: 'Mediterranean Diet', desc: 'Increase intake of vegetables, fruits, whole grains, legumes, and healthy fats (olive oil, nuts, fatty fish).', priority: 'medium', category: 'Diet' },
    { icon: '🏃', title: 'Regular Exercise', desc: '150 min/week of moderate aerobic activity (brisk walking, cycling, swimming). Start slowly if sedentary.', priority: 'medium', category: 'Exercise' },
    { icon: '😴', title: 'Optimize Sleep', desc: 'Aim for 7–9 hours per night. Poor sleep raises blood pressure and inflammation markers.', priority: 'low', category: 'Lifestyle' },
  ];
  if (riskLevel === 'high') return [
    { icon: '🏥', title: 'Immediate Cardiology Consult', desc: 'Your risk profile warrants urgent consultation with a cardiologist. Do not delay scheduling an appointment.', priority: 'high', category: 'Medical' },
    { icon: '💊', title: 'Review Current Medications', desc: 'Discuss statins, beta-blockers, and antihypertensive therapy with your physician based on your lab values.', priority: 'high', category: 'Medical' },
    { icon: '📊', title: 'Intensive BP Monitoring', desc: 'Monitor blood pressure twice daily and log readings. Target < 130/80 mmHg.', priority: 'high', category: 'Monitoring' },
    ...common,
  ];
  if (riskLevel === 'medium') return [
    { icon: '🩺', title: 'Schedule Preventive Checkup', desc: 'Book a comprehensive cardiac screening within the next 1–3 months including lipid panel and stress ECG.', priority: 'high', category: 'Medical' },
    { icon: '🚭', title: 'Smoking Cessation', desc: 'If you smoke, quitting reduces cardiovascular risk by 50% within one year. Use NRT or bupropion if needed.', priority: 'high', category: 'Lifestyle' },
    ...common,
  ];
  return [
    { icon: '✅', title: 'Maintain Current Habits', desc: 'Your risk profile is low. Keep up your active lifestyle and regular health checkups.', priority: 'low', category: 'Lifestyle' },
    { icon: '📅', title: 'Annual Health Screening', desc: 'Continue annual comprehensive health checkups including lipid panel, blood pressure, and glucose.', priority: 'low', category: 'Medical' },
    ...common,
  ];
}

function FieldLabel({ label, tooltip }: { label: string; tooltip: string }) {
  return (
    <div className="flex items-center gap-2">
      <Label>{label}</Label>
      <TooltipProvider delay={100}>
        <Tooltip>
          <TooltipTrigger type="button" className="cursor-help inline-flex">
            <Info className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
          </TooltipTrigger>
          <TooltipContent className="max-w-[250px] p-3 text-center leading-relaxed font-medium bg-foreground text-background rounded-xl border border-border shadow-xl">
            {tooltip}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

export default function PredictionPage() {
  const [step, setStep] = React.useState(1);
  const [form, setForm] = React.useState<FormData>(initialForm);
  const [result, setResult] = React.useState<PredictionResult | null>(null);
  const [isComputing, setIsComputing] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const set = (k: keyof FormData, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setError(null);
  };

  const loadSampleCase = () => {
    setForm({
      age: '56',
      gender: 'male',
      bmi: '26.4',
      bloodPressure: '135',
      cholesterol: '235',
      bloodSugar: 'normal',
      chestPain: 'atypical',
      restingEcg: 'normal',
      maxHeartRate: '150',
      exerciseAngina: 'yes',
      oldpeak: '1.2',
      stSlope: 'flat',
      smoking: 'former',
      exerciseFrequency: 'moderate',
      familyHistory: 'yes'
    });
    setError(null);
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    await generatePDF('prediction-report', 'cardioai-prediction-report.pdf');
    setIsDownloading(false);
  };

  const handleCompute = async () => {
    setIsComputing(true);
    setError(null);

    // Pre-flight clinical validation
    const ageNum = parseInt(form.age, 10);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 120) {
      setError("Please enter a valid age between 18 and 120 (Step 1).");
      setStep(1);
      setIsComputing(false);
      return;
    }

    if (!form.gender) {
      setError("Please select biological sex / gender (Step 1).");
      setStep(1);
      setIsComputing(false);
      return;
    }

    const bpNum = parseInt(form.bloodPressure, 10);
    if (isNaN(bpNum) || bpNum < 60 || bpNum > 260) {
      setError("Please enter resting blood pressure between 60 and 260 mmHg (Step 2).");
      setStep(2);
      setIsComputing(false);
      return;
    }

    const cholNum = parseInt(form.cholesterol, 10);
    if (isNaN(cholNum) || cholNum < 80 || cholNum > 700) {
      setError("Please enter serum cholesterol between 80 and 700 mg/dL (Step 2).");
      setStep(2);
      setIsComputing(false);
      return;
    }

    if (!form.chestPain) {
      setError("Please select a chest pain type (Step 2).");
      setStep(2);
      setIsComputing(false);
      return;
    }

    const hrNum = parseInt(form.maxHeartRate, 10);
    if (isNaN(hrNum) || hrNum < 50 || hrNum > 230) {
      setError("Please enter maximum heart rate achieved between 50 and 230 bpm (Step 2).");
      setStep(2);
      setIsComputing(false);
      return;
    }

    const oldpeakNum = form.oldpeak === '' ? 0.0 : parseFloat(form.oldpeak);
    if (isNaN(oldpeakNum) || oldpeakNum < -3 || oldpeakNum > 10) {
      setError("Please enter a valid ST depression (oldpeak) between -3.0 and 10.0 mm (Step 2).");
      setStep(2);
      setIsComputing(false);
      return;
    }

    try {
      const payload = {
        age: ageNum,
        sex: form.gender === 'male' ? 1 : 0,
        // Chest pain: 1=typical, 2=atypical, 3=non-anginal, 4=asymptomatic
        chest_pain_type: form.chestPain === 'typical' ? 1 : form.chestPain === 'atypical' ? 2 : form.chestPain === 'non-anginal' ? 3 : 4,
        resting_bp: bpNum,
        cholesterol: cholNum,
        fasting_blood_sugar: form.bloodSugar === 'high' ? 1 : 0,
        // Full 3-category ECG encoding — not collapsed to binary (H6)
        resting_ecg: RESTING_ECG[form.restingEcg as keyof typeof RESTING_ECG] ?? 0,
        max_heart_rate: hrNum,
        exercise_angina: form.exerciseAngina === 'yes' ? 1 : 0,
        oldpeak: oldpeakNum,
        // ST slope: 1=upsloping, 2=flat, 3=downsloping
        st_slope: form.stSlope === 'upsloping' ? 1 : form.stSlope === 'flat' ? 2 : 3,
        model_type: 'stacking',
      };

      // Route through Next.js API — no localhost:8000 in the browser (C1)
      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Request failed with status ${res.status}`);
      }

      const data = await res.json();
      const riskScore = Math.round(data.prediction.risk_probability * 100);
      const riskLevel: 'low' | 'medium' | 'high' = riskScore > 60 ? 'high' : riskScore > 35 ? 'medium' : 'low';

      // Confidence = max(p, 1-p) — a defensible real number, not Math.random() (C3)
      const p = data.prediction.risk_probability;
      const confidence = Math.round(Math.max(p, 1 - p) * 100);

      setResult({
        risk: riskScore,
        riskLevel,
        confidence,
        model_used: data.prediction.model_used ?? 'Stacking Ensemble',
      });
      setStep(4); // advance only on success (C2)
    } catch (err) {
      // Surface the error cleanly
      console.error("Prediction request failed", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach the prediction service. Please try again."
      );
    } finally {
      setIsComputing(false);
    }
  };

  const riskColor = result ? (result.riskLevel === 'high' ? 'text-red-500' : result.riskLevel === 'medium' ? 'text-amber-500' : 'text-green-500') : '';
  const riskBg = result ? (result.riskLevel === 'high' ? 'bg-red-500/10 border-red-500/20' : result.riskLevel === 'medium' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-green-500/10 border-green-500/20') : '';

  return (
    <div className="min-h-screen pt-24 pb-20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            <Badge className="bg-primary/10 text-primary border-primary/20 rounded-full">AI Cardiovascular Risk Assessment</Badge>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadSampleCase}
              className="h-7 text-xs font-mono rounded-full border-dashed border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
            >
              ⚡ Fill Sample Patient Case
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Heart Disease Prediction</h1>
          <p className="text-muted-foreground text-lg">Enter your clinical data and receive an AI-powered risk score from our stacking ensemble model.</p>
        </div>

        {/* Step Progress */}
        <div className="flex items-center justify-center mb-10 gap-2">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all ${step === s.id ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' : step > s.id ? 'bg-green-500/20 text-green-600' : 'bg-muted text-muted-foreground'}`}
              >
                {step > s.id ? <CheckCircle2 className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                <span className="hidden sm:inline">{s.title}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 max-w-[60px] rounded ${step > s.id ? 'bg-green-500' : 'bg-border'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex gap-3 items-start">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-600 dark:text-red-400">Clinical Input Notice</p>
              <p className="text-sm text-red-700 dark:text-red-300 mt-0.5 leading-relaxed">{error}</p>
            </div>
            <button type="button" onClick={() => setError(null)} className="text-xs font-mono text-muted-foreground hover:text-foreground">
              ✕
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 1: Personal Info */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <Card className="glass-card border-border/50">
                <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" /> Personal Information</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <FieldLabel label="Age (years)" tooltip="Age of the patient in completed years." />
                    <Input type="number" placeholder="e.g. 55" value={form.age} onChange={e => set('age', e.target.value)} min={18} max={100} />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Gender" tooltip="Biological sex of the patient." />
                    <select value={form.gender} onChange={e => set('gender', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="BMI (kg/m²)" tooltip="Body Mass Index (Optional). Not used by the prediction model — for reference only." />
                    <Input type="number" placeholder="e.g. 25.5" value={form.bmi} onChange={e => set('bmi', e.target.value)} step={0.1} />
                  </div>
                  <div className="md:col-span-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex gap-3 mt-4">
                    <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">All data is processed server-side and encrypted in transit. In a production deployment, this would be HIPAA-compliant.</p>
                  </div>
                  <div className="md:col-span-3 flex justify-end">
                    <Button onClick={() => setStep(2)} disabled={!form.age || !form.gender} className="rounded-full">
                      Next: Cardiac Data <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* STEP 2: Cardiac Data */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <Card className="glass-card border-border/50">
                <CardHeader><CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-red-500" /> Cardiac & Blood Parameters</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <FieldLabel label="Resting Blood Pressure (mmHg)" tooltip="Resting blood pressure in mmHg on admission to the hospital. Above 130 is considered elevated." />
                    <Input type="number" placeholder="e.g. 130" value={form.bloodPressure} onChange={e => set('bloodPressure', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Cholesterol (mg/dL)" tooltip="Serum cholesterol concentration in mg/dL. Values above 200 are considered borderline high." />
                    <Input type="number" placeholder="e.g. 220" value={form.cholesterol} onChange={e => set('cholesterol', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Fasting Blood Sugar" tooltip="Fasting blood sugar. Normal is below 120 mg/dL. High levels indicate a diabetic condition." />
                    <select value={form.bloodSugar} onChange={e => set('bloodSugar', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="normal">Normal (&lt; 120 mg/dL)</option>
                      <option value="high">High (&gt; 120 mg/dL)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Chest Pain Type" tooltip="The type of chest pain experienced: Typical angina, Atypical angina, Non-anginal pain, or Asymptomatic." />
                    <select value={form.chestPain} onChange={e => set('chestPain', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="">Select type</option>
                      <option value="typical">Typical Angina</option>
                      <option value="atypical">Atypical Angina</option>
                      <option value="non-anginal">Non-Anginal Pain</option>
                      <option value="asymptomatic">Asymptomatic</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Resting ECG" tooltip="Resting electrocardiographic results. Normal, ST-T wave abnormality, or Left ventricular hypertrophy." />
                    <select value={form.restingEcg} onChange={e => set('restingEcg', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="normal">Normal</option>
                      <option value="st-abnormal">ST-T Abnormality</option>
                      <option value="lv-hypertrophy">LV Hypertrophy</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Max Heart Rate Achieved (bpm)" tooltip="Maximum heart rate achieved during exercise testing (thalach)." />
                    <Input type="number" placeholder="e.g. 150" value={form.maxHeartRate} onChange={e => set('maxHeartRate', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Exercise-Induced Angina" tooltip="Whether chest pain (angina) was induced by exercise." />
                    <select value={form.exerciseAngina} onChange={e => set('exerciseAngina', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="ST Depression (Oldpeak)" tooltip="ST depression induced by exercise relative to rest on the ECG." />
                    <Input type="number" placeholder="e.g. 1.0" value={form.oldpeak} onChange={e => set('oldpeak', e.target.value)} step={0.1} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <FieldLabel label="ST Slope" tooltip="The slope of the peak exercise ST segment. Flat or downsloping can indicate ischemia." />
                    <select value={form.stSlope} onChange={e => set('stSlope', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="upsloping">Upsloping</option>
                      <option value="flat">Flat</option>
                      <option value="downsloping">Downsloping</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 flex justify-between mt-4">
                    <Button variant="outline" onClick={() => setStep(1)} className="rounded-full"><ChevronLeft className="mr-2 h-4 w-4" /> Back</Button>
                    <Button onClick={() => setStep(3)} disabled={!form.bloodPressure || !form.cholesterol || !form.chestPain || !form.maxHeartRate} className="rounded-full">
                      Next: Lifestyle <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* STEP 3: Lifestyle */}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <Card className="glass-card border-border/50">
                <CardHeader><CardTitle className="flex items-center gap-2"><Dumbbell className="h-5 w-5 text-purple-500" /> Lifestyle & Risk Factors</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <FieldLabel label="Smoking Status" tooltip="Lifestyle context — noted for recommendations. The prediction model uses 11 clinical parameters." />
                    <select value={form.smoking} onChange={e => set('smoking', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="no">Non-Smoker</option>
                      <option value="former">Former Smoker</option>
                      <option value="yes">Current Smoker</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Exercise Frequency" tooltip="Lifestyle context — noted for recommendations." />
                    <select value={form.exerciseFrequency} onChange={e => set('exerciseFrequency', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="sedentary">Sedentary (&lt;1x/week)</option>
                      <option value="light">Light (1-2x/week)</option>
                      <option value="moderate">Moderate (3-4x/week)</option>
                      <option value="active">Active (5+x/week)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <FieldLabel label="Family History" tooltip="Lifestyle context — noted for recommendations." />
                    <select value={form.familyHistory} onChange={e => set('familyHistory', e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="no">No</option>
                      <option value="yes">Yes (parent/sibling)</option>
                    </select>
                  </div>

                  {/* Summary cards */}
                  <div className="md:col-span-3 mt-4">
                    <h3 className="font-semibold mb-3 text-muted-foreground text-sm uppercase tracking-wider">Your Input Summary</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: 'Age', val: form.age || '—', icon: '👤' },
                        { label: 'Blood Pressure', val: form.bloodPressure ? `${form.bloodPressure} mmHg` : '—', icon: '🩸' },
                        { label: 'Cholesterol', val: form.cholesterol ? `${form.cholesterol} mg/dL` : '—', icon: '💊' },
                        { label: 'Max HR', val: form.maxHeartRate ? `${form.maxHeartRate} bpm` : '—', icon: '❤️' },
                      ].map(s => (
                        <div key={s.label} className="bg-muted/40 rounded-xl p-3 text-center border border-border/50">
                          <div className="text-2xl mb-1">{s.icon}</div>
                          <div className="font-semibold text-sm">{s.val}</div>
                          <div className="text-xs text-muted-foreground">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Error banner — shown when prediction fails (C2) */}
                  {error && (
                    <div className="md:col-span-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex gap-3">
                      <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-red-600 dark:text-red-400">Prediction failed</p>
                        <p className="text-sm text-red-700 dark:text-red-300 mt-0.5">{error}</p>
                      </div>
                    </div>
                  )}

                  <div className="md:col-span-3 flex justify-between mt-4">
                    <Button variant="outline" onClick={() => setStep(2)} className="rounded-full"><ChevronLeft className="mr-2 h-4 w-4" /> Back</Button>
                    <Button onClick={handleCompute} className="rounded-full shadow-lg shadow-primary/25 px-8" disabled={isComputing}>
                      {isComputing ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 rounded-full border-2 border-background border-t-transparent animate-spin" />
                          Running AI Models...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2"><Brain className="h-4 w-4" /> Predict My Risk</span>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* STEP 4: Results */}
          {step === 4 && result && (
            <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div id="prediction-report" className="space-y-6 bg-background rounded-xl">
              {/* Risk Score */}
              <Card className={`border-2 shadow-lg ${riskBg}`}>
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    {/* Gauge */}
                    <div className="relative flex-shrink-0">
                      <svg width="180" height="180" viewBox="0 0 180 180">
                        <circle cx="90" cy="90" r="70" fill="none" stroke="currentColor" strokeWidth="14" className="text-muted/20" strokeDasharray={`${2 * Math.PI * 70 * 0.75} ${2 * Math.PI * 70}`} strokeLinecap="round" transform="rotate(135 90 90)" />
                        <circle cx="90" cy="90" r="70" fill="none" stroke={result.riskLevel === 'high' ? '#E53935' : result.riskLevel === 'medium' ? '#FFB300' : '#00C853'} strokeWidth="14"
                          strokeDasharray={`${2 * Math.PI * 70 * 0.75 * result.risk / 100} ${2 * Math.PI * 70}`}
                          strokeLinecap="round" transform="rotate(135 90 90)"
                          style={{ filter: `drop-shadow(0 0 10px ${result.riskLevel === 'high' ? '#E5393580' : result.riskLevel === 'medium' ? '#FFB30080' : '#00C85380'})` }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-4xl font-bold ${riskColor}`}>{result.risk}%</span>
                        <span className="text-sm text-muted-foreground capitalize font-medium">{result.riskLevel} Risk</span>
                      </div>
                    </div>

                    <div className="flex-1 text-center md:text-left">
                      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-4 border ${riskBg}`}>
                        {result.riskLevel === 'high' ? <AlertTriangle className={`h-4 w-4 ${riskColor}`} /> : <CheckCircle2 className={`h-4 w-4 ${riskColor}`} />}
                        <span className={riskColor}>{result.riskLevel === 'high' ? 'High Cardiovascular Risk' : result.riskLevel === 'medium' ? 'Moderate Risk – Action Needed' : 'Low Risk – Keep It Up!'}</span>
                      </div>
                      <h2 className="text-3xl font-bold mb-2">Your Risk Score: {result.risk}%</h2>
                      <p className="text-muted-foreground mb-4 leading-relaxed">
                        Analyzed by <span className="font-semibold text-foreground">{result.model_used}</span> with{' '}
                        <span className="font-semibold text-foreground">{result.confidence}% model confidence</span>.
                        This score is for informational purposes only — always consult a medical professional.
                      </p>
                      <div className="flex flex-wrap justify-center md:justify-start gap-3">
                        <Badge className="bg-primary/10 text-primary border-primary/20">Model Confidence: {result.confidence}%</Badge>
                        <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Stacking Ensemble</Badge>
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">RF + XGBoost + LightGBM</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card className="glass-card border-border/50">
                <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-green-500" /> AI-Curated Recommendations</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  {getRecommendations(result.riskLevel).map((rec, i) => (
                    <div key={i} className={`p-5 rounded-xl border shadow-sm ${rec.priority === 'high' ? 'bg-red-500/10 border-red-500/20' : rec.priority === 'medium' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-green-500/10 border-green-500/20'}`}>
                      <div className="flex items-start gap-4">
                        <span className="text-3xl shrink-0">{rec.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="font-bold text-sm">{rec.title}</span>
                            <Badge variant="outline" className="text-[10px] uppercase tracking-wider shrink-0 bg-background/50">{rec.category}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed font-medium">{rec.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Feature importance note */}
              <Card className="glass-card border-border/50">
                <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-purple-500" /> Model Inputs Used</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    The prediction is based on 11 clinical parameters. Feature importance attribution (SHAP) is not yet available in this version.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {['Age', 'Sex', 'Chest Pain Type', 'Resting BP', 'Cholesterol', 'Fasting Blood Sugar', 'Resting ECG', 'Max Heart Rate', 'Exercise Angina', 'ST Depression (Oldpeak)', 'ST Slope'].map(f => (
                      <div key={f} className="px-3 py-2 rounded-lg bg-muted/40 border border-border/50 text-xs font-medium text-center">{f}</div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex flex-col md:flex-row gap-4 pt-2">
                <Button onClick={() => { setStep(1); setForm(initialForm); setResult(null); setError(null); }} variant="outline" className="flex-1 rounded-full h-12">
                  Run New Prediction
                </Button>
                <Button onClick={handleDownloadPDF} disabled={isDownloading} className="flex-1 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 h-12">
                  <FileText className="mr-2 h-4 w-4" /> {isDownloading ? 'Generating PDF...' : 'Download PDF Report'}
                </Button>
                <Link href={ROUTES.LOGIN} className="flex-1">
                  <Button className="w-full rounded-full shadow-lg shadow-primary/25 h-12">
                     Save to Record
                  </Button>
                </Link>
              </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
