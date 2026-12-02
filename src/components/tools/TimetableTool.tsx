import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconDownload, IconEdit, IconPlus, IconTrash } from '../Icons';
import { setTimetable, useData } from '../../lib/store';
import {
  DAY_LABELS,
  DAY_SHORT,
  TIMETABLE_KIND_LABEL,
  currentAndNextSlot,
  detectOverlaps,
  fmtMin,
  parseHm,
  timetableToIcs,
  type TimetableEntry,
  type TimetableKind,
} from '../../lib/timetable';
import { notify } from '../../lib/undo';
import { download } from '../../lib/util';

const START_HOUR = 8;
const END_HOUR = 20;
const RANGE_MIN = (END_HOUR - START_HOUR) * 60;

export function TimetableTool() {
  const data = useData();
  const navigate = useNavigate();
  const entries = data.timetable ?? [];
  const courses = data.courses;

  const [showSat, setShowSat] = useState(() => entries.some((e) => e.day === 5));
  const [now, setNow] = useState(() => Date.now());
  const [editing, setEditing] = useState<TimetableEntry | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [day, setDay] = useState<TimetableEntry['day']>(0);
  const [startHm, setStartHm] = useState('08:15');
  const [endHm, setEndHm] = useState('09:45');
  const [kind, setKind] = useState<TimetableKind>('lecture');
  const [room, setRoom] = useState('');
  const [lecturer, setLecturer] = useState('');
  const [courseId, setCourseId] = useState('');
  const [color, setColor] = useState(1);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const openAdd = (presetDay: TimetableEntry['day'] = 0) => {
    setEditing(null);
    setTitle('');
    setDay(presetDay);
    setStartHm('08:15');
    setEndHm('09:45');
    setKind('lecture');
    setRoom('');
    setLecturer('');
    setCourseId(courses[0]?.id ?? '');
    setColor(1);
    setFormOpen(true);
  };

  const openEdit = (e: TimetableEntry) => {
    setEditing(e);
    setTitle(e.title);
    setDay(e.day);
    setStartHm(fmtMin(e.startMin));
    setEndHm(fmtMin(e.endMin));
    setKind(e.kind);
    setRoom(e.room ?? '');
    setLecturer(e.lecturer ?? '');
    setCourseId(e.courseId ?? '');
    setColor(e.color ?? 1);
    setFormOpen(true);
  };

  const saveForm = (ev: React.FormEvent) => {
    ev.preventDefault();
    const sMin = parseHm(startHm);
    let eMin = parseHm(endHm);
    if (eMin <= sMin) eMin = Math.min(23 * 60 + 45, sMin + 45);
    const cleanTitle = title.trim() || courses.find((c) => c.id === courseId)?.name || 'Veranstaltung';
    const item: TimetableEntry = {
      id: editing?.id ?? `tt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      day,
      startMin: sMin,
      endMin: eMin,
      title: cleanTitle,
      kind,
      ...(room.trim() ? { room: room.trim() } : {}),
      ...(lecturer.trim() ? { lecturer: lecturer.trim() } : {}),
      ...(courseId ? { courseId } : {}),
      color,
      updatedAt: Date.now(),
    };
    setTimetable(editing ? entries.map((x) => (x.id === editing.id ? item : x)) : [...entries, item]);
    setFormOpen(false);
    setEditing(null);
    notify(editing ? 'Eintrag aktualisiert.' : 'Termin im Stundenplan gespeichert.');
  };

  const removeEntry = (id: string) => {
    setTimetable(entries.filter((x) => x.id !== id));
    setFormOpen(false);
    setEditing(null);
    notify('Eintrag gelöscht.');
  };

  const live = useMemo(() => currentAndNextSlot(entries, now), [entries, now]);
  const overlaps = useMemo(() => detectOverlaps(entries), [entries]);
  const visibleDays: (0 | 1 | 2 | 3 | 4 | 5)[] = showSat ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4];

  const formatCountdown = (mins: number) => {
    if (mins < 60) return `in ${mins} Min.`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h < 24) return `in ${h} Std.${m ? ` ${m} Min.` : ''}`;
    const d = Math.floor(h / 24);
    return `in ${d} ${d === 1 ? 'Tag' : 'Tagen'}`;
  };

  return (
    <section className="panel tt-tool">
      <div className="panel-head">
        <div>
          <h2>Stundenplan &amp; Semester-Raster</h2>
          <p className="muted small">
            Wochenplan für Vorlesungen, Übungen &amp; Seminare – direkt mit deinen Merkora-Fächern und .ics-Export verknüpft.
          </p>
        </div>
        <div className="row-gap">
          <button type="button" className="btn ghost sm" onClick={() => setShowSat((v) => !v)}>
            {showSat ? 'Ohne Samstag' : '+ Samstag'}
          </button>
          <button
            type="button"
            className="btn outline sm"
            disabled={!entries.length}
            onClick={() => download('merkora-stundenplan.ics', timetableToIcs(entries), 'text/calendar')}
          >
            <IconDownload size={14} /> .ics Export
          </button>
          <button type="button" className="btn outline sm" onClick={() => openAdd(0)}>
            <IconPlus size={14} /> Veranstaltung
          </button>
        </div>
      </div>

      {(live.current || live.next) && (
        <div className="tt-live-bar">
          {live.current && (
            <div className="tt-live-card now">
              <span className="badge">Läuft gerade · noch {live.current.leftMin} Min.</span>
              <b>{live.current.entry.title}</b>
              <small className="muted">
                {fmtMin(live.current.entry.startMin)}–{fmtMin(live.current.entry.endMin)}
                {live.current.entry.room ? ` · Raum ${live.current.entry.room}` : ''}
              </small>
              {live.current.entry.courseId && (
                <button type="button" className="btn ghost xs" onClick={() => navigate('/library')}>
                  Zum Fach →
                </button>
              )}
            </div>
          )}
          {live.next && (
            <div className="tt-live-card">
              <span className="badge soft">Als Nächstes · {formatCountdown(live.next.inMin)}</span>
              <b>{live.next.entry.title}</b>
              <small className="muted">
                {DAY_SHORT[live.next.entry.day]} {fmtMin(live.next.entry.startMin)}–{fmtMin(live.next.entry.endMin)}
                {live.next.entry.room ? ` · Raum ${live.next.entry.room}` : ''}
              </small>
              {live.next.entry.courseId && (
                <button type="button" className="btn ghost xs" onClick={() => navigate('/library')}>
                  Material / Karten →
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {overlaps.pairs.length > 0 && (
        <div className="form-error" style={{ marginBottom: 12 }}>
          Zeitkonflikt erkannt: {overlaps.pairs[0][0].title} &amp; {overlaps.pairs[0][1].title} am {DAY_LABELS[overlaps.pairs[0][0].day]} überschneiden sich.
        </div>
      )}

      {formOpen && (
        <form className="tt-form panel" onSubmit={saveForm}>
          <div className="panel-head">
            <h3>{editing ? 'Veranstaltung bearbeiten' : 'Neue Veranstaltung'}</h3>
            <div className="row-gap">
              {editing && (
                <button type="button" className="btn ghost sm" onClick={() => removeEntry(editing.id)}>
                  <IconTrash size={14} /> Löschen
                </button>
              )}
              <button type="button" className="btn ghost sm" onClick={() => setFormOpen(false)}>
                Abbrechen
              </button>
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label className="field-label" htmlFor="tt-title">Titel</label>
              <input id="tt-title" className="input" placeholder="z. B. Lineare Algebra I" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="tt-kind">Typ</label>
              <select id="tt-kind" className="input" value={kind} onChange={(e) => setKind(e.target.value as TimetableKind)}>
                {(Object.keys(TIMETABLE_KIND_LABEL) as TimetableKind[]).map((k) => (
                  <option key={k} value={k}>{TIMETABLE_KIND_LABEL[k]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="tt-day">Wochentag</label>
              <select id="tt-day" className="input" value={day} onChange={(e) => setDay(Number(e.target.value) as TimetableEntry['day'])}>
                {DAY_LABELS.map((lbl, idx) => (
                  <option key={lbl} value={idx}>{lbl}</option>
                ))}
              </select>
            </div>
            <div className="row-gap">
              <div className="grow">
                <label className="field-label" htmlFor="tt-start">Von</label>
                <input id="tt-start" type="time" className="input" value={startHm} onChange={(e) => setStartHm(e.target.value)} />
              </div>
              <div className="grow">
                <label className="field-label" htmlFor="tt-end">Bis</label>
                <input id="tt-end" type="time" className="input" value={endHm} onChange={(e) => setEndHm(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="tt-room">Raum / Link</label>
              <input id="tt-room" className="input" placeholder="z. B. HG E 3" value={room} onChange={(e) => setRoom(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="tt-lecturer">Dozent/in (optional)</label>
              <input id="tt-lecturer" className="input" placeholder="z. B. Prof. Keller" value={lecturer} onChange={(e) => setLecturer(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="tt-course">Merkora-Fach verknüpfen</label>
              <select id="tt-course" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                <option value="">Kein Fach</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Farbe</label>
              <div className="row-gap">
                {[1, 2, 3, 4, 5, 6].map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Farbe ${c}`}
                    className={`tt-color-dot nav-c${c}${color === c ? ' on' : ''}`}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="submit" className="btn primary sm">Speichern</button>
          </div>
        </form>
      )}

      {entries.length === 0 ? (
        <div className="empty-box" style={{ marginTop: 12 }}>
          <p className="muted">Noch keine Veranstaltungen eingetragen. Lege deinen ersten Termin an – er synchronisiert automatisch zwischen Geräten.</p>
          <button type="button" className="btn outline sm" onClick={() => openAdd(0)}>
            <IconPlus size={14} /> Erste Vorlesung anlegen
          </button>
        </div>
      ) : (
        <div className="tt-scroll">
          <div className="tt-grid" style={{ gridTemplateColumns: `54px repeat(${visibleDays.length}, minmax(120px, 1fr))` }}>
            <div className="tt-corner" />
            {visibleDays.map((dIdx) => (
              <div key={dIdx} className="tt-day-head">
                <b>{DAY_LABELS[dIdx]}</b>
                <button type="button" className="icon-btn" title={`${DAY_LABELS[dIdx]} ergänzen`} onClick={() => openAdd(dIdx)}>
                  <IconPlus size={13} />
                </button>
              </div>
            ))}

            <div className="tt-hours">
              {Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => (
                <div key={i} className="tt-hour-label">
                  {String(START_HOUR + i).padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {visibleDays.map((dIdx) => {
              const dayItems = entries.filter((e) => e.day === dIdx).sort((a, b) => a.startMin - b.startMin);
              return (
                <div key={dIdx} className="tt-day-col">
                  {dayItems.map((e) => {
                    const topPct = Math.max(0, Math.min(96, ((e.startMin - START_HOUR * 60) / RANGE_MIN) * 100));
                    const heightPct = Math.max(6, Math.min(100 - topPct, ((e.endMin - e.startMin) / RANGE_MIN) * 100));
                    const clash = overlaps.ids.has(e.id);
                    const linkedCourse = e.courseId ? courses.find((c) => c.id === e.courseId) : undefined;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        className={`tt-block nav-c${e.color ?? 1}${clash ? ' clash' : ''}`}
                        style={{ top: `${topPct}%`, height: `${heightPct}%` }}
                        onClick={() => openEdit(e)}
                        title={`${e.title} (${fmtMin(e.startMin)}–${fmtMin(e.endMin)})`}
                      >
                        <div className="tt-block-top">
                          <span className="tt-block-time">{fmtMin(e.startMin)}–{fmtMin(e.endMin)}</span>
                          <IconEdit size={11} />
                        </div>
                        <b className="tt-block-title">{e.title}</b>
                        <span className="tt-block-meta">
                          {TIMETABLE_KIND_LABEL[e.kind]}
                          {e.room ? ` · ${e.room}` : ''}
                          {linkedCourse ? ` · ${linkedCourse.name}` : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
