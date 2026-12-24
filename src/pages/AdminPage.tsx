import React, { useState } from 'react';
import { CheckSquare, Database, Download, Edit3, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { EXAM_CATEGORIES } from '../data/exams';
import { createExam, d } from '../data/examHelpers';
import { useApp } from '../context/AppContext';
import { DateConfidence, Exam, ExamCategory } from '../types/exam';
import { ConfidenceBadge } from '../components/StatusBadge';

export const AdminPage: React.FC = () => {
  const { exams, addExam, updateExam, deleteExam, resetDatabase } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add / Edit form state
  const [shortName, setShortName] = useState('');
  const [fullName, setFullName] = useState('');
  const [authority, setAuthority] = useState('');
  const [category, setCategory] = useState<ExamCategory>('National Engineering');
  const [sector, setSector] = useState<'Government' | 'Private' | 'PSU / Sponsorship'>('Government');
  const [stateName, setStateName] = useState('All India');
  const [officialWebsite, setOfficialWebsite] = useState('https://');
  const [portalUrl, setPortalUrl] = useState('https://');
  const [openDate, setOpenDate] = useState('');
  const [closeDate, setCloseDate] = useState('');
  const [closeTime, setCloseTime] = useState('');
  const [timeSpecified, setTimeSpecified] = useState(false);
  const [examDate, setExamDate] = useState('');
  const [confidence, setConfidence] = useState<DateConfidence>('CONFIRMED');
  const [sourceNote, setSourceNote] = useState('');
  const [pcmEligible, setPcmEligible] = useState(true);

  const loadForEdit = (exam: Exam) => {
    setEditingId(exam.id);
    setShowAddForm(true);
    setShortName(exam.shortName);
    setFullName(exam.fullName);
    setAuthority(exam.conductingAuthority);
    setCategory(exam.category);
    setSector(exam.sector);
    setStateName(exam.state);
    setOfficialWebsite(exam.officialWebsite);
    setPortalUrl(exam.applicationPortalUrl);
    setOpenDate(exam.applicationOpen.date || '');
    setCloseDate(exam.applicationClose.date || '');
    setCloseTime(exam.applicationClose.time || '');
    setTimeSpecified(!!exam.applicationClose.timeSpecified);
    setExamDate(exam.examDate.date || '');
    setConfidence(exam.applicationClose.confidence);
    setSourceNote(exam.verificationSource);
    setPcmEligible(exam.eligibleForClass12PCM);
  };

  const resetForm = () => {
    setEditingId(null);
    setShowAddForm(false);
    setShortName('');
    setFullName('');
    setAuthority('');
    setOfficialWebsite('https://');
    setPortalUrl('https://');
    setOpenDate('');
    setCloseDate('');
    setCloseTime('');
    setTimeSpecified(false);
    setExamDate('');
    setConfidence('CONFIRMED');
    setSourceNote('');
    setPcmEligible(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    const src = sourceNote.trim() || officialWebsite;

    if (editingId) {
      const existing = exams.find((x) => x.id === editingId);
      if (!existing) return;
      updateExam({
        ...existing,
        shortName,
        fullName,
        conductingAuthority: authority,
        category,
        sector,
        state: stateName,
        officialWebsite,
        applicationPortalUrl: portalUrl,
        eligibleForClass12PCM: pcmEligible,
        applicationOpen: d(openDate || null, openDate ? confidence : 'NOT ANNOUNCED', src),
        applicationClose: d(closeDate || null, closeDate ? confidence : 'NOT ANNOUNCED', src, {
          time: timeSpecified && closeTime ? closeTime : null,
          timeSpecified,
        }),
        examDate: d(examDate || null, examDate ? confidence : 'NOT ANNOUNCED', src),
        lastVerified: today,
        verificationSource: src,
        updateHistory: [
          {
            date: today,
            summary: `Updated dates/details via Database Manager (${confidence}).`,
            source: src,
          },
          ...existing.updateHistory,
        ],
      });
    } else {
      const newExam = createExam({
        id: `${shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
        shortName,
        fullName: fullName || shortName,
        conductingAuthority: authority || 'Official Authority',
        category,
        sector,
        state: stateName,
        isNewlyAnnounced: true,
        applicationOpen: d(openDate || null, openDate ? confidence : 'NOT ANNOUNCED', src),
        applicationClose: d(closeDate || null, closeDate ? confidence : 'NOT ANNOUNCED', src, {
          time: timeSpecified && closeTime ? closeTime : null,
          timeSpecified,
        }),
        applicationFee: 'Refer official notification',
        requiredDocuments: ['Class 10 & 12 Certificates', 'Photo & Signature', 'Govt ID'],
        examDate: d(examDate || null, examDate ? confidence : 'NOT ANNOUNCED', src),
        examTiming: 'Refer official admit card',
        admitCardDate: d(null, 'NOT ANNOUNCED', src),
        examMode: 'Refer official brochure',
        attempts: '1 per cycle',
        examPattern: 'Refer official information brochure.',
        subjects: ['Physics', 'Chemistry', 'Mathematics'],
        syllabusSummary: 'Class 11 & 12 PCM.',
        markingScheme: 'Refer official brochure.',
        eligibleForClass12PCM: pcmEligible,
        pcmEligibilityNote: pcmEligible ? 'Eligible for Class 12 PCM.' : 'Check official eligibility rules.',
        educationalQualification: 'Class 12 or equivalent',
        pcmRequirement: 'PCM',
        minPercentage: 'Refer official notification',
        ageLimit: 'Refer official notification',
        domicileRequirement: stateName,
        categoryRelaxation: 'As per authority norms',
        otherRestrictions: 'Verify official notification before applying.',
        participatingColleges: ['Participating Institutes'],
        availableCourses: ['UG Programmes'],
        counsellingProcess: 'As per authority schedule',
        counsellingWebsite: officialWebsite,
        seatAllocationInfo: 'Merit-based',
        officialWebsite,
        applicationPortalUrl: portalUrl,
        verificationSource: src,
        lastVerified: today,
      });
      addExam(newExam);
    }
    resetForm();
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(exams, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `examtrack-india-2027-db-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-7 h-7 text-violet-600" />
            Exam Database & Verification Manager
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Add newly announced exams, update official dates, and maintain verification history.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add New Exam
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset database to default verified 2027 records?')) resetDatabase();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 text-xs font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Honest Manual Verification Workflow */}
      <div className="glass-card p-4 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-3">
        <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-900 dark:text-white">Manual Verification Workflow:</strong> Because official Indian
          exam portals (NTA, UPSC, State CET Cells) do not provide a unified public push API, dates are verified
          manually against official notifications. Never invent closing times — leave "Time Specified" unchecked unless
          explicitly stated in the official brochure.
        </div>
      </div>

      {/* Add / Edit Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 border-blue-300 dark:border-blue-800">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {editingId ? 'Edit Examination Record' : 'Add New Examination / Scholarship / Counselling'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1">Short Name *</label>
              <input
                required
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="e.g., JEE Main 2027"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Conducting Authority *</label>
              <input
                required
                value={authority}
                onChange={(e) => setAuthority(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExamCategory)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {EXAM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Sector</label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="Government">Government</option>
                <option value="Private">Private</option>
                <option value="PSU / Sponsorship">PSU / Sponsorship</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">State / Region</label>
              <input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Official Website *</label>
              <input
                required
                type="url"
                value={officialWebsite}
                onChange={(e) => setOfficialWebsite(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Application Portal URL *</label>
              <input
                required
                type="url"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Date Confidence</label>
              <select
                value={confidence}
                onChange={(e) => setConfidence(e.target.value as DateConfidence)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="TENTATIVE">TENTATIVE</option>
                <option value="NOT ANNOUNCED">NOT ANNOUNCED</option>
                <option value="UNVERIFIED">UNVERIFIED</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Application Open Date</label>
              <input
                type="date"
                value={openDate}
                onChange={(e) => setOpenDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Application Close Date</label>
              <input
                type="date"
                value={closeDate}
                onChange={(e) => setCloseDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Exam Date</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input
                id="timeSpec"
                type="checkbox"
                checked={timeSpecified}
                onChange={(e) => setTimeSpecified(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="timeSpec" className="font-semibold">
                Exact Closing Time Officially Specified?
              </label>
            </div>
            {timeSpecified && (
              <div>
                <label className="block font-semibold mb-1">Closing Time (IST HH:mm)</label>
                <input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
            )}
            <div>
              <label className="block font-semibold mb-1">Verification Source</label>
              <input
                value={sourceNote}
                onChange={(e) => setSourceNote(e.target.value)}
                placeholder="e.g., Official Brochure 2027"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <input
              id="pcmElig"
              type="checkbox"
              checked={pcmEligible}
              onChange={(e) => setPcmEligible(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="pcmElig" className="font-semibold">
              Eligible for Class 12 PCM Students
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
              {editingId ? 'Save Changes' : 'Create Examination'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Database Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Exam</th>
                <th className="px-4 py-3 hidden sm:table-cell">Category</th>
                <th className="px-4 py-3">Last Date</th>
                <th className="px-4 py-3">Exam Date</th>
                <th className="px-4 py-3 hidden md:table-cell">Last Verified</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {exams.map((exam) => (
                <tr key={exam.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{exam.shortName}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 hidden sm:table-cell">{exam.category}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span>{exam.applicationClose.date || 'TBA'}</span>
                      <ConfidenceBadge confidence={exam.applicationClose.confidence} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span>{exam.examDate.date || 'TBA'}</span>
                      <ConfidenceBadge confidence={exam.examDate.confidence} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{exam.lastVerified}</td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => loadForEdit(exam)}
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                      title="Edit Exam"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete ${exam.shortName}?`)) deleteExam(exam.id);
                      }}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                      title="Delete Exam"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
