'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, CheckCircle2 } from 'lucide-react';

const RECOMMENDATIONS = [
  {
    category: 'Medical',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    icon: '🏥',
    items: [
      { title: 'Urgent Cardiology Consultation', desc: 'Your 68% risk score warrants an urgent appointment with a cardiologist. Schedule within the next 2 weeks.', priority: 'high', done: false },
      { title: 'Review Medications with Doctor', desc: 'Discuss statin therapy, beta-blockers, and antihypertensives. Do not adjust medications without physician guidance.', priority: 'high', done: false },
      { title: 'Comprehensive Lipid Panel', desc: 'Request a full lipid profile (LDL, HDL, Triglycerides, ApoB) at your next visit to track cholesterol accurately.', priority: 'medium', done: true },
    ],
  },
  {
    category: 'Diet & Nutrition',
    color: 'text-green-500',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    icon: '🥗',
    items: [
      { title: 'DASH Diet Protocol', desc: 'Reduce sodium intake to below 1,500 mg/day. Increase potassium-rich foods: bananas, spinach, sweet potatoes.', priority: 'high', done: false },
      { title: 'Omega-3 Rich Foods', desc: 'Eat fatty fish (salmon, mackerel) 2–3x per week. Alternatively, discuss fish oil supplementation with your doctor.', priority: 'medium', done: false },
      { title: 'Reduce Saturated Fats', desc: 'Limit red meat, processed meats, and full-fat dairy. Replace with lean protein and plant-based fats.', priority: 'medium', done: true },
      { title: 'Increase Fiber Intake', desc: 'Aim for 25–35g of fiber daily. Oats, legumes, fruits, and vegetables help lower LDL cholesterol naturally.', priority: 'low', done: false },
    ],
  },
  {
    category: 'Exercise',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    icon: '🏃',
    items: [
      { title: '20-Minute Daily Walk', desc: 'Begin with 20-minute brisk walks, 5 days per week. Increase to 30 minutes after 4 weeks as tolerated.', priority: 'high', done: false },
      { title: 'Avoid Intense Exercise Until Cleared', desc: 'Do not start high-intensity workouts before your cardiology consult. Stick to light-to-moderate activity only.', priority: 'high', done: false },
      { title: 'Light Yoga or Stretching', desc: 'Incorporate 10–15 minutes of yoga or stretching to reduce arterial stiffness and manage stress hormones.', priority: 'low', done: true },
    ],
  },
  {
    category: 'Lifestyle & Sleep',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    icon: '😴',
    items: [
      { title: 'Achieve 7–9 Hours of Sleep', desc: 'Poor sleep elevates cortisol, blood pressure, and cardiovascular risk. Aim for consistent sleep and wake times.', priority: 'medium', done: false },
      { title: 'Stress Management', desc: 'Practice daily deep breathing (4-7-8 technique) or mindfulness meditation for 10 minutes to reduce sympathetic tone.', priority: 'medium', done: false },
      { title: 'Stop Smoking', desc: 'If you smoke, quitting reduces cardiovascular risk by 50% within one year. Ask your doctor about NRT options.', priority: 'high', done: false },
    ],
  },
];

const priorityBadge = (p: string) =>
  p === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : p === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20';

export default function RecommendationsPage() {
  return (
    <PatientLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Lightbulb className="h-6 w-6 text-amber-500" /> AI Recommendations</h1>
          <p className="text-muted-foreground">Personalized health plan generated from your latest risk assessment (68% — High Risk, Jul 23)</p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Actions', value: '13', color: 'text-foreground' },
            { label: 'High Priority', value: '6', color: 'text-red-500' },
            { label: 'Completed', value: '4', color: 'text-green-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {RECOMMENDATIONS.map((cat, ci) => (
          <Card key={ci} className="glass-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <span className="text-xl">{cat.icon}</span>
                <span className={cat.color}>{cat.category}</span>
                <Badge variant="outline" className="text-xs ml-auto">{cat.items.length} actions</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cat.items.map((item, ii) => (
                <div
                  key={ii}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${item.done ? 'opacity-60 bg-muted/20 border-border/30' : `${cat.bg} ${cat.border}`}`}
                >
                  <div className={`mt-0.5 shrink-0 ${item.done ? 'text-green-500' : cat.color}`}>
                    {item.done
                      ? <CheckCircle2 className="h-5 w-5" />
                      : <Lightbulb className="h-5 w-5" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`font-semibold text-sm ${item.done ? 'line-through text-muted-foreground' : ''}`}>{item.title}</span>
                      <Badge className={`text-xs border shrink-0 ${priorityBadge(item.priority)}`}>{item.priority}</Badge>
                      {item.done && <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-xs shrink-0">Done ✓</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}

        <p className="text-center text-xs text-muted-foreground pb-4">
          ⚕️ These recommendations are AI-generated and for informational purposes only. Always consult your physician before making medical decisions.
        </p>
      </div>
    </PatientLayout>
  );
}
