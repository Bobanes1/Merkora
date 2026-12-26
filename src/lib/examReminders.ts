/** Reminds of exams when the app starts: 14, 7, 3, 1 days before and on the exam day (once per day). */
import { daysUntil, upcomingExams } from './exams';
import { pushToast } from './jobs';
import { getState } from './store';
import { dayKey } from './util';
import { notify } from './desktop';

const REMINDER_DAYS = new Set([14, 7, 3, 1, 0]);

export function checkExamReminders(now = Date.now()) {
  for (const e of upcomingExams(getState().data, now)) {
    const n = daysUntil(e, now);
    if (!REMINDER_DAYS.has(n)) continue;
    const key = `merkora.examReminder.${e.id}.${dayKey(now)}`;
    try {
      if (localStorage.getItem(key)) continue;
      localStorage.setItem(key, '1');
    } catch {
      /* storage blocked: remind anyway */
    }
    const when =
      n === 0
        ? 'heute'
        : n === 1
          ? 'morgen'
          : n === 3
            ? 'in 3 Tagen'
            : n === 7
              ? 'in einer Woche'
              : 'in zwei Wochen';
    const text = `Prüfung „${e.title}“ ist ${when}${e.time ? ` um ${e.time} Uhr` : ''}.`;
    pushToast({
      text,
      ok: true,
      to: `/planner?tab=calendar&exam=${encodeURIComponent(e.id)}`,
      toLabel: 'Zu den Prüfungen',
      sticky: true,
    });
    if (document.visibilityState === 'hidden' || !document.hasFocus()) void notify('Merkora – Prüfung', text);
  }
}

let started = false;
export function startExamReminders() {
  if (started) return;
  started = true;
  setTimeout(() => checkExamReminders(), 3000);
  setInterval(() => checkExamReminders(), 60 * 60 * 1000);
}
