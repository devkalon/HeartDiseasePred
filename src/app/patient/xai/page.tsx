'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, Loader2 } from 'lucide-react';
import { ScoreExplanation, type Explanation } from '@/components/prediction/score-explanation';
import Link from 'next/link';
import { ROUTES } from '@/lib/constants';
import React from 'react';

export default function ExplainableAIPage() {
  const [loading, setLoading] = React.useState(true);
  const [latestRecord, setLatestRecord] = React.useState<{ confidence: number; modelUsed: string; explanation?: Explanation } | null>(null);

  React.useEffect(() => {
    async function loadLatest() {
      try {
        setLoading(true);
        const res = await fetch('/api/patient/history?explainLatest=1');
        if (res.ok) {
          const data = await res.json();
          if (data.records && data.records.length > 0) {
            setLatestRecord(data.records[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load assessment for XAI:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLatest();
  }, []);

  if (loading) {
    return (
      <PatientLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Analyzing what shaped your score...</p>
        </div>
      </PatientLayout>
    );
  }

  if (!latestRecord) {
    return (
      <PatientLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <Badge className="mb-2 bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20">
              Score Breakdown
            </Badge>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" /> What Drives Your Score
            </h1>
            <p className="text-muted-foreground text-sm">
              See how your individual health measurements contributed to your score
            </p>
          </div>

          <Card className="border border-dashed border-border p-12 text-center space-y-3">
            <Brain className="h-10 w-10 text-muted-foreground mx-auto" />
            <h3 className="text-base font-semibold text-foreground">No Assessment on Record</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Complete at least one heart health assessment to see which measurements had the biggest impact on your risk score.
            </p>
            <Link href={ROUTES.PREDICTION} className="inline-block mt-2">
              <Button size="sm" className="h-8 text-xs font-semibold">
                Generate Cardiovascular Assessment
              </Button>
            </Link>
          </Card>
        </div>
      </PatientLayout>
    );
  }



  return (
    <PatientLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Badge className="mb-2 bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 font-mono text-[10px]">
            Score Breakdown
          </Badge>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" /> What Drives Your Score
          </h1>
          <p className="text-muted-foreground text-sm">
            Understand how your individual biomarkers influenced the {latestRecord.modelUsed || 'Stacking Ensemble'} model&apos;s prediction.
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          Recalculated with the current model only when it reproduces your saved score.
        </p>
        <ScoreExplanation explanation={latestRecord.explanation} score={latestRecord.confidence} />
      </div>
    </PatientLayout>
  );
}
