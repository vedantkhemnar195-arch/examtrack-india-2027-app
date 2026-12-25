import { DateConfidence, DateInfo, Exam, ExamStatus } from '../types/exam';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Derives the overall exam verification status from its existing DateInfo confidence fields
 * without creating a duplicate status system.
 */
export function getOverallVerificationStatus(exam: Exam): Exclude<DateConfidence, 'UNVERIFIED'> {
  const primaryDates = exam.isCounselling
    ? [exam.counsellingDate, exam.applicationOpen, exam.applicationClose]
    : [exam.applicationOpen, exam.applicationClose, exam.examDate];

  if (primaryDates.some((df) => df.confidence === 'CONFIRMED')) {
    return 'CONFIRMED';
  }

  const allDates = [...primaryDates, exam.admitCardDate, exam.counsellingDate];
  if (allDates.some((df) => df.confidence === 'TENTATIVE')) {
    return 'TENTATIVE';
  }

  return 'NOT ANNOUNCED';
}

/** Returns current Date shifted so UTC methods read IST wall-clock components. */
export function getNowISTParts(now: Date = new Date()) {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth() + 1,
    day: ist.getUTCDate(),
    hours: ist.getUTCHours(),
    minutes: ist.getUTCMinutes(),
    seconds: ist.getUTCSeconds(),
    isoDate: `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, '0')}-${String(
      ist.getUTCDate()
    ).padStart(2, '0')}`,
  };
}

/** Formats current IST clock string for the navbar. */
export function formatISTClock(now: Date = new Date()): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(now) + ' IST'
  );
}

/** Parses YYYY-MM-DD and optional HH:mm as an exact IST Date object (UTC epoch). */
export function parseISTDateTime(dateStr: string, timeStr?: string | null, endOfDayFallback = true): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  let hh = endOfDayFallback ? 23 : 0;
  let mm = endOfDayFallback ? 59 : 0;
  const ss = endOfDayFallback ? 59 : 0;
  if (timeStr && /^\d{1,2}:\d{2}$/.test(timeStr)) {
    const [th, tm] = timeStr.split(':').map(Number);
    hh = th;
    mm = tm;
  }
  const utcMs = Date.UTC(y, m - 1, d, hh, mm, ss) - IST_OFFSET_MS;
  return new Date(utcMs);
}

export function formatDateIN(dateInfo: DateInfo): string {
  if (!dateInfo.date) {
    return dateInfo.displayText || 'Not yet announced';
  }
  const formatSingle = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(dt);
  };

  if (dateInfo.endDate && dateInfo.endDate !== dateInfo.date) {
    return `${formatSingle(dateInfo.date)} – ${formatSingle(dateInfo.endDate)}`;
  }
  return formatSingle(dateInfo.date);
}

export function formatClosingTime(dateInfo: DateInfo): string {
  if (!dateInfo.date) return 'Closing time: Not yet announced';
  if (!dateInfo.timeSpecified || !dateInfo.time) {
    return 'Closing time: Not specified in official notification.';
  }
  const [hh, mm] = dateInfo.time.split(':').map(Number);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${suffix} IST`;
}

export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  label: string;
}

export function getCountdownIST(
  dateStr: string | null | undefined,
  timeStr?: string | null,
  endOfDayFallback = true,
  now: Date = new Date()
): CountdownParts | null {
  if (!dateStr) return null;
  const target = parseISTDateTime(dateStr, timeStr, endOfDayFallback);
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) {
    return { totalMs: diff, days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true, label: 'Closed / Passed' };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  let label = '';
  if (days > 0) label = `${days}d ${hours}h ${minutes}m`;
  else if (hours > 0) label = `${hours}h ${minutes}m ${seconds}s`;
  else label = `${minutes}m ${seconds}s`;

  return { totalMs: diff, days, hours, minutes, seconds, isPast: false, label };
}

/** Whole IST calendar day difference: targetDate - todayIST */
export function getISTCalendarDayDiff(targetDateStr: string | null | undefined, now: Date = new Date()): number | null {
  if (!targetDateStr) return null;
  const todayStr = getNowISTParts(now).isoDate;
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [y, m, d] = targetDateStr.split('-').map(Number);
  const tUtc = Date.UTC(ty, tm - 1, td);
  const targetUtc = Date.UTC(y, m - 1, d);
  return Math.round((targetUtc - tUtc) / 86400000);
}

/**
 * Automatically computes ExamStatus from current IST time and verified exam dates.
 */
export function computeExamStatus(exam: Exam, now: Date = new Date()): ExamStatus {
  const todayStr = getNowISTParts(now).isoDate;

  // Counselling process entries
  if (exam.isCounselling) {
    if (exam.counsellingDate.date) {
      const start = exam.counsellingDate.date;
      const end = exam.counsellingDate.endDate || start;
      if (todayStr >= start && todayStr <= end) return 'COUNSELLING OPEN';
      if (todayStr > end) return 'EXAM COMPLETED';
      return 'UPCOMING';
    }
    return exam.counsellingDate.confidence === 'NOT ANNOUNCED' ? 'NOTIFICATION NOT RELEASED' : 'UPCOMING';
  }

  // Check if exam already completed
  const examEnd = exam.examDate.endDate || exam.examDate.date;
  if (examEnd && todayStr > examEnd) {
    // If counselling is currently open, show COUNSELLING OPEN
    if (exam.counsellingDate.date) {
      const cEnd = exam.counsellingDate.endDate || exam.counsellingDate.date;
      if (todayStr >= exam.counsellingDate.date && todayStr <= cEnd) {
        return 'COUNSELLING OPEN';
      }
    }
    return 'EXAM COMPLETED';
  }

  // Check registration window
  const openDate = exam.applicationOpen.date;
  const closeDate = exam.applicationClose.date;

  if (openDate && closeDate) {
    if (todayStr < openDate) {
      return 'UPCOMING';
    }
    if (todayStr >= openDate && todayStr <= closeDate) {
      const closeTarget = parseISTDateTime(
        closeDate,
        exam.applicationClose.timeSpecified ? exam.applicationClose.time : null,
        true
      );
      if (now.getTime() > closeTarget.getTime()) {
        // Past exact closing time today
      } else {
        const dayDiff = getISTCalendarDayDiff(closeDate, now);
        if (dayDiff === 0) return 'CLOSING TODAY';
        if (dayDiff !== null && dayDiff <= 7) return 'CLOSING SOON';
        return 'REGISTRATION OPEN';
      }
    }
  } else if (openDate && !closeDate) {
    if (todayStr < openDate) return 'UPCOMING';
    return 'REGISTRATION OPEN';
  } else if (!openDate && closeDate) {
    const dayDiff = getISTCalendarDayDiff(closeDate, now);
    if (dayDiff !== null && dayDiff >= 0) {
      if (dayDiff === 0) return 'CLOSING TODAY';
      if (dayDiff <= 7) return 'CLOSING SOON';
      return 'REGISTRATION OPEN';
    }
  }

  // Registration is closed or not open yet — check admit card / upcoming exam
  if (closeDate && todayStr >= closeDate) {
    if (exam.admitCardDate.date && todayStr >= exam.admitCardDate.date) {
      return 'ADMIT CARD AVAILABLE';
    }
    if (exam.examDate.date && todayStr <= (exam.examDate.endDate || exam.examDate.date)) {
      return 'EXAMINATION UPCOMING';
    }
    return 'REGISTRATION CLOSED';
  }

  // No application dates yet
  if (exam.examDate.date) {
    if (exam.admitCardDate.date && todayStr >= exam.admitCardDate.date) {
      return 'ADMIT CARD AVAILABLE';
    }
    return 'UPCOMING';
  }

  return 'NOTIFICATION NOT RELEASED';
}
