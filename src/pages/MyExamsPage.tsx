import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Eye, EyeOff, Heart, Lock, Star, Trash2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeExamStatus, formatDateIN, getOverallVerificationStatus } from '../utils/istDate';
import { ConfidenceBadge, StatusBadge } from '../components/StatusBadge';
import { CountdownBadge } from '../components/CountdownBadge';

type MyTab = 'all' | 'shortlisted' | 'favourites' | 'completed';

export const MyExamsPage: React.FC = () => {
  const { exams, userRecords, updateUserRecord, toggleBookmark, profile, setProfile, navigate, now } = useApp();
  const [tab, setTab] = useState<MyTab>('all');
  const [showAppNumbers, setShowAppNumbers] = useState(false);

  const savedExams = useMemo(() => {
    return exams
      .filter((exam) => {
        const rec = userRecords[exam.id];
        if (!rec) return false;
        const isSaved = rec.bookmarked || rec.shortlisted || rec.favourite;
        if (!isSaved) return false;
        if (tab === 'shortlisted') return rec.shortlisted;
        if (tab === 'favourites') return rec.favourite;
        if (tab === 'completed') return rec.applicationStatus === 'Completed';
        return true;
      })
      .sort((a, b) => (a.applicationClose.date || '9999').localeCompare(b.applicationClose.date || '9999'));
  }, [exams, userRecords, tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-7 h-7 text-amber-500" />
            My Exams & Personal Tracker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            Saved privately on your device (localStorage). Never shared publicly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAppNumbers((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 self-start"
        >
          {showAppNumbers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showAppNumbers ? 'Hide App Numbers' : 'Show App Numbers'}
        </button>
      </div>

      {/* Local Student Profile */}
      <section className="glass-card p-5 space-y-4">
        <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-blue-600" />
          Student Profile (Local)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-500 dark:text-slate-400 mb-1">Student Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-slate-400 mb-1">Home State / Domicile</label>
            <input
              type="text"
              value={profile.state}
              onChange={(e) => setProfile({ ...profile, state: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            />
          </div>
          <div>
            <label className="block text-slate-500 dark:text-slate-400 mb-1">Category</label>
            <select
              value={profile.category}
              onChange={(e) => setProfile({ ...profile, category: e.target.value as any })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            >
              {['General', 'OBC-NCL', 'EWS', 'SC', 'ST'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-500 dark:text-slate-400 mb-1">Expected / Final 12th PCM %</label>
            <input
              type="text"
              value={profile.pcmPercentage}
              onChange={(e) => setProfile({ ...profile, pcmPercentage: e.target.value })}
              placeholder="e.g., 88.5%"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            />
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Saved' },
            { id: 'shortlisted', label: 'Shortlisted' },
            { id: 'favourites', label: 'Favourites' },
            { id: 'completed', label: 'Completed Applications' },
          ] as { id: MyTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Saved List */}
      {savedExams.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-3">
          <Bookmark className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-200">
            No exams in this list yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Bookmark or shortlist exams from Explore Exams to track your application numbers, personal notes, and
            deadlines here.
          </p>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500"
          >
            Explore Examinations
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {savedExams.map((exam) => {
            const rec = userRecords[exam.id];
            const status = computeExamStatus(exam, now);
            return (
              <div key={exam.id} className="glass-card p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={status} />
                      <ConfidenceBadge confidence={getOverallVerificationStatus(exam)} variant="full" />
                      {rec.favourite && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                          <Heart className="w-3 h-3 fill-current" /> Favourite
                        </span>
                      )}
                      {rec.applicationStatus === 'Completed' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                          <CheckCircle2 className="w-3 h-3" /> Applied
                        </span>
                      )}
                    </div>
                    <h3
                      onClick={() => navigate('detail', { examId: exam.id })}
                      className="font-display font-bold text-lg text-slate-900 dark:text-white hover:text-blue-600 cursor-pointer mt-1"
                    >
                      {exam.shortName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Deadline: {formatDateIN(exam.applicationClose)} • Exam: {formatDateIN(exam.examDate)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <CountdownBadge dateStr={exam.applicationClose.date || exam.examDate.date} compact />
                    <button
                      type="button"
                      onClick={() => navigate('detail', { examId: exam.id })}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(exam.id)}
                      title="Remove from My Exams"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 mb-1">Application Status</label>
                    <select
                      value={rec.applicationStatus}
                      onChange={(e) =>
                        updateUserRecord(exam.id, { applicationStatus: e.target.value as any })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 mb-1">
                      Private Application No.
                    </label>
                    <input
                      type={showAppNumbers ? 'text' : 'password'}
                      value={rec.applicationNumber}
                      onChange={(e) => updateUserRecord(exam.id, { applicationNumber: e.target.value })}
                      placeholder="Enter application / roll no."
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 mb-1">Personal Notes</label>
                    <input
                      type="text"
                      value={rec.notes}
                      onChange={(e) => updateUserRecord(exam.id, { notes: e.target.value })}
                      placeholder="Add private note..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
