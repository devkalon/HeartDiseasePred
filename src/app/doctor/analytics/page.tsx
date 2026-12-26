'use client';

import type { Summary, Metrics } from "@/lib/dashboard-types";
import { clinicalMetrics } from '@/lib/clinical-metrics';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Users, Brain, Activity, AlertTriangle, Loader2 } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import React from 'react';

export default function DoctorAnalyticsPage() {
  const [loading, setLoading] = React.useState(true);
  const [analytics, setAnalytics] = React.useState<Summary | null>(null);
  const [modelsData, setModelsData] = React.useState<Metrics | null>(null);

  React.useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const [anaRes, modRes] = await Promise.all([
          fetch('/api/doctor/analytics'),
          fetch('/api/models'),
        ]);

        if (anaRes.ok) {
          const ad = await anaRes.json();
          setAnalytics(ad);
        }
        if (modRes.ok) {
          const md = await modRes.json();
          setModelsData(md);
        }
      } catch (err) {
        console.error('Failed to load doctor analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const riskData = React.useMemo(() => {
    if (!analytics) return [];
    return [
      { name: 'Low Risk', value: analytics.lowRiskCount ?? 0, color: '#16A34A' },
      { name: 'Moderate Risk', value: analytics.mediumRiskCount ?? 0, color: '#D97706' },
      { name: 'High Risk', value: analytics.highRiskCount ?? 0, color: '#DC2626' },
    ].filter((item) => item.value > 0);
  }, [analytics]);

  const modelComparisonData = React.useMemo(() => {
    if (!modelsData?.models) return [];
    const m = modelsData.models;
    return [
      { name: 'Stacking Ensemble', accuracy: Math.round((m.stacking?.test_accuracy ?? clinicalMetrics.models.stacking.test_accuracy) * 100), auc: (m.stacking?.auc ?? clinicalMetrics.models.stacking.auc).toFixed(3) },
      { name: 'XGBoost', accuracy: Math.round((m.xgboost?.test_accuracy ?? clinicalMetrics.models.xgboost.test_accuracy) * 100), auc: (m.xgboost?.auc ?? clinicalMetrics.models.xgboost.auc).toFixed(3) },
      { name: 'LightGBM', accuracy: Math.round((m.lightgbm?.test_accuracy ?? clinicalMetrics.models.lightgbm.test_accuracy) * 100), auc: (m.lightgbm?.auc ?? clinicalMetrics.models.lightgbm.auc).toFixed(3) },
      { name: 'Random Forest', accuracy: Math.round((m.random_forest?.test_accuracy ?? clinicalMetrics.models.random_forest.test_accuracy) * 100), auc: (m.random_forest?.auc ?? clinicalMetrics.models.random_forest.auc).toFixed(3) },
    ];
  }, [modelsData]);

  if (loading) {
    return (
      <DoctorLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Loading department analytics and model metrics...</p>
        </div>
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Department Analytics
          </h1>
          <p className="text-muted-foreground text-sm">
            Verified platform outcomes, patient risk stratification, and validated machine learning performance
          </p>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Total Evaluations</span>
                <Brain className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-foreground font-mono tabular-metrics">
                {analytics?.totalPredictions ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Verified inference runs
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">High Risk Flagged</span>
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400 font-mono tabular-metrics">
                {analytics?.highRiskCount ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Priority clinical evaluations
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Active Patients</span>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-foreground font-mono tabular-metrics">
                {analytics?.patientCount ?? 0}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Registered patients
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-muted-foreground mb-1">
                <span className="text-[11px] font-mono uppercase font-semibold">Verified Test Accuracy</span>
                <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-metrics">
                {modelsData?.accuracy || clinicalMetrics.accuracy}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Stacking meta-learner test split
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Real Model Benchmark Accuracy Comparison */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Validated ML Benchmark Accuracy (Test Split)
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                N=1,190 PATIENTS
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-5">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelComparisonData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" />
                    <YAxis domain={[80, 100]} tick={{ fontSize: 10 }} unit="%" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '6px', fontSize: '11px', color: '#F8FAFC' }}
                      formatter={(v) => [`${v}%`, 'Test Accuracy']}
                    />
                    <Bar dataKey="accuracy" fill="#0284C7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="pt-2 text-[11px] text-muted-foreground">
                Evaluated across multi-center clinical datasets (UCI + Statlog + Hungarian + Switzerland + Long Beach VA).
              </div>
            </CardContent>
          </Card>

          {/* Genuine Patient Risk Distribution */}
          <Card className="border-border bg-card shadow-xs">
            <CardHeader className="border-b border-border/70 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                Registry Risk Stratification
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono">
                LIVE DATABASE
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-5">
              {riskData.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={riskData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={3}
                        >
                          {riskData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 border-t border-border pt-3 text-xs">
                    {riskData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </span>
                        <span className="font-mono font-bold text-foreground">
                          {item.value} record{item.value === 1 ? '' : 's'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center text-center p-4 border border-dashed border-border rounded-md text-xs text-muted-foreground">
                  <Activity className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="font-semibold text-foreground">No Assessment Records on File</p>
                  <p className="text-[11px] mt-1 max-w-xs">
                    Run patient assessments to populate real risk distribution analytics.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DoctorLayout>
  );
}
