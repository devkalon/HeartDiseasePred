'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HeartPulse, Activity, Stethoscope, ArrowRight, ShieldAlert, Heart, TestTube, FileText, Zap, BookOpen, Layers } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

const HEART_CHAMBERS = [
  { name: 'Right Atrium (RA)', circuit: 'Pulmonary Circuit', desc: 'Receives deoxygenated venous return from systemic circulation via superior and inferior vena cava.', pressure: 'Normal mean: 2–6 mmHg' },
  { name: 'Right Ventricle (RV)', circuit: 'Pulmonary Circuit', desc: 'Propels deoxygenated blood through the pulmonary semilunar valve into pulmonary trunk for alveolar oxygenation.', pressure: 'Systolic: 15–25 mmHg' },
  { name: 'Left Atrium (LA)', circuit: 'Systemic Circuit', desc: 'Collects oxygenated blood returning from pulmonary veins prior to mitral valve diastolic filling.', pressure: 'Normal mean: 4–12 mmHg' },
  { name: 'Left Ventricle (LV)', circuit: 'Systemic Circuit', desc: 'Primary muscular systemic pump generating high systolic pressures to perfuse coronary and peripheral beds.', pressure: 'Systolic: 100–120 mmHg' },
];

const DISEASES = [
  { 
    name: 'Coronary Artery Disease (CAD)', 
    etiology: 'Atheromatous plaque accretion within epicardial coronary vessels causing luminal narrowing and hypoperfusion.',
    presentation: 'Substernal anginal pressure, exertional dyspnea, diaphoresis, levine sign.',
    management: 'HMG-CoA reductase inhibitors (statins), antiplatelet therapy, percutaneous coronary intervention (PCI), or CABG.'
  },
  { 
    name: 'Cardiac Arrhythmias & Conduction Blocks', 
    etiology: 'Re-entry circuits, ectopic automaticity, or sinoatrial/atrioventricular nodal pathway degeneration.',
    presentation: 'Palpitations, presyncope, hemodynamic instability, irregular pulse.',
    management: 'Class I–IV antiarrhythmics, electrophysiological catheter ablation, permanent pacemaker implantation (PPM).'
  },
  { 
    name: 'Congestive Heart Failure (HFrEF / HFpEF)', 
    etiology: 'Myocardial remodeling secondary to chronic hypertension, ischemic insult, or primary cardiomyopathy.',
    presentation: 'Orthopnea, paroxysmal nocturnal dyspnea (PND), bilateral lower extremity edema, elevated JVP.',
    management: 'Guideline-directed medical therapy (GDMT): ARNI/ACEi, beta-blockers, MRA, SGLT2 inhibitors.'
  },
  { 
    name: 'Acute Myocardial Infarction (STEMI / NSTEMI)', 
    etiology: 'Acute atherothrombotic plaque rupture precipitating transmural or subendocardial myocardial necrosis.',
    presentation: 'Crushing retrosternal chest pain radiating to left mandible or arm, unalleviated by rest or sublingual nitrates.',
    management: 'Emergency primary PCI within 90 minutes door-to-balloon, dual antiplatelet therapy (DAPT), unfractionated heparin.'
  }
];

const DIAGNOSIS_WORKFLOW = [
  { step: '01', title: 'Clinical History & Hemodynamic Baseline', desc: 'Thorough evaluation of cardiovascular risk factors, Framingham risk metrics, resting BP, and cardiac auscultation.', icon: FileText },
  { step: '02', title: '12-Lead Resting Electrocardiogram (ECG)', desc: 'Screening for ST-segment deviation, T-wave inversion, pathological Q-waves, bundle branch blocks, and QT intervals.', icon: Activity },
  { step: '03', title: 'Biomarker Laboratory Profile', desc: 'High-sensitivity Cardiac Troponin I/T (hs-cTn), NT-proBNP, lipid fractionation, HbA1c, and renal functional markers.', icon: TestTube },
  { step: '04', title: 'Transthoracic Echocardiography (TTE)', desc: 'Ultrasound quantification of Left Ventricular Ejection Fraction (LVEF), wall motion abnormalities, and valvular gradients.', icon: HeartPulse },
  { step: '05', title: 'Coronary Angiography (Invasive Catheterization)', desc: 'Gold-standard fluoroscopic contrast imaging to delineate luminal stenosis percentage prior to revascularization.', icon: Stethoscope },
];

export default function EducationPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-24 pb-20">
      {/* Structural Clinical Header */}
      <div className="border-b border-border/80 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-border text-[11px] font-mono text-muted-foreground uppercase tracking-widest bg-background">
                <BookOpen className="h-3 w-3 text-primary" /> CLINICAL KNOWLEDGE REPOSITORY // REF-CARDIO-2026
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
              Cardiovascular Physiology & Pathology
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              Curated medical curriculum covering cardiac hemodynamics, common cardiovascular pathophysiologies, and evidence-based diagnostic staging workflows.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Tabs defaultValue="anatomy" className="w-full">
          <div className="flex items-center justify-center mb-12">
            <TabsList className="bg-muted/50 p-1 border border-border rounded-lg h-auto">
              <TabsTrigger value="anatomy" className="px-5 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Cardiac Hemodynamics
              </TabsTrigger>
              <TabsTrigger value="diseases" className="px-5 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Major Pathologies
              </TabsTrigger>
              <TabsTrigger value="diagnosis" className="px-5 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Diagnostic Pathways
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: Anatomy & Hemodynamics */}
          <TabsContent value="anatomy" className="space-y-12">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <div>
                <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">HEMODYNAMICS</span>
                    <h2 className="text-xl font-semibold mt-1">Four-Chamber Circulation Architecture</h2>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">7,200 L/DAY</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  The human myocardium functions as a synchronized dual-circuit electromechanical pump, maintaining systemic mean arterial pressure while protecting delicate pulmonary capillary beds from barotrauma.
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  {HEART_CHAMBERS.map((ch, i) => (
                    <div key={i} className="p-4 rounded-lg border border-border bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-sm text-foreground">{ch.name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted/60">
                          {ch.circuit}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed mb-3">{ch.desc}</p>
                      <div className="pt-2 border-t border-border/60 font-mono text-[11px] text-primary">
                        {ch.pressure}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-6">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <h3 className="font-semibold text-sm text-foreground">Intrinsic Conduction Axis</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                  Cardiac contraction is initiated by specialized auto-rhythmic nodal myocytes propagating depolarization wavefronts through cardiac syncytium.
                </p>

                <div className="space-y-4">
                  {[
                    { node: "Sinoatrial (SA) Node", rate: "60–100 bpm", role: "Primary pacemaker situated in upper subepicardial region of the right atrium." },
                    { node: "Atrioventricular (AV) Node", rate: "40–60 bpm (latent)", role: "Introduces an intrinsic 0.09-second conduction delay to ensure complete atrial emptying prior to ventricular systole." },
                    { node: "Bundle of His & Purkinje Network", rate: "20–40 bpm (idioventricular)", role: "Rapidly arborizes subendocardial myocardium, generating synchronized apex-to-base ventricular activation." },
                  ].map((item, i) => (
                    <div key={i} className="p-3.5 rounded border border-border bg-muted/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-foreground">{item.node}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{item.rate}</span>
                      </div>
                      <div className="text-xs text-muted-foreground leading-relaxed">{item.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Diseases */}
          <TabsContent value="diseases" className="space-y-8">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">NOSOLOGY</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Etiology & Clinical Manifestations</h2>
              <p className="text-sm text-muted-foreground mt-2">
                Differential characteristics of the primary cardiovascular disease categories targeted by CardioAI screening algorithms.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {DISEASES.map((dis, i) => (
                <div key={i} className="border border-border bg-card rounded-lg p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                      <ShieldAlert className="h-4 w-4 text-primary shrink-0" />
                      <h3 className="font-semibold text-sm text-foreground">{dis.name}</h3>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div>
                        <div className="font-mono text-[10px] uppercase text-muted-foreground font-semibold">Pathophysiology</div>
                        <div className="text-muted-foreground mt-0.5 leading-relaxed">{dis.etiology}</div>
                      </div>

                      <div>
                        <div className="font-mono text-[10px] uppercase text-muted-foreground font-semibold">Typical Presentation</div>
                        <div className="text-muted-foreground mt-0.5 leading-relaxed">{dis.presentation}</div>
                      </div>

                      <div>
                        <div className="font-mono text-[10px] uppercase text-muted-foreground font-semibold">Standard Clinical Management</div>
                        <div className="text-foreground mt-0.5 leading-relaxed">{dis.management}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Tab 3: Diagnosis Pathways */}
          <TabsContent value="diagnosis" className="space-y-8">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">CLINICAL PROTOCOL</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Standard 5-Stage Diagnostic Cascade</h2>
              <p className="text-sm text-muted-foreground mt-2">
                Progressive diagnostic protocol from non-invasive AI triage screening through definitive coronary catheterization.
              </p>
            </div>

            <div className="grid md:grid-cols-5 gap-4">
              {DIAGNOSIS_WORKFLOW.map((step, i) => (
                <div key={i} className="p-4 rounded-lg border border-border bg-card flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-bold text-primary">STAGE {step.step}</span>
                      <step.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-xs text-foreground mb-2">{step.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
