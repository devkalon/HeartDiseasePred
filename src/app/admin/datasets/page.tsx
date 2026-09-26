'use client';

import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Database, Video, Activity, FileSpreadsheet, ExternalLink } from 'lucide-react';

const DATASETS = [
  {
    id: 'echonet',
    name: 'Stanford EchoNet-Dynamic',
    category: 'Echocardiography (Ultrasound Videos)',
    source: 'Stanford University (ML Group)',
    records: '10,030 videos',
    features: 'LVEF, ESV, EDV, LV Volume Tracings (X1,Y1,X2,Y2)',
    size: '18.4 GB',
    status: 'active',
    type: 'Research Cohort',
    format: 'AVI / MP4 + CSV',
    clinicalTarget: 'Left Ventricular Ejection Fraction (LVEF %)'
  },
  {
    id: 'clinical_combined',
    name: 'Combined 5-Center Clinical Cohort',
    category: 'Structured Biomarkers',
    source: 'UCI, Statlog, Hungarian, Swiss, Long Beach VA',
    records: '1,190 Multi-Center Research Records (Benchmark Cohort)',
    features: '11 Standardized Clinical Biomarkers',
    size: '142 KB',
    status: 'active',
    type: 'Research Benchmark Registry',
    format: 'CSV',
    clinicalTarget: 'Coronary Angiographic CAD (>50% Stenosis)'
  },
  {
    id: 'ptb_xl',
    name: 'PTB-XL Diagnostic ECG',
    category: '12-Lead Electrocardiography',
    source: 'PhysioNet / Physikalisch-Technische Bundesanstalt',
    records: '21,837 recordings',
    features: '12-Lead 500Hz / 100Hz Raw Telemetry',
    size: '1.2 GB',
    status: 'active',
    type: 'Signal Database',
    format: 'WFDB / CSV',
    clinicalTarget: 'Multi-Label Cardiac Pathologies'
  },
  {
    id: 'chapman_ecg',
    name: 'Chapman & Shaoxing 12-Lead ECG',
    category: '12-Lead Electrocardiography',
    source: 'Chapman University & Shaoxing Hospital',
    records: '10,646 recordings',
    features: '12-Lead Rhythm & Morphology Vectors',
    size: '640 MB',
    status: 'active',
    type: 'Signal Database',
    format: 'CSV / Mat',
    clinicalTarget: 'Cardiac Arrhythmias & Conduction Blocks'
  },
  {
    id: 'mit_bih',
    name: 'MIT-BIH Arrhythmia Database',
    category: 'Ambulatory Holter ECG',
    source: 'MIT & Beth Israel Hospital (PhysioNet)',
    records: '48 recordings',
    features: '2-Channel Continuous ECG @ 360 Hz',
    size: '95 MB',
    status: 'active',
    type: 'Gold Standard',
    format: 'WFDB',
    clinicalTarget: 'Premature Ventricular Contractions (PVCs)'
  },
  {
    id: 'framingham',
    name: 'Framingham Heart Study Cohort',
    category: 'Longitudinal Epidemiology',
    source: 'NHLBI & Boston University',
    records: '4,240 patients',
    features: '15 Longitudinal Risk Covariates',
    size: '2.1 MB',
    status: 'active',
    type: 'Epidemiological',
    format: 'CSV',
    clinicalTarget: '10-Year Coronary Heart Disease (CHD) Risk'
  }
];

export default function AdminDatasetsPage() {
  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Database className="h-6 w-6 text-primary" /> Multi-Modal Clinical Dataset Registries
            </h1>
            <p className="text-muted-foreground text-xs font-mono mt-1">
              Harmonized data repositories powering CardioAI ML stacking, 12-lead ECG, and Stanford EchoNet-Dynamic pipelines.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-muted/60 border border-border text-xs font-mono text-muted-foreground">
              TOTAL COHORTS: <strong className="text-foreground">6</strong>
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {DATASETS.map((ds) => (
            <Card key={ds.id} className="border-border/80 bg-card/75 backdrop-blur-md">
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20 text-primary">
                        {ds.category.includes('Ultrasound') ? (
                          <Video className="h-5 w-5 text-purple-400" />
                        ) : ds.category.includes('Electrocardiography') ? (
                          <Activity className="h-5 w-5 text-sky-400" />
                        ) : (
                          <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-foreground">{ds.name}</div>
                        <div className="text-[11px] font-mono text-muted-foreground">{ds.source}</div>
                      </div>
                    </div>
                    <Badge className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      {ds.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center font-mono mb-3">
                    <div className="bg-muted/40 rounded-lg p-2 border border-border/50">
                      <div className="font-bold text-xs text-foreground">{ds.records}</div>
                      <div className="text-[10px] text-muted-foreground">Volume</div>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-2 border border-border/50">
                      <div className="font-bold text-xs text-foreground">{ds.size}</div>
                      <div className="text-[10px] text-muted-foreground">Payload</div>
                    </div>
                    <div className="bg-muted/40 rounded-lg p-2 border border-border/50">
                      <div className="font-bold text-xs text-foreground">{ds.format}</div>
                      <div className="text-[10px] text-muted-foreground">Format</div>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs font-mono text-muted-foreground">
                    <div>
                      <span className="text-[10px] uppercase text-muted-foreground">Features:</span>{' '}
                      <span className="text-foreground">{ds.features}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-muted-foreground">Clinical Outcome:</span>{' '}
                      <span className="text-primary font-semibold">{ds.clinicalTarget}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <Badge variant="outline" className="text-[10px] font-mono uppercase">
                    {ds.type}
                  </Badge>
                  <Button variant="ghost" size="sm" className="h-8 text-xs font-mono gap-1 text-muted-foreground hover:text-foreground">
                    Inspect Specs <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
