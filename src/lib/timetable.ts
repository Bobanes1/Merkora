/**
 * Weekly timetable & semester schedule data model and pure helpers (Node-safe).
 */

export type TimetableKind = 'lecture' | 'exercise' | 'lab' | 'seminar' | 'other';

export type TimetableEntry = {
  id: string;
  /** 0 = Mo .. 5 = Sa */
  day: 0 | 1 | 2 | 3 | 4 | 5;
  /** Minutes from 00:00 (e.g. 8:15 = 495) */
  startMin: number;
  /** Minutes from 00:00 (e.g. 9:45 = 585) */
  endMin: number;
  title: string;
  kind: TimetableKind;
  room?: string;
  lecturer?: string;
  courseId?: string;
  color?: number;
  updatedAt: number;
};

export const DAY_LABELS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'] as const;
export const DAY_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] as const;

export const TIMETABLE_KIND_LABEL: Record<TimetableKind, string> = {
  lecture: 'Vorlesung',
  exercise: 'Übung',
  lab: 'Praktikum / Labor',
  seminar: 'Seminar',
  other: 'Sonstiges',
};

export function fmtMin(min: number): string {
  const m = Math.max(0, Math.min(23 * 60 + 59, Math.round(min)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function parseHm(hm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hm.trim());
  if (!m) return 8 * 60;
  return Math.max(0, Math.min(23 * 60 + 59, Number(m[1]) * 60 + Number(m[2])));
}

/** Finds currently running slot and next upcoming slot (same day first, then upcoming weekdays). */
export function currentAndNextSlot(
  entries: TimetableEntry[],
  now = Date.now(),
): {
  current: { entry: TimetableEntry; leftMin: number } | null;
  next: { entry: TimetableEntry; inMin: number; dayOffset: number } | null;
} {
  if (!entries.length) return { current: null, next: null };
  const d = new Date(now);
  // JS getDay(): 0=Sun, 1=Mon..6=Sat -> map Mon=0..Sat=5, Sun=6
  const jsDay = d.getDay();
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const nowMin = d.getHours() * 60 + d.getMinutes();

  const sorted = [...entries].sort((a, b) => a.day - b.day || a.startMin - b.startMin);
  const curEntry =
    sorted.find((e) => e.day === todayIdx && e.startMin <= nowMin && nowMin < e.endMin) ?? null;

  let bestNext: { entry: TimetableEntry; inMin: number; dayOffset: number } | null = null;
  for (const e of sorted) {
    let offset = (e.day - todayIdx + 7) % 7;
    let deltaMin = offset * 1440 + (e.startMin - nowMin);
    if (offset === 0 && e.startMin <= nowMin) {
      offset = 7;
      deltaMin = 7 * 1440 + (e.startMin - nowMin);
    }
    if (!bestNext || deltaMin < bestNext.inMin) {
      bestNext = { entry: e, inMin: deltaMin, dayOffset: offset };
    }
  }

  return {
    current: curEntry ? { entry: curEntry, leftMin: Math.max(1, curEntry.endMin - nowMin) } : null,
    next: bestNext,
  };
}

/** Detects overlapping time blocks on the same weekday; returns overlapping entry IDs and pairs. */
export function detectOverlaps(entries: TimetableEntry[]): {
  ids: Set<string>;
  pairs: [TimetableEntry, TimetableEntry][];
} {
  const ids = new Set<string>();
  const pairs: [TimetableEntry, TimetableEntry][] = [];
  const byDay = new Map<number, TimetableEntry[]>();
  for (const e of entries) {
    const arr = byDay.get(e.day) ?? [];
    arr.push(e);
    byDay.set(e.day, arr);
  }
  for (const list of byDay.values()) {
    list.sort((a, b) => a.startMin - b.startMin);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (list[j].startMin < list[i].endMin && list[i].startMin < list[j].endMin) {
          ids.add(list[i].id);
          ids.add(list[j].id);
          pairs.push([list[i], list[j]]);
        }
      }
    }
  }
  return { ids, pairs };
}

const icsEsc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** Exports all timetable entries as recurring weekly RFC-5545 `.ics` events. */
export function timetableToIcs(entries: TimetableEntry[], startDateYmd?: string, weeks = 14): string {
  const base = startDateYmd ? new Date(`${startDateYmd}T08:00:00`) : new Date();
  const baseJsDay = base.getDay();
  const baseMonOffset = baseJsDay === 0 ? 1 : 1 - baseJsDay;
  const monday = new Date(base.getFullYear(), base.getMonth(), base.getDate() + baseMonOffset);

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Merkora//Stundenplan//DE',
    'CALSCALE:GREGORIAN',
  ];

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const fmtLocal = (dt: Date, minOfDay: number) => {
    const hh = Math.floor(minOfDay / 60);
    const mm = minOfDay % 60;
    return `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(hh)}${pad2(mm)}00`;
  };

  for (const e of entries) {
    const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + e.day);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${e.id}@merkora.app`);
    lines.push(`DTSTART:${fmtLocal(dt, e.startMin)}`);
    lines.push(`DTEND:${fmtLocal(dt, e.endMin)}`);
    lines.push(`RRULE:FREQ=WEEKLY;COUNT=${Math.max(1, weeks)}`);
    lines.push(`SUMMARY:${icsEsc(`${e.title} (${TIMETABLE_KIND_LABEL[e.kind]})`)}`);
    if (e.room) lines.push(`LOCATION:${icsEsc(e.room)}`);
    if (e.lecturer) lines.push(`DESCRIPTION:${icsEsc(`Leitung: ${e.lecturer}`)}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
