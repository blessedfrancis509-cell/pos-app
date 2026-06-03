import React, { ReactNode } from 'react';
import { motion } from 'motion/react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  footer?: ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: 'emerald' | 'amber' | 'rose' | 'teal' | 'slate';
}

export default function MetricCard({
  title,
  value,
  icon,
  footer,
  trend,
  color = 'slate'
}: MetricCardProps) {
  const colorSchemes = {
    emerald: 'from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/10 text-emerald-600 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/20',
    amber: 'from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/10 text-amber-600 dark:text-amber-450 border-amber-100 dark:border-amber-900/20',
    rose: 'from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/10 text-rose-600 dark:text-rose-450 border-rose-100 dark:border-rose-900/20',
    teal: 'from-teal-50 to-cyan-50 dark:from-teal-950/20 dark:to-cyan-950/10 text-teal-600 dark:text-teal-450 border-teal-100 dark:border-teal-900/20',
    slate: 'from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-750 text-slate-700 dark:text-slate-350 border-slate-150 dark:border-slate-700/80'
  };

  return (
    <div className={`p-5 rounded-3xl bg-gradient-to-br border ${colorSchemes[color]} flex flex-col justify-between shadow-xs transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className="p-2 rounded-xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xs">
          {icon}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white leading-tight">
          {value}
        </h4>

        {trend && (
          <div className="flex items-center gap-1 mt-1 text-[10px] font-bold">
            <span className={trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}>
              {trend.value}
            </span>
            <span className="text-slate-405 dark:text-slate-500 font-normal">vs previous cycle</span>
          </div>
        )}

        {footer && (
          <div className="mt-2 text-[10px] text-slate-450 dark:text-slate-505">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
