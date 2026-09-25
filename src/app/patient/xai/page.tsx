'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, TrendingUp, Info, Shield, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'framer-motion';
import Link from 'next/link';

const SHAP_DATA = [
  { name: 'Chest Pain Type (Asymptomatic)', value: 0.15, impact: 'negative' },
  { name: 'Exercise Angina (Yes)', value: 0.12, impact: 'negative' },
  { name: 'Max Heart Rate (130)', value: -0.08, impact: 'positive' },
  { name: 'ST Depression (Oldpeak 2.1)', value: 0.07, impact: 'negative' },
  { name: 'Age (62)', value: 0.05, impact: 'negative' },
  { name: 'Cholesterol (190)', value: -0.04, impact: 'positive' },
  { name: 'Fasting Blood Sugar (Normal)', value: -0.03, impact: 'positive' },
];

const WATERFALL = [
  { name: 'Base Risk', start: 0, end: 35, type: 'base' },
  { name: 'Chest Pain', start: 35, end: 50, type: 'increase' },
  { name: 'Exercise Angina', start: 50, end: 62, type: 'increase' },
  { name: 'Age', start: 62, end: 67, type: 'increase' },
  { name: 'Oldpeak', start: 67, end: 74, type: 'increase' },
  { name: 'Max HR', start: 74, end: 66, type: 'decrease' },
  { name: 'Cholesterol', start: 66, end: 62, type: 'decrease' },
  { name: 'Blood Sugar', start: 62, end: 59, type: 'decrease' },
  { name: 'Final Risk', start: 0, end: 59, type: 'final' },
];

export default function ExplainableAIPage() {
  return (
    <PatientLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Badge className="mb-4 bg-purple-500/10 text-purple-500 border-purple-500/20 rounded-full">Explainable AI (XAI)</Badge>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Brain className="h-6 w-6 text-purple-500" /> SHAP Feature Analysis</h1>
          <p className="text-muted-foreground">Understand exactly how our AI model calculated your cardiovascular risk score.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card className="glass-card border-border/50 col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Risk Score Waterfall
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-6">
                This chart shows how your individual health factors increased (red) or decreased (green) your baseline risk to arrive at your final score.
              </p>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WATERFALL} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-45} textAnchor="end" height={80} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip cursor={{ fill: 'transparent' }} content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const diff = Math.abs(data.end - data.start);
                        return (
                          <div className="bg-card border border-border p-3 rounded-xl shadow-xl">
                            <p className="font-semibold text-sm mb-1">{data.name}</p>
                            {data.type === 'base' || data.type === 'final' ? (
                              <p className="text-xs">Score: {data.end}%</p>
                            ) : (
                              <p className={`text-xs font-bold ${data.type === 'increase' ? 'text-red-500' : 'text-green-500'}`}>
                                {data.type === 'increase' ? '+' : '-'}{diff}% impact
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }} />
                    <Bar dataKey="end" stackId="a" fill="transparent" />
                    <Bar dataKey="start" stackId="a">
                      {
                        WATERFALL.map((entry, index) => {
                          const diff = entry.end - entry.start;
                          const color = entry.type === 'base' || entry.type === 'final' ? '#1565C0' : diff > 0 ? '#E53935' : '#00C853';
                          return <Cell key={`cell-${index}`} fill={color} />;
                        })
                      }
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="glass-card border-border/50 h-full">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Info className="h-4 w-4 text-blue-500" /> AI Insights</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-2 text-red-500 font-semibold text-sm mb-1">
                    <AlertTriangle className="h-4 w-4" /> Top Risk Factor
                  </div>
                  <p className="text-xs text-muted-foreground">Your <strong>Chest Pain Type (Asymptomatic)</strong> increased your risk score by 15%. This is the strongest predictor for adverse cardiovascular events in the model.</p>
                </div>
                
                <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 text-green-500 font-semibold text-sm mb-1">
                    <CheckCircle2 className="h-4 w-4" /> Top Protective Factor
                  </div>
                  <p className="text-xs text-muted-foreground">Your <strong>Max Heart Rate (130 bpm)</strong> reduced your risk score by 8%. Maintaining a good cardiovascular response to stress is highly protective.</p>
                </div>

                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 mt-4">
                  <div className="flex items-center gap-2 text-blue-500 font-semibold text-sm mb-1">
                    <Shield className="h-4 w-4" /> Model Confidence
                  </div>
                  <p className="text-xs text-muted-foreground">The ensemble model has a <strong>94% confidence</strong> in this prediction, utilizing SHAP (SHapley Additive exPlanations) to ensure no hidden biases affect your result.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PatientLayout>
  );
}
