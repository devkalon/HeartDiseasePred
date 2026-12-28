'use client';

import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HeartPulse, Activity, Stethoscope, ShieldAlert, TestTube, FileText, Zap, BookOpen } from 'lucide-react';


const HEART_CHAMBERS = [
  { name: 'Right Atrium (RA)', circuit: 'To the lungs', desc: 'Receives blood returning from the body.', pressure: 'Normal mean: 2–6 mmHg' },
  { name: 'Right Ventricle (RV)', circuit: 'To the lungs', desc: 'Pumps blood to the lungs to pick up oxygen.', pressure: 'Systolic: 15–25 mmHg' },
  { name: 'Left Atrium (LA)', circuit: 'To the body', desc: 'Receives oxygen-rich blood from the lungs.', pressure: 'Normal mean: 4–12 mmHg' },
  { name: 'Left Ventricle (LV)', circuit: 'To the body', desc: 'Pumps oxygen-rich blood around the body.', pressure: 'Systolic: 100–120 mmHg' },
];

const DISEASES = [
  { 
    name: 'Coronary Artery Disease (CAD)', 
    etiology: 'Fatty deposits narrow the arteries that supply the heart.',
    presentation: 'Chest pressure, shortness of breath during activity or sweating.',
    management: 'Doctors may use medicines, a procedure to open an artery or bypass surgery.'
  },
  { 
    name: 'Heart rhythm problems', 
    etiology: 'Changes in the electrical signals that control heart rhythm.',
    presentation: 'A racing or uneven heartbeat, dizziness or feeling faint.',
    management: 'Depending on the cause, treatment may involve medicine, a procedure or a pacemaker.'
  },
  { 
    name: 'Heart failure', 
    etiology: 'High blood pressure, reduced blood flow or heart muscle disease can affect how the heart pumps.',
    presentation: 'Shortness of breath when lying down or at night, or swelling in the legs.',
    management: 'Doctors choose medicines based on how the heart is working.'
  },
  { 
    name: 'Heart attack (myocardial infarction)', 
    etiology: 'A clot blocks blood flow to part of the heart and damages the muscle.',
    presentation: 'Heavy chest pain that may spread to the jaw or arm and continue at rest.',
    management: 'Call emergency services immediately. Hospital treatment aims to restore blood flow quickly.'
  }
];

const DIAGNOSIS_WORKFLOW = [
  { step: '01', title: 'Health history and examination', desc: 'Your doctor asks about your health, takes your blood pressure and listens to your heart.', icon: FileText },
  { step: '02', title: '12-Lead Resting Electrocardiogram (ECG)', desc: 'An ECG records electrical signals to check how your heart beats.', icon: Activity },
  { step: '03', title: 'Blood tests', desc: 'Blood tests can check for heart muscle damage and measure cholesterol and blood sugar.', icon: TestTube },
  { step: '04', title: 'Heart ultrasound (echocardiogram)', desc: 'Sound waves show how well the heart pumps and how its valves move.', icon: HeartPulse },
  { step: '05', title: 'Heart artery imaging (angiography)', desc: 'A doctor uses dye and X-rays to see where heart arteries are narrow.', icon: Stethoscope },
];

export default function EducationPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-24 pb-20">
      {/* Structural Clinical Header */}
      <div className="border-b border-border/80 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-border text-xs text-muted-foreground font-medium bg-background">
                <BookOpen className="h-3 w-3 text-primary" /> PATIENT &amp; CLINICIAN EDUCATION
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
              Heart health guide
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              Learn how your heart works, what symptoms to watch for and which tests a doctor may use.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Tabs defaultValue="anatomy" className="w-full">
          <div className="flex items-center justify-center mb-12">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-muted p-1">
              <TabsTrigger value="anatomy" className="px-3 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                How the heart works
              </TabsTrigger>
              <TabsTrigger value="diseases" className="px-3 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Conditions
              </TabsTrigger>
              <TabsTrigger value="diagnosis" className="px-3 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Tests
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: Anatomy & Hemodynamics */}
          <TabsContent value="anatomy" className="space-y-12">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <div>
                <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
                  <div>
                    <span className="text-xs font-medium tracking-widest text-primary font-semibold">HEMODYNAMICS</span>
                    <h2 className="text-xl font-semibold mt-1">The four chambers</h2>
                  </div>
                  <span className="text-xs text-muted-foreground">7,200 L/DAY</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  The right side of the heart sends blood to the lungs to pick up oxygen. The left side pumps it to the rest of the body.
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  {HEART_CHAMBERS.map((ch, i) => (
                    <div key={i} className="p-4 rounded-lg border border-border bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-sm text-foreground">{ch.name}</span>
                        <span className="text-xs text-muted-foreground px-1.5 py-0.5 rounded bg-muted/60">
                          {ch.circuit}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">{ch.desc}</p>
                      <div className="pt-2 border-t border-border/60 text-xs text-primary">
                        {ch.pressure}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-6">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <h3 className="font-semibold text-sm text-foreground">What keeps your heart beating</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  Electrical signals tell the heart chambers when to squeeze. This keeps the heartbeat coordinated.
                </p>

                <div className="space-y-4">
                  {[
                    { node: "Sinoatrial (SA) Node", rate: "60–100 bpm", role: "Starts each heartbeat in the upper right chamber." },
                    { node: "Atrioventricular (AV) Node", rate: "40–60 bpm (latent)", role: "Briefly delays the signal so the lower chambers can fill." },
                    { node: "Bundle of His & Purkinje Network", rate: "20–40 bpm (idioventricular)", role: "Spreads the signal through the lower chambers so they squeeze together." },
                  ].map((item, i) => (
                    <div key={i} className="p-3.5 rounded border border-border bg-muted/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-foreground">{item.node}</span>
                        <span className="text-xs text-muted-foreground">{item.rate}</span>
                      </div>
                      <div className="text-sm text-muted-foreground leading-relaxed">{item.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Diseases */}
          <TabsContent value="diseases" className="space-y-8">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-medium tracking-widest text-primary font-semibold">CONDITIONS</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Causes &amp; Clinical Symptoms</h2>
              <p className="text-sm text-muted-foreground mt-2">
                Common heart conditions, their symptoms and how doctors treat them.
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
                        <div className="text-xs uppercase text-muted-foreground font-semibold">Pathophysiology</div>
                        <div className="text-muted-foreground mt-0.5 leading-relaxed">{dis.etiology}</div>
                      </div>

                      <div>
                        <div className="text-xs uppercase text-muted-foreground font-semibold">Typical Presentation</div>
                        <div className="text-muted-foreground mt-0.5 leading-relaxed">{dis.presentation}</div>
                      </div>

                      <div>
                        <div className="text-xs uppercase text-muted-foreground font-semibold">Standard Treatment</div>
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
              <span className="text-xs font-medium tracking-widest text-primary font-semibold">CLINICAL PROTOCOL</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Standard 5-Step Diagnostic Pathway</h2>
              <p className="text-sm text-muted-foreground mt-2">
                Your doctor may use these tests to learn more about your symptoms.
              </p>
            </div>

            <div className="grid md:grid-cols-5 gap-4">
              {DIAGNOSIS_WORKFLOW.map((step, i) => (
                <div key={i} className="p-4 rounded-lg border border-border bg-card flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-primary">STAGE {step.step}</span>
                      <step.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-xs text-foreground mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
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
