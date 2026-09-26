'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
  color?: 'red' | 'blue' | 'green' | 'orange' | 'purple' | 'primary';
  className?: string;
  delay?: number;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  color = 'primary',
  className,
  delay = 0,
}: StatCardProps) {
  
  const colorStyles = {
    red: 'bg-red-500/10 text-red-500 border-red-500/20',
    blue: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    green: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    orange: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    purple: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    primary: 'bg-primary/10 text-primary border-primary/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <div className={cn("bg-card border border-border rounded-lg p-5 shadow-xs hover:border-foreground/20 transition-colors", className)}>
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{title}</span>
            <div className="flex items-baseline gap-2">
              <div className="text-2xl font-bold font-mono tracking-tight text-foreground">{value}</div>
              {trend && (
                <span className={cn(
                  "text-xs font-mono font-medium",
                  trend.isPositive ? "text-emerald-500" : "text-primary"
                )}>
                  {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
                  {trend.label && <span className="text-muted-foreground ml-1 font-sans text-[10px]">{trend.label}</span>}
                </span>
              )}
            </div>
          </div>
          <div className={cn("h-9 w-9 rounded flex items-center justify-center border shrink-0", colorStyles[color])}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
