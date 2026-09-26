'use client';

import React from 'react';
import { PatientLayout } from '@/components/layout/patient-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, CheckCircle2, Stethoscope, Utensils, Activity, Moon, ShieldAlert, type LucideIcon } from 'lucide-react';

interface RecommendationItem {
  id: string;
  title: string;
  desc: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
}

interface CategoryGroup {
  category: string;
  color: string;
  bg: string;
  border: string;
  icon: LucideIcon;
  items: RecommendationItem[];
}

const INITIAL_RECOMMENDATIONS: CategoryGroup[] = [
  {
    category: 'Medical Follow-up',
    color: 'text-primary',
    bg: 'bg-primary/5',
    border: 'border-primary/20',
    icon: Stethoscope,
    items: [
      { id: 'm1', title: 'Urgent Cardiology Consultation', desc: 'Your risk score warrants a consultation with an attending cardiologist to evaluate medication adjustments.', priority: 'high', done: false },
      { id: 'm2', title: 'Medication Regimen Review', desc: 'Discuss lipid-lowering therapy and antihypertensives. Do not modify doses without physician consultation.', priority: 'high', done: false },
      { id: 'm3', title: 'Comprehensive Lipid Panel', desc: 'Schedule a fasting lipid panel (LDL, HDL, Triglycerides, ApoB) prior to your next consultation.', priority: 'medium', done: true },
    ],
  },
  {
    category: 'Diet & Nutrition',
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/5',
    border: 'border-emerald-500/20',
    icon: Utensils,
    items: [
      { id: 'd1', title: 'DASH Dietary Protocol', desc: 'Target dietary sodium below 1,500 mg/day. Increase potassium and magnesium intake via green leafy vegetables.', priority: 'high', done: false },
      { id: 'd2', title: 'Omega-3 Fatty Acid Optimization', desc: 'Consume wild fatty fish 2–3 times weekly or evaluate clinical-grade EPA/DHA supplementation.', priority: 'medium', done: false },
      { id: 'd3', title: 'Saturated Fat Moderation', desc: 'Limit saturated fats to less than 6% of total caloric intake to maintain healthy LDL particle size.', priority: 'medium', done: true },
      { id: 'd4', title: 'Soluble Fiber Target', desc: 'Incorporate 25–35g of daily dietary fiber through oats, psyllium, and legumes to promote bile acid clearance.', priority: 'low', done: false },
    ],
  },
  {
    category: 'Cardiovascular Conditioning',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-500/5',
    border: 'border-blue-500/20',
    icon: Activity,
    items: [
      { id: 'c1', title: 'Zone-2 Aerobic Walking', desc: 'Begin with 20 minutes of steady brisk walking 5 days weekly, maintaining a conversational heart rate.', priority: 'high', done: false },
      { id: 'c2', title: 'Pre-Exercise Clearance Protocol', desc: 'Defer heavy resistance training or strenuous anaerobic intervals until formal clinical clearance.', priority: 'high', done: false },
      { id: 'c3', title: 'Mobility & Arterial Flexibility', desc: 'Incorporate 10–15 minutes of low-intensity stretching or yoga to support vascular compliance.', priority: 'low', done: true },
    ],
  },
  {
    category: 'Sleep & Autonomic Balance',
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-500/5',
    border: 'border-purple-500/20',
    icon: Moon,
    items: [
      { id: 's1', title: 'Sleep Duration & Regularity', desc: 'Aim for 7–8 hours of restorative sleep to prevent nighttime sympathetic surges and cortisol elevation.', priority: 'medium', done: false },
      { id: 's2', title: 'Vagal Nerve Activation & Breathwork', desc: 'Practice 4-7-8 resonant breathing for 10 minutes prior to sleep to improve heart rate variability (HRV).', priority: 'medium', done: false },
      { id: 's3', title: 'Smoking Cessation Protocol', desc: 'Complete cessation reduces acute endothelial inflammation and coronary event risk by 50% within 12 months.', priority: 'high', done: false },
    ],
  },
];

const priorityBadge = (p: string) =>
  p === 'high' ? 'bg-primary/10 text-primary border-primary/20' : p === 'medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';

export default function RecommendationsPage() {
  const [categories, setCategories] = React.useState<CategoryGroup[]>(INITIAL_RECOMMENDATIONS);

  const toggleItem = (categoryId: string, itemId: string) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.category !== categoryId) return cat;
        return {
          ...cat,
          items: cat.items.map(item =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      })
    );
  };

  const allItems = categories.flatMap(c => c.items);
  const totalCount = allItems.length;
  const highPriorityCount = allItems.filter(i => i.priority === 'high').length;
  const completedCount = allItems.filter(i => i.done).length;

  return (
    <PatientLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-primary" /> Clinical Recommendations
          </h1>
          <p className="text-muted-foreground text-sm">
            Personalized evidence-based interventions tailored to your cardiovascular risk profile.
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="glass-card border-border/50 text-center">
            <CardContent className="p-4">
              <div className="text-3xl font-bold text-foreground font-mono">{totalCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Total Interventions</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-border/50 text-center">
            <CardContent className="p-4">
              <div className="text-3xl font-bold text-primary font-mono">{highPriorityCount}</div>
              <div className="text-xs text-muted-foreground mt-1">High Priority</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-border/50 text-center">
            <CardContent className="p-4">
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">{completedCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Completed</div>
            </CardContent>
          </Card>
        </div>

        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Card key={cat.category} className="glass-card border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <div className={`p-1.5 rounded-md ${cat.bg} ${cat.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className={cat.color}>{cat.category}</span>
                  <Badge variant="outline" className="text-xs ml-auto">
                    {cat.items.filter(i => i.done).length}/{cat.items.length} completed
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {cat.items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => toggleItem(cat.category, item.id)}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer select-none ${
                      item.done ? 'opacity-60 bg-muted/20 border-border/30' : `${cat.bg} ${cat.border} hover:border-primary/40`
                    }`}
                  >
                    <div className={`mt-0.5 shrink-0 ${item.done ? 'text-emerald-600 dark:text-emerald-400' : cat.color}`}>
                      {item.done ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <div className="h-5 w-5 rounded-full border-2 border-current flex items-center justify-center opacity-60" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`font-semibold text-sm ${item.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                          {item.title}
                        </span>
                        <Badge className={`text-xs border shrink-0 ${priorityBadge(item.priority)}`}>
                          {item.priority}
                        </Badge>
                        {item.done && (
                          <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs shrink-0">
                            Completed
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}

        <div className="flex items-center gap-2 justify-center p-3 rounded-lg bg-muted/40 border border-border/50 text-xs text-muted-foreground">
          <ShieldAlert className="h-4 w-4 text-primary shrink-0" />
          <span>
            Clinical Note: AI recommendations are advisory and designed to complement certified cardiologist guidance.
          </span>
        </div>
      </div>
    </PatientLayout>
  );
}
