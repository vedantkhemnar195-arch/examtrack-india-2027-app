import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowRight,
  Atom,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Compass,
  Cpu,
  Flame,
  Landmark,
  MapPin,
  Palette,
  Search,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeExamStatus, formatDateIN, getISTCalendarDayDiff, getNowISTParts, getOverallVerificationStatus } from '../utils/istDate';
import { StatusBadge, ConfidenceBadge } from '../components/StatusBadge';
import { CountdownBadge } from '../components/CountdownBadge';

type UrgentTab = 'today' | 'tomorrow' | '7days' | '30days';

export const HomePage: React.FC = () => {
  const { exams, now, navigate } = useApp();
  const [urgentTab, setUrgentTab] = useState<UrgentTab>('30days');
  const [heroSearch, setHeroSearch] = useState('');

  const todayStr = getNowISTParts(now).isoDate;

  const stats = useMemo(() => {
    let openCount = 0;
    let upcomingDeadlines = 0;
    let upcomingExams = 0;
    let newlyAnnounced = 0;

    exams.forEach((exam) => {
      const status = computeExamStatus(exam, now);
      if (status === 'REGISTRATION OPEN' || status === 'CLOSING SOON' || status === 'CLOSING TODAY') {
        openCount++;
      }
      const closeDiff = getISTCalendarDayDiff(exam.applicationClose.date, now);
      if (closeDiff !== null && closeDiff >= 0 && closeDiff <= 30) {
        upcomingDeadlines++;
      }
      const examDiff = getISTCalendarDayDiff(exam.examDate.date, now);
      if (examDiff !== null && examDiff >= 0) {
        upcomingExams++;
      }
      if (exam.isNewlyAnnounced) {
        newlyAnnounced++;
      }
    });

    return {
      total: exams.length,
      openCount,
      upcomingDeadlines,
      upcomingExams,
      newlyAnnounced,
    };
  }, [exams, now]);

  const urgentBuckets = useMemo(() => {
    const today: typeof exams = [];
    const tomorrow: typeof exams = [];
    const within7: typeof exams = [];
    const within30: typeof exams = [];

    exams.forEach((exam) => {
      const diff = getISTCalendarDayDiff(exam.applicationClose.date, now);
      if (diff === null || diff < 0) return;
      if (diff === 0) today.push(exam);
      if (diff === 1) tomorrow.push(exam);
      if (diff <= 7) within7.push(exam);
      if (diff <= 30) within30.push(exam);
    });

    const sortByClose = (a: (typeof exams)[0], b: (typeof exams)[0]) =>
      (a.applicationClose.date || '').localeCompare(b.applicationClose.date || '');

    return {
      today: today.sort(sortByClose),
      tomorrow: tomorrow.sort(sortByClose),
      within7: within7.sort(sortByClose),
      within30: within30.sort(sortByClose),
    };
  }, [exams, now]);

  const activeUrgentList =
    urgentTab === 'today'
      ? urgentBuckets.today
      : urgentTab === 'tomorrow'
      ? urgentBuckets.tomorrow
      : urgentTab === '7days'
      ? urgentBuckets.within7
      : urgentBuckets.within30;

  const upcoming10Exams = useMemo(() => {
    return exams
      .filter((e) => e.examDate.date && e.examDate.date >= todayStr && !e.isCounselling)
      .sort((a, b) => (a.examDate.date || '').localeCompare(b.examDate.date || ''))
      .slice(0, 10);
  }, [exams, todayStr]);

  const categories = [
    {
      title: 'Engineering',
      subtitle: 'JEE Main, JEE Adv, BITSAT, VITEEE, COMEDK',
      icon: <Cpu className="w-5 h-5" />,
      color: 'from-blue-500 to-indigo-600',
      preset: { category: 'National Engineering' },
    },
    {
      title: 'Defence',
      subtitle: 'NDA 1 & 2, Navy 10+2 B.Tech, Army TES',
      icon: <Shield className="w-5 h-5" />,
      color: 'from-emerald-500 to-teal-600',
      preset: { category: 'Defence' },
    },
    {
      title: 'Merchant Navy',
      subtitle: 'IMU CET, DNS, TMISAT & Sponsorships',
      icon: <Anchor className="w-5 h-5" />,
      color: 'from-cyan-500 to-blue-600',
      preset: { category: 'Merchant Navy' },
    },
    {
      title: 'Science & Research',
      subtitle: 'IISER IAT, NEST, ISI, CMI, IIITH UGEE, CUET',
      icon: <Atom className="w-5 h-5" />,
      color: 'from-violet-500 to-purple-600',
      preset: { category: 'Science and Research' },
    },
    {
      title: 'Architecture & Design',
      subtitle: 'NATA, UCEED, NID DAT, NIFT, JEE Paper 2',
      icon: <Palette className="w-5 h-5" />,
      color: 'from-pink-500 to-rose-600',
      preset: { category: 'Architecture and Design' },
    },
    {
      title: 'Management',
      subtitle: 'IPMAT Indore, Rohtak, JIPMAT, NMIMS NPAT',
      icon: <Briefcase className="w-5 h-5" />,
      color: 'from-amber-500 to-orange-600',
      preset: { category: 'Management' },
    },
    {
      title: 'State Entrance Exams',
      subtitle: 'MHT-CET, KCET, WBJEE, GUJCET, KEAM & more',
      icon: <MapPin className="w-5 h-5" />,
      color: 'from-indigo-500 to-blue-700',
      preset: { category: 'State Engineering' },
    },
    {
      title: 'Private Universities',
      subtitle: 'LPUNEST, CUCET CU, GITAM GAT, UPESEAT',
      icon: <Building2 className="w-5 h-5" />,
      color: 'from-slate-600 to-slate-800',
      preset: { category: 'Private Universities' },
    },
  ];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('explore', { preset: { searchQuery: heroSearch.trim() } });
  };

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-navy-800 to-indigo-950 text-white p-6 sm:p-10 shadow-xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Admission Cycle 2027–2028 • Built for Class 12 PCM Students
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight">
            Your Exams. Your Future.{' '}
            <span className="bg-gradient-to-r from-blue-400 to-violet-300 bg-clip-text text-transparent">
              One Dashboard.
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Every entrance exam, every deadline, every opportunity — all in one place. Verified dates in IST with zero
            guesswork.
          </p>

          <form onSubmit={handleHeroSearch} className="pt-2 flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search JEE, NDA, IMU CET, MHT-CET, IISER, BITSAT..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-colors"
            >
              Search Exams
            </button>
          </form>

          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('explore', { preset: { statusFilter: 'OPEN' } })}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-xs font-semibold text-emerald-200 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              View Open Applications ({stats.openCount})
            </button>
            <button
              type="button"
              onClick={() => navigate('explore', { preset: { category: 'Counselling and Admission' } })}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Landmark className="w-3.5 h-3.5" />
              Counselling Portals (JoSAA, CSAB, CAP)
            </button>
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {[
          {
            label: 'Total Exams Tracked',
            value: stats.total,
            icon: <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
            accent: 'bg-blue-50 dark:bg-blue-950/50',
            onClick: () => navigate('explore'),
          },
          {
            label: 'Applications Open',
            value: stats.openCount,
            icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
            accent: 'bg-emerald-50 dark:bg-emerald-950/50',
            onClick: () => navigate('explore', { preset: { statusFilter: 'OPEN' } }),
          },
          {
            label: 'Deadlines (30 Days)',
            value: stats.upcomingDeadlines,
            icon: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
            accent: 'bg-amber-50 dark:bg-amber-950/50',
            onClick: () => setUrgentTab('30days'),
          },
          {
            label: 'Upcoming Exam Dates',
            value: stats.upcomingExams,
            icon: <CalendarClock className="w-4 h-4 text-violet-600 dark:text-violet-400" />,
            accent: 'bg-violet-50 dark:bg-violet-950/50',
            onClick: () => navigate('calendar'),
          },
          {
            label: 'Newly Announced',
            value: stats.newlyAnnounced,
            icon: <Flame className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
            accent: 'bg-rose-50 dark:bg-rose-950/50',
            onClick: () => navigate('explore'),
          },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={card.onClick}
            className="glass-card p-4 text-left hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${card.accent}`}>{card.icon}</div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">{card.value}</div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{card.label}</div>
          </button>
        ))}
      </section>

      {/* Urgent Deadlines Section */}
      <section className="glass-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Urgent Application Deadlines
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live IST countdowns for verified closing dates. Never miss a last date.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'today', label: `Closing Today (${urgentBuckets.today.length})` },
                { id: 'tomorrow', label: `Tomorrow (${urgentBuckets.tomorrow.length})` },
                { id: '7days', label: `Within 7 Days (${urgentBuckets.within7.length})` },
                { id: '30days', label: `Within 30 Days (${urgentBuckets.within30.length})` },
              ] as { id: UrgentTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setUrgentTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  urgentTab === tab.id
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeUrgentList.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl">
            No verified application forms closing in this window. Check "Within 30 Days" or Explore Exams for upcoming
            openings.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeUrgentList.map((exam) => {
              const status = computeExamStatus(exam, now);
              return (
                <div
                  key={exam.id}
                  onClick={() => navigate('detail', { examId: exam.id })}
                  className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 hover:border-blue-400 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={status} />
                      <ConfidenceBadge confidence={getOverallVerificationStatus(exam)} variant="full" />
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {exam.category}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                      {exam.shortName}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Closes: <span className="font-semibold">{formatDateIN(exam.applicationClose)}</span>
                      {exam.applicationClose.timeSpecified && exam.applicationClose.time
                        ? ` at ${exam.applicationClose.time} IST`
                        : ' (Time not specified)'}
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-end justify-between gap-2 shrink-0">
                    <CountdownBadge
                      dateStr={exam.applicationClose.date}
                      timeStr={exam.applicationClose.time}
                      prefix="Left:"
                    />
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Next 10 Upcoming Examinations */}
      <section className="glass-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Next 10 Upcoming Examinations
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chronological schedule of confirmed & tentative 2027 entrance exams.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('calendar')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            Full Calendar <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {upcoming10Exams.map((exam) => {
            const status = computeExamStatus(exam, now);
            return (
              <div
                key={exam.id}
                className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-xl transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
                      {exam.shortName}
                    </span>
                    <StatusBadge status={status} />
                    <ConfidenceBadge confidence={getOverallVerificationStatus(exam)} variant="full" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{exam.fullName}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs shrink-0">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Exam Date</div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{formatDateIN(exam.examDate)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">Reg. Deadline</div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {formatDateIN(exam.applicationClose)}
                    </div>
                  </div>
                  <CountdownBadge dateStr={exam.examDate.date} prefix="In" compact />
                  <button
                    type="button"
                    onClick={() => navigate('detail', { examId: exam.id })}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-blue-600 text-xs font-semibold transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Navigation Category Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              Browse by Career Pathway
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Every major entrance domain open to Class 12 PCM students across India.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Compass className="w-3.5 h-3.5" />
            All {exams.length} Exams
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.title}
              type="button"
              onClick={() => navigate('explore', { preset: cat.preset })}
              className="group glass-card p-5 text-left hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center shadow-md mb-3 group-hover:scale-110 transition-transform`}
              >
                {cat.icon}
              </div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {cat.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{cat.subtitle}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
