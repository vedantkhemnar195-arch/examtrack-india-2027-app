import React from 'react';
import { Bookmark, Calendar, ExternalLink, Heart, ArrowRight, ShieldCheck } from 'lucide-react';
import { Exam } from '../types/exam';
import { useApp } from '../context/AppContext';
import { computeExamStatus, formatDateIN, getOverallVerificationStatus } from '../utils/istDate';
import { ConfidenceBadge, StatusBadge } from './StatusBadge';
import { CountdownBadge } from './CountdownBadge';

export const ExamCard: React.FC<{ exam: Exam }> = ({ exam }) => {
  const { now, userRecords, toggleBookmark, toggleFavourite, navigate } = useApp();
  const status = computeExamStatus(exam, now);
  const record = userRecords[exam.id];
  const isBookmarked = !!record?.bookmarked;
  const isFav = !!record?.favourite;

  return (
    <div className="group glass-card p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-blue-300/80 dark:hover:border-blue-700/80">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={status} />
            <ConfidenceBadge confidence={getOverallVerificationStatus(exam)} variant="full" />
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {exam.category}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavourite(exam.id)}
              title={isFav ? 'Remove from favourites' : 'Mark as favourite'}
              className={`p-1.5 rounded-lg transition-colors ${
                isFav
                  ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/60'
                  : 'text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark(exam.id)}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark exam'}
              className={`p-1.5 rounded-lg transition-colors ${
                isBookmarked
                  ? 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400'
                  : 'text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        <h3
          onClick={() => navigate('detail', { examId: exam.id })}
          className="font-display font-bold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 cursor-pointer transition-colors"
        >
          {exam.shortName}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{exam.conductingAuthority}</p>

        {exam.merchantNavyType && (
          <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
            {exam.merchantNavyType}
          </div>
        )}

        <div className="mt-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              Exam Date
            </span>
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-right">
              <span>{formatDateIN(exam.examDate)}</span>
              <ConfidenceBadge confidence={exam.examDate.confidence} />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-500 dark:text-slate-400">Reg. Deadline</span>
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-right">
              <span>{formatDateIN(exam.applicationClose)}</span>
              <ConfidenceBadge confidence={exam.applicationClose.confidence} />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <CountdownBadge
            dateStr={exam.applicationClose.date || exam.examDate.date}
            timeStr={exam.applicationClose.date ? exam.applicationClose.time : undefined}
            prefix={exam.applicationClose.date ? 'Closes:' : 'Exam:'}
            compact
          />
          {exam.eligibleForClass12PCM && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              12th PCM
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('detail', { examId: exam.id })}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600 transition-colors"
        >
          View Details
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <a
          href={exam.applicationPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Open Official Portal"
        >
          Apply
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
