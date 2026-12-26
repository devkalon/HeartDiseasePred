'use client';

import type { Metrics } from "@/lib/dashboard-types";
import { clinicalMetrics } from '@/lib/clinical-metrics';
import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, TrendingUp, Loader2 } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import React from 'react';

export default function AdminModelsPage() {
  const [loading, setLoading] = React.useState(true);
  const [metricsData, setMetricsData] = React.useState<Metrics | null>(null);

  React.useEffect(() => {
    async function loadModels() {
      try {
        setLoading(true);
        const res = await fetch('/api/models');
        if (res.ok) {
          const data = await res.json();
          setMetricsData(data);
        }
      } catch (err) {
        console.error('Failed to load verified model metrics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadModels();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Loading verified model evaluation metrics...</p>
        </div>
      </AdminLayout>
    );
  }

  const models = metricsData?.models || clinicalMetrics.models;
  const modelList = [
    {
      name: 'Stacking Meta-Learner (Logistic Regression)',
      key: 'stacking',
      testAcc: models.stacking ? `${(models.stacking.test_accuracy * 100).toFixed(2)}%` : 'Unavailable',
      precision: models.stacking ? `${(models.stacking.precision * 100).toFixed(2)}%` : 'Unavailable',
      recall: models.stacking ? `${(models.stacking.recall * 100).toFixed(2)}%` : 'Unavailable',
      f1: models.stacking ? `${(models.stacking.f1 * 100).toFixed(2)}%` : 'Unavailable',
      auc: models.stacking ? `${(models.stacking.auc * 100).toFixed(2)}%` : 'Unavailable',
      role: 'Production Primary Engine',
      type: 'primary',
      status: 'active',
      dataset: metricsData?.dataset || 'Clinical 5-Cohort Benchmark',
    },
    {
      name: 'Extreme Gradient Boosting (XGBoost)',
      key: 'xgboost',
      testAcc: models.xgboost ? `${(models.xgboost.test_accuracy * 100).toFixed(2)}%` : 'Unavailable',
      precision: models.xgboost ? `${(models.xgboost.precision * 100).toFixed(2)}%` : 'Unavailable',
      recall: models.xgboost ? `${(models.xgboost.recall * 100).toFixed(2)}%` : 'Unavailable',
      f1: models.xgboost ? `${(models.xgboost.f1 * 100).toFixed(2)}%` : 'Unavailable',
      auc: models.xgboost ? `${(models.xgboost.auc * 100).toFixed(2)}%` : 'Unavailable',
      role: 'Ensemble Base Learner #1',
      type: 'secondary',
      status: 'active',
      dataset: metricsData?.dataset || 'Clinical 5-Cohort Benchmark',
    },
    {
      name: 'Light Gradient Boosting Machine (LightGBM)',
      key: 'lightgbm',
      testAcc: models.lightgbm ? `${(models.lightgbm.test_accuracy * 100).toFixed(2)}%` : 'Unavailable',
      precision: models.lightgbm ? `${(models.lightgbm.precision * 100).toFixed(2)}%` : 'Unavailable',
      recall: models.lightgbm ? `${(models.lightgbm.recall * 100).toFixed(2)}%` : 'Unavailable',
      f1: models.lightgbm ? `${(models.lightgbm.f1 * 100).toFixed(2)}%` : 'Unavailable',
      auc: models.lightgbm ? `${(models.lightgbm.auc * 100).toFixed(2)}%` : 'Unavailable',
      role: 'Ensemble Base Learner #2',
      type: 'secondary',
      status: 'active',
      dataset: metricsData?.dataset || 'Clinical 5-Cohort Benchmark',
    },
    {
      name: 'Random Forest (Balanced)',
      key: 'random_forest',
      testAcc: models.random_forest ? `${(models.random_forest.test_accuracy * 100).toFixed(2)}%` : 'Unavailable',
      precision: models.random_forest ? `${(models.random_forest.precision * 100).toFixed(2)}%` : 'Unavailable',
      recall: models.random_forest ? `${(models.random_forest.recall * 100).toFixed(2)}%` : 'Unavailable',
      f1: models.random_forest ? `${(models.random_forest.f1 * 100).toFixed(2)}%` : 'Unavailable',
      auc: models.random_forest ? `${(models.random_forest.auc * 100).toFixed(2)}%` : 'Unavailable',
      role: 'Ensemble Base Learner #3',
      type: 'secondary',
      status: 'active',
      dataset: metricsData?.dataset || 'Clinical 5-Cohort Benchmark',
    },
  ];

  const chartData = modelList.map((m) => ({
    name: m.name.split(' (')[0],
    accuracy: parseFloat(m.testAcc),
    auc: parseFloat(m.auc),
  }));

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Brain className="h-6 w-6 text-primary" />
              Verified AI Machine Learning Models
            </h1>
            <p className="text-muted-foreground text-sm">
              Verified test split metrics, discrimination performance, and ensemble weights from the latest model evaluation
            </p>
          </div>
          <Badge variant="outline" className="text-xs font-mono uppercase">
            Dataset: {metricsData?.dataset?.split('(')[0] || 'Multi-Center Cohort'}
          </Badge>
        </div>

        {/* Comparison Chart */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Verified Test Accuracy &amp; Discrimination (AUC) Comparison
            </CardTitle>
            <Badge variant="outline" className="text-[10px] font-mono">
              CV ACCURACY: {metricsData?.cv_accuracy || clinicalMetrics.cv_accuracy}
            </Badge>
          </CardHeader>
          <CardContent className="p-4 pt-5">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[80, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '6px', fontSize: '11px', color: '#F8FAFC' }}
                    formatter={(v) => [`${v}%`, '']}
                  />
                  <Bar dataKey="accuracy" fill="#0284C7" name="Test Accuracy" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="auc" fill="#16A34A" name="ROC AUC" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Model Cards List */}
        <div className="space-y-4">
          {modelList.map((m) => (
            <Card key={m.key} className="border-border bg-card shadow-xs">
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-foreground">{m.name}</span>
                      <Badge variant={m.type === 'primary' ? 'default' : 'outline'} className="text-[9px] font-mono uppercase">
                        {m.role}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Training source: {m.dataset}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400 self-start md:self-auto">
                    Verified Metric
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 text-center">
                  <div className="p-2.5 rounded-lg bg-muted/20 border border-border">
                    <div className="text-base font-bold font-mono text-foreground">{m.testAcc}</div>
                    <div className="text-[10px] uppercase font-mono text-muted-foreground mt-0.5">Test Accuracy</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/20 border border-border">
                    <div className="text-base font-bold font-mono text-foreground">{m.precision}</div>
                    <div className="text-[10px] uppercase font-mono text-muted-foreground mt-0.5">Precision</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/20 border border-border">
                    <div className="text-base font-bold font-mono text-foreground">{m.recall}</div>
                    <div className="text-[10px] uppercase font-mono text-muted-foreground mt-0.5">Recall</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/20 border border-border">
                    <div className="text-base font-bold font-mono text-foreground">{m.f1}</div>
                    <div className="text-[10px] uppercase font-mono text-muted-foreground mt-0.5">F1 Score</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/20 border border-border">
                    <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">{m.auc}</div>
                    <div className="text-[10px] uppercase font-mono text-muted-foreground mt-0.5">ROC AUC</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
