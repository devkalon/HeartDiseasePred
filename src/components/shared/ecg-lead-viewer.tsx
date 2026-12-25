'use client';

import React, { useState } from 'react';
import { Activity, Layers, Maximize2, ZoomIn } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ECGLeadViewerProps {
  leads: Record<string, number[]>; // Lead Name -> array of voltages (typically 250 points)
  primaryDiagnosis?: string;
  samplingRate?: number;
  className?: string;
}

const LEAD_GROUPS = [
  { title: "Limb Leads (Frontal Plane)", leads: ["I", "II", "III"] },
  { title: "Augmented Leads", leads: ["aVR", "aVL", "aVF"] },
  { title: "Anterior & Septal Precordial", leads: ["V1", "V2", "V3"] },
  { title: "Lateral Precordial", leads: ["V4", "V5", "V6"] },
];

export function ECGLeadViewer({
  leads,
  primaryDiagnosis,
  samplingRate = 100,
  className,
}: ECGLeadViewerProps) {
  const availableLeads = Object.keys(leads);
  const [selectedLead, setSelectedLead] = useState<string>('II');
  const [viewMode, setViewMode] = useState<'single' | '12-lead'>('single');

  if (!availableLeads.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-card/50 text-muted-foreground">
        No ECG waveform data available to render.
      </div>
    );
  }

  const renderWaveformSVG = (pts: number[], height: number = 140, color: string = "#10b981") => {
    if (!pts || pts.length === 0) return null;
    const width = 600;
    const n = pts.length;
    
    // Auto-scale vertical bounds
    const minVal = Math.min(...pts);
    const maxVal = Math.max(...pts);
    const range = Math.max(maxVal - minVal, 1.0);
    const mid = (maxVal + minVal) / 2;

    const coords = pts.map((val, idx) => {
      const x = (idx / (n - 1)) * width;
      // map val to y within padding
      const y = (height / 2) - ((val - mid) / range) * (height * 0.42);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' L ');

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Medical ECG Paper Grid Pattern */}
          <pattern id="ecg-small-grid" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 12 0 L 0 0 0 12" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-emerald-500/10 dark:text-emerald-400/10" />
          </pattern>
          <pattern id="ecg-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <rect width="60" height="60" fill="url(#ecg-small-grid)" />
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-emerald-500/20 dark:text-emerald-400/20" />
          </pattern>
        </defs>

        {/* ECG Grid Background */}
        <rect width={width} height={height} fill="url(#ecg-grid)" />

        {/* Center Zero Line */}
        <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" className="text-muted-foreground/30" />

        {/* ECG Trace Path with glow */}
        <path
          d={`M ${coords}`}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 4px ${color}80)` }}
        />
      </svg>
    );
  };

  const activePoints = leads[selectedLead] || leads[availableLeads[0]] || [];

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4", className)}>
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
              12-Lead Diagnostic Electrocardiogram
              {primaryDiagnosis && (
                <Badge variant="outline" className="font-mono text-xs border-emerald-500/30 text-emerald-500">
                  {primaryDiagnosis}
                </Badge>
              )}
            </h4>
            <p className="text-xs text-muted-foreground">Standard 25 mm/s | 10 mm/mV Calibration Grid</p>
          </div>
        </div>

        {/* View toggles */}
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant={viewMode === 'single' ? 'default' : 'outline'}
            className="h-8 text-xs gap-1"
            onClick={() => setViewMode('single')}
          >
            <ZoomIn className="h-3.5 w-3.5" />
            Zoom Lead
          </Button>
          <Button
            size="sm"
            variant={viewMode === '12-lead' ? 'default' : 'outline'}
            className="h-8 text-xs gap-1"
            onClick={() => setViewMode('12-lead')}
          >
            <Layers className="h-3.5 w-3.5" />
            12-Lead Grid
          </Button>
        </div>
      </div>

      {viewMode === 'single' ? (
        <div className="space-y-4">
          {/* Lead Selector Pill Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {availableLeads.map((leadName) => (
              <button
                key={leadName}
                onClick={() => setSelectedLead(leadName)}
                className={cn(
                  "px-3 py-1 text-xs font-mono font-medium rounded-lg border transition-all",
                  selectedLead === leadName
                    ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                    : "bg-muted/40 hover:bg-muted border-border/80 text-foreground"
                )}
              >
                Lead {leadName}
              </button>
            ))}
          </div>

          {/* Large Single Lead Viewport */}
          <div className="relative h-64 w-full rounded-xl border border-emerald-500/20 bg-black/90 p-2 overflow-hidden shadow-inner">
            <div className="absolute top-3 left-4 z-10 flex items-center gap-2">
              <Badge className="bg-emerald-500/20 text-emerald-400 font-mono text-xs border border-emerald-500/40">
                Lead {selectedLead}
              </Badge>
              <span className="text-[11px] font-mono text-emerald-300/80">10s Continuous Window</span>
            </div>
            <div className="h-full w-full pt-4">
              {renderWaveformSVG(activePoints, 220, "#10b981")}
            </div>
          </div>
        </div>
      ) : (
        /* Standard Clinical 12-Lead Grid Display (4 rows of 3 leads) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {availableLeads.map((leadName) => {
            const pts = leads[leadName] || [];
            return (
              <div
                key={leadName}
                onClick={() => {
                  setSelectedLead(leadName);
                  setViewMode('single');
                }}
                className="group relative h-36 rounded-xl border border-border/70 hover:border-emerald-500/50 bg-black/85 p-2 overflow-hidden cursor-pointer transition-all hover:shadow-md"
              >
                <div className="absolute top-2 left-3 z-10 flex items-center justify-between w-[calc(100%-1.5rem)]">
                  <span className="text-xs font-mono font-bold text-emerald-400 group-hover:text-emerald-300">
                    Lead {leadName}
                  </span>
                  <Maximize2 className="h-3 w-3 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="h-full w-full pt-3">
                  {renderWaveformSVG(pts, 110, "#10b981")}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
