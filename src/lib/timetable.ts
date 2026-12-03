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

export type TimetableImportResult = {
  entries: TimetableEntry[];
  format: 'ics' | 'csv' | 'json' | 'text';
  collapsedDuplicates: number;
  skippedSunday: number;
  warnings: string[];
};

function normTitle(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

function unescapeIcs(s: string): string {
  return s.replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
}

function unfoldIcsLines(raw: string): string[] {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const out: string[] = [];
  for (const line of lines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && out.length > 0) {
      out[out.length - 1] += line.slice(1);
    } else {
      out.push(line);
    }
  }
  return out;
}

const DAY_TOKEN_MAP: Record<string, TimetableEntry['day'] | 6> = {
  mo: 0, mon: 0, montag: 0, monday: 0,
  di: 1, die: 1, dienstag: 1, tu: 1, tue: 1, tues: 1, tuesday: 1,
  mi: 2, mit: 2, mittwoch: 2, we: 2, wed: 2, wednesday: 2,
  do: 3, don: 3, donnerstag: 3, th: 3, thu: 3, thur: 3, thursday: 3,
  fr: 4, fre: 4, freitag: 4, fri: 4, friday: 4,
  sa: 5, sam: 5, samstag: 5, sat: 5, saturday: 5,
  so: 6, son: 6, sonntag: 6, su: 6, sun: 6, sunday: 6,
};

/** Parses German/English weekday names or abbreviations into 0..5 (Mo..Sa) or 6 (So). */
export function parseDayToken(tok: string): TimetableEntry['day'] | 6 | null {
  const clean = tok.trim().toLowerCase().replace(/[.:,;()]/g, '');
  if (!clean) return null;
  if (clean in DAY_TOKEN_MAP) return DAY_TOKEN_MAP[clean];
  return null;
}

const KIND_SUFFIX_RE = /\s*\((vorlesung|übung|uebung|praktikum\s*\/?\s*labor|praktikum|labor|seminar|sonstiges|lecture|exercise|tutorial|lab)\)\s*$/i;

/** Strips explicit Merkora kind suffixes and infers the TimetableKind from title/extra text. */
export function inferTimetableKind(title: string, extra = ''): { cleanTitle: string; kind: TimetableKind } {
  const trimmed = title.trim();
  const cleanTitle = trimmed.replace(KIND_SUFFIX_RE, '').trim() || trimmed;
  const hay = `${trimmed} ${extra}`.toLowerCase();
  let kind: TimetableKind = 'lecture';
  if (/praktikum|labor|\blab\b/.test(hay)) kind = 'lab';
  else if (/übung|uebung|tutorial|tutorium|\bue\b|\büb\b|exercise/.test(hay)) kind = 'exercise';
  else if (/seminar|\bsem\b/.test(hay)) kind = 'seminar';
  else if (/sonstiges|other/.test(hay) && !/vorlesung|lecture/.test(hay)) kind = 'other';
  else if (/vorlesung|lecture|\bvl\b/.test(hay)) kind = 'lecture';
  return { cleanTitle, kind };
}

function parseExplicitKind(raw: string): TimetableKind | null {
  const low = raw.trim().toLowerCase();
  if (!low) return null;
  if (/praktikum|labor|\blab\b/.test(low)) return 'lab';
  if (/übung|uebung|tutorial|tutorium|exercise|\bue\b|\büb\b/.test(low)) return 'exercise';
  if (/seminar|\bsem\b/.test(low)) return 'seminar';
  if (/vorlesung|lecture|\bvl\b/.test(low)) return 'lecture';
  if (/sonstiges|other/.test(low)) return 'other';
  return null;
}

function hashTitleColor(title: string): number {
  const s = normTitle(title);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return (h % 6) + 1;
}

/** Assigns deterministic theme colors 1..6 per normalized course title. */
export function assignTitleColors(entries: TimetableEntry[]): TimetableEntry[] {
  return entries.map((e) => ({ ...e, color: hashTitleColor(e.title) }));
}

function entryKey(e: Pick<TimetableEntry, 'day' | 'startMin' | 'endMin' | 'title'>): string {
  return `${e.day}|${e.startMin}|${e.endMin}|${normTitle(e.title)}`;
}

/** Deduplicates recurring identical weekly slots, preserving the entry with richer metadata. */
export function dedupeTimetableEntries(list: TimetableEntry[]): { entries: TimetableEntry[]; collapsed: number } {
  const byKey = new Map<string, TimetableEntry>();
  let collapsed = 0;
  for (const e of list) {
    const k = entryKey(e);
    const prev = byKey.get(k);
    if (!prev) {
      byKey.set(k, e);
    } else {
      collapsed++;
      const prevScore = (prev.room ? 1 : 0) + (prev.lecturer ? 1 : 0) + (prev.courseId ? 1 : 0);
      const nextScore = (e.room ? 1 : 0) + (e.lecturer ? 1 : 0) + (e.courseId ? 1 : 0);
      if (nextScore > prevScore) byKey.set(k, { ...e, id: prev.id });
    }
  }
  return {
    entries: [...byKey.values()].sort((a, b) => a.day - b.day || a.startMin - b.startMin),
    collapsed,
  };
}

/** Auto-links timetable entries to existing Merkora courses by title similarity (min 3 chars, longest match wins). */
export function matchCoursesToTimetable(
  entries: TimetableEntry[],
  courses: { id: string; name: string }[],
): TimetableEntry[] {
  const sortedCourses = [...courses]
    .map((c) => ({ id: c.id, norm: normTitle(c.name) }))
    .filter((c) => c.norm.length >= 3)
    .sort((a, b) => b.norm.length - a.norm.length);
  if (!sortedCourses.length) return entries;
  return entries.map((e) => {
    if (e.courseId) return e;
    const t = normTitle(e.title);
    const hit = sortedCourses.find((c) => t.includes(c.norm) || c.norm.includes(t));
    return hit ? { ...e, courseId: hit.id } : e;
  });
}

function makeTtId(idx: number, now: number): string {
  return `tt_imp_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
}

function parseIcsDateTime(val: string): { day: TimetableEntry['day'] | 6; minOfDay: number } | null {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(?:\d{2})?(Z)?$/i.exec(val.trim());
  if (!m) return null;
  const yr = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const da = Number(m[3]);
  const hh = Number(m[4]);
  const mm = Number(m[5]);
  const isUtc = !!m[6];
  const dt = isUtc ? new Date(Date.UTC(yr, mo, da, hh, mm)) : new Date(yr, mo, da, hh, mm);
  if (Number.isNaN(dt.getTime())) return null;
  const jsDay = dt.getDay();
  const day: TimetableEntry['day'] | 6 = jsDay === 0 ? 6 : ((jsDay - 1) as TimetableEntry['day']);
  const minOfDay = dt.getHours() * 60 + dt.getMinutes();
  return { day, minOfDay };
}

function parseIsoDurationMin(val: string): number | null {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/i.exec(val.trim());
  if (!m) return null;
  const mins = Number(m[2] || 0) * 60 + Number(m[3] || 0);
  return mins > 0 ? mins : null;
}

const BYDAY_MAP: Record<string, TimetableEntry['day'] | 6> = {
  MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6,
};

/** Parses RFC-5545 `.ics` calendar exports into deduplicated weekly timetable entries. */
export function parseTimetableIcs(raw: string, now = Date.now()): TimetableImportResult {
  const lines = unfoldIcsLines(raw);
  const collected: TimetableEntry[] = [];
  const warnings: string[] = [];
  let skippedSunday = 0;

  let inEvent = false;
  let props: Record<string, { params: string; value: string }> = {};

  const flushEvent = () => {
    const dtStartProp = props['DTSTART'];
    const summaryProp = props['SUMMARY'];
    if (!dtStartProp || !summaryProp) return;
    if (/VALUE=DATE(?:\b|;)/i.test(dtStartProp.params) || /^\d{8}$/.test(dtStartProp.value.trim())) return;

    const start = parseIcsDateTime(dtStartProp.value);
    if (!start) return;

    const rawSummary = unescapeIcs(summaryProp.value).trim();
    if (!rawSummary) return;

    const dtEndProp = props['DTEND'];
    const endParsed = dtEndProp ? parseIcsDateTime(dtEndProp.value) : null;
    const durMin = props['DURATION'] ? parseIsoDurationMin(props['DURATION'].value) : null;
    let endMin = endParsed ? endParsed.minOfDay : start.minOfDay + (durMin ?? 90);
    if (endMin <= start.minOfDay) endMin = Math.min(23 * 60 + 45, start.minOfDay + (durMin ?? 90));

    const room = props['LOCATION'] ? unescapeIcs(props['LOCATION'].value).trim() || undefined : undefined;
    const desc = props['DESCRIPTION'] ? unescapeIcs(props['DESCRIPTION'].value) : '';
    const lectMatch = /(?:^|\n)\s*(?:Leitung|Dozent(?:in)?|Lecturer|Teacher)\s*:\s*(.+)/i.exec(desc);
    const lecturer = lectMatch ? lectMatch[1].trim() : undefined;

    const { cleanTitle, kind } = inferTimetableKind(rawSummary, desc);

    // Check RRULE BYDAY for multi-day weekly recurrences (e.g. BYDAY=MO,WE)
    const rrule = props['RRULE']?.value ?? '';
    const byDayMatch = /(?:^|;)BYDAY=([A-Z0-9,+-]+)/i.exec(rrule);
    const daysToEmit: (TimetableEntry['day'] | 6)[] = [];
    if (byDayMatch) {
      for (const tok of byDayMatch[1].split(',')) {
        const code = tok.replace(/^[+-]?\d+/, '').toUpperCase();
        if (code in BYDAY_MAP) daysToEmit.push(BYDAY_MAP[code]);
      }
    }
    if (!daysToEmit.length) daysToEmit.push(start.day);

    for (const d of daysToEmit) {
      if (d === 6) {
        skippedSunday++;
        continue;
      }
      collected.push({
        id: makeTtId(collected.length, now),
        day: d,
        startMin: start.minOfDay,
        endMin,
        title: cleanTitle,
        kind,
        ...(room ? { room } : {}),
        ...(lecturer ? { lecturer } : {}),
        updatedAt: now,
      });
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      inEvent = true;
      props = {};
      continue;
    }
    if (trimmed === 'END:VEVENT') {
      if (inEvent) flushEvent();
      inEvent = false;
      props = {};
      continue;
    }
    if (!inEvent) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const left = line.slice(0, colonIdx);
    const value = line.slice(colonIdx + 1);
    const semiIdx = left.indexOf(';');
    const name = (semiIdx >= 0 ? left.slice(0, semiIdx) : left).trim().toUpperCase();
    const params = semiIdx >= 0 ? left.slice(semiIdx + 1) : '';
    props[name] = { params, value };
  }

  if (skippedSunday > 0) warnings.push(`${skippedSunday} Sonntags-Termin(e) übersprungen (Raster deckt Mo–Sa ab).`);
  const { entries: deduped, collapsed } = dedupeTimetableEntries(collected);
  return {
    entries: assignTitleColors(deduped),
    format: 'ics',
    collapsedDuplicates: collapsed,
    skippedSunday,
    warnings,
  };
}

function parseHmFlex(hm: string): number | null {
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(hm.trim());
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh > 23 || mm > 59) return null;
  return hh * 60 + mm;
}

function parseTimeRangeCell(cell: string): { startMin: number; endMin: number } | null {
  const m = /(\d{1,2}[:.]\d{2})\s*(?:-|–|—|bis|to)\s*(\d{1,2}[:.]\d{2})/i.exec(cell.trim());
  if (!m) return null;
  const s = parseHmFlex(m[1]);
  let e = parseHmFlex(m[2]);
  if (s === null || e === null) return null;
  if (e <= s) e = Math.min(23 * 60 + 45, s + 90);
  return { startMin: s, endMin: e };
}

function splitCsvRow(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delim && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

/** Parses `.csv` or `.tsv` tables (with or without headers) into timetable entries. */
export function parseTimetableCsv(raw: string, now = Date.now()): TimetableImportResult {
  const lines = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  const warnings: string[] = [];
  let skippedSunday = 0;
  if (!lines.length) return { entries: [], format: 'csv', collapsedDuplicates: 0, skippedSunday: 0, warnings };

  const sample = lines[0];
  const delim = sample.includes('\t') ? '\t' : sample.includes(';') ? ';' : ',';
  const rows = lines.map((l) => splitCsvRow(l, delim));
  const firstLow = rows[0].map((c) => c.toLowerCase().trim());

  const findCol = (re: RegExp) => firstLow.findIndex((c) => re.test(c));
  const hasHeader =
    firstLow.some((c) => /^(tag|wochentag|day)$/.test(c)) ||
    firstLow.some((c) => /^(titel|fach|veranstaltung|title|course|name|module?)$/.test(c));

  let idxDay = hasHeader ? findCol(/^(tag|wochentag|day|weekday)$/) : -1;
  let idxStart = hasHeader ? findCol(/^(von|start|beginn|from|startzeit)$/) : -1;
  let idxEnd = hasHeader ? findCol(/^(bis|ende|end|to|endzeit)$/) : -1;
  let idxTime = hasHeader ? findCol(/^(zeit|time|uhrzeit|dauer)$/) : -1;
  let idxTitle = hasHeader ? findCol(/^(titel|fach|veranstaltung|title|course|name|module?)$/) : -1;
  const idxKind = hasHeader ? findCol(/^(typ|art|kind|type)$/) : 4;
  const idxRoom = hasHeader ? findCol(/^(raum|room|ort|location|saal)$/) : 5;
  const idxLect = hasHeader ? findCol(/^(dozent|dozentin|leitung|lecturer|teacher)$/) : 6;

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const collected: TimetableEntry[] = [];

  for (const cols of dataRows) {
    if (cols.length < 2) continue;
    let dayVal: TimetableEntry['day'] | 6 | null = null;
    let startMin: number | null = null;
    let endMin: number | null = null;
    let titleVal = '';
    let kindVal = '';
    let roomVal = '';
    let lectVal = '';

    if (hasHeader) {
      dayVal = idxDay >= 0 ? parseDayToken(cols[idxDay] ?? '') : null;
      if (idxTime >= 0 && cols[idxTime]) {
        const range = parseTimeRangeCell(cols[idxTime]);
        if (range) {
          startMin = range.startMin;
          endMin = range.endMin;
        }
      }
      if (startMin === null && idxStart >= 0) startMin = parseHmFlex(cols[idxStart] ?? '');
      if (endMin === null && idxEnd >= 0) endMin = parseHmFlex(cols[idxEnd] ?? '');
      titleVal = idxTitle >= 0 ? (cols[idxTitle] ?? '').trim() : '';
      kindVal = idxKind >= 0 ? (cols[idxKind] ?? '').trim() : '';
      roomVal = idxRoom >= 0 ? (cols[idxRoom] ?? '').trim() : '';
      lectVal = idxLect >= 0 ? (cols[idxLect] ?? '').trim() : '';
    } else {
      // Positional fallback: (Day, TimeRange, Title, ...) OR (Day, Start, End, Title, Kind?, Room?, Lecturer?)
      dayVal = parseDayToken(cols[0] ?? '');
      const rangeCol1 = parseTimeRangeCell(cols[1] ?? '');
      if (rangeCol1) {
        startMin = rangeCol1.startMin;
        endMin = rangeCol1.endMin;
        titleVal = (cols[2] ?? '').trim();
        kindVal = (cols[3] ?? '').trim();
        roomVal = (cols[4] ?? '').trim();
        lectVal = (cols[5] ?? '').trim();
      } else {
        startMin = parseHmFlex(cols[1] ?? '');
        endMin = parseHmFlex(cols[2] ?? '');
        titleVal = (cols[3] ?? '').trim();
        kindVal = (cols[4] ?? '').trim();
        roomVal = (cols[5] ?? '').trim();
        lectVal = (cols[6] ?? '').trim();
      }
    }

    if (dayVal === null || startMin === null || !titleVal) continue;
    if (dayVal === 6) {
      skippedSunday++;
      continue;
    }
    if (endMin === null || endMin <= startMin) endMin = Math.min(23 * 60 + 45, startMin + 90);

    const inferred = inferTimetableKind(titleVal, kindVal);
    const kind = parseExplicitKind(kindVal) ?? inferred.kind;
    collected.push({
      id: makeTtId(collected.length, now),
      day: dayVal,
      startMin,
      endMin,
      title: inferred.cleanTitle,
      kind,
      ...(roomVal ? { room: roomVal } : {}),
      ...(lectVal ? { lecturer: lectVal } : {}),
      updatedAt: now,
    });
  }

  if (skippedSunday > 0) warnings.push(`${skippedSunday} Sonntags-Termin(e) übersprungen.`);
  const { entries: deduped, collapsed } = dedupeTimetableEntries(collected);
  return {
    entries: assignTitleColors(deduped),
    format: 'csv',
    collapsedDuplicates: collapsed,
    skippedSunday,
    warnings,
  };
}

/** Parses pasted timetable text lines or day-grouped lists (e.g. from PDF/portal copy-paste). */
export function parseTimetableText(raw: string, now = Date.now()): TimetableImportResult {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const collected: TimetableEntry[] = [];
  const warnings: string[] = [];
  let skippedSunday = 0;
  let activeDay: TimetableEntry['day'] | 6 | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Standalone day heading like "Montag:" or "Dienstag"
    const onlyDay = parseDayToken(line.replace(/:$/, ''));
    if (onlyDay !== null) {
      activeDay = onlyDay;
      continue;
    }

    const timeMatch = /(\d{1,2}[:.]\d{2})\s*(?:-|–|—|bis|to)\s*(\d{1,2}[:.]\d{2})/i.exec(line);
    if (!timeMatch) continue;
    const startMin = parseHmFlex(timeMatch[1]);
    let endMin = parseHmFlex(timeMatch[2]);
    if (startMin === null || endMin === null) continue;
    if (endMin <= startMin) endMin = Math.min(23 * 60 + 45, startMin + 90);

    const before = line.slice(0, timeMatch.index).trim();
    const after = line.slice(timeMatch.index + timeMatch[0].length).replace(/^[:|\-–·•\s]+/, '').trim();

    let rowDay: TimetableEntry['day'] | 6 | null = null;
    if (before) {
      const words = before.split(/[\s,;:|]+/).filter(Boolean);
      for (const w of words) {
        const d = parseDayToken(w);
        if (d !== null) {
          rowDay = d;
          break;
        }
      }
    }
    if (rowDay === null) rowDay = activeDay;
    if (rowDay === null) continue;
    if (rowDay === 6) {
      skippedSunday++;
      continue;
    }

    // Build remaining text outside day/time tokens
    const beforeClean = before
      .split(/\s+/)
      .filter((w) => parseDayToken(w) === null)
      .join(' ')
      .trim();
    let rest = [after, beforeClean].filter(Boolean).join(' ').trim();
    if (!rest) continue;

    let room: string | undefined;
    // Extract "· Raum XYZ" or ", Raum XYZ" or "Raum: XYZ"
    const raumSep = /(?:[·|,;]\s*|\b)(?:Raum|Room|Ort|Hörsaal)\s*:?\s*([^·|,\n]+?)\s*$/i.exec(rest);
    if (raumSep) {
      room = raumSep[1].trim() || undefined;
      rest = rest.slice(0, raumSep.index).replace(/[·|,;\-\s]+$/, '').trim();
    } else {
      // Trailing parenthetical room code if not a kind keyword like "(Vorlesung)" or "(Übung)"
      const paren = /\(([^()]{2,28})\)\s*$/.exec(rest);
      if (paren && !KIND_SUFFIX_RE.test(rest) && !parseExplicitKind(paren[1])) {
        room = paren[1].trim() || undefined;
        rest = rest.slice(0, paren.index).trim();
      }
    }

    if (!rest) continue;
    const { cleanTitle, kind } = inferTimetableKind(rest);
    collected.push({
      id: makeTtId(collected.length, now),
      day: rowDay,
      startMin,
      endMin,
      title: cleanTitle,
      kind,
      ...(room ? { room } : {}),
      updatedAt: now,
    });
  }

  if (skippedSunday > 0) warnings.push(`${skippedSunday} Sonntags-Termin(e) übersprungen.`);
  const { entries: deduped, collapsed } = dedupeTimetableEntries(collected);
  return {
    entries: assignTitleColors(deduped),
    format: 'text',
    collapsedDuplicates: collapsed,
    skippedSunday,
    warnings,
  };
}

/** Parses JSON array or `{ timetable / entries }` object into timetable entries. */
export function parseTimetableJson(raw: string, now = Date.now()): TimetableImportResult {
  const warnings: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { entries: [], format: 'json', collapsedDuplicates: 0, skippedSunday: 0, warnings: ['Ungültiges JSON-Format.'] };
  }
  const arr = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object'
      ? ((parsed as { timetable?: unknown; entries?: unknown }).timetable ?? (parsed as { entries?: unknown }).entries)
      : null;
  if (!Array.isArray(arr)) {
    return { entries: [], format: 'json', collapsedDuplicates: 0, skippedSunday: 0, warnings: ['JSON enthält keine Termin-Liste.'] };
  }
  const collected: TimetableEntry[] = [];
  let skippedSunday = 0;

  for (const item of arr) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawDay = obj.day ?? obj.weekday ?? obj.tag;
    let dayVal: TimetableEntry['day'] | 6 | null = null;
    if (typeof rawDay === 'number' && Number.isInteger(rawDay)) {
      if (rawDay >= 0 && rawDay <= 5) dayVal = rawDay as TimetableEntry['day'];
      else if (rawDay === 6) dayVal = 6;
    } else if (typeof rawDay === 'string') {
      dayVal = parseDayToken(rawDay);
    }
    const rawStart = obj.startMin ?? obj.start ?? obj.von;
    const rawEnd = obj.endMin ?? obj.end ?? obj.bis;
    const startMin = typeof rawStart === 'number' ? rawStart : typeof rawStart === 'string' ? parseHmFlex(rawStart) : null;
    let endMin = typeof rawEnd === 'number' ? rawEnd : typeof rawEnd === 'string' ? parseHmFlex(rawEnd) : null;
    const rawTitle = String(obj.title ?? obj.titel ?? obj.name ?? '').trim();
    if (dayVal === null || startMin === null || !rawTitle) continue;
    if (dayVal === 6) {
      skippedSunday++;
      continue;
    }
    if (endMin === null || endMin <= startMin) endMin = Math.min(23 * 60 + 45, startMin + 90);
    const kindHint = typeof obj.kind === 'string' ? obj.kind : '';
    const inferred = inferTimetableKind(rawTitle, kindHint);
    const kind = parseExplicitKind(kindHint) ?? inferred.kind;
    const room = typeof obj.room === 'string' && obj.room.trim() ? obj.room.trim() : undefined;
    const lecturer = typeof obj.lecturer === 'string' && obj.lecturer.trim() ? obj.lecturer.trim() : undefined;
    collected.push({
      id: makeTtId(collected.length, now),
      day: dayVal,
      startMin: Math.max(0, Math.min(23 * 60 + 59, Math.round(startMin))),
      endMin: Math.max(0, Math.min(23 * 60 + 59, Math.round(endMin))),
      title: inferred.cleanTitle,
      kind,
      ...(room ? { room } : {}),
      ...(lecturer ? { lecturer } : {}),
      ...(typeof obj.courseId === 'string' && obj.courseId ? { courseId: obj.courseId } : {}),
      updatedAt: now,
    });
  }

  if (skippedSunday > 0) warnings.push(`${skippedSunday} Sonntags-Termin(e) übersprungen.`);
  const { entries: deduped, collapsed } = dedupeTimetableEntries(collected);
  return {
    entries: assignTitleColors(deduped),
    format: 'json',
    collapsedDuplicates: collapsed,
    skippedSunday,
    warnings,
  };
}

/** Auto-detects format (`.ics`, JSON, CSV/TSV, or free text) and parses into weekly timetable entries. */
export function parseTimetableImport(raw: string, fileName = '', now = Date.now()): TimetableImportResult {
  const trimmed = raw.trim();
  const ext = fileName.toLowerCase();
  if (!trimmed) return { entries: [], format: 'text', collapsedDuplicates: 0, skippedSunday: 0, warnings: [] };

  if (ext.endsWith('.ics') || /BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(trimmed)) {
    return parseTimetableIcs(raw, now);
  }
  if (ext.endsWith('.json') || ((trimmed.startsWith('[') || trimmed.startsWith('{')) && /"title"|"startMin"|"timetable"/i.test(trimmed))) {
    return parseTimetableJson(raw, now);
  }
  if (ext.endsWith('.csv') || ext.endsWith('.tsv') || /^[^,\t;\n]+([;\t])[^,\t;\n]+\1/.test(trimmed.split('\n')[0] ?? '')) {
    const csvRes = parseTimetableCsv(raw, now);
    if (csvRes.entries.length > 0 || ext.endsWith('.csv') || ext.endsWith('.tsv')) return csvRes;
  }
  return parseTimetableText(raw, now);
}

/** Combines incoming entries into existing timetable either by merging unique slots or replacing completely. */
export function mergeTimetableEntries(
  existing: TimetableEntry[],
  incoming: TimetableEntry[],
  mode: 'merge' | 'replace',
): { entries: TimetableEntry[]; added: number; skipped: number } {
  if (mode === 'replace') {
    const { entries: deduped } = dedupeTimetableEntries(incoming);
    return { entries: deduped, added: deduped.length, skipped: 0 };
  }
  const seen = new Set(existing.map((e) => entryKey(e)));
  const toAdd: TimetableEntry[] = [];
  let skipped = 0;
  for (const e of incoming) {
    const k = entryKey(e);
    if (seen.has(k)) {
      skipped++;
    } else {
      seen.add(k);
      toAdd.push(e);
    }
  }
  return { entries: [...existing, ...toAdd], added: toAdd.length, skipped };
}
