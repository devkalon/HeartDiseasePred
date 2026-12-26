'use client';

import {useRequest} from "@/lib/use-request";
import React, { useState } from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { History, Brain, AlertTriangle, CheckCircle2, TrendingUp, Minus, RefreshCw, Heart } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface PredictionItem {
  id: string;
  createdAt: string;
  prediction: number;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  trestbps: number;
  chol: number;
  thalach: number;
  cp: number;
  modelUsed?: string;
  clinicalNotes?: string;
}

const chestPainName = (cp: number) => {
  switch (cp) {
    case 1: return 'Typical Angina';
    case 2: return 'Atypical Angina';
    case 3: return 'Non-Anginal';
    case 4: return 'Asymptomatic';
    default: return 'Standard';
  }
};

const riskColor = (level: string) =>
  level === 'high' || level === 'critical' ? 'text-red-500' : level === 'medium' ? 'text-amber-500' : 'text-green-500';

const riskBg = (level: string) =>
  level === 'high' || level === 'critical'
    ? 'bg-red-500/10 border-red-500/20 text-red-500'
    : level === 'medium'
    ? 'bg-amber-500/10 border-amber-500/20 text-amber-500'
    : 'bg-green-500/10 border-green-500/20 text-green-500';

const riskIcon = (level: string) =>
  level === 'high' || level === 'critical' ? AlertTriangle : level === 'medium' ? Minus : CheckCircle2;

export default function PredictionHistoryPage() {
  const [records, setRecords] = useState<PredictionItem[]>([]);
  const [page,go]=useState(1);
  const [total,setTotal]=useState(0);
  const [loading, setLoading] = useState(true);

  const fetchHistory = React.useCallback(async (signal?:AbortSignal) => {
    try {

      const res = await fetch('/api/patient/history?page='+page,{signal});
      if (res.ok) {
        const data = await res.json();
        setTotal(data.count);
        setRecords(data.records || []);
      }
    } catch (err) {
      if(signal?.aborted)return;
      console.error('Failed to load history:', err);
    } finally {
      if(!signal?.aborted)setLoading(false);
    }
  }, [page]);

  useRequest(fetchHistory);

  const chartData = records
    .slice()
    .reverse()
    .map((r) => ({
      date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      risk: Math.round(r.confidence * 100),
      confidence: Math.round(r.confidence * 100),
      bp: r.trestbps,
      chol: r.chol,
    }));

  return (
    <PatientLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <History className="h-6 w-6 text-orange-500" /> Past Results
            </h1>
            <p className="text-muted-foreground text-sm">
              Your past cardiovascular risk assessments and health trends
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" disabled={page===1||loading} onClick={()=>go(page-1)}>Newer</Button>
            <Button variant="outline" size="sm" disabled={page*25>=total||loading} onClick={()=>go(page+1)}>Older</Button>
            <Button variant="outline" size="sm" onClick={()=>{setLoading(true);void fetchHistory()}} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Link href={ROUTES.PREDICTION}>
              <Button className="rounded-full shadow-primary/20 shadow-md">
                <Brain className="mr-2 h-4 w-4" /> New Assessment
              </Button>
            </Link>
          </div>
        </div>

        {/* Trend Chart */}
        {chartData.length > 0 && (
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Risk Score Trend Over Time
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E53935" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E53935" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(val) => [`${val}%`, 'Risk Probability']}
                  />
                  <Area
                    type="monotone"
                    dataKey="risk"
                    stroke="#E53935"
                    strokeWidth={2}
                    fill="url(#histGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Records List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Heart className="h-4 w-4 text-primary" /> Stored Assessment Records ({total})
            </h2>
            <Badge variant="outline" className="text-xs">Database Synced</Badge>
          </div>

          {loading ? (
            <div className="py-16 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <p className="text-sm">Loading your past assessments...</p>
            </div>
          ) : records.length === 0 ? (
            <Card className="glass-card border-border/50 p-8 text-center">
              <p className="text-muted-foreground text-sm">No prediction records found yet for this account.</p>
              <Link href={ROUTES.PREDICTION} className="mt-3 inline-block">
                <Button size="sm" className="rounded-full">Run Your First AI Assessment</Button>
              </Link>
            </Card>
          ) : (
            records.map((r) => {
              const RiskIcon = riskIcon(r.riskLevel);
              const dateStr = new Date(r.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              const riskPercent = Math.round(r.confidence * 100);

              return (
                <Card key={r.id} className="glass-card border-border/50 hover:border-border transition-all">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl border ${riskBg(r.riskLevel)}`}>
                          <RiskIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground text-base">
                              {r.prediction === 1 ? 'Elevated Cardiovascular Risk' : 'Low Cardiovascular Risk'}
                            </span>
                            <Badge className={`text-xs capitalize ${riskBg(r.riskLevel)}`}>
                              {r.riskLevel} Risk
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{dateStr}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-right">
                        <div>
                          <div className={`text-2xl font-bold ${riskColor(r.riskLevel)}`}>
                            {riskPercent}%
                          </div>
                          <div className="text-[11px] text-muted-foreground">Risk Probability</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-border/40 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-muted-foreground block">Resting BP</span>
                        <span className="font-semibold">{r.trestbps} mmHg</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Cholesterol</span>
                        <span className="font-semibold">{r.chol} mg/dL</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Max Heart Rate</span>
                        <span className="font-semibold">{r.thalach} bpm</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Chest Pain Type</span>
                        <span className="font-semibold">{chestPainName(r.cp)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </PatientLayout>
  );
}
