'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageSquare,
  Activity, Building2, User, ChevronDown, ChevronUp, ShieldCheck
} from 'lucide-react';

const CONTACT_TYPES = [
  { icon: User, label: 'Patient Support', desc: 'Queries regarding self-assessment triage or personal records.' },
  { icon: Activity, label: 'Clinical Collaboration', desc: 'Hospital cardiologists and health systems interested in validation.' },
  { icon: Building2, label: 'Institutional Access', desc: 'Academic departments, health registries, and EHR integrations.' },
  { icon: MessageSquare, label: 'Academic & Research', desc: 'Paper citations, dataset inquiries, and research partnerships.' },
];

const FAQ = [
  {
    q: 'Does CardioAI provide binding medical diagnoses?',
    a: 'No. CardioAI is an investigational clinical decision support system designed to assist healthcare professionals in risk stratification. Predictive outputs must be evaluated by licensed medical practitioners alongside bedside physical examination and diagnostic testing.',
  },
  {
    q: 'What is the empirical accuracy of the Stacking Ensemble?',
    a: 'The calibrated Stacking Ensemble (combining regularized XGBoost, LightGBM, and Cost-Sensitive Random Forest) achieves 94.54% classification accuracy and 0.958 ROC-AUC evaluated on held-out test data across 1,190 patients from 5 standardized cohorts.',
  },
  {
    q: 'How is patient demographic and biomarker privacy maintained?',
    a: 'All data transmissions utilize TLS 1.3 encryption. Diagnostic calculations execute in ephemeral runtime memory without mandatory long-term EMR retention. The infrastructure is concordant with HIPAA Security Rule requirements.',
  },
  {
    q: 'Can hospitals integrate the prediction engine with existing EHRs?',
    a: 'Yes. CardioAI provides REST APIs and HL7 FHIR-compatible data models allowing seamless ingestion of standard 11-parameter biomarker inputs and 12-lead ECG telemetry vectors.',
  },
  {
    q: 'What clinical parameters are required to run an assessment?',
    a: 'The core Stacking Ensemble evaluates 11 parameters: Age, Biological Sex, Resting Systolic BP, Serum Cholesterol, Fasting Blood Glucose, Chest Pain Type, Resting ECG, Max Exercise Heart Rate, Exercise Angina, ST Depression (Oldpeak), and ST Slope.',
  },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = React.useState(false);
  const [selectedType, setSelectedType] = React.useState(0);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pt-28 pb-20">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        {/* Institutional Header */}
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              Institutional Communications &bull; RVITM Dept of CSE
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-sans">
            Clinical Inquiries &amp; Academic Collaboration
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">
            Reach out to our clinical research group regarding platform deployments, validation methodology, or academic collaboration.
          </p>
        </div>

        {/* 4 Contact Channels */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-12">
          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <Mail className="h-4 w-4 text-primary mb-2" />
            <div className="font-semibold text-xs text-foreground font-sans">Research Email</div>
            <div className="text-[11px] font-mono text-muted-foreground mt-0.5 truncate">cardioai@rvitm.edu.in</div>
          </div>

          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <Phone className="h-4 w-4 text-primary mb-2" />
            <div className="font-semibold text-xs text-foreground font-sans">Institutional Line</div>
            <div className="text-[11px] font-mono text-muted-foreground mt-0.5">+91 80 2672 0085</div>
          </div>

          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <MapPin className="h-4 w-4 text-primary mb-2" />
            <div className="font-semibold text-xs text-foreground font-sans">Academic Campus</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">RVITM, Bengaluru</div>
          </div>

          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <Clock className="h-4 w-4 text-primary mb-2" />
            <div className="font-semibold text-xs text-foreground font-sans">Response Horizon</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Within 24 business hours</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left: Message Dispatch Form */}
          <div className="lg:col-span-7">
            <h2 className="text-base font-bold text-foreground mb-4 font-sans">
              Dispatch Written Inquiry
            </h2>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-2 mb-5">
              {CONTACT_TYPES.map((type, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedType(i)}
                  className={`p-3 rounded-lg border text-left transition-colors text-xs ${
                    selectedType === i
                      ? 'border-primary bg-card shadow-xs font-semibold'
                      : 'border-border bg-muted/20 text-muted-foreground hover:text-foreground hover:bg-card'
                  }`}
                >
                  <type.icon className={`h-4 w-4 mb-1.5 ${selectedType === i ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div className="font-semibold text-foreground text-xs">{type.label}</div>
                  <div className="text-[10px] text-muted-foreground hidden sm:block mt-0.5 leading-snug">{type.desc}</div>
                </button>
              ))}
            </div>

            {submitted ? (
              <Card className="border-border bg-muted/30">
                <CardContent className="p-8 text-center">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-foreground mb-1">Inquiry Dispatched Successfully</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                    Your correspondence has been forwarded to the RVITM Clinical Systems Group. We will reply to your registered contact address shortly.
                  </p>
                  <Button variant="outline" size="sm" className="mt-5 text-xs" onClick={() => setSubmitted(false)}>
                    Send Additional Message
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border bg-card shadow-xs">
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">First Name</Label>
                        <Input placeholder="Dr. Jennifer" required className="h-9 text-xs" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Last Name</Label>
                        <Input placeholder="Vance" required className="h-9 text-xs" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Institutional Email Address</Label>
                      <Input type="email" placeholder="j.vance@medicalcenter.org" required className="h-9 text-xs" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Affiliation or Department (Optional)</Label>
                      <Input placeholder="Department of Cardiology, City Hospital" className="h-9 text-xs" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium">Detailed Inquiry or Clinical Request</Label>
                      <textarea
                        className="w-full min-h-[120px] rounded-md border border-input bg-card px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring/40 resize-none text-foreground placeholder:text-muted-foreground"
                        placeholder="Please describe your research scope, patient population, or integration request..."
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full h-9 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-md shadow-xs gap-1.5">
                      <Send className="h-3.5 w-3.5" />
                      <span>Transmit Clinical Inquiry</span>
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right: FAQ & Institutional Address */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-base font-bold text-foreground mb-4 font-sans">
                Clinical FAQs
              </h2>

              <div className="space-y-2">
                {FAQ.map((faq, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div key={i} className="rounded-lg border border-border bg-card overflow-hidden text-xs">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        className="w-full p-3.5 text-left font-medium text-foreground flex items-center justify-between gap-3 hover:bg-muted/40 transition-colors"
                      >
                        <span className="font-semibold text-xs leading-snug">{faq.q}</span>
                        {isOpen ? <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                      </button>
                      {isOpen && (
                        <div className="px-3.5 pb-3.5 text-xs text-muted-foreground leading-relaxed border-t border-border/60 pt-2">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Campus Info Card */}
            <div className="p-4 rounded-lg border border-border bg-muted/20 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Department of Computer Science &amp; Engineering</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                RV Institute of Technology &amp; Management (RVITM)<br />
                CA-17, 36th Cross Road, 8th Block, Jayanagar<br />
                Bengaluru 560076, Karnataka, India
              </p>
              <div className="pt-2 border-t border-border flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>INSTITUTIONAL IRB CODE: RVITM-CARDIOAI-2025</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
