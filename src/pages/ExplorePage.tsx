import React, { useEffect, useMemo, useState } from 'react';
import { Anchor, Filter, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { EXAM_CATEGORIES } from '../data/exams';
import { useApp } from '../context/AppContext';
import { computeExamStatus } from '../utils/istDate';
import { ExamCard } from '../components/ExamCard';

export const ExplorePage: React.FC = () => {
  const { exams, now, explorePreset } = useApp();

  const [searchQuery, setSearchQuery] = useState(explorePreset?.searchQuery || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(explorePreset?.category || 'ALL');
  const [statusFilter, setStatusFilter] = useState<string>(explorePreset?.statusFilter || 'ALL');
  const [sectorFilter, setSectorFilter] = useState<string>(explorePreset?.sectorFilter || 'ALL');
  const [onlyPcmEligible, setOnlyPcmEligible] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'deadline' | 'examDate' | 'name'>('deadline');

  useEffect(() => {
    if (explorePreset) {
      if (explorePreset.category !== undefined) setSelectedCategory(explorePreset.category);
      if (explorePreset.statusFilter !== undefined) setStatusFilter(explorePreset.statusFilter);
      if (explorePreset.sectorFilter !== undefined) setSectorFilter(explorePreset.sectorFilter);
      if (explorePreset.searchQuery !== undefined) setSearchQuery(explorePreset.searchQuery);
    }
  }, [explorePreset]);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return exams
      .filter((exam) => {
        // Category filter (checks primary or secondary categories)
        if (selectedCategory !== 'ALL') {
          const matchesPrimary = exam.category === selectedCategory;
          const matchesSecondary = exam.secondaryCategories?.includes(selectedCategory as any);
          if (!matchesPrimary && !matchesSecondary) return false;
        }

        // Sector filter
        if (sectorFilter !== 'ALL') {
          if (sectorFilter === 'Government' && exam.sector !== 'Government') return false;
          if (sectorFilter === 'Private' && exam.sector !== 'Private') return false;
        }

        // Class 12 PCM Eligibility filter
        if (onlyPcmEligible && !exam.eligibleForClass12PCM) return false;

        // Status filter
        const status = computeExamStatus(exam, now);
        if (statusFilter === 'OPEN') {
          if (status !== 'REGISTRATION OPEN' && status !== 'CLOSING SOON' && status !== 'CLOSING TODAY') return false;
        } else if (statusFilter === 'CLOSED') {
          if (status !== 'REGISTRATION CLOSED' && status !== 'EXAM COMPLETED') return false;
        } else if (statusFilter === 'UPCOMING') {
          if (status !== 'UPCOMING' && status !== 'NOTIFICATION NOT RELEASED') return false;
        }

        // Search query across name, college, state, course, deadline, category
        if (q) {
          const haystack = [
            exam.shortName,
            exam.fullName,
            exam.conductingAuthority,
            exam.category,
            exam.state,
            exam.applicationClose.date || '',
            exam.applicationClose.displayText || '',
            ...exam.participatingColleges,
            ...exam.availableCourses,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.shortName.localeCompare(b.shortName);
        if (sortBy === 'examDate') {
          const da = a.examDate.date || '9999-12-31';
          const db = b.examDate.date || '9999-12-31';
          return da.localeCompare(db);
        }
        const ca = a.applicationClose.date || '9999-12-31';
        const cb = b.applicationClose.date || '9999-12-31';
        return ca.localeCompare(cb);
      });
  }, [exams, searchQuery, selectedCategory, statusFilter, sectorFilter, onlyPcmEligible, sortBy, now]);

  const resetAll = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setStatusFilter('ALL');
    setSectorFilter('ALL');
    setOnlyPcmEligible(false);
    setSortBy('deadline');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            Explore Entrance Examinations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{filteredExams.length}</span> of{' '}
            {exams.length} tracked examinations & counselling processes for 2027–2028.
          </p>
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Search & Filter Panel */}
      <div className="glass-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exam, college (IIT, BITS, COEP), state, course (B.Tech, DNS)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Categories</option>
              {EXAM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Registration Open</option>
              <option value="UPCOMING">Upcoming Applications</option>
              <option value="CLOSED">Registration Closed</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="deadline">Sort: Deadline Soonest</option>
              <option value="examDate">Sort: Exam Date</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Quick Filters:
          </span>

          <button
            type="button"
            onClick={() => setOnlyPcmEligible((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              onlyPcmEligible
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Eligible for Class 12 PCM
          </button>

          {(['ALL', 'Government', 'Private'] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                sectorFilter === sec
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {sec === 'ALL' ? 'All Sectors' : `${sec} Exams`}
            </button>
          ))}
        </div>
      </div>

      {/* Merchant Navy Clarity Callout */}
      {selectedCategory === 'Merchant Navy' && (
        <div className="rounded-2xl p-4 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 flex items-start gap-3">
          <Anchor className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs text-cyan-900 dark:text-cyan-200 space-y-1">
            <div className="font-bold text-sm">How Merchant Navy Admissions Work (3 Distinct Steps)</div>
            <p>
              <strong>1. Common Entrance (IMU CET):</strong> Mandatory national exam for all IMU campuses & DGS-approved
              institutes. <strong>2. Institute Admissions (e.g., TMISAT):</strong> Separate tests held by private
              institutes like TMI in addition to IMU CET. <strong>3. Company Sponsorships (Anglo-Eastern, Great Eastern,
              Samundra, SCI):</strong> Must be cleared <em>before</em> joining DNS to guarantee onboard sea-time training.
            </p>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {filteredExams.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
            No examinations match your current filters.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      )}
    </div>
  );
};
