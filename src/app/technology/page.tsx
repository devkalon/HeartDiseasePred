'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Brain,
  Database,
  Cpu,
  Activity,
  CheckCircle2,
  Server,
  Layers,
  Shield,
  ArrowRight,
  Share2,
  ChevronRight,
  Lock,
  Terminal,
  Clock,
  KeyRound,
  FileCode2,
  CpuIcon
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants';

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

const TECH_STACK = [
  {
    tier: "TIER 01",
    category: "Presentation Workstation",
    icon: <Activity className="h-4 w-4 text-primary" />,
    items: [
      { name: "React 19 / Next.js 15", desc: "Server and client rendering with sub-second route compilation" },
      { name: "Tailwind CSS v4 Engine", desc: "Zero-runtime institutional design tokens & hairline layout grid" },
      { name: "Radix UI Primitives", desc: "WAI-ARIA accessible clinical interactive controls" },
      { name: "Recharts & Canvas XAI", desc: "Vector SHAP visualizers & Simpson biplane echocardiography charts" },
    ],
  },
  {
    tier: "TIER 02",
    category: "Inference & API Microservice",
    icon: <Server className="h-4 w-4 text-emerald-500" />,
    items: [
      { name: "FastAPI Asynchronous Gateway", desc: "High-throughput ASGI Python framework with Pydantic v2 validation" },
      { name: "JWT Bearer Authentication", desc: "Stateless, RS256 cryptographically verified session tokens" },
      { name: "Deterministic Triage Engine", desc: "AHA/ACC risk stratifier and non-linear recommendation planner" },
      { name: "Automated Clinical PDF Engine", desc: "ReportLab vector documentation compiler for EHR export" },
    ],
  },
  {
    tier: "TIER 03",
    category: "AI & Ensemble Core",
    icon: <Brain className="h-4 w-4 text-sky-500" />,
    items: [
      { name: "Scikit-Learn Ensemble", desc: "Calibrated Random Forest, Logistic Regression, & Gradient Boosting" },
      { name: "XGBoost 2.0 Core", desc: "Optimized distributed tree boosting with extreme gradient handling" },
      { name: "TensorFlow 2.16 ANN", desc: "Multi-layer perceptron with dropout regularization for complex margins" },
      { name: "TreeSHAP Local Explainability", desc: "Exact game-theoretic feature attribution per inference query" },
    ],
  },
  {
    tier: "TIER 04",
    category: "Relational Persistence & Assets",
    icon: <Database className="h-4 w-4 text-amber-500" />,
    items: [
      { name: "PostgreSQL 16", desc: "ACID-compliant clinical records normalized to Third Normal Form" },
      { name: "SQLAlchemy 2.0 Async", desc: "Type-safe ORM connection pool with parameterized query isolation" },
      { name: "Pickle & ONNX Runtime", desc: "Serialized multi-model pipeline weights with SHA-256 validation" },
      { name: "Docker Containerization", desc: "Hermetic container runtime with reproducible healthcheck endpoints" },
    ],
  },
];

const AI_PIPELINE = [
  { step: "01", name: "Biometric Ingestion", latency: "< 5ms", desc: "13 clinical biomarkers ingested via authenticated REST endpoint or EHR bridge" },
  { step: "02", name: "Pydantic Range Validation", latency: "< 8ms", desc: "Physiological bounds verified (resting BP, fasting glucose, thalium stress levels)" },
  { step: "03", name: "Normalizing & Imputation", latency: "< 12ms", desc: "StandardScaler transformation using training cohort parametric distributions" },
  { step: "04", name: "Derived Feature Synthesis", latency: "< 10ms", desc: "Pulse pressure, mean arterial pressure, and non-HDL lipid ratios computed" },
  { step: "05", name: "Variance Filtering", latency: "< 6ms", desc: "High-signal biomarker alignment against validated Cleveland/Statlog cohorts" },
  { step: "06", name: "Triple Ensemble Scoring", latency: "< 45ms", desc: "Soft-voting aggregation: Random Forest (0.871), XGBoost (0.865), ANN (0.852)" },
  { step: "07", name: "TreeSHAP Attribution", latency: "< 35ms", desc: "Game-theoretic Shapley values calculated for each contributing biomarker" },
  { step: "08", name: "Guideline Protocol Match", latency: "< 15ms", desc: "Algorithmic mapping against AHA/ACC primary prevention clinical pathways" },
  { step: "09", name: "Vector Dossier Output", latency: "< 60ms", desc: "Structured JSON response payload and signed PDF diagnostic artifact generation" },
];

export default function TechnologyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-24 pb-20">
      {/* Structural Clinical Header */}
      <div className="border-b border-border/80 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-border text-[11px] font-mono text-muted-foreground uppercase tracking-widest bg-background">
                  <Terminal className="h-3 w-3 text-primary" /> SYSTEM SPECIFICATION // DOC-REV-2026.4
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-emerald-500/30 text-[11px] font-mono text-emerald-500 bg-emerald-500/5">
                  STATUS: VERIFIED
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
                CardioAI Engineering Architecture
              </h1>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
                Technical overview of our deterministic 3-tier clinical inference platform, 9-stage ML triage pipeline, normalized schema, and cryptographic security protocols.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link href={ROUTES.PREDICTION}>
                <Button className="h-10 px-5 text-sm font-medium gap-2">
                  Launch Inference Test <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Tier Architecture */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">FOUNDATION</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Four-Tier Decoupled Infrastructure</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Complete separation of presentation, API orchestration, ML inference, and data persistence for high isolation and sub-100ms response targets.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TECH_STACK.map((tier, idx) => (
              <div key={idx} className="bg-card border border-border rounded-lg p-5 flex flex-col justify-between hover:border-foreground/30 transition-colors">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-border">
                    <span className="font-mono text-xs text-muted-foreground">{tier.tier}</span>
                    <span className="p-1.5 rounded bg-muted/60">{tier.icon}</span>
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-3">{tier.category}</h3>
                  <div className="space-y-3">
                    {tier.items.map((item, j) => (
                      <div key={j} className="text-xs">
                        <div className="font-medium text-foreground">{item.name}</div>
                        <div className="text-muted-foreground mt-0.5 text-[11px] leading-snug">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9-Step AI Pipeline */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">EXECUTION TRACE</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">9-Step Real-Time Inference Pipeline</h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
              <span>AVG LATENCY: ~197ms</span>
              <span className="h-3 w-px bg-border" />
              <span>DETERMINISTIC: 100%</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {AI_PIPELINE.map((stage, i) => (
              <div key={i} className="p-4 rounded-lg border border-border bg-card hover:bg-muted/10 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-primary">STAGE {stage.step}</span>
                    <span className="font-mono text-[11px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded border border-border">
                      {stage.latency}
                    </span>
                  </div>
                  <div className="font-medium text-sm text-foreground mb-1">{stage.name}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{stage.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Database & Schema Architecture */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">DATA INTEGRITY</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Relational Schema & Entity Relationships</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Strict 3NF PostgreSQL normalization with foreign key cascading and encrypted JSONB audit blocks.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Column 1 */}
            <div className="space-y-4">
              <div className="border border-border bg-card rounded-lg p-5">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border font-mono text-xs">
                  <span className="font-bold text-foreground">USERS_AUTH</span>
                  <span className="text-muted-foreground">TABLE</span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div className="text-foreground"><span className="text-primary font-bold">PK</span> id: uuid (v4)</div>
                  <div><span className="text-amber-500 font-bold">UQ</span> email: varchar(255)</div>
                  <div>password_hash: varchar(128)</div>
                  <div>role: enum ('patient', 'doctor', 'admin')</div>
                  <div>created_at: timestamptz</div>
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-5">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border font-mono text-xs">
                  <span className="font-bold text-foreground">PATIENT_PROFILES</span>
                  <span className="text-muted-foreground">TABLE</span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div className="text-foreground"><span className="text-primary font-bold">PK</span> id: uuid</div>
                  <div><span className="text-sky-500 font-bold">FK</span> user_id -&gt; USERS_AUTH(id)</div>
                  <div>mrn_number: varchar(32) UNIQUE</div>
                  <div>dob: date</div>
                  <div>emergency_contact: jsonb</div>
                </div>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-4">
              <div className="border border-border bg-card rounded-lg p-5 border-primary/40">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border font-mono text-xs">
                  <span className="font-bold text-primary">CLINICAL_EXAMINATIONS</span>
                  <span className="text-primary">CORE</span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div className="text-foreground"><span className="text-primary font-bold">PK</span> id: uuid</div>
                  <div><span className="text-sky-500 font-bold">FK</span> patient_id -&gt; PATIENT_PROFILES(id)</div>
                  <div>age: smallint, sex: boolean</div>
                  <div>trestbps, chol, fbs: numeric</div>
                  <div>thalach, exang, oldpeak: numeric</div>
                  <div>recorded_by: uuid (Doctor)</div>
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-5">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border font-mono text-xs">
                  <span className="font-bold text-foreground">INFERENCE_AUDIT_LOGS</span>
                  <span className="text-muted-foreground">IMMUTABLE</span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div className="text-foreground"><span className="text-primary font-bold">PK</span> log_id: uuid</div>
                  <div>model_version: varchar(16)</div>
                  <div>latency_ms: integer</div>
                  <div>input_digest_sha256: varchar(64)</div>
                  <div>timestamp: timestamptz</div>
                </div>
              </div>
            </div>

            {/* Column 3 */}
            <div className="space-y-4">
              <div className="border border-border bg-card rounded-lg p-5">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border font-mono text-xs">
                  <span className="font-bold text-foreground">PREDICTION_RESULTS</span>
                  <span className="text-muted-foreground">OUTPUT</span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div className="text-foreground"><span className="text-primary font-bold">PK</span> id: uuid</div>
                  <div><span className="text-sky-500 font-bold">FK</span> exam_id -&gt; CLINICAL_EXAMINATIONS(id)</div>
                  <div>probability: numeric(5, 4)</div>
                  <div>risk_tier: enum ('LOW', 'MODERATE', 'HIGH')</div>
                  <div>shap_attributions: jsonb</div>
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-5">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border font-mono text-xs">
                  <span className="font-bold text-foreground">CLINICAL_REPORTS</span>
                  <span className="text-muted-foreground">DOCS</span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div className="text-foreground"><span className="text-primary font-bold">PK</span> id: uuid</div>
                  <div><span className="text-sky-500 font-bold">FK</span> prediction_id -&gt; PREDICTION_RESULTS(id)</div>
                  <div>pdf_storage_uri: text</div>
                  <div>physician_signature: text NULL</div>
                  <div>generated_at: timestamptz</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* REST API & Security Protocol */}
        <section className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">INTERFACES</span>
                <h3 className="text-xl font-semibold mt-1">REST API Contract (v1)</h3>
              </div>
              <span className="text-xs font-mono text-muted-foreground">OPENAPI 3.1</span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded border border-border bg-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20 text-[11px]">POST</span>
                  <span className="text-foreground">/api/v1/auth/token</span>
                </div>
                <span className="text-muted-foreground">OAuth2 Password Bearer</span>
              </div>

              <div className="p-3 rounded border border-border bg-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[11px]">POST</span>
                  <span className="text-foreground">/api/v1/predictions/triage</span>
                </div>
                <span className="text-muted-foreground">Ensemble Inference</span>
              </div>

              <div className="p-3 rounded border border-border bg-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded font-bold bg-sky-500/10 text-sky-500 border border-sky-500/20 text-[11px]">GET</span>
                  <span className="text-foreground">/api/v1/patients/{"{id}"}/history</span>
                </div>
                <span className="text-muted-foreground">Longitudinal Record</span>
              </div>

              <div className="p-3 rounded border border-border bg-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[11px]">POST</span>
                  <span className="text-foreground">/api/v1/reports/pdf/compile</span>
                </div>
                <span className="text-muted-foreground">Vector PDF Export</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">SECURITY</span>
                <h3 className="text-xl font-semibold mt-1">Cryptographic & Security Standards</h3>
              </div>
              <span className="text-xs font-mono text-muted-foreground">ZERO TRUST</span>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded border border-border bg-card">
                <div className="flex items-center gap-2 font-medium text-sm text-foreground mb-1">
                  <Shield className="h-4 w-4 text-emerald-500" />
                  <span>Role-Based Access Control (RBAC)</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Strict cryptographic token scoping ensures patient records are inaccessible across doctor rosters without explicit physician assignment keys.
                </p>
              </div>

              <div className="p-4 rounded border border-border bg-card">
                <div className="flex items-center gap-2 font-medium text-sm text-foreground mb-1">
                  <KeyRound className="h-4 w-4 text-primary" />
                  <span>Credential Hardening</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Passphrases hashed using bcrypt with salt rounds = 12. Model input digests recorded via SHA-256 to guarantee audit trail non-repudiation.
                </p>
              </div>

              <div className="p-4 rounded border border-border bg-card">
                <div className="flex items-center gap-2 font-medium text-sm text-foreground mb-1">
                  <Lock className="h-4 w-4 text-sky-500" />
                  <span>Transport & Persistence Encryption</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  TLS 1.3 enforced on all API ingress connections. Database volume encryption with AES-256 for persistent patient biometric data.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Verification Traceability Matrix */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">COMPLIANCE & TESTING</span>
              <h2 className="text-2xl font-semibold tracking-tight mt-1">Requirement Traceability Matrix</h2>
            </div>
            <span className="text-xs font-mono text-muted-foreground">TOTAL MODULES: 8 // TEST SUITE: 100% PASS</span>
          </div>

          <div className="border border-border rounded-lg bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 font-mono text-[11px] text-muted-foreground uppercase border-b border-border">
                  <tr>
                    <th className="px-5 py-3 font-medium">Requirement ID</th>
                    <th className="px-5 py-3 font-medium">Subsystem</th>
                    <th className="px-5 py-3 font-medium">Validation Method</th>
                    <th className="px-5 py-3 font-medium">Priority</th>
                    <th className="px-5 py-3 font-medium">Clinical Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-mono">
                  <tr>
                    <td className="px-5 py-3 font-semibold text-foreground">REQ-AUTH-01</td>
                    <td className="px-5 py-3 text-muted-foreground">JWT Token Lifecycle & RBAC</td>
                    <td className="px-5 py-3 text-muted-foreground">PyTest Unit + Mock Expiry</td>
                    <td className="px-5 py-3 text-primary font-semibold">CRITICAL</td>
                    <td className="px-5 py-3"><span className="text-emerald-500">PRODUCTION</span></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-semibold text-foreground">REQ-TRIAGE-02</td>
                    <td className="px-5 py-3 text-muted-foreground">13-Feature Clinical Ingestion</td>
                    <td className="px-5 py-3 text-muted-foreground">Pydantic Range Assertions</td>
                    <td className="px-5 py-3 text-primary font-semibold">CRITICAL</td>
                    <td className="px-5 py-3"><span className="text-emerald-500">PRODUCTION</span></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-semibold text-foreground">REQ-ML-03</td>
                    <td className="px-5 py-3 text-muted-foreground">Triple Ensemble Soft-Voting</td>
                    <td className="px-5 py-3 text-muted-foreground">5-Fold Cross Validation</td>
                    <td className="px-5 py-3 text-primary font-semibold">CRITICAL</td>
                    <td className="px-5 py-3"><span className="text-emerald-500">PRODUCTION</span></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-semibold text-foreground">REQ-XAI-04</td>
                    <td className="px-5 py-3 text-muted-foreground">TreeSHAP Additive Explanations</td>
                    <td className="px-5 py-3 text-muted-foreground">Kernel Additivity Check</td>
                    <td className="px-5 py-3 text-amber-500 font-semibold">HIGH</td>
                    <td className="px-5 py-3"><span className="text-emerald-500">PRODUCTION</span></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-semibold text-foreground">REQ-REC-05</td>
                    <td className="px-5 py-3 text-muted-foreground">AHA/ACC Pathway Matching</td>
                    <td className="px-5 py-3 text-muted-foreground">Deterministic Rule Coverage</td>
                    <td className="px-5 py-3 text-amber-500 font-semibold">HIGH</td>
                    <td className="px-5 py-3"><span className="text-emerald-500">PRODUCTION</span></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-semibold text-foreground">REQ-REP-06</td>
                    <td className="px-5 py-3 text-muted-foreground">Vector PDF Compilation</td>
                    <td className="px-5 py-3 text-muted-foreground">Schema Conformance Check</td>
                    <td className="px-5 py-3 text-sky-500 font-semibold">MEDIUM</td>
                    <td className="px-5 py-3"><span className="text-emerald-500">PRODUCTION</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
