'use client';

import React from 'react';
import { Activity, Radio } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ECGBeatViewerProps {
  beatPoints: number[]; // 128 points
  beatClass?: string;
  source?: string;
  className?: string;
}

const BEAT_COLORS: Record<string, string> = {
  N: "#10b981", // Normal - emerald
  S: "#f59e0b", // PAC - amber
  V: "#ef4444", // PVC - red
  F: "#8b5cf6", // Fusion - purple
  Q: "#3b82f6", // Paced - blue
};

export function ECGBeatViewer({
  beatPoints,
  beatClass = "N",
  source = "Holter Lead MLII",
  className,
}: ECGBeatViewerProps) {
  if (!beatPoints || beatPoints.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border bg-card/40 text-muted-foreground text-xs">
        No heartbeat waveform data available.
      </div>
    );
  }

  const width = 500;
  const height = 180;
  const n = beatPoints.length;

  const minVal = Math.min(...beatPoints);
  const maxVal = Math.max(...beatPoints);
  const range = Math.max(maxVal - minVal, 1.0);
  const mid = (maxVal + minVal) / 2;

  const coords = beatPoints.map((val, idx) => {
    const x = (idx / (n - 1)) * width;
    const y = (height / 2) - ((val - mid) / range) * (height * 0.42);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' L ');

  const strokeColor = BEAT_COLORS[beatClass] || "#10b981";

  // R-peak is at center (x = width/2)
  const rPeakX = width / 2;

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-4 space-y-3 shadow-xs", className)}>
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
            <Radio className="h-3.5 w-3.5" />
          </div>
          <div>
            <h5 className="text-xs font-semibold text-foreground flex items-center gap-2">
              Ambulatory Holter Single-Beat Morphogram
              <Badge variant="outline" className="text-[10px] font-mono border-border">
                {source}
              </Badge>
            </h5>
            <span className="text-[10px] text-muted-foreground">Centered at R-Peak &bull; 128 Normalized Sample Window</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: strokeColor }} />
          <span className="text-xs font-mono font-bold" style={{ color: strokeColor }}>
            Class [{beatClass}]
          </span>
        </div>
      </div>

      {/* SVG Viewport */}
      <div className="relative h-48 w-full rounded-xl border border-border/80 bg-black/95 p-2 overflow-hidden shadow-inner">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="beat-grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M 25 0 L 0 0 0 25" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-emerald-500/15" />
            </pattern>
          </defs>

          <rect width={width} height={height} fill="url(#beat-grid)" />

          {/* R-Peak Fiducial Guideline */}
          <line x1={rPeakX} y1={0} x2={rPeakX} y2={height} stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" className="text-muted-foreground/30" />
          <text x={rPeakX + 4} y={15} fill="currentColor" fontSize="10" fontFamily="monospace" className="text-muted-foreground/60">
            R-Peak
          </text>

          {/* Waveform path */}
          <path
            d={`M ${coords}`}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: `drop-shadow(0 0 5px ${strokeColor}90)` }}
          />
        </svg>
      </div>
    </div>
  );
}
