import React, { useMemo, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateIN, getISTCalendarDayDiff } from '../utils/istDate';

export const NotificationsPage: React.FC = () => {
  const { exams, userRecords, reminders, setReminders, now, navigate } = useApp();
  const [permStatus, setPermStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [testMsg, setTestMsg] = useState<string | null>(null);

  const requestBrowserPermission = async () => {
    if (typeof Notification === 'undefined') {
      setPermStatus('unsupported');
      return;
    }
    const res = await Notification.requestPermission();
    setPermStatus(res);
    if (res === 'granted') {
      setReminders({ ...reminders, browserNotificationsEnabled: true });
      new Notification('ExamTrack India 2027', {
        body: 'Browser deadline reminders are now enabled while this tab is active!',
      });
    }
  };

  const sendTestNotification = () => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('ExamTrack India — Test Alert', {
        body: 'Reminder system is active. You will be alerted for upcoming deadlines.',
      });
      setTestMsg('Test browser notification sent!');
    } else {
      setTestMsg('Enable browser notification permission first.');
    }
  };

  const activeAlerts = useMemo(() => {
    const alerts: {
      id: string;
      examId: string;
      shortName: string;
      type: string;
      urgency: 'high' | 'medium' | 'info';
      message: string;
      isSaved: boolean;
    }[] = [];

    exams.forEach((exam) => {
      const isSaved = !!(userRecords[exam.id]?.bookmarked || userRecords[exam.id]?.shortlisted);
      const closeDiff = getISTCalendarDayDiff(exam.applicationClose.date, now);
      const examDiff = getISTCalendarDayDiff(exam.examDate.date, now);
      const admitDiff = getISTCalendarDayDiff(exam.admitCardDate.date, now);

      if (closeDiff !== null && closeDiff >= 0) {
        if (closeDiff === 0 && reminders.onLastDay) {
          alerts.push({
            id: `${exam.id}-lastday`,
            examId: exam.id,
            shortName: exam.shortName,
            type: 'Closing Today',
            urgency: 'high',
            message: `Last day to apply today (${formatDateIN(exam.applicationClose)})!`,
            isSaved,
          });
        } else if (closeDiff === 1 && reminders.day1Before) {
          alerts.push({
            id: `${exam.id}-1d`,
            examId: exam.id,
            shortName: exam.shortName,
            type: '1 Day Left',
            urgency: 'high',
            message: `Application closes tomorrow (${formatDateIN(exam.applicationClose)}).`,
            isSaved,
          });
        } else if (closeDiff <= 3 && closeDiff > 1 && reminders.days3Before) {
          alerts.push({
            id: `${exam.id}-3d`,
            examId: exam.id,
            shortName: exam.shortName,
            type: `${closeDiff} Days Left`,
            urgency: 'medium',
            message: `Application closes on ${formatDateIN(exam.applicationClose)}.`,
            isSaved,
          });
        } else if (closeDiff <= 7 && closeDiff > 3 && reminders.days7Before) {
          alerts.push({
            id: `${exam.id}-7d`,
            examId: exam.id,
            shortName: exam.shortName,
            type: `${closeDiff} Days Left`,
            urgency: 'medium',
            message: `Closing within 7 days (${formatDateIN(exam.applicationClose)}).`,
            isSaved,
          });
        }
      }

      if (admitDiff !== null && admitDiff >= -3 && admitDiff <= 3 && reminders.onAdmitCard) {
        alerts.push({
          id: `${exam.id}-admit`,
          examId: exam.id,
          shortName: exam.shortName,
          type: 'Admit Card',
          urgency: 'info',
          message: `Admit card release window: ${formatDateIN(exam.admitCardDate)}.`,
          isSaved,
        });
      }

      if (examDiff !== null && examDiff >= 0 && examDiff <= 14 && reminders.beforeExam) {
        alerts.push({
          id: `${exam.id}-exam`,
          examId: exam.id,
          shortName: exam.shortName,
          type: `Exam in ${examDiff}d`,
          urgency: 'info',
          message: `Examination scheduled on ${formatDateIN(exam.examDate)}.`,
          isSaved,
        });
      }
    });

    return alerts.sort((a, b) => Number(b.isSaved) - Number(a.isSaved));
  }, [exams, userRecords, reminders, now]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white flex items-center gap-2">
          <Bell className="w-7 h-7 text-blue-600" />
          Deadline & Exam Reminders
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure local browser notifications and view live deadline alerts.
        </p>
      </div>

      {/* Honest Browser Notification Notice */}
      <div className="rounded-2xl p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-900 dark:text-blue-200 space-y-1">
          <div className="font-bold">How Browser Reminders Work</div>
          <p>
            Browser notifications require your permission and work while ExamTrack India is open or active in your
            browser. Email and SMS alerts are <strong>not</strong> enabled because no external email/SMS backend is
            configured in this local app.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preferences */}
        <section className="glass-card p-5 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">Reminder Rules</h2>

          <div className="space-y-2.5 text-xs">
            {(
              [
                ['days7Before', '7 days before application deadline'],
                ['days3Before', '3 days before application deadline'],
                ['day1Before', '1 day before application deadline'],
                ['onLastDay', 'On the last application day'],
                ['beforeExam', 'Before examination (within 14 days)'],
                ['onAdmitCard', 'When admit cards become available'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
                <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  checked={reminders[key]}
                  onChange={(e) => setReminders({ ...reminders, [key]: e.target.checked })}
                  className="w-4 h-4 accent-blue-600"
                />
              </label>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Browser Permission: <span className="font-bold uppercase">{permStatus}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={requestBrowserPermission}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Enable Browser Alerts
              </button>
              <button
                type="button"
                onClick={sendTestNotification}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Send Test Alert
              </button>
            </div>
            {testMsg && <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{testMsg}</div>}
          </div>
        </section>

        {/* Live Triggered Alerts */}
        <section className="lg:col-span-2 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-500" />
              Active Alerts ({activeAlerts.length})
            </h2>
          </div>

          {activeAlerts.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              No urgent reminders triggered right now based on your active rules.
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  onClick={() => navigate('detail', { examId: alert.examId })}
                  className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between gap-3 ${
                    alert.urgency === 'high'
                      ? 'bg-rose-50/70 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800'
                      : alert.urgency === 'medium'
                      ? 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800'
                      : 'bg-slate-50 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/80">
                        {alert.type}
                      </span>
                      {alert.isSaved && (
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">★ In My Exams</span>
                      )}
                    </div>
                    <div className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                      {alert.shortName}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">{alert.message}</div>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">View →</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
