'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getRiskColor, getRiskLevel } from '@/lib/utils';

interface RiskGaugeProps {
  value: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  className?: string;
  animate?: boolean;
}

export function RiskGauge({ 
  value, 
  size = 200, 
  strokeWidth = 16, 
  className,
  animate = true
}: RiskGaugeProps) {
  const [currentValue, setCurrentValue] = useState(animate ? 0 : value);

  useEffect(() => {
    if (animate) {
      const timeout = setTimeout(() => {
        setCurrentValue(value);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [value, animate]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  // Arc is 75% of a circle (starts bottom left, ends bottom right)
  const arcLength = circumference * 0.75; 
  
  // Calculate offset based on value
  const strokeDashoffset = arcLength - (currentValue / 100) * arcLength;
  
  const riskLevel = getRiskLevel(currentValue);
  const color = getRiskColor(riskLevel);

  return (
    <div className={cn("relative flex flex-col items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg 
        width={size} 
        height={size} 
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-[135deg]"
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        
        {/* Value progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            filter: `drop-shadow(0 0 8px ${color}80)`
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute flex flex-col items-center justify-center text-center -mt-6">
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">
          {riskLevel} Risk
        </span>
        <div className="flex items-baseline">
          <span className="text-4xl font-bold tracking-tighter" style={{ color }}>
            {Math.round(currentValue)}
          </span>
          <span className="text-lg text-muted-foreground font-medium ml-1">%</span>
        </div>
      </div>
    </div>
  );
}
