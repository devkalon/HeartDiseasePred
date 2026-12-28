'use client';

import { benchmark, clinicalMetrics } from '@/lib/clinical-metrics';
import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Database, AlertTriangle, GitMerge } from 'lucide-react';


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
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-border text-xs text-muted-foreground font-medium bg-background">
                <BarChart3 className="h-3 w-3 text-primary" /> CLINICAL DATA &amp; MODEL EVALUATION
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground">
              Understanding the test results
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              Explore the heart health records used for research and see how the assessment models compare.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Tabs defaultValue="eda" className="w-full">
          <div className="flex items-center justify-center mb-12">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-muted p-1">
              <TabsTrigger value="eda" className="px-4 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Patient groups
              </TabsTrigger>
              <TabsTrigger value="correlation" className="px-4 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Related measurements
              </TabsTrigger>
              <TabsTrigger value="imputation" className="px-4 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Preparing the data
              </TabsTrigger>
              <TabsTrigger value="models" className="px-4 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Individual models
              </TabsTrigger>
              <TabsTrigger value="ensemble" className="px-4 py-2 text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs">
                Combined model
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: EDA & Imbalance */}
          <TabsContent value="eda" className="space-y-12">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <div>
                <div className="flex items-center justify-between pb-3 mb-6 border-b border-border">
                  <div>
                    <span className="text-xs font-medium tracking-widest text-primary font-semibold">DISTRIBUTION</span>
                    <h2 className="text-xl font-semibold mt-1">Records by group</h2>
                  </div>
                  <span className="text-xs text-muted-foreground">N = 303 RECORDS</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  The Cleveland dataset contains 303 patient records.
                </p>

                <div className="border border-border bg-card rounded-lg p-6 space-y-6">
                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-semibold text-foreground">Negative (&lt;50% stenosis)</span>
                      <span className="text-muted-foreground">165 patients (54.46%)</span>
                    </div>
                    <div className="w-full bg-muted/60 rounded h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-full w-[54.46%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-semibold text-foreground">Positive (&ge;50% stenosis)</span>
                      <span className="text-muted-foreground">138 patients (45.54%)</span>
                    </div>
                    <div className="w-full bg-muted/60 rounded h-2 overflow-hidden">
                      <div className="bg-primary h-full w-[45.54%]" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border/60 text-sm text-muted-foreground leading-relaxed">
                    The smaller group has about one record for every 1.19 in the larger group.
                  </div>
                </div>
              </div>

              <div className="border border-border bg-card rounded-lg p-6">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <GitMerge className="h-4 w-4 text-primary" />
                  <h3 className="font-semibold text-sm text-foreground">Balancing the training groups</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  During training, a method called SMOTE creates examples for the smaller group. Test records stay separate.
                </p>

                <div className="space-y-4 text-xs">
                  <div className="p-3.5 rounded border border-border bg-muted/20 flex items-center justify-between">
                    <div>
                      <div className="text-foreground font-semibold">Raw Partition Ratio</div>
                      <div className="text-muted-foreground text-xs">Healthy: 132 | CAD: 110 (80% Train Split)</div>
                    </div>
                    <span className="text-amber-500 text-xs px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/5">
                      Unbalanced
                    </span>
                  </div>

                  <div className="p-3.5 rounded border border-border bg-muted/20 flex items-center justify-between">
                    <div>
                      <div className="text-foreground font-semibold">Post-SMOTE Equalized Split</div>
                      <div className="text-muted-foreground text-xs">Healthy: 132 | CAD: 132 (k_neighbors=5)</div>
                    </div>
                    <span className="text-emerald-500 text-xs px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/5">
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
                <span className="text-xs font-medium tracking-widest text-primary font-semibold">COVARIANCE MATRIX</span>
                <h2 className="text-2xl font-semibold tracking-tight mt-1">How measurements relate to each other</h2>
              </div>
              <span className="text-xs text-muted-foreground">PEARSON (r) & RANDOM FOREST GINI</span>
            </div>

            <div className="border border-border rounded-lg bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/40 text-xs uppercase border-b border-border">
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
                        <td className="px-5 py-3.5 text-muted-foreground text-xs">{feat.tier}</td>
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
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  Some Cleveland records have missing test results.
                </p>
                <div className="space-y-2.5 text-xs">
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
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  Missing values are estimated using records with similar measurements.
                </p>
                <div className="p-3 rounded border border-border bg-muted/20 text-sm text-muted-foreground leading-relaxed">
                  Measurements are put on a common scale before training.
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 4: Models */}
          <TabsContent value="models" className="space-y-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: "Random Forest", ...benchmark("random_forest"), desc: "Combines predictions from many decision trees." },
                { name: "XGBoost", ...benchmark("xgboost"), desc: "Fits successive trees to improve earlier predictions." },
                { name: "LightGBM", ...benchmark("lightgbm"), desc: "Uses histogram-based gradient boosting." },
                { name: "Stacking ensemble", ...benchmark("stacking"), desc: "Combines the three base models with logistic regression." },
              ].map((m, i) => (
                <div key={i} className="border border-border bg-card rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-border">
                      <span className="font-semibold text-sm text-foreground">{m.name}</span>
                      <span className="text-xs text-emerald-500 font-bold">AUC {m.auc}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">{m.desc}</p>
                  </div>
                  <div className="pt-3 border-t border-border/60 text-xs text-muted-foreground">
                    Test accuracy {m.accuracy}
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
                  <span className="text-xs font-medium tracking-widest text-primary font-semibold">STACKING PROTOCOL</span>
                  <h3 className="text-lg font-semibold mt-1">Level-2 Meta-Learner Logistic Regression</h3>
                </div>
                <span className="text-xs text-emerald-500">ENSEMBLE AUROC {benchmark('stacking').auc}</span>
              </div>

              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    The combined model uses estimates from three individual models to produce one score.
                  </p>
                  <p>
                    It learns how much weight to give each estimate.
                  </p>
                  <div className="p-3 rounded border border-border bg-muted/20 text-xs text-foreground">
                    Five-fold accuracy {clinicalMetrics.cv_accuracy}
                  </div>
                </div>

                <div className="border border-border rounded p-4 bg-muted/10 text-xs space-y-3">
                  <div className="text-muted-foreground text-xs font-mediumr">Inference Aggregation Workflow</div>
                  <div className="p-2.5 rounded border border-border bg-card flex justify-between items-center">
                    <span>Base Predictions [RF, XGB, LightGBM]</span>
                    <span className="text-primary font-bold">&rarr; [P1, P2, P3]</span>
                  </div>
                  <div className="p-2.5 rounded border border-border bg-card flex justify-between items-center">
                    <span>Level-2 Logistic Meta-Learner</span>
                    <span className="text-primary font-bold">&rarr; P_composite</span>
                  </div>
                  <div className="p-2.5 rounded border border-emerald-500/30 bg-emerald-500/5 text-emerald-500 flex justify-between items-center font-bold">
                    <span>Risk tier</span>
                    <span>LOW / MEDIUM / HIGH / CRITICAL</span>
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
