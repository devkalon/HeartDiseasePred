'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HeartPulse, Activity, Stethoscope, ArrowRight, ShieldAlert, Heart, TestTube, FileText, FileHeart, Zap } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

const HEART_CHAMBERS = [
  { name: 'Right Atrium (RA)', desc: 'Receives deoxygenated blood from the body via vena cava.', icon: ArrowRight, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { name: 'Right Ventricle (RV)', desc: 'Pumps deoxygenated blood to the lungs for oxygen.', icon: Heart, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { name: 'Left Atrium (LA)', desc: 'Receives oxygen-rich blood from the lungs.', icon: ArrowRight, color: 'text-red-500', bg: 'bg-red-500/10' },
  { name: 'Left Ventricle (LV)', desc: 'Thickest chamber. Pumps oxygenated blood to the entire body.', icon: HeartPulse, color: 'text-red-500', bg: 'bg-red-500/10' },
];

const DISEASES = [
  { 
    name: 'Coronary Artery Disease (CAD)', 
    cause: 'Atherosclerosis (plaque buildup) narrowing the coronary arteries.',
    symptoms: 'Chest pain (Angina), shortness of breath, fatigue.',
    treatment: 'Lifestyle changes, statins, angioplasty, or CABG.'
  },
  { 
    name: 'Arrhythmia', 
    cause: 'Electrical conduction system disturbances.',
    symptoms: 'Palpitations, dizziness, fainting, shortness of breath.',
    treatment: 'Medications, pacemakers, or catheter ablation.'
  },
  { 
    name: 'Heart Failure', 
    cause: 'Heart is too weak to pump enough blood (often due to CAD or Hypertension).',
    symptoms: 'Breathlessness, swollen legs, persistent cough, fatigue.',
    treatment: 'ACE Inhibitors, Beta Blockers, diuretics.'
  },
  { 
    name: 'Myocardial Infarction (Heart Attack)', 
    cause: 'Complete blockage of blood flow to part of the heart muscle.',
    symptoms: 'Severe chest pain radiating to the jaw/arm, sweating, nausea.',
    treatment: 'Emergency angioplasty, thrombolytic therapy.'
  }
];

const DIAGNOSIS_WORKFLOW = [
  { step: '1', title: 'Patient History & Physical', desc: 'Doctors assess symptoms, lifestyle, family history, and physical vitals like BP.', icon: FileText },
  { step: '2', title: 'Electrocardiogram (ECG)', desc: 'Records the electrical activity to detect arrhythmias or ischemia.', icon: Activity },
  { step: '3', title: 'Blood Tests', desc: 'Checks for cardiac biomarkers (Troponin) indicating heart muscle damage.', icon: TestTube },
  { step: '4', title: 'Echocardiography / Stress Test', desc: 'Ultrasound of the heart or treadmill testing to evaluate function under stress.', icon: HeartPulse },
  { step: '5', title: 'Coronary Angiography', desc: 'Invasive X-ray imaging using dye to locate exact artery blockages.', icon: Stethoscope },
];

export default function EducationPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 overflow-x-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-500/10 rounded-full blur-[150px] -z-10 translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Hero */}
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-4xl mx-auto mb-16">
          <motion.div variants={fadeUp}><Badge className="mb-4 bg-primary/10 text-primary border-primary/20 rounded-full">Patient Education Hub</Badge></motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6">
            Heart Health <span className="text-gradient">Knowledge Base</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Understanding your heart is the first step in protecting it. Explore the fundamentals of cardiac anatomy, common cardiovascular diseases, and how doctors diagnose them.
          </motion.p>
        </motion.div>

        <Tabs defaultValue="anatomy" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-2xl mx-auto mb-12">
            <TabsTrigger value="anatomy">Heart Anatomy</TabsTrigger>
            <TabsTrigger value="diseases">Cardiovascular Diseases</TabsTrigger>
            <TabsTrigger value="diagnosis">Diagnosis Process</TabsTrigger>
          </TabsList>

          {/* Tab 1: Anatomy */}
          <TabsContent value="anatomy" className="space-y-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">How Your Heart Works</h2>
                <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
                  The human heart is a muscular organ that pumps nearly 7,000 liters of blood every day. It acts as a double pump: the right side pumps deoxygenated blood to the lungs, while the left side pumps oxygen-rich blood to the rest of your body.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {HEART_CHAMBERS.map((chamber, i) => (
                    <Card key={i} className="glass-card border-border/50">
                      <CardContent className="p-4">
                        <div className={`h-10 w-10 rounded-full ${chamber.bg} flex items-center justify-center mb-3`}>
                          <chamber.icon className={`h-5 w-5 ${chamber.color}`} />
                        </div>
                        <h3 className="font-bold text-sm mb-2">{chamber.name}</h3>
                        <p className="text-xs text-muted-foreground">{chamber.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="glass-card p-8 rounded-3xl border border-border/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 -z-10" />
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Zap className="h-6 w-6 text-amber-500" /> Electrical Conduction
                </h3>
                <p className="text-muted-foreground mb-6">Your heartbeat is controlled by a built-in electrical system that ensures coordinated muscle contractions.</p>
                
                <div className="space-y-4">
                  {[
                    { node: "Sinoatrial (SA) Node", role: "The natural pacemaker that initiates the electrical impulse." },
                    { node: "Atrioventricular (AV) Node", role: "Delays the impulse slightly to allow chambers to fill with blood." },
                    { node: "Bundle of His & Purkinje Fibers", role: "Distributes the electrical impulse to cause ventricular contraction." },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="mt-1 h-3 w-3 rounded-full bg-amber-500 shrink-0" />
                      <div>
                        <div className="font-semibold">{item.node}</div>
                        <div className="text-sm text-muted-foreground">{item.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Diseases */}
          <TabsContent value="diseases" className="space-y-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold mb-4">Common Cardiovascular Diseases</h2>
              <p className="text-muted-foreground">Cardiovascular Disease (CVD) refers to conditions affecting the heart and blood vessels. Identifying symptoms early can save lives.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {DISEASES.map((disease, i) => (
                <Card key={i} className="glass-card border-border/50 hover:border-primary/30 transition-colors">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-red-500" />
                      {disease.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-primary uppercase tracking-wider">Cause</span>
                      <p className="text-sm text-muted-foreground">{disease.cause}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-primary uppercase tracking-wider">Symptoms</span>
                      <p className="text-sm text-muted-foreground">{disease.symptoms}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-primary uppercase tracking-wider">Common Treatments</span>
                      <p className="text-sm text-muted-foreground">{disease.treatment}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Tab 3: Diagnosis */}
          <TabsContent value="diagnosis" className="space-y-12">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold mb-4">The Clinical Diagnosis Process</h2>
              <p className="text-muted-foreground">How doctors confirm cardiovascular diseases. CardioAI acts as an early-warning Clinical Decision Support System before invasive procedures are required.</p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute left-[27px] md:left-1/2 top-4 bottom-4 w-1 bg-border -translate-x-1/2" />
                
                <div className="space-y-8 relative z-10">
                  {DIAGNOSIS_WORKFLOW.map((step, i) => (
                    <div key={i} className={`flex items-start gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                      <div className="hidden md:block md:w-1/2" />
                      
                      <div className="h-14 w-14 rounded-full bg-background border-4 border-primary flex items-center justify-center shrink-0 shadow-lg relative z-10">
                        <step.icon className="h-6 w-6 text-primary" />
                      </div>
                      
                      <Card className={`glass-card border-border/50 md:w-1/2 ${i % 2 === 0 ? 'md:-ml-4' : 'md:-mr-4'}`}>
                        <CardContent className="p-5">
                          <Badge className="mb-2 bg-primary/10 text-primary border-primary/20">Step {step.step}</Badge>
                          <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                          <p className="text-sm text-muted-foreground">{step.desc}</p>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}
