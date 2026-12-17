/**
 * Pure RFC 5545 .ics (iCalendar) parser for importing university timetables,
 * Moodle deadlines, Google/Apple calendar exports and exams into Merkora.
 * Pure & Node-safe (tested in scripts/test-srs.mts).
 */
import { addDaysYmd } from './planner';
import { dayKey } from './util';

export type ImportedCalItem = {
  uid: string;
  title: string;
  date: string; // YYYY-MM-DD
  startMin: number; // 0..1439
  endMin: number; // 0..1439
  allDay: boolean;
  location?: string;
  description?: string;
  suggestedType: 'event' | 'exam';
  seriesId?: string;
};

const EXAM_RE = /\b(klausur|pr[üu]fung|exam|examen|testat|kolloquium|zwischenpr[üu]fung|abschlusspr[üu]fung|midterm|final\s+exam)\b/i;

export function looksLikeExam(title: string, description = ''): boolean {
  return EXAM_RE.test(`${title} ${description}`);
}

export function unescapeIcsText(raw: string): string {
  return raw
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function unfoldIcsLines(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawLines = normalized.split('\n');
  const out: string[] = [];
  for (const line of rawLines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && out.length > 0) {
      out[out.length - 1] += line.slice(1);
    } else if (line.length > 0) {
      out.push(line);
    }
  }
  return out;
}

type ParsedDt = { date: string; minutes: number; allDay: boolean };

function parseIcsDate(value: string, params: string): ParsedDt | null {
  const v = value.trim();
  const isDateOnly = /VALUE=DATE\b/i.test(params) || /^\d{8}$/.test(v);
  const mDate = /^(\d{4})(\d{2})(\d{2})$/.exec(v);
  if (isDateOnly && mDate) {
    return { date: `${mDate[1]}-${mDate[2]}-${mDate[3]}`, minutes: 0, allDay: true };
  }
  const mDt = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/i.exec(v);
  if (!mDt) return null;
  const y = Number(mDt[1]);
  const mo = Number(mDt[2]);
  const d = Number(mDt[3]);
  const hh = Number(mDt[4]);
  const mm = Number(mDt[5]);
  const isUtc = Boolean(mDt[7]);
  if (isUtc) {
    const dt = new Date(Date.UTC(y, mo - 1, d, hh, mm, 0));
    return {
      date: dayKey(dt.getTime()),
      minutes: dt.getHours() * 60 + dt.getMinutes(),
      allDay: false,
    };
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${y}-${pad(mo)}-${pad(d)}`,
    minutes: Math.min(23 * 60 + 59, Math.max(0, hh * 60 + mm)),
    allDay: false,
  };
}

function parseRrule(rrule: string): { freq?: string; interval: number; count?: number; untilDate?: string } {
  const parts = rrule.split(';');
  let freq: string | undefined;
  let interval = 1;
  let count: number | undefined;
  let untilDate: string | undefined;
  for (const part of parts) {
    const [k, val] = part.split('=');
    if (!k || !val) continue;
    const key = k.trim().toUpperCase();
    const v = val.trim().toUpperCase();
    if (key === 'FREQ') freq = v;
    else if (key === 'INTERVAL') {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 1) interval = Math.min(12, Math.floor(n));
    } else if (key === 'COUNT') {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 1) count = Math.min(26, Math.floor(n));
    } else if (key === 'UNTIL') {
      const parsed = parseIcsDate(v, '');
      if (parsed) untilDate = parsed.date;
    }
  }
  return { freq, interval, count, untilDate };
}

/** Parses raw `.ics` text into importable calendar items (with safe RRULE weekly expansion). */
export function parseIcsText(raw: string, maxInstancesPerRule = 16): ImportedCalItem[] {
  const lines = unfoldIcsLines(raw);
  const items: ImportedCalItem[] = [];
  let inEvent = false;
  let ev: Record<string, { value: string; params: string }> = {};

  const flushEvent = () => {
    const summaryRaw = ev.SUMMARY?.value;
    const dtStartRaw = ev.DTSTART;
    if (!summaryRaw || !dtStartRaw) return;
    const start = parseIcsDate(dtStartRaw.value, dtStartRaw.params);
    if (!start) return;
    const end = ev.DTEND ? parseIcsDate(ev.DTEND.value, ev.DTEND.params) : null;
    const title = unescapeIcsText(summaryRaw);
    if (!title) return;
    const location = ev.LOCATION?.value ? unescapeIcsText(ev.LOCATION.value) : undefined;
    const description = ev.DESCRIPTION?.value ? unescapeIcsText(ev.DESCRIPTION.value) : undefined;
    const baseUid = (ev.UID?.value ?? `${title}-${start.date}-${start.minutes}`).trim();
    const startMin = start.allDay ? 0 : start.minutes;
    let endMin = start.allDay ? 23 * 60 + 59 : Math.min(23 * 60 + 59, startMin + 60);
    if (!start.allDay && end && !end.allDay && end.minutes > startMin) {
      endMin = end.minutes;
    }
    const suggestedType: 'event' | 'exam' = looksLikeExam(title, description) ? 'exam' : 'event';

    const rruleRaw = ev.RRULE?.value;
    if (rruleRaw) {
      const rule = parseRrule(rruleRaw);
      if (rule.freq === 'WEEKLY') {
        const stepDays = 7 * rule.interval;
        const limit = rule.count ? Math.min(maxInstancesPerRule, rule.count) : maxInstancesPerRule;
        const seriesId = `ics_${baseUid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || items.length}`;
        for (let i = 0; i < limit; i++) {
          const d = addDaysYmd(start.date, i * stepDays);
          if (rule.untilDate && d > rule.untilDate) break;
          items.push({
            uid: `${baseUid}#${i}`,
            title,
            date: d,
            startMin,
            endMin,
            allDay: start.allDay,
            location,
            description,
            suggestedType,
            seriesId,
          });
        }
        return;
      }
    }

    items.push({
      uid: baseUid,
      title,
      date: start.date,
      startMin,
      endMin,
      allDay: start.allDay,
      location,
      description,
      suggestedType,
    });
  };

  for (const line of lines) {
    const upper = line.trim().toUpperCase();
    if (upper === 'BEGIN:VEVENT') {
      inEvent = true;
      ev = {};
      continue;
    }
    if (upper === 'END:VEVENT') {
      if (inEvent) flushEvent();
      inEvent = false;
      ev = {};
      continue;
    }
    if (!inEvent) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const left = line.slice(0, colonIdx);
    const value = line.slice(colonIdx + 1);
    const semiIdx = left.indexOf(';');
    const propName = (semiIdx >= 0 ? left.slice(0, semiIdx) : left).trim().toUpperCase();
    const params = semiIdx >= 0 ? left.slice(semiIdx + 1) : '';
    if (!ev[propName]) {
      ev[propName] = { value, params };
    }
  }

  return items.sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin);
}
