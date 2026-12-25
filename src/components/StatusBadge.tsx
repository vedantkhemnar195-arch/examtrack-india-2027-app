import React from 'react';
import { CheckCircle2, Clock, MinusCircle } from 'lucide-react';
import { DateConfidence, ExamStatus } from '../types/exam';

const STATUS_STYLES: Record<ExamStatus, string> = {
  'REGISTRATION OPEN':
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  'CLOSING SOON':
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  'CLOSING TODAY':
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800 animate-pulse',
  'REGISTRATION CLOSED':
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  UPCOMING:
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  'NOTIFICATION NOT RELEASED':
    'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800/80 dark:text-slate-400 dark:border-slate-700',
  'ADMIT CARD AVAILABLE':
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
  'EXAMINATION UPCOMING':
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  'EXAM COMPLETED':
    'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  'COUNSELLING OPEN':
    'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
};

export const StatusBadge: React.FC<{ status: ExamStatus; className?: string }> = ({ status, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${STATUS_STYLES[status]} ${className}`}
  >
    <span className="w-1.5 h-1.5 rounded-full bg-current" />
    {status}
  </span>
);

const CONFIDENCE_META: Record<
  DateConfidence,
  { style: string; fullLabel: string; shortLabel: string; icon: React.ReactNode }
> = {
  CONFIRMED: {
    style:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    fullLabel: 'Confirmed by official notification',
    shortLabel: 'CONFIRMED',
    icon: <CheckCircle2 className="w-3 h-3 shrink-0" />,
  },
  TENTATIVE: {
    style:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    fullLabel: 'Tentative — awaiting official notification',
    shortLabel: 'TENTATIVE',
    icon: <Clock className="w-3 h-3 shrink-0" />,
  },
  'NOT ANNOUNCED': {
    style:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    fullLabel: 'Not announced',
    shortLabel: 'NOT ANNOUNCED',
    icon: <MinusCircle className="w-3 h-3 shrink-0" />,
  },
  UNVERIFIED: {
    style:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    fullLabel: 'Not announced',
    shortLabel: 'NOT ANNOUNCED',
    icon: <MinusCircle className="w-3 h-3 shrink-0" />,
  },
};

export const ConfidenceBadge: React.FC<{
  confidence: DateConfidence;
  variant?: 'compact' | 'full';
  className?: string;
}> = ({ confidence, variant = 'compact', className = '' }) => {
  const meta = CONFIDENCE_META[confidence] ?? CONFIDENCE_META['NOT ANNOUNCED'];
  return (
    <span
      title={meta.fullLabel}
      aria-label={meta.fullLabel}
      className={`inline-flex items-center gap-1 rounded-md border font-semibold ${
        variant === 'full'
          ? 'px-2 py-0.5 text-[11px]'
          : 'px-1.5 py-0.5 text-[10px] uppercase tracking-wider font-bold'
      } ${meta.style} ${className}`}
    >
      {meta.icon}
      <span>{variant === 'full' ? meta.fullLabel : meta.shortLabel}</span>
    </span>
  );
};
