'use client';

import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, TrendingUp, RefreshCw, Activity, CheckCircle2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const MODELS = [
  { name: 'XGBoost Ensemble', version: 'v3.2.1', accuracy: 99.1, precision: 98.8, recall: 99.3, f1: 99.1, status: 'active', lastTrained: 'Jul 15, 2025', dataset: 'UCI + Kaggle (merged)', params: '1,247 estimators', type: 'primary' },
  { name: 'Deep Neural Network', version: 'v2.1.0', accuracy: 97.8, precision: 97.4, recall: 98.1, f1: 97.7, status: 'active', lastTrained: 'Jul 10, 2025', dataset: 'UCI + Kaggle (merged)', params: '3-layer MLP, 512/256/128', type: 'secondary' },
  { name: 'Random Forest', version: 'v4.0.0', accuracy: 97.2, precision: 96.9, recall: 97.4, f1: 97.1, status: 'active', lastTrained: 'Jul 12, 2025', dataset: 'UCI Heart Disease', params: '500 trees, max_depth=15', type: 'secondary' },
  { name: 'Logistic Regression', version: 'v1.5.2', accuracy: 85.6, precision: 84.2, recall: 86.7, f1: 85.4, status: 'shadow', lastTrained: 'Apr 3, 2025', dataset: 'UCI Heart Disease', params: 'L2 regularization, C=1.0', type: 'baseline' },
];

const ACC_HIST = [
  { month: 'Jan', xgb: 98.8, nn: 97.2, rf: 96.9 },
  { month: 'Feb', xgb: 99.0, nn: 97.5, rf: 97.1 },
  { month: 'Mar', xgb: 98.9, nn: 97.8, rf: 97.4 },
  { month: 'Apr', xgb: 99.1, nn: 97.8, rf: 97.2 },
  { month: 'May', xgb: 99.2, nn: 97.9, rf: 97.5 },
  { month: 'Jun', xgb: 99.1, nn: 97.9, rf: 97.2 },
  { month: 'Jul', xgb: 99.1, nn: 97.8, rf: 97.2 },
];

const METRICS = [
  { model: 'XGBoost', accuracy: 99.1, precision: 98.8, recall: 99.3, f1: 99.1 },
  { model: 'Neural Net', accuracy: 97.8, precision: 97.4, recall: 98.1, f1: 97.7 },
  { model: 'Random Forest', accuracy: 97.2, precision: 96.9, recall: 97.4, f1: 97.1 },
  { model: 'Log. Reg.', accuracy: 85.6, precision: 84.2, recall: 86.7, f1: 85.4 },
];

const typeStyle = (t: string) => t === 'primary' ? 'bg-primary/10 text-primary border-primary/20' : t === 'secondary' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20';
const statusStyle = (s: string) => s === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20';

export default function AdminModelsPage() {
  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Brain className="h-6 w-6 text-purple-500" />AI Models</h1>
            <p className="text-muted-foreground">Manage and monitor all deployed machine learning models</p>
          </div>
          <Button className="rounded-full shadow-md"><RefreshCw className="mr-2 h-4 w-4" />Retrain All</Button>
        </div>

        {/* Accuracy History Chart */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-purple-500" />Model Accuracy History (7 Months)</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={ACC_HIST}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => [`${v}%`, '']} />
                <Line type="monotone" dataKey="xgb" stroke="#E53935" strokeWidth={2.5} dot={false} name="XGBoost" />
                <Line type="monotone" dataKey="nn" stroke="#1565C0" strokeWidth={2} dot={false} name="Neural Net" />
                <Line type="monotone" dataKey="rf" stroke="#00C853" strokeWidth={2} dot={false} name="Random Forest" />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2">
              {[['XGBoost', '#E53935'], ['Neural Net', '#1565C0'], ['Random Forest', '#00C853']].map(([n, c]) => (
                <div key={n} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2 w-4 rounded" style={{ background: c }} />{n}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Model Cards */}
        <div className="grid md:grid-cols-2 gap-4">
          {MODELS.map((m, i) => (
            <Card key={i} className={`glass-card border-border/50 ${m.type === 'primary' ? 'ring-1 ring-primary/20' : ''}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold flex items-center gap-2">
                      <Brain className="h-4 w-4 text-purple-500" />{m.name}
                    </div>
                    <div className="text-xs text-muted-foreground">{m.version} · {m.params}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge className={`text-xs border ${typeStyle(m.type)}`}>{m.type}</Badge>
                    <Badge className={`text-xs border ${statusStyle(m.status)}`}>{m.status}</Badge>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[
                    { label: 'Accuracy', val: m.accuracy },
                    { label: 'Precision', val: m.precision },
                    { label: 'Recall', val: m.recall },
                    { label: 'F1', val: m.f1 },
                  ].map((s, j) => (
                    <div key={j} className="bg-muted/40 rounded-lg p-2 text-center">
                      <div className={`font-bold text-sm ${s.val >= 97 ? 'text-green-500' : s.val >= 90 ? 'text-amber-500' : 'text-red-500'}`}>{s.val}%</div>
                      <div className="text-xs text-muted-foreground">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Trained: {m.lastTrained}</span>
                  <span className="flex gap-1">
                    <Button variant="ghost" size="sm" className="h-6 text-xs rounded-full px-2">Retrain</Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs rounded-full px-2">Metrics</Button>
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Metric Comparison Bar Chart */}
        <Card className="glass-card border-border/50">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-blue-500" />Model Performance Comparison</CardTitle></CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={METRICS}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="model" tick={{ fontSize: 11 }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => [`${v}%`, '']} />
                <Bar dataKey="accuracy" fill="#E53935" radius={[4, 4, 0, 0]} name="Accuracy" />
                <Bar dataKey="precision" fill="#1565C0" radius={[4, 4, 0, 0]} name="Precision" />
                <Bar dataKey="recall" fill="#00C853" radius={[4, 4, 0, 0]} name="Recall" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
