'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Database, TrendingUp, AlertTriangle, GitMerge, FileSpreadsheet, Activity, Layers, Cpu, ArrowRight } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

const FEATURE_IMPORTANCE = [
  { feature: "Major Vessels Fluoroscopy (ca)", weight: "0.241", correlation: "+0.46", tier: "Primary Predictive Signal" },
  { feature: "Thallium Stress Scintigraphy (thal)", weight: "0.218", correlation: "+0.52", tier: "Primary Predictive Signal" },
  { feature: "Chest Pain Type (cp)", weight: "0.187", correlation: "+0.41", tier: "Primary Predictive Signal" },
  { feature: "Maximum Heart Rate Achieved (thalach)", weight: "0.142", correlation: "-0.42", tier: "Inverse Hemodynamic Correlation" },
  { feature: "ST Depression Induced by Exercise (oldpeak)", weight: "0.119", correlation: "+0.43", tier: "Moderate Predictive Signal" },
  { feature: "Exercise Induced Angina (exang)", weight: "0.098", correlation: "+0.44", tier: "Moderate Predictive Signal" },
  { feature: "Patient Age (age)", weight: "0.065", correlation: "+0.23", tier: "Secondary Demographic Factor" },
  { feature: "Resting Blood Pressure (trestbps)", weight: "0.048", correlation: "+0.15", tier: "Secondary Demographic Factor" },
  { feature: "Serum Cholesterol (chol)", weight: "0.032", correlation: "+0.09", tier: "Secondary Demographic Factor" },
];

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pt-24 pb-20">
      {/* Structural Clinical Header */}
      <div className="border-b border-border/80 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-border text-[11px] font-mono text-muted-foreground uppercase tracking-widest bg-background">
                <BarChart3 className="h-3 w-3 text-primary" /> BIOSTATISTICAL BENCHMARKS // EXPLORATORY DATA ANALYSIS
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
              Statistical Analytics & Model Validation
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              Empirical analysis of the Cleveland cardiovascular cohort: class distributions, Pearson correlation coefficients, SMOTE synthetic balancing, and meta-learner stacking evaluation.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Tabs defaultValue="eda" className="w-full">
          <div className="flex items-center justify-center mb-12">
            <TabsList className="bg-muted/50 p-1 border border-border rounded-lg h-auto flex flex-wrap gap-1">
              <TabsTrigger value="eda" className="px-4 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Class Distribution & SMOTE
              </TabsTrigger>
              <TabsTrigger value="correlation" className="px-4 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Feature Weights & Correlation
              </TabsTrigger>
              <TabsTrigger value="imputation" className="px-4 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Data Preprocessing
              </TabsTrigger>
              <TabsTrigger value="models" className="px-4 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Base Classifiers
              </TabsTrigger>
              <TabsTrigger value="ensemble" className="px-4 py-2 text-xs font-mono uppercase tracking-wider data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Stacking Meta-Learner
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: EDA & Imbalance */}
          <TabsContent value="eda" className="space-y-12">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <div>
                <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">DISTRIBUTION</span>
                    <h2 className="text-xl font-semibold mt-1">Cohort Target Balance</h2>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">N = 303 RECORDS</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  The primary training corpus contains 303 patient records with clinical endpoints verified by fluoroscopic coronary angiography. Target prevalence exhibits near-natural parity.
                </p>

                <div className="border border-border bg-card rounded-lg p-6 space-y-6">
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="font-semibold text-foreground">Negative (&lt;50% stenosis)</span>
                      <span className="text-muted-foreground">165 patients (54.46%)</span>
                    </div>
                    <div className="w-full bg-muted/60 rounded h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-full w-[54.46%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="font-semibold text-foreground">Positive (&ge;50% stenosis)</span>
                      <span className="text-muted-foreground">138 patients (45.54%)</span>
                    </div>
                    <div className="w-full bg-muted/60 rounded h-2 overflow-hidden">
                      <div className="bg-primary h-full w-[45.54%]" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border/60 text-xs text-muted-foreground leading-relaxed">
                    Minority to majority class ratio stands at <strong>1 : 1.19</strong>, providing a balanced natural prior probability without pathological class skewing.
                  </div>
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-6">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <GitMerge className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-sm text-foreground">SMOTE Balancing Protocol</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                  Synthetic Minority Over-sampling Technique (SMOTE) is applied exclusively within training folds during cross-validation to prevent synthetic leakage into validation splits.
                </p>

                <div className="space-y-4 font-mono text-xs">
                  <div className="p-3.5 rounded border border-border bg-muted/20 flex items-center justify-between">
                    <div>
                      <div className="text-foreground font-semibold">Raw Partition Ratio</div>
                      <div className="text-muted-foreground text-[11px]">Healthy: 132 | CAD: 110 (80% Train Split)</div>
                    </div>
                    <span className="text-amber-500 text-[11px] px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/5">
                      Unbalanced
                    </span>
                  </div>

                  <div className="p-3.5 rounded border border-border bg-muted/20 flex items-center justify-between">
                    <div>
                      <div className="text-foreground font-semibold">Post-SMOTE Equalized Split</div>
                      <div className="text-muted-foreground text-[11px]">Healthy: 132 | CAD: 132 (k_neighbors=5)</div>
                    </div>
                    <span className="text-emerald-500 text-[11px] px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/5">
                      Calibrated 1:1
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Feature Correlation */}
          <TabsContent value="correlation" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 border-b border-border">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">COVARIANCE MATRIX</span>
                <h2 className="text-2xl font-semibold tracking-tight mt-1">Feature Contribution & Linear Association</h2>
              </div>
              <span className="text-xs font-mono text-muted-foreground">PEARSON (r) & RANDOM FOREST GINI</span>
            </div>

            <div className="border border-border rounded-lg bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/40 font-mono text-[11px] uppercase border-b border-border">
                    <tr>
                      <th className="px-5 py-3 font-semibold text-foreground">Clinical Feature</th>
                      <th className="px-5 py-3 font-semibold">Gini Importance</th>
                      <th className="px-5 py-3 font-semibold">Pearson (r)</th>
                      <th className="px-5 py-3 font-semibold">Diagnostic Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 font-mono">
                    {FEATURE_IMPORTANCE.map((feat, i) => (
                      <tr key={i} className="hover:bg-muted/20">
                        <td className="px-5 py-3.5 font-semibold text-foreground">{feat.feature}</td>
                        <td className="px-5 py-3.5 text-primary font-semibold">{feat.weight}</td>
                        <td className="px-5 py-3.5 text-foreground">{feat.correlation}</td>
                        <td className="px-5 py-3.5 text-muted-foreground text-[11px]">{feat.tier}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Tab 3: Preprocessing */}
          <TabsContent value="imputation" className="space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="border border-border bg-card rounded-lg p-6">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <h3 className="font-semibold text-sm text-foreground">Missing Value Auditing</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  Clinical datasets typically suffer from pervasive missingness. In the benchmark Cleveland cohort, missingness is isolated to exactly six data points across two features:
                </p>
                <div className="space-y-2.5 font-mono text-xs">
                  <div className="p-3 rounded border border-border bg-muted/20 flex justify-between items-center">
                    <span className="text-foreground">Major Vessels Fluoroscopy (ca)</span>
                    <span className="text-muted-foreground">4 missing records (1.32%)</span>
                  </div>
                  <div className="p-3 rounded border border-border bg-muted/20 flex justify-between items-center">
                    <span className="text-foreground">Thallium Scintigraphy (thal)</span>
                    <span className="text-muted-foreground">2 missing records (0.66%)</span>
                  </div>
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-6">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <Database className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-sm text-foreground">KNN Multi-Variate Imputation</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  Rather than discarding records, missing categorical values are resolved using Euclidean-distance K-Nearest Neighbors (k=5) based on continuous physiological profiles (resting BP, max heart rate, age, and cholesterol).
                </p>
                <div className="p-3 rounded border border-border bg-muted/20 text-xs font-mono text-muted-foreground leading-relaxed">
                  TRANSFORMATION: StandardScaler(mean=0, variance=1) applied across all continuous numeric dimensions to prevent gradient distortion.
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 4: Models */}
          <TabsContent value="models" className="space-y-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: "Random Forest", auc: "0.871", hp: "n_estimators=150, max_depth=8, min_samples_split=4", desc: "Non-linear bagging ensemble with low variance on small clinical feature spaces." },
                { name: "XGBoost Core", auc: "0.865", hp: "learning_rate=0.03, max_depth=4, colsample_bytree=0.8", desc: "Extreme gradient boosted decision trees regularized against over-fitting." },
                { name: "Support Vector Machine", auc: "0.842", hp: "kernel='rbf', C=1.2, gamma='scale'", desc: "Maximizes margin hyperplane separation with radial basis transformation." },
                { name: "Multi-Layer Perceptron", auc: "0.852", hp: "layers=[64, 32, 16], dropout=0.25, lr=0.001", desc: "Feedforward artificial neural network modeling higher-order biometric interactions." },
              ].map((m, i) => (
                <div key={i} className="border border-border bg-card rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-border">
                      <span className="font-semibold text-sm text-foreground">{m.name}</span>
                      <span className="font-mono text-xs text-emerald-500 font-bold">AUC {m.auc}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-4">{m.desc}</p>
                  </div>
                  <div className="pt-3 border-t border-border/60 font-mono text-[10px] text-muted-foreground">
                    {m.hp}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Tab 5: Ensemble */}
          <TabsContent value="ensemble" className="space-y-8">
            <div className="border border-border bg-card rounded-lg p-6">
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">STACKING PROTOCOL</span>
                  <h3 className="text-lg font-semibold mt-1">Level-2 Meta-Learner Logistic Regression</h3>
                </div>
                <span className="text-xs font-mono text-emerald-500">ENSEMBLE AUROC: 0.892</span>
              </div>

              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4 text-xs text-muted-foreground leading-relaxed">
                  <p>
                    Out-of-fold probabilistic predictions from the four primary baseline classifiers serve as input meta-features to an L2-regularized Logistic Regression stacking model.
                  </p>
                  <p>
                    This prevents any single classifier from dominating when evaluating ambiguous borderline cases (e.g. asymptomatic patients with normal resting ECG but elevated exercise-induced ST depression).
                  </p>
                  <div className="p-3 rounded border border-border bg-muted/20 font-mono text-[11px] text-foreground">
                    CROSS-VALIDATION: 5-Fold Stratified K-Fold with Monte-Carlo Permutations (N=1,000 iterations).
                  </div>
                </div>

                <div className="border border-border rounded p-4 bg-muted/10 font-mono text-xs space-y-3">
                  <div className="text-muted-foreground text-[11px] uppercase tracking-wider">Inference Aggregation Workflow</div>
                  <div className="p-2.5 rounded border border-border bg-card flex justify-between items-center">
                    <span>Base Predictions [RF, XGB, SVM, MLP]</span>
                    <span className="text-primary font-bold">&rarr; [P1, P2, P3, P4]</span>
                  </div>
                  <div className="p-2.5 rounded border border-border bg-card flex justify-between items-center">
                    <span>Level-2 Logistic Meta-Learner</span>
                    <span className="text-primary font-bold">&rarr; P_composite</span>
                  </div>
                  <div className="p-2.5 rounded border border-emerald-500/30 bg-emerald-500/5 text-emerald-500 flex justify-between items-center font-bold">
                    <span>Final Calibrated Risk Stratification</span>
                    <span>LOW / MODERATE / HIGH</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
