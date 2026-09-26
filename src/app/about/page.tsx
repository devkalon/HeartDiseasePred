'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Activity, Target, Eye, Users, BookOpen, ChevronRight,
  ShieldCheck, Brain, Server, Layers, CheckCircle2, AlertTriangle,
  Building2, ArrowRight, Stethoscope
} from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';

const INVESTIGATORS = [
  {
    name: 'Kartik G',
    role: 'Project Lead & AI Architect',
    avatar: 'KG',
    bio: 'Directs end-to-end CardioAI engineering — from multimodal pipeline design and stacking ensemble calibration to full-stack Next.js deployment and clinical API architectures.',
    skills: ['System Architecture', 'Ensemble Meta-Learning', 'Next.js', 'PyTorch / XGBoost'],
  },
  {
    name: 'Kalavathi V A',
    role: 'Data Engineer & Documentation Lead',
    avatar: 'KV',
    bio: 'Oversees multi-center cohort ingestion (UCI, Statlog, VA, Swiss), missing value imputations, categorical encoding, and medical regulatory documentation.',
    skills: ['Multi-Cohort Preprocessing', 'Feature Engineering', 'EDA', 'Clinical Protocols'],
  },
  {
    name: 'Suraj',
    role: 'AI / Machine Learning Engineer',
    avatar: 'SJ',
    bio: 'Develops and tunes base learners (XGBoost, LightGBM, Random Forest) and the meta-classifier. Implements cross-validation frameworks and SHAP explainability pipelines.',
    skills: ['Gradient Boosting', 'Cross-Validation', 'SHAP Attribution', 'Model Benchmarking'],
  },
  {
    name: 'Pruthvi',
    role: 'Full-Stack Software Engineer',
    avatar: 'PV',
    bio: 'Builds backend microservices, PostgreSQL relational schemas, authentication (JWT), and the 4 isolated role dashboards for patients, physicians, directors, and administrators.',
    skills: ['PostgreSQL & Prisma', 'REST Microservices', 'RBAC Security', 'Frontend Engineering'],
  },
];

const SPRINT_TIMELINE = [
  { sprint: 'Sprint 0', title: 'Clinical Scope & System Vision', desc: 'Define project scope, multi-cohort requirements, technical stack, clinical risk boundaries, and timeline.' },
  { sprint: 'Sprint 1-2', title: 'Cohort Selection & Data Preparation', desc: 'Acquire and harmonize Cleveland, Hungarian, Switzerland, and Long Beach VA datasets. Conduct exploratory analysis.' },
  { sprint: 'Sprint 3-4', title: 'Architecture Design & Data Models', desc: 'Architect modular system, database schemas, REST APIs, and clinical workstation interfaces.' },
  { sprint: 'Sprint 5', title: 'Ensemble Engineering & XAI', desc: 'Train XGBoost, LightGBM, Random Forest, and logistic meta-classifier. Integrate SHAP explanations.' },
  { sprint: 'Sprint 6', title: 'Backend & Reverse Proxy', desc: 'Develop authenticated API routes, session cookies, input validation, and PDF report generators.' },
  { sprint: 'Sprint 7', title: 'Clinical Frontend Interfaces', desc: 'Construct responsive workstation interfaces for Patient, Cardiologist, Hospital Directorate, and Admin.' },
  { sprint: 'Sprint 8', title: 'System-Wide Integration', desc: 'Unify frontend, FastAPI inference engine, database adapters, and automated PDF export pipelines.' },
  { sprint: 'Sprint 9-10', title: 'Clinical Validation & Verification', desc: 'Conduct cross-validation testing, edge-case audit, HIPAA conformance audit, and institutional sign-off.' },
];

const DISEASE_ROADMAP = [
  { version: 'V1 (Current)', title: 'General Ischemic CAD Triage', desc: '11-parameter biomarker stacking ensemble predicting composite coronary artery disease risk probability.', status: 'Production Deployed' },
  { version: 'V2', title: 'Cardiac Arrhythmia & Acute MI', desc: 'Multi-class classification incorporating 12-lead ECG signal morphology for rhythm disturbances.', status: 'Validation Phase' },
  { version: 'V3', title: 'Heart Failure & LVEF Estimation', desc: 'Deep learning apical-4-chamber video echocardiography via Stanford EchoNet-Dynamic (R²=0.81).', status: 'In Development' },
  { version: 'V4', title: 'Valvular & Structural Pathology', desc: 'Automated aortic stenosis and mitral regurgitation risk quantification.', status: 'Planned Protocol' },
  { version: 'V5', title: 'Unified Multimodal AI Suite', desc: 'End-to-end clinical synthesis pairing EHR biomarkers, 12-lead ECG vectors, and DICOM imaging.', status: 'Future Horizon' },
];

const RISKS = [
  { risk: 'Class Imbalance & Sampling Bias', severity: 'High', mitigation: 'Harmonized 5 international clinical cohorts (N=1,190), applied 5-fold stratified cross-validation and regularized loss functions.' },
  { risk: 'Overfitting on Training Datasets', severity: 'High', mitigation: 'Employed L2-regularized meta-classifier, early stopping on base learners, and held-out cross-validation testing.' },
  { risk: 'EMR Data Privacy & Security', severity: 'High', mitigation: 'Implemented TLS 1.3 in-transit encryption, ephemeral runtime processing, and strict role-based access control.' },
  { risk: 'Clinical Misinterpretation', severity: 'Medium', mitigation: 'Explicit investigative decision-support disclaimers, clear probability confidence intervals, and physician review pathways.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-28 pb-20">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        {/* Institutional Mission Header */}
        <div className="max-w-3xl mb-14">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
              Research Group &bull; RV Institute of Technology &amp; Management
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground font-sans leading-[1.12]">
            Evidence-Based AI for Early Cardiovascular Risk Triage.
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-4 leading-relaxed">
            Cardiovascular diseases account for 17.9 million annual deaths globally, over 80% of which are preventable with prompt risk identification. CardioAI is developed as a rigorous clinical decision support platform to make multi-modal risk stratification transparent, accessible, and clinically defensible.
          </p>
        </div>

        {/* 4 Clinical Impact Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-16">
          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-primary tabular-metrics">17.9M</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">Annual CVD Deaths</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">World Health Organization</div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-foreground tabular-metrics">80%+</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">Preventable Mortality</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">With early clinical triage</div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-foreground tabular-metrics">94.54%</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">Stacking Accuracy</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">5-Fold Cross Validation</div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-card shadow-xs">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-foreground tabular-metrics">N = 1,190</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">Patient Cohort</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Cleveland, Statlog, VA, Swiss</div>
          </div>
        </div>

        {/* Clinical Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                Clinical Objectives
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-xs text-muted-foreground leading-relaxed space-y-2">
              <p>
                To provide frontline healthcare providers and cardiologists with an accurate, explainable risk-scoring meta-learner that integrates routine laboratory biomarkers with physiological electrocardiographic parameters.
              </p>
              <p>
                By delivering instant risk stratifications with individual feature contributions (SHAP), the system reduces triage delays and supports evidence-based clinical decision-making.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" />
                Engineering Vision
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-xs text-muted-foreground leading-relaxed space-y-2">
              <p>
                To pioneer an institutional multi-modal AI architecture unifying structured tabular health records, 12-lead continuous vector waveforms, and ultrasound video computer vision.
              </p>
              <p>
                Built upon modular microservices, HIPAA-aligned access boundaries, and open scientific validation standards developed at RVITM Bengaluru.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Core Investigators & Research Team */}
        <div className="mb-16">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Research Group
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              Investigators &amp; Engineering Contributors
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Department of Computer Science &amp; Engineering, RV Institute of Technology &amp; Management.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {INVESTIGATORS.map((inv, i) => (
              <Card key={i} className="border-border bg-card shadow-xs">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className="h-10 w-10 rounded-md bg-slate-900 text-white font-mono font-bold text-sm flex items-center justify-center shrink-0 border border-border">
                      {inv.avatar}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-foreground font-sans">{inv.name}</h3>
                      <div className="text-xs text-primary font-medium">{inv.role}</div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-4">{inv.bio}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
                    {inv.skills.map((sk, j) => (
                      <span key={j} className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border">
                        {sk}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Development Sprints & Milestones */}
        <div className="mb-16">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Engineering Architecture
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              Methodology &amp; Sprint Progression
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Structured agile development spanning 10 research and engineering sprints.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SPRINT_TIMELINE.map((item, i) => (
              <div key={i} className="p-4 rounded-lg border border-border bg-card text-xs space-y-1.5 shadow-xs">
                <Badge variant="outline" className="text-[10px] font-mono">{item.sprint}</Badge>
                <div className="font-semibold text-foreground font-sans text-xs">{item.title}</div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Disease Evolution Roadmap */}
        <div className="mb-16">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Clinical Trajectory
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              Multimodal Disease Staging Roadmap
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Expansion from tabular ischemic CAD triage to high-frequency ECG rhythms and deep video echocardiography.
            </p>
          </div>

          <div className="space-y-3">
            {DISEASE_ROADMAP.map((item, i) => (
              <div key={i} className="p-4 rounded-lg border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-foreground">{item.version}</span>
                    <span className="font-semibold text-foreground font-sans">{item.title}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono uppercase shrink-0">
                  {item.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Systematic Risk Management & Verification */}
        <div className="mb-16">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">
              Quality Assurance
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
              Risk Management &amp; Algorithmic Mitigations
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Established protocols addressing data imbalance, overfitting, and clinical deployment safety.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground font-mono text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Risk Vector</th>
                  <th className="py-2.5 px-4 font-semibold">Impact</th>
                  <th className="py-2.5 px-4 font-semibold">Engineering &amp; Clinical Mitigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {RISKS.map((r, i) => (
                  <tr key={i} className="hover:bg-muted/20">
                    <td className="py-3 px-4 font-semibold text-foreground">{r.risk}</td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-border text-foreground font-semibold">
                        {r.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground leading-relaxed">{r.mitigation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Institutional Academic Footer Banner */}
        <div className="p-6 rounded-lg border border-border bg-muted/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-semibold text-foreground font-sans text-sm">
              Department of Computer Science &amp; Engineering
            </div>
            <div className="text-muted-foreground mt-0.5">
              RV Institute of Technology &amp; Management (RVITM) &bull; Bengaluru, Karnataka, India
            </div>
          </div>
          <Link href={ROUTES.PREDICTION}>
            <Button size="sm" className="h-8 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-md shadow-xs gap-1.5">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Launch Diagnostic Assessment</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
