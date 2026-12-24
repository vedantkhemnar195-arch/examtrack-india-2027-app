import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_EXAMS } from '../data/exams';
import { Exam, ReminderPreferences, StudentProfile, UserExamRecord } from '../types/exam';
import { getISTCalendarDayDiff, getNowISTParts } from '../utils/istDate';

export type NavPage = 'home' | 'explore' | 'calendar' | 'my-exams' | 'notifications' | 'admin' | 'detail';

export interface ExplorePreset {
  category?: string;
  statusFilter?: string;
  sectorFilter?: string;
  searchQuery?: string;
}

interface AppContextValue {
  exams: Exam[];
  addExam: (exam: Exam) => void;
  updateExam: (exam: Exam) => void;
  deleteExam: (id: string) => void;
  resetDatabase: () => void;
  importDatabase: (data: Exam[]) => void;

  userRecords: Record<string, UserExamRecord>;
  toggleBookmark: (examId: string) => void;
  toggleFavourite: (examId: string) => void;
  toggleShortlist: (examId: string) => void;
  updateUserRecord: (examId: string, patch: Partial<UserExamRecord>) => void;

  profile: StudentProfile;
  setProfile: (profile: StudentProfile) => void;

  reminders: ReminderPreferences;
  setReminders: (prefs: ReminderPreferences) => void;

  darkMode: boolean;
  toggleDarkMode: () => void;

  activePage: NavPage;
  selectedExamId: string | null;
  explorePreset: ExplorePreset | null;
  navigate: (page: NavPage, opts?: { examId?: string; preset?: ExplorePreset }) => void;

  now: Date;
}

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Class 12 PCM Student',
  targetCycle: '2027–2028',
  state: 'All India',
  category: 'General',
  pcmPercentage: '',
};

const DEFAULT_REMINDERS: ReminderPreferences = {
  days7Before: true,
  days3Before: true,
  day1Before: true,
  onLastDay: true,
  beforeExam: true,
  onAdmitCard: true,
  browserNotificationsEnabled: false,
};

const STORAGE_KEYS = {
  EXAMS: 'examtrack_india_exams_v1',
  RECORDS: 'examtrack_india_user_records_v1',
  PROFILE: 'examtrack_india_profile_v1',
  REMINDERS: 'examtrack_india_reminders_v1',
  THEME: 'examtrack_india_theme_v1',
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [exams, setExams] = useState<Exam[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EXAMS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to defaults
    }
    return INITIAL_EXAMS;
  });

  const [userRecords, setUserRecords] = useState<Record<string, UserExamRecord>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECORDS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [reminders, setReminders] = useState<ReminderPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REMINDERS);
      return saved ? { ...DEFAULT_REMINDERS, ...JSON.parse(saved) } : DEFAULT_REMINDERS;
    } catch {
      return DEFAULT_REMINDERS;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  const [activePage, setActivePage] = useState<NavPage>('home');
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [explorePreset, setExplorePreset] = useState<ExplorePreset | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  // Live 1-second IST tick
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem(STORAGE_KEYS.THEME, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(userRecords));
  }, [userRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  }, [reminders]);

  // Automatic browser notification dispatcher (deduplicated per IST day & rule)
  const todayISTDate = getNowISTParts(now).isoDate;
  useEffect(() => {
    if (!reminders.browserNotificationsEnabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    const SENT_KEY = 'examtrack_india_sent_notifs_v1';
    let sentMap: Record<string, boolean> = {};
    try {
      sentMap = JSON.parse(localStorage.getItem(SENT_KEY) || '{}');
    } catch {
      sentMap = {};
    }

    const hasSavedExams = Object.values(userRecords).some((r) => r.bookmarked || r.shortlisted || r.favourite);
    let updated = false;

    const tryDispatch = (key: string, title: string, body: string) => {
      if (sentMap[key]) return;
      sentMap[key] = true;
      updated = true;
      new Notification(title, { body });
    };

    exams.forEach((exam) => {
      const rec = userRecords[exam.id];
      const isSaved = !!(rec?.bookmarked || rec?.shortlisted || rec?.favourite);
      if (hasSavedExams && !isSaved) return;

      const closeDiff = getISTCalendarDayDiff(exam.applicationClose.date, now);
      if (closeDiff !== null && closeDiff >= 0) {
        if (closeDiff === 0 && reminders.onLastDay) {
          tryDispatch(`${todayISTDate}:${exam.id}:lastday`, `${exam.shortName} — Closing Today!`, 'Last day to apply today.');
        } else if (closeDiff === 1 && reminders.day1Before) {
          tryDispatch(`${todayISTDate}:${exam.id}:1d`, `${exam.shortName} — 1 Day Left`, 'Application closes tomorrow.');
        } else if (closeDiff <= 3 && closeDiff > 1 && reminders.days3Before) {
          tryDispatch(`${todayISTDate}:${exam.id}:3d`, `${exam.shortName} — ${closeDiff} Days Left`, 'Application deadline approaching.');
        } else if (closeDiff <= 7 && closeDiff > 3 && reminders.days7Before) {
          tryDispatch(`${todayISTDate}:${exam.id}:7d`, `${exam.shortName} — ${closeDiff} Days Left`, 'Application closes within 7 days.');
        }
      }

      const admitDiff = getISTCalendarDayDiff(exam.admitCardDate.date, now);
      if (admitDiff === 0 && reminders.onAdmitCard) {
        tryDispatch(`${todayISTDate}:${exam.id}:admit`, `${exam.shortName} — Admit Card`, 'Admit card release date is today.');
      }

      const examDiff = getISTCalendarDayDiff(exam.examDate.date, now);
      if (examDiff !== null && examDiff >= 0 && examDiff <= 1 && reminders.beforeExam) {
        tryDispatch(
          `${todayISTDate}:${exam.id}:exam`,
          `${exam.shortName} — Exam ${examDiff === 0 ? 'Today' : 'Tomorrow'}`,
          `Scheduled for ${exam.examDate.date}.`
        );
      }
    });

    if (updated) {
      localStorage.setItem(SENT_KEY, JSON.stringify(sentMap));
    }
  }, [todayISTDate, exams, userRecords, reminders]);

  const navigate = (page: NavPage, opts?: { examId?: string; preset?: ExplorePreset }) => {
    if (opts?.examId) setSelectedExamId(opts.examId);
    if (opts?.preset !== undefined) setExplorePreset(opts.preset);
    else if (page !== 'explore') setExplorePreset(null);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addExam = (exam: Exam) => {
    setExams((prev) => [exam, ...prev]);
  };

  const updateExam = (updated: Exam) => {
    setExams((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const deleteExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  const resetDatabase = () => {
    setExams(INITIAL_EXAMS);
  };

  const importDatabase = (data: Exam[]) => {
    setExams(data);
  };

  const getOrInitRecord = (examId: string, prev: Record<string, UserExamRecord>): UserExamRecord =>
    prev[examId] ?? {
      examId,
      bookmarked: false,
      shortlisted: false,
      favourite: false,
      applicationStatus: 'Not Started',
      applicationNumber: '',
      notes: '',
      updatedAt: new Date().toISOString(),
    };

  const toggleBookmark = (examId: string) => {
    setUserRecords((prev) => {
      const cur = getOrInitRecord(examId, prev);
      return {
        ...prev,
        [examId]: { ...cur, bookmarked: !cur.bookmarked, updatedAt: new Date().toISOString() },
      };
    });
  };

  const toggleFavourite = (examId: string) => {
    setUserRecords((prev) => {
      const cur = getOrInitRecord(examId, prev);
      return {
        ...prev,
        [examId]: { ...cur, favourite: !cur.favourite, bookmarked: true, updatedAt: new Date().toISOString() },
      };
    });
  };

  const toggleShortlist = (examId: string) => {
    setUserRecords((prev) => {
      const cur = getOrInitRecord(examId, prev);
      return {
        ...prev,
        [examId]: { ...cur, shortlisted: !cur.shortlisted, bookmarked: true, updatedAt: new Date().toISOString() },
      };
    });
  };

  const updateUserRecord = (examId: string, patch: Partial<UserExamRecord>) => {
    setUserRecords((prev) => {
      const cur = getOrInitRecord(examId, prev);
      return {
        ...prev,
        [examId]: { ...cur, ...patch, updatedAt: new Date().toISOString() },
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        exams,
        addExam,
        updateExam,
        deleteExam,
        resetDatabase,
        importDatabase,
        userRecords,
        toggleBookmark,
        toggleFavourite,
        toggleShortlist,
        updateUserRecord,
        profile,
        setProfile,
        reminders,
        setReminders,
        darkMode,
        toggleDarkMode: () => setDarkMode((d) => !d),
        activePage,
        selectedExamId,
        explorePreset,
        navigate,
        now,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
