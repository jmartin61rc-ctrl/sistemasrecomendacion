import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface KpiCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  helperText: string;
  accent?: 'blue' | 'purple' | 'green' | 'slate';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  helperText,
  accent = 'blue',
}) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 420;
    const from = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(from + (value - from) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const accentText: Record<NonNullable<KpiCardProps['accent']>, string> = {
    blue: 'text-blue-600 dark:text-blue-400',
    purple: 'text-violet-600 dark:text-violet-400',
    green: 'text-emerald-600 dark:text-emerald-400',
    slate: 'text-slate-900 dark:text-slate-100',
  };

  const formatted = displayValue.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
    >
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
      <div className={`mt-2 font-display text-2xl font-bold tracking-tight tabular-nums ${accentText[accent]}`}>
        {prefix}
        {formatted}
        {suffix}
      </div>
      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{helperText}</div>
    </motion.div>
  );
};
