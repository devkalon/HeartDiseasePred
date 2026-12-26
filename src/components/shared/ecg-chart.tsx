'use client';

import React, { useEffect, useState } from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { cn } from '@/lib/utils';
import { Activity } from 'lucide-react';

interface ECGChartProps {
  className?: string;
  color?: string;
  animate?: boolean;
}

// Base ECG pattern for one heartbeat cycle
const ecgPattern = [
  0, 0, 0, 0, 0.1, 0.2, 0.1, 0, // P wave
  0, 0, 0, -0.2, // PR segment & Q wave
  1.5, // R wave
  -0.5, // S wave
  0, 0, 0.1, // ST segment
  0.3, 0.4, 0.2, 0, // T wave
  0, 0, 0, 0, 0, 0, 0 // baseline
];

export function ECGChart({ 
  className, 
  color = '#E53935',
  animate = true 
}: ECGChartProps) {
  const [data, setData] = useState<{ value: number }[]>(() => {
    if (!animate) {
      return Array.from({ length: 100 }, (_, i) => ({
        value: ecgPattern[i % ecgPattern.length],
      }));
    }
    return Array.from({ length: 100 }, () => ({ value: 0 }));
  });

  useEffect(() => {
    if (!animate) return;
    let currentIndex = 0;

    // Animate moving ECG
    const interval = setInterval(() => {
      setData((prev) => {
        const newData = [...prev.slice(1)];
        const patternValue = ecgPattern[currentIndex % ecgPattern.length];
        
        // Add a tiny bit of noise for realism
        const noise = Math.random() * 0.05 - 0.02;
        
        newData.push({ value: patternValue + noise });
        return newData;
      });
      
      currentIndex++;
    }, 40); // speed of the sweep

    return () => clearInterval(interval);
  }, [animate]);

  return (
    <div className={cn("relative rounded-xl border border-border/50 bg-card overflow-hidden", className)}>
      {/* Status badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="text-xs font-mono font-medium text-muted-foreground">Sample Rhythm Preview</span>
      </div>
      
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2 py-1 rounded bg-black/20 backdrop-blur-sm border border-white/10 text-white font-mono text-sm">
        <Activity className="h-4 w-4 text-emerald-500" />
        <span>72 BPM</span>
      </div>

      <div className="w-full h-full pt-8">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <YAxis domain={[-1, 2]} hide />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={color} 
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              style={{
                filter: `drop-shadow(0 0 4px ${color}60)`
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
