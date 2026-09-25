'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, Search, Database, BookOpen, Layers, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

const IN_SCOPE = [
  "User Authentication (JWT, Role-based Access)",
  "Patient Registration & Profile Management",
  "Clinical Data Collection (13 Structured Parameters)",
  "Data Validation & Preprocessing Pipeline",
  "Deep Learning Ensemble Risk Prediction",
  "Explainable AI (SHAP Feature Importance)",
  "Personalized Healthcare Recommendations",
  "Prediction History & Patient Records",
  "Downloadable PDF Report Generation",
  "Role-based Dashboards (Patient, Doctor, Admin)",
  "Model Performance Evaluation Metrics",
  "PostgreSQL Database Management",
];

const OUT_OF_SCOPE = [
  "Medical Imaging (ECG, CT, MRI, X-ray Analysis)",
  "IoT & Wearables (Smartwatch, Continuous ECG)",
  "Hospital Integration (HIS, EHR, Pharmacy, Insurance)",
  "Mobile Applications (Android, iOS)",
  "Advanced AI (Voice Assistant, Multilingual Chatbot)",
  "Telemedicine (Video Consult, Live Chat)",
  "Cloud & Enterprise (Multi-Tenant, Cloud Sync)",
  "Genetics & Medicine Reminders",
];

const DATASETS = [
  { name: "Cleveland Heart Disease", records: 303, features: "13 Clinical", target: "Presence of Heart Disease", license: "Open Research", missing: "Few", pros: "Widely used benchmark", cons: "Small dataset", selected: true },
  { name: "Statlog (Heart)", records: 270, features: "13 Clinical", target: "Heart Disease", license: "Open Research", missing: "No", pros: "Clean, standardized", cons: "Limited records", selected: true },
  { name: "Kaggle Heart Disease", records: "~918", features: "11-13 Clinical", target: "Heart Disease", license: "Varies", missing: "Minimal", pros: "Larger sample size", cons: "Duplicates", selected: false },
  { name: "Framingham Heart Study", records: "~4,200", features: "15+ Clinical", target: "10-Year CHD Risk", license: "Research Use", missing: "Yes", pros: "Long-term risk", cons: "Different objective", selected: false },
  { name: "MIT-BIH Arrhythmia", records: 48, features: "ECG Signals", target: "Arrhythmia", license: "Open Research", missing: "No", pros: "Standard benchmark", cons: "ECG only", selected: false },
  { name: "MIMIC-III Clinical", records: "40k+", features: "ICU Variables", target: "Multiple", license: "Credentialed", missing: "Yes", pros: "Real-world ICU data", cons: "Restricted access", selected: false },
];

export default function ResearchPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 overflow-x-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[150px] -z-10 translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Hero */}
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-4xl mx-auto mb-20">
          <motion.div variants={fadeUp}><Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20 rounded-full">Academic Foundation</Badge></motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6">
            Research & <span className="text-gradient">Datasets</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            The scientific backbone of CardioAI. Explore our literature survey of 32 research papers, identified clinical gaps, dataset evaluations, and the strict technical scope of Version 1.
          </motion.p>
        </motion.div>

        {/* Literature Survey & Gaps */}
        <section className="mb-24">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/2">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-500/10 rounded-xl"><BookOpen className="h-6 w-6 text-purple-500" /></div>
                <h2 className="text-3xl font-bold">Literature Survey</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We conducted an extensive review of <strong>32 peer-reviewed research papers</strong> published between 2020 and 2026 across IEEE, Springer, Elsevier, and MDPI to analyze existing methodologies in cardiovascular prediction.
              </p>
              
              <div className="space-y-4">
                <Card className="glass-card border-border/50">
                  <CardContent className="p-5 flex gap-4 items-start">
                    <Database className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Common Datasets</h4>
                      <p className="text-xs text-muted-foreground">Cleveland, UCI, Kaggle, MIT-BIH Arrhythmia, and MIMIC-III Electronic Health Records.</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card border-border/50">
                  <CardContent className="p-5 flex gap-4 items-start">
                    <Layers className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Prevalent AI Models</h4>
                      <p className="text-xs text-muted-foreground">Random Forest, SVM, CNN, LSTM, Bi-LSTM, and Gradient Boosting algorithms.</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card border-border/50">
                  <CardContent className="p-5 flex gap-4 items-start">
                    <TrendingUp className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm mb-1">Emerging Trends</h4>
                      <p className="text-xs text-muted-foreground">Ensemble Learning, Explainable AI (SHAP/LIME), and web-based clinical decision support systems.</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="md:w-1/2">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-orange-500/10 rounded-xl"><Search className="h-6 w-6 text-orange-500" /></div>
                <h2 className="text-3xl font-bold">Identified Research Gaps</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Despite high accuracies in published models, we identified critical limitations preventing real-world clinical adoption, which CardioAI is explicitly designed to solve.
              </p>

              <div className="grid gap-3">
                {[
                  "Focus primarily on accuracy, completely ignoring Explainable AI (XAI) transparency.",
                  "Zero integration of personalized healthcare or lifestyle recommendations based on the AI output.",
                  "Reliance on benchmark datasets without handling class imbalances properly (SMOTE).",
                  "Lack of deployment as a cohesive, role-based web application for actual clinical use.",
                  "Disjointed systems: prediction, explanation, and recommendation are rarely unified."
                ].map((gap, i) => (
                  <div key={i} className="flex gap-3 p-4 bg-card border border-border/50 rounded-xl">
                    <AlertCircle className="h-5 w-5 text-orange-500 shrink-0" />
                    <p className="text-sm">{gap}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Dataset Evaluation */}
        <section className="mb-24">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-blue-500/10 text-blue-600 border-blue-500/20 rounded-full">Data Sourcing</Badge>
            <h2 className="text-3xl font-bold mb-4">Dataset Evaluation & Selection</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">We evaluated numerous public datasets before finalizing the Cleveland Heart Disease dataset for Version 1, prioritizing structured clinical attributes and widespread academic validation.</p>
          </div>

          <div className="glass-card rounded-2xl border border-border/50 overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-[200px] font-bold">Dataset Source</TableHead>
                    <TableHead className="font-bold">Records</TableHead>
                    <TableHead className="font-bold">Target</TableHead>
                    <TableHead className="font-bold">Missing Values</TableHead>
                    <TableHead className="min-w-[200px] font-bold">Pros / Cons</TableHead>
                    <TableHead className="text-center font-bold">V1 Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {DATASETS.map((ds, i) => (
                    <TableRow key={i} className={ds.selected ? "bg-primary/5" : ""}>
                      <TableCell className="font-semibold">{ds.name}</TableCell>
                      <TableCell>{ds.records}</TableCell>
                      <TableCell><Badge variant="outline">{ds.target}</Badge></TableCell>
                      <TableCell>{ds.missing}</TableCell>
                      <TableCell>
                        <div className="text-xs mb-1 text-green-600 dark:text-green-400">+ {ds.pros}</div>
                        <div className="text-xs text-red-600 dark:text-red-400">- {ds.cons}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        {ds.selected ? (
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Selected</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-muted-foreground">Future Use</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          <div className="mt-6 flex items-start gap-4 p-5 bg-card border border-border/50 rounded-xl">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-bold mb-1">Why Cleveland?</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The Cleveland dataset serves as the gold standard for clinical classification in literature. It contains exactly the 13 clinical parameters we need (Age, BP, Cholesterol, ECG, etc.) with minimal missing values, allowing us to perfectly map the frontend UI to the model inputs without noisy or highly-imputed data degrading early-stage performance.
              </p>
            </div>
          </div>
        </section>

        {/* Project Scope */}
        <section className="mb-20">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-emerald-500/10 text-emerald-600 border-emerald-500/20 rounded-full">Development Scope</Badge>
            <h2 className="text-3xl font-bold mb-4">Version 1.0 Boundaries</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">To ensure the successful delivery of a robust, fully-functional web application, we strictly defined what is inside the scope of the current build versus what is reserved for future updates.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="glass-card border-border/50 border-t-4 border-t-green-500 shadow-md">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <CheckCircle2 className="h-6 w-6 text-green-500" /> Included (V1)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {IN_SCOPE.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/50 border-t-4 border-t-red-500 shadow-md">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <XCircle className="h-6 w-6 text-red-500" /> Out of Scope (Future)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {OUT_OF_SCOPE.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
