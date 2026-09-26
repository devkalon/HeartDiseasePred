'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, Search, Database, BookOpen, Layers, BarChart3, TrendingUp, AlertCircle, FileText, ArrowUpRight } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

const IN_SCOPE = [
  "Cryptographic JWT authentication & multi-tenant role-based access control (RBAC)",
  "Structured 13-feature clinical parameter ingestion & biometric validation",
  "Pydantic range checking, StandardScaler normalization, & derived hemodynamics",
  "Triple ensemble voting classifier (Calibrated Random Forest, XGBoost, ANN)",
  "Local Explainable AI via TreeSHAP game-theoretic feature attribution",
  "Deterministic AHA/ACC guideline-mapped lifestyle and pharmacotherapy pathways",
  "Audited longitudinal patient history & clinical record versioning",
  "Automated vector PDF report generation with physician digital signature fields",
  "Tri-role specialized clinical workstations (Patient, Attending Doctor, System Admin)",
  "Third Normal Form (3NF) normalized PostgreSQL clinical database engine",
];

const OUT_OF_SCOPE = [
  "Raw medical imaging ingestion (DICOM, CT angiograms, 12-lead vector ECG raw signals)",
  "Continuous telemetry & smartwatch IoT streaming (deferred to Phase 5)",
  "Direct bidirectional hospital EHR/FHIR integration (deferred to Phase 4 pilot)",
  "Native mobile application binaries (iOS / Android) — responsive web preferred",
  "Autonomous pharmacological prescription dispatch without physician review",
  "Live video telemedicine and patient-physician synchronous chat bridges",
];

const DATASETS = [
  { name: "Cleveland Heart Disease (UCI)", records: 303, features: "13 Clinical", target: "Binary CAD (>50% stenosis)", missing: "< 1.5%", source: "UCI ML Repository", citation: "Detrano et al.", status: "Primary V1 Benchmark" },
  { name: "Statlog Heart Dataset", records: 270, features: "13 Clinical", target: "Absence / Presence", missing: "0%", source: "Statlog Project", citation: "King et al.", status: "Validation Cross-Cohort" },
  { name: "Framingham Heart Study", records: 4238, features: "15 Longitudinal", target: "10-Year Hard CHD", missing: "12.4%", source: "NHLBI / BU", citation: "Dawber et al.", status: "Secondary Risk Baseline" },
  { name: "MIMIC-III Critical Care", records: "40,000+", features: "ICU Biometrics", target: "In-Hospital Mortality", missing: "Significant", source: "PhysioNet / MIT", citation: "Johnson et al.", status: "Planned Phase 4 Cohort" },
  { name: "MIT-BIH Arrhythmia", records: 48, features: "Raw 2-Lead ECG", target: "Arrhythmia Classification", missing: "0%", source: "BIH Laboratory", citation: "Mark et al.", status: "Signal Subsystem (Future)" },
];

export default function ResearchPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-24 pb-20">
      {/* Structural Clinical Header */}
      <div className="border-b border-border/80 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-border text-[11px] font-mono text-muted-foreground uppercase tracking-widest bg-background">
                <BookOpen className="h-3 w-3 text-primary" /> ACADEMIC LITERATURE & CLINICAL DATASETS // PROTOCOL 2026.1
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
              Clinical Research & Dataset Benchmarks
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              Scientific foundation of CardioAI: Comprehensive review of 32 peer-reviewed cardiovascular machine learning publications, gap analysis in clinical translation, and empirical dataset validations.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Literature Survey & Gaps */}
        <section className="grid lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">SYNTHESIS</span>
                <h2 className="text-xl font-semibold mt-1">Systematic Literature Survey (2020–2026)</h2>
              </div>
              <span className="text-xs font-mono text-muted-foreground">32 PAPERS REVIEWED</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Our systematic survey identified key patterns across leading cardiology AI literature indexed in IEEE Transactions on Biomedical Engineering, Springer Nature, Elsevier Computer Methods, and MDPI Diagnostics.
            </p>

            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-border bg-card">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1">
                  <Database className="h-4 w-4 text-primary" />
                  <span>Benchmark Reliance</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Over 78% of published cardiovascular classification studies rely exclusively on the Cleveland Heart Disease or Statlog datasets, frequently failing to validate algorithmic resilience on external cohorts.
                </p>
              </div>

              <div className="p-4 rounded-lg border border-border bg-card">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1">
                  <Layers className="h-4 w-4 text-sky-500" />
                  <span>Model Distribution</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Ensemble gradient boosting (XGBoost, LightGBM) and deep multi-layer perceptrons consistently outperform single SVM or Naive Bayes classifiers, achieving AUROC metrics between 0.88 and 0.93 under cross-validation.
                </p>
              </div>

              <div className="p-4 rounded-lg border border-border bg-card">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1">
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                  <span>Emerging Clinical Imperatives</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Post-2023 publications emphasize explainability (SHAP/LIME) and adherence to ethical AI governance over marginal tenths of a percent in raw classification accuracy.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">LIMITATIONS</span>
                <h2 className="text-xl font-semibold mt-1">Identified Translational Clinical Gaps</h2>
              </div>
              <span className="text-xs font-mono text-amber-500">4 CRITICAL VULNERABILITIES</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Despite impressive paper metrics, existing academic models rarely transition to clinical deployment due to fundamental workflow disconnects:
            </p>

            <div className="space-y-3">
              {[
                { title: "Black-Box Omodality", desc: "Most models produce a bare probability score without local feature contribution attribution, preventing physicians from clinically validating the decision path." },
                { title: "Absence of Actionable Pathways", desc: "Predictions are isolated; almost no existing system maps the classified risk score to validated clinical practice guidelines (e.g. AHA/ACC primary prevention)." },
                { title: "No Role-Based Workstation Integration", desc: "Models exist as offline Python scripts or Jupyter notebooks rather than secure, authenticated clinical workstations with EHR audit trails." },
                { title: "Uncalibrated Class Disparities", desc: "Failure to account for clinical prevalence variations in asymptomatic cohorts leads to excessive false positives in low-risk outpatient screenings." },
              ].map((gap, i) => (
                <div key={i} className="p-3.5 rounded-lg border border-border bg-card flex items-start gap-3">
                  <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-foreground">{gap.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{gap.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dataset Benchmarks */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">EMPIRICAL SOURCING</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Dataset Evaluation & Protocol Selection</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Rigorous comparative evaluation of candidate biomedical corpora for training and cross-cohort calibration.
            </p>
          </div>

          <div className="border border-border rounded-lg bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40 font-mono text-[11px] uppercase">
                  <TableRow className="border-b border-border">
                    <TableHead className="py-3 px-5 text-foreground font-semibold">Corpus Name</TableHead>
                    <TableHead className="py-3 px-4 font-semibold">Patient Records</TableHead>
                    <TableHead className="py-3 px-4 font-semibold">Feature Dimension</TableHead>
                    <TableHead className="py-3 px-4 font-semibold">Missing Rate</TableHead>
                    <TableHead className="py-3 px-4 font-semibold">Source Institution</TableHead>
                    <TableHead className="py-3 px-5 text-right font-semibold">CardioAI Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-border/60 text-xs font-mono">
                  {DATASETS.map((ds, i) => (
                    <TableRow key={i} className="hover:bg-muted/20">
                      <TableCell className="py-3.5 px-5 font-semibold text-foreground">{ds.name}</TableCell>
                      <TableCell className="py-3.5 px-4 text-muted-foreground">{ds.records}</TableCell>
                      <TableCell className="py-3.5 px-4 text-muted-foreground">{ds.features}</TableCell>
                      <TableCell className="py-3.5 px-4 text-muted-foreground">{ds.missing}</TableCell>
                      <TableCell className="py-3.5 px-4 text-muted-foreground">{ds.source}</TableCell>
                      <TableCell className="py-3.5 px-5 text-right">
                        {ds.status.includes("Primary") ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-primary/10 text-primary border border-primary/20">
                            {ds.status}
                          </span>
                        ) : ds.status.includes("Validation") ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            {ds.status}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-muted text-muted-foreground border border-border">
                            {ds.status}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-lg border border-border bg-muted/20 flex items-start gap-3">
            <BarChart3 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Cohort Standardization Rationale:</strong> The Cleveland Heart Disease cohort was selected as the foundational ground-truth training distribution due to its comprehensive 13-feature diagnostic profile (age, resting BP, total cholesterol, resting ECG ST-T wave changes, exercise-induced angina, ST depression, fluoroscopy fluoroscopy-colored major vessels, and thallium scintigraphy). This provides complete clinical fidelity without synthetic artifacting.
            </p>
          </div>
        </section>

        {/* Scope Boundaries */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">GOVERNANCE BOUNDARIES</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">System Scope & Operational Delimitations</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Clear specification of certified Version 1.0 capabilities versus forward roadmap extensions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="border border-border bg-card rounded-lg p-6">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border font-semibold text-foreground text-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Certified Scope (Version 1.0)</span>
              </div>
              <ul className="space-y-2.5">
                {IN_SCOPE.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-border bg-card rounded-lg p-6">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border font-semibold text-foreground text-sm">
                <XCircle className="h-4 w-4 text-muted-foreground" />
                <span>Deferred to Future Revisions</span>
              </div>
              <ul className="space-y-2.5">
                {OUT_OF_SCOPE.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
