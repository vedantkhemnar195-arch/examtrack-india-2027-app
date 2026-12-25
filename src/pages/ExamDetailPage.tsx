import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Heart,
  History,
  ListChecks,
  Lock,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeExamStatus, formatClosingTime, formatDateIN, getOverallVerificationStatus } from '../utils/istDate';
import { ConfidenceBadge, StatusBadge } from '../components/StatusBadge';
import { CountdownBadge } from '../components/CountdownBadge';

export const ExamDetailPage: React.FC = () => {
  const { exams, selectedExamId, navigate, now, userRecords, toggleBookmark, toggleFavourite, toggleShortlist, updateUserRecord } =
    useApp();

  const exam = exams.find((e) => e.id === selectedExamId) || exams[0];
  if (!exam) return null;

  const status = computeExamStatus(exam, now);
  const record = userRecords[exam.id] || {
    examId: exam.id,
    bookmarked: false,
    shortlisted: false,
    favourite: false,
    applicationStatus: 'Not Started' as const,
    applicationNumber: '',
    notes: '',
    updatedAt: '',
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('explore')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore Exams
      </button>

      {/* Top Header Card */}
      <div className="glass-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={status} />
              <ConfidenceBadge confidence={getOverallVerificationStatus(exam)} variant="full" />
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {exam.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {exam.sector} • {exam.state}
              </span>
              {exam.merchantNavyType && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300">
                  {exam.merchantNavyType}
                </span>
              )}
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white">
              {exam.fullName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Conducted by <span className="font-semibold">{exam.conductingAuthority}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleBookmark(exam.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                record.bookmarked
                  ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/60 dark:border-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${record.bookmarked ? 'fill-current' : ''}`} />
              {record.bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <button
              type="button"
              onClick={() => toggleShortlist(exam.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                record.shortlisted
                  ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`w-4 h-4 ${record.shortlisted ? 'fill-current' : ''}`} />
              {record.shortlisted ? 'Shortlisted' : 'Shortlist'}
            </button>

            <button
              type="button"
              onClick={() => toggleFavourite(exam.id)}
              className={`p-2.5 rounded-xl border transition-colors ${
                record.favourite
                  ? 'bg-rose-50 border-rose-300 text-rose-600 dark:bg-rose-950/60 dark:border-rose-700'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500'
              }`}
              title="Mark as Favourite"
            >
              <Heart className={`w-4 h-4 ${record.favourite ? 'fill-current' : ''}`} />
            </button>

            <a
              href={exam.applicationPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/25 transition-all"
            >
              APPLY NOW
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Key Date Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Application Opens</span>
              <ConfidenceBadge confidence={exam.applicationOpen.confidence} />
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white mt-1">{formatDateIN(exam.applicationOpen)}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Last Date to Apply</span>
              <ConfidenceBadge confidence={exam.applicationClose.confidence} />
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white mt-1">{formatDateIN(exam.applicationClose)}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{formatClosingTime(exam.applicationClose)}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Examination Date</span>
              <ConfidenceBadge confidence={exam.examDate.confidence} />
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white mt-1">{formatDateIN(exam.examDate)}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{exam.examMode}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex flex-col justify-between">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Live IST Countdown</div>
            <div className="mt-1">
              <CountdownBadge
                dateStr={exam.applicationClose.date || exam.examDate.date}
                timeStr={exam.applicationClose.date ? exam.applicationClose.time : undefined}
                prefix={exam.applicationClose.date ? 'Closes:' : 'Exam:'}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Application Information */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Application Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Opening Date</div>
                <div className="font-semibold mt-0.5 flex flex-wrap items-center gap-2">
                  <span>{formatDateIN(exam.applicationOpen)}</span>
                  <ConfidenceBadge confidence={exam.applicationOpen.confidence} variant="full" />
                </div>
                <div className="text-[11px] text-slate-400">Source: {exam.applicationOpen.source}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Last Date & Exact Closing Time</div>
                <div className="font-semibold mt-0.5 flex flex-wrap items-center gap-2">
                  <span>{formatDateIN(exam.applicationClose)}</span>
                  <ConfidenceBadge confidence={exam.applicationClose.confidence} variant="full" />
                </div>
                <div className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                  {formatClosingTime(exam.applicationClose)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Late Fee Deadline</div>
                <div className="font-semibold mt-0.5 flex flex-wrap items-center gap-2">
                  <span>{formatDateIN(exam.lateFeeDeadline)}</span>
                  <ConfidenceBadge confidence={exam.lateFeeDeadline.confidence} />
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Correction Window</div>
                <div className="font-semibold mt-0.5 flex flex-wrap items-center gap-2">
                  <span>{formatDateIN(exam.correctionWindow)}</span>
                  <ConfidenceBadge confidence={exam.correctionWindow.confidence} />
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">Application Fee</div>
                <div className="font-semibold mt-0.5">{exam.applicationFee}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">Required Documents</div>
                <div className="flex flex-wrap gap-1.5">
                  {exam.requiredDocuments.map((doc) => (
                    <span
                      key={doc}
                      className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Exam Information */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-violet-600" />
              Examination Pattern & Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Examination Timing</div>
                <div className="font-semibold mt-0.5">{exam.examTiming}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Admit Card Release</div>
                <div className="font-semibold mt-0.5 flex items-center gap-2">
                  {formatDateIN(exam.admitCardDate)}
                  <ConfidenceBadge confidence={exam.admitCardDate.confidence} />
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Exam Mode & Attempts</div>
                <div className="font-semibold mt-0.5">
                  {exam.examMode} • {exam.attempts}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Marking Scheme</div>
                <div className="font-semibold mt-0.5">{exam.markingScheme}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">Exam Pattern</div>
                <div className="mt-0.5 text-slate-800 dark:text-slate-200">{exam.examPattern}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">Subjects & Syllabus</div>
                <div className="flex flex-wrap gap-1.5 my-1.5">
                  {exam.subjects.map((sub) => (
                    <span
                      key={sub}
                      className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{exam.syllabusSummary}</p>
              </div>
            </div>
          </section>

          {/* Eligibility */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Eligibility (Class 12 PCM Verification)
            </h2>
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
              {exam.pcmEligibilityNote}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Educational Qualification</div>
                <div className="font-medium mt-0.5">{exam.educationalQualification}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Class 12 PCM Requirement</div>
                <div className="font-medium mt-0.5">{exam.pcmRequirement}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Minimum Percentage</div>
                <div className="font-medium mt-0.5">{exam.minPercentage}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Age Restrictions</div>
                <div className="font-medium mt-0.5">{exam.ageLimit}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Domicile Requirements</div>
                <div className="font-medium mt-0.5">{exam.domicileRequirement}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Category / Other Rules</div>
                <div className="font-medium mt-0.5">
                  {exam.categoryRelaxation} {exam.otherRestrictions}
                </div>
              </div>
            </div>
          </section>

          {/* Admission Information */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-teal-600" />
              Admission & Counselling Information
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Participating Colleges</div>
                <div className="flex flex-wrap gap-1.5">
                  {exam.participatingColleges.map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Available Courses</div>
                <div className="font-medium mt-0.5">{exam.availableCourses.join(', ')}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Counselling Schedule</div>
                <div className="font-medium mt-0.5 flex flex-wrap items-center gap-2">
                  <span>{formatDateIN(exam.counsellingDate)}</span>
                  <ConfidenceBadge confidence={exam.counsellingDate.confidence} variant="full" />
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Counselling Process & Seat Allocation</div>
                <div className="font-medium mt-0.5">
                  {exam.counsellingProcess} — {exam.seatAllocationInfo}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sidebar: Personal Tracker, Official Links, Verification History */}
        <div className="space-y-6">
          {/* Private Student Tracker */}
          <section className="glass-card p-5 space-y-4 border-blue-200/80 dark:border-blue-900/60">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">My Exam Tracker</h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <Lock className="w-3 h-3" /> Private (Local)
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Application Status
              </label>
              <select
                value={record.applicationStatus}
                onChange={(e) =>
                  updateUserRecord(exam.id, {
                    applicationStatus: e.target.value as 'Not Started' | 'In Progress' | 'Completed',
                    bookmarked: true,
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Application / Roll Number (Stored Locally Only)
              </label>
              <input
                type="text"
                value={record.applicationNumber}
                onChange={(e) => updateUserRecord(exam.id, { applicationNumber: e.target.value, bookmarked: true })}
                placeholder="e.g., 270310045821"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Personal Notes
              </label>
              <textarea
                rows={3}
                value={record.notes}
                onChange={(e) => updateUserRecord(exam.id, { notes: e.target.value, bookmarked: true })}
                placeholder="Documents to upload, fee paid, preferred centre..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </div>
          </section>

          {/* Official Links */}
          <section className="glass-card p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600" />
              Official Portals & Links
            </h3>
            <div className="space-y-2 text-xs">
              <a
                href={exam.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-slate-800 dark:text-slate-200"
              >
                <span>Official Website</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              </a>
              <a
                href={exam.applicationPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 font-semibold text-blue-700 dark:text-blue-300"
              >
                <span>Official Application Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={exam.counsellingWebsite || exam.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-slate-800 dark:text-slate-200"
              >
                <span>Official Counselling Portal</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              </a>
              {exam.links.officialNotification && (
                <a
                  href={exam.links.officialNotification}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-slate-800 dark:text-slate-200"
                >
                  <span>Official Notification</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                </a>
              )}
              {exam.links.brochure && (
                <a
                  href={exam.links.brochure}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-slate-800 dark:text-slate-200"
                >
                  <span>Information Brochure</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                </a>
              )}
              {exam.links.syllabusPdf && (
                <a
                  href={exam.links.syllabusPdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-slate-800 dark:text-slate-200"
                >
                  <span>Syllabus PDF</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                </a>
              )}
              {exam.links.previousPapers && (
                <a
                  href={exam.links.previousPapers}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-slate-800 dark:text-slate-200"
                >
                  <span>Previous-Year Papers</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                </a>
              )}
            </div>
            {!exam.links.officialNotification &&
              !exam.links.brochure &&
              !exam.links.syllabusPdf &&
              !exam.links.previousPapers && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Direct brochure, syllabus PDF, and previous-year paper links are not yet published separately; check the
                  official website above.
                </p>
              )}
          </section>

          {/* Verification & Update History */}
          <section className="glass-card p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-violet-600" />
              Verification & History
            </h3>
            <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
              <div>
                <span className="text-slate-400">Last Verified:</span>{' '}
                <span className="font-semibold">{exam.lastVerified}</span>
              </div>
              <div>
                <span className="text-slate-400">Primary Source:</span>{' '}
                <span className="font-semibold">{exam.verificationSource}</span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              {exam.updateHistory.map((h, idx) => (
                <div key={idx} className="text-[11px] bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">{h.date}</div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5">{h.summary}</div>
                  <div className="text-slate-400 mt-0.5">Source: {h.source}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
