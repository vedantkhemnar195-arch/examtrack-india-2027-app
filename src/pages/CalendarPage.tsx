import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CalendarEvent } from '../types/exam';
import { getNowISTParts } from '../utils/istDate';
import { ConfidenceBadge } from '../components/StatusBadge';

type CalView = 'monthly' | 'weekly' | 'deadlines' | 'exams';

const EVENT_COLORS: Record<CalendarEvent['type'], string> = {
  application_open: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
  application_close: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300 dark:border-rose-800',
  exam: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-300 dark:border-blue-800',
  admit_card: 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300 border-violet-300 dark:border-violet-800',
  counselling: 'bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300 border-teal-300 dark:border-teal-800',
};

const EVENT_LABELS: Record<CalendarEvent['type'], string> = {
  application_open: 'Form Opens',
  application_close: 'Last Date',
  exam: 'Exam Date',
  admit_card: 'Admit Card',
  counselling: 'Counselling',
};

export const CalendarPage: React.FC = () => {
  const { exams, navigate, now } = useApp();
  const todayIST = getNowISTParts(now);

  const [view, setView] = useState<CalView>('monthly');
  const [currentYear, setCurrentYear] = useState<number>(todayIST.year);
  const [currentMonth, setCurrentMonth] = useState<number>(todayIST.month); // 1-12
  const [weekAnchor, setWeekAnchor] = useState<string>(todayIST.isoDate);

  const events = useMemo(() => {
    const list: CalendarEvent[] = [];
    exams.forEach((exam) => {
      if (exam.applicationOpen.date) {
        list.push({
          id: `${exam.id}-open`,
          examId: exam.id,
          examShortName: exam.shortName,
          examFullName: exam.fullName,
          date: exam.applicationOpen.date,
          type: 'application_open',
          confidence: exam.applicationOpen.confidence,
          label: `${exam.shortName} Opens`,
        });
      }
      if (exam.applicationClose.date) {
        list.push({
          id: `${exam.id}-close`,
          examId: exam.id,
          examShortName: exam.shortName,
          examFullName: exam.fullName,
          date: exam.applicationClose.date,
          type: 'application_close',
          confidence: exam.applicationClose.confidence,
          label: `${exam.shortName} Last Date`,
        });
      }
      if (exam.admitCardDate.date) {
        list.push({
          id: `${exam.id}-admit`,
          examId: exam.id,
          examShortName: exam.shortName,
          examFullName: exam.fullName,
          date: exam.admitCardDate.date,
          type: 'admit_card',
          confidence: exam.admitCardDate.confidence,
          label: `${exam.shortName} Admit Card`,
        });
      }
      if (exam.examDate.date) {
        list.push({
          id: `${exam.id}-exam`,
          examId: exam.id,
          examShortName: exam.shortName,
          examFullName: exam.fullName,
          date: exam.examDate.date,
          endDate: exam.examDate.endDate,
          type: 'exam',
          confidence: exam.examDate.confidence,
          label: `${exam.shortName} Exam`,
        });
      }
      if (exam.counsellingDate.date) {
        list.push({
          id: `${exam.id}-counselling`,
          examId: exam.id,
          examShortName: exam.shortName,
          examFullName: exam.fullName,
          date: exam.counsellingDate.date,
          endDate: exam.counsellingDate.endDate,
          type: 'counselling',
          confidence: exam.counsellingDate.confidence,
          label: `${exam.shortName} Counselling`,
        });
      }
    });
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [exams]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    const addEventToDate = (iso: string, ev: CalendarEvent) => {
      if (!map[iso]) map[iso] = [];
      map[iso].push(ev);
    };

    events.forEach((ev) => {
      if (ev.endDate && ev.endDate > ev.date) {
        const [sy, sm, sd] = ev.date.split('-').map(Number);
        const [ey, em, ed] = ev.endDate.split('-').map(Number);
        const startMs = Date.UTC(sy, sm - 1, sd);
        const endMs = Date.UTC(ey, em - 1, ed);
        const totalDays = Math.min(31, Math.round((endMs - startMs) / 86400000) + 1);
        for (let i = 0; i < totalDays; i++) {
          const iso = new Date(startMs + i * 86400000).toISOString().slice(0, 10);
          addEventToDate(iso, ev);
        }
      } else {
        addEventToDate(ev.date, ev);
      }
    });
    return map;
  }, [events]);

  const prevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const monthName = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(
    new Date(Date.UTC(currentYear, currentMonth - 1, 1))
  );

  const monthDays = useMemo(() => {
    const firstDayOfWeek = new Date(Date.UTC(currentYear, currentMonth - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(currentYear, currentMonth, 0)).getUTCDate();
    const cells: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [currentYear, currentMonth]);

  const weekDays = useMemo(() => {
    const [y, m, d] = weekAnchor.split('-').map(Number);
    const base = new Date(Date.UTC(y, m - 1, d));
    const dow = base.getUTCDay();
    const start = new Date(base.getTime() - dow * 86400000);
    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(start.getTime() + i * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      return {
        iso,
        label: new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(dt),
      };
    });
  }, [weekAnchor]);

  const shiftWeek = (daysDelta: number) => {
    const [y, m, d] = weekAnchor.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + daysDelta));
    setWeekAnchor(dt.toISOString().slice(0, 10));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white flex items-center gap-2.5">
            <CalendarIcon className="w-7 h-7 text-blue-600" />
            2027 Examination Calendar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Click any event to open the full examination details page.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'monthly', label: 'Monthly View' },
              { id: 'weekly', label: 'Weekly View' },
              { id: 'deadlines', label: 'Upcoming Deadlines' },
              { id: 'exams', label: 'Examination Dates' },
            ] as { id: CalView; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                view === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
        {(Object.keys(EVENT_COLORS) as CalendarEvent['type'][]).map((t) => (
          <span key={t} className={`px-2.5 py-1 rounded-lg border ${EVENT_COLORS[t]}`}>
            {EVENT_LABELS[t]}
          </span>
        ))}
      </div>

      {/* Monthly View */}
      {view === 'monthly' && (
        <div className="glass-card p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">{monthName}</h2>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden sm:grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Mobile Agenda View (<640px) */}
          <div className="sm:hidden space-y-2.5">
            {monthDays
              .filter((c) => c.iso && (eventsByDate[c.iso]?.length ?? 0) > 0)
              .map((cell) => {
                const dayEvents = eventsByDate[cell.iso!] || [];
                const isToday = cell.iso === todayIST.isoDate;
                return (
                  <div
                    key={cell.iso}
                    className={`p-3 rounded-xl border ${
                      isToday
                        ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                      {cell.iso} {isToday ? '• Today' : ''}
                    </div>
                    <div className="space-y-1.5">
                      {dayEvents.map((ev) => (
                        <button
                          key={`${cell.iso}-${ev.id}`}
                          type="button"
                          onClick={() => navigate('detail', { examId: ev.examId })}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex flex-wrap items-center justify-between gap-1.5 ${EVENT_COLORS[ev.type]}`}
                        >
                          <span>{ev.label}</span>
                          <ConfidenceBadge confidence={ev.confidence} variant="compact" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            {monthDays.every((c) => !c.iso || (eventsByDate[c.iso]?.length ?? 0) === 0) && (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No scheduled events in {monthName}.
              </div>
            )}
          </div>

          <div className="hidden sm:grid grid-cols-7 gap-1.5">
            {monthDays.map((cell, idx) => {
              const dayEvents = cell.iso ? eventsByDate[cell.iso] || [] : [];
              const isToday = cell.iso === todayIST.isoDate;
              return (
                <div
                  key={idx}
                  className={`min-h-[86px] sm:min-h-[104px] p-1.5 rounded-xl border ${
                    cell.day
                      ? isToday
                        ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30'
                        : 'border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {cell.day && (
                    <>
                      <div
                        className={`text-xs font-bold mb-1 ${
                          isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {cell.day}
                      </div>
                      <div className="space-y-1">
                        {dayEvents.map((ev) => {
                          const dotColor =
                            ev.confidence === 'CONFIRMED'
                              ? 'bg-emerald-500'
                              : ev.confidence === 'TENTATIVE'
                              ? 'bg-amber-500'
                              : 'bg-slate-400';
                          const statusText =
                            ev.confidence === 'CONFIRMED'
                              ? 'Confirmed by official notification'
                              : ev.confidence === 'TENTATIVE'
                              ? 'Tentative — awaiting official notification'
                              : 'Not announced';
                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => navigate('detail', { examId: ev.examId })}
                              className={`w-full text-left px-1.5 py-0.5 rounded-md text-[10px] font-semibold border flex items-center gap-1 hover:opacity-80 ${EVENT_COLORS[ev.type]}`}
                              title={`${ev.label} — ${statusText}`}
                              aria-label={`${ev.label} — ${statusText}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                              <span className="truncate">{ev.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly View */}
      {view === 'weekly' && (
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftWeek(-7)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              ← Prev Week
            </button>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Week of {weekDays[0].label}
            </h2>
            <button
              type="button"
              onClick={() => shiftWeek(7)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              Next Week →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-7 gap-3">
            {weekDays.map((wd) => {
              const dayEvents = eventsByDate[wd.iso] || [];
              return (
                <div
                  key={wd.iso}
                  className={`p-3 rounded-2xl border min-h-[140px] ${
                    wd.iso === todayIST.isoDate
                      ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">{wd.label}</div>
                  {dayEvents.length === 0 ? (
                    <div className="text-[11px] text-slate-400">No events</div>
                  ) : (
                    <div className="space-y-1.5">
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => navigate('detail', { examId: ev.examId })}
                          className={`w-full text-left p-2 rounded-xl text-[11px] font-semibold border flex flex-col gap-1 ${EVENT_COLORS[ev.type]}`}
                        >
                          <span>{ev.label}</span>
                          <ConfidenceBadge confidence={ev.confidence} variant="compact" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deadlines or Exam Dates List */}
      {(view === 'deadlines' || view === 'exams') && (
        <div className="glass-card p-5 space-y-3">
          {events
            .filter((ev) =>
              view === 'deadlines'
                ? ev.type === 'application_close' && ev.date >= todayIST.isoDate
                : ev.type === 'exam' && ev.date >= todayIST.isoDate
            )
            .map((ev) => (
              <div
                key={ev.id}
                onClick={() => navigate('detail', { examId: ev.examId })}
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-blue-400 cursor-pointer flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${EVENT_COLORS[ev.type]}`}>
                      {EVENT_LABELS[ev.type]}
                    </span>
                    <ConfidenceBadge confidence={ev.confidence} variant="full" />
                  </div>
                  <div className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {ev.examFullName}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">{ev.date}</div>
                  {ev.endDate && <div className="text-[11px] text-slate-400">to {ev.endDate}</div>}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
