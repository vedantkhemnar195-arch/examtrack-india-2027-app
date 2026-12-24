import React from 'react';
import { Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCountdownIST } from '../utils/istDate';

interface CountdownBadgeProps {
  dateStr: string | null | undefined;
  timeStr?: string | null;
  prefix?: string;
  compact?: boolean;
}

export const CountdownBadge: React.FC<CountdownBadgeProps> = ({
  dateStr,
  timeStr,
  prefix = '',
  compact = false,
}) => {
  const { now } = useApp();
  const cd = getCountdownIST(dateStr, timeStr, true, now);

  if (!cd) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
        <Clock className="w-3.5 h-3.5" />
        Date TBA
      </span>
    );
  }

  if (cd.isPast) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 dark:text-slate-500">
        <Clock className="w-3.5 h-3.5" />
        Closed
      </span>
    );
  }

  const urgentClass =
    cd.days === 0
      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800'
      : cd.days <= 7
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800'
      : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-mono font-semibold ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${urgentClass}`}
    >
      <Clock className="w-3.5 h-3.5 shrink-0" />
      {prefix ? `${prefix} ` : ''}
      {cd.label}
    </span>
  );
};
