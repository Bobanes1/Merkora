import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  autoScheduleWeek,
  clampMinute,
  findFreeSlots,
  resolveBlockDefaultDuration,
  shiftWeekYmd,
  STUDY_BLOCK_KIND_COLOR,
  STUDY_BLOCK_KIND_LABEL,
  weekDates,
  weekDayIndexFromYmd,
  weekRangeLabel,
  type StudyBlock,
  type StudyBlockKind,
} from '../../lib/planner';
import { DAY_SHORT, TIMETABLE_KIND_LABEL, fmtMin, parseHm, type TimetableEntry } from '../../lib/timetable';
import {
  addStudyBlock,
  clearAutoStudyBlocks,
  deckUrl,
  deleteStudyBlock,
  setStudyBlocks,
  toggleStudyBlockDone,
  updateStudyBlock,
  useData,
} from '../../lib/store';
import { useHomeworkDocs } from '../../lib/useHomework';
import { pomodoro } from '../../lib/pomodoro';
import { notify, undoable, undoableAction } from '../../lib/undo';
import { dayKey } from '../../lib/util';
import { useT } from '../../lib/i18n';
import {
  IconCalendar,
  IconCheck,
  IconChevron,
  IconClock,
  IconEdit,
  IconPlay,
  IconPlus,
  IconSparkle,
  IconTrash,
} from '../Icons';
import { Modal } from '../Modal';
import { DatePicker } from '../DatePicker';
import { TimePicker } from '../TimePicker';
import { TimetableTool } from '../tools/TimetableTool';

const GRID_START = 7 * 60; // 07:00
const GRID_END = 22 * 60; // 22:00
const HOUR_PX = 48;
const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i);

function blockTopPx(min: number): number {
  return ((Math.max(GRID_START, Math.min(GRID_END, min)) - GRID_START) / 60) * HOUR_PX;
}

function blockHeightPx(startMin: number, endMin: number): number {
  const s = Math.max(GRID_START, Math.min(GRID_END, startMin));
  const e = Math.max(s + 15, Math.min(GRID_END, endMin));
  return Math.max(24, ((e - s) / 60) * HOUR_PX);
}

export function WeekPlannerTab() {
  const data = useData();
  const navigate = useNavigate();
  const { locale } = useT();
  const { docs: hwDocs } = useHomeworkDocs();

  const [now, setNow] = useState(() => Date.now());
  const today = dayKey(now);
  const [anchorYmd, setAnchorYmd] = useState(() => today);
  const [showWeekend, setShowWeekend] = useState(() =>
    (data.timetable ?? []).some((e) => e.day === 5) ||
    (data.studyBlocks ?? []).some((b) => weekDayIndexFromYmd(b.date) >= 5),
  );
  const [timetableOpen, setTimetableOpen] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<StudyBlock | null>(null);
  const [blockSound, setBlockSound] = useState(() => !!data.settings.pomodoroAutoSound);
  const [dragBlockId, setDragBlockId] = useState<string | null>(null);
  const [dropDay, setDropDay] = useState<string | null>(null);

  // Add/Edit StudyBlock modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bTitle, setBTitle] = useState('');
  const [bDate, setBDate] = useState(today);
  const [bStart, setBStart] = useState('14:00');
  const [bEnd, setBEnd] = useState('14:45');
  const [bKind, setBKind] = useState<StudyBlockKind>('custom');
  const [bCourseId, setBCourseId] = useState('');
  const [bDeckId, setBDeckId] = useState('');
  const [bSkillId, setBSkillId] = useState('');
  const [bExamId, setBExamId] = useState('');
  const [bNote, setBNote] = useState('');

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const dates = useMemo(() => weekDates(anchorYmd), [anchorYmd]);
  const visibleDates = useMemo(() => (showWeekend ? dates : dates.slice(0, 5)), [dates, showWeekend]);
  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const activeSkills = useMemo(() => (data.skills ?? []).filter((s) => s.status === 'active'), [data.skills]);
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c])), [data.courses]);

  const timetable = data.timetable ?? [];
  const weekBlocks = useMemo(() => {
    const set = new Set(visibleDates);
    return (data.studyBlocks ?? []).filter((b) => set.has(b.date));
  }, [data.studyBlocks, visibleDates]);
  const autoCountInWeek = useMemo(() => weekBlocks.filter((b) => b.auto).length, [weekBlocks]);

  const openCreate = (presetDate = today, presetStartMin?: number) => {
    setEditingId(null);
    setBTitle('');
    setBDate(presetDate);
    const s = presetStartMin ?? 14 * 60;
    const e = Math.min(GRID_END, s + 45);
    setBStart(fmtMin(s));
    setBEnd(fmtMin(e));
    setBKind('custom');
    setBCourseId('');
    setBDeckId('');
    setBSkillId('');
    setBExamId('');
    setBNote('');
    setFormOpen(true);
  };

  const openEdit = (b: StudyBlock) => {
    setSelectedBlock(null);
    setEditingId(b.id);
    setBTitle(b.title);
    setBDate(b.date);
    setBStart(fmtMin(b.startMin));
    setBEnd(fmtMin(b.endMin));
    setBKind(b.kind);
    setBCourseId(b.courseId ?? '');
    setBDeckId(b.deckId ?? '');
    setBSkillId(b.skillId ?? '');
    setBExamId(b.examId ?? '');
    setBNote(b.note ?? '');
    setFormOpen(true);
  };

  const saveBlock = () => {
    const startMin = clampMinute(parseHm(bStart));
    const endRaw = clampMinute(parseHm(bEnd));
    const endMin = Math.max(startMin + 15, endRaw);
    const title = bTitle.trim() || STUDY_BLOCK_KIND_LABEL[bKind];
    const pickedColor = (bCourseId ? courseMap.get(bCourseId)?.color : undefined) ?? STUDY_BLOCK_KIND_COLOR[bKind];

    if (editingId) {
      updateStudyBlock(editingId, {
        title,
        date: bDate,
        startMin,
        endMin,
        kind: bKind,
        courseId: bCourseId || undefined,
        deckId: bDeckId || undefined,
        skillId: bSkillId || undefined,
        examId: bExamId || undefined,
        color: pickedColor,
        note: bNote.trim() || undefined,
        auto: false,
      });
      notify('Lernblock aktualisiert');
    } else {
      addStudyBlock({
        title,
        date: bDate,
        startMin,
        endMin,
        kind: bKind,
        ...(bCourseId ? { courseId: bCourseId } : {}),
        ...(bDeckId ? { deckId: bDeckId } : {}),
        ...(bSkillId ? { skillId: bSkillId } : {}),
        ...(bExamId ? { examId: bExamId } : {}),
        color: pickedColor,
        ...(bNote.trim() ? { note: bNote.trim() } : {}),
      });
      notify('Lernblock hinzugefügt');
    }
    setFormOpen(false);
  };

  const handleAutoFill = () => {
    const added = autoScheduleWeek(data, hwDocs, anchorYmd, {
      maxBlocksPerDay: 3,
      blockMinutes: 45,
      now,
      includeWeekend: showWeekend,
    });
    if (!added.length) {
      notify('Keine neuen freien Lücken oder offenen Lernaufgaben für diese Woche gefunden.');
      return;
    }
    const prev = data.studyBlocks ?? [];
    setStudyBlocks([...prev, ...added]);
    undoableAction(
      `${added.length} ${added.length === 1 ? 'Lernblock' : 'Lernblöcke'} eingeplant`,
      () => setStudyBlocks(prev),
    );
  };

  const handleClearAuto = () => {
    const prev = data.studyBlocks ?? [];
    clearAutoStudyBlocks(dates);
    undoableAction(
      'Automatische Blöcke entfernt',
      () => setStudyBlocks(prev),
    );
  };

  const startStudyBlock = (b: StudyBlock, withSound = blockSound) => {
    setSelectedBlock(null);
    const dur = Math.max(15, b.endMin - b.startMin);
    pomodoro.setActiveTodo(b.todoId ?? null);
    pomodoro.startDuration(dur, b.title, withSound);
    if (b.deckId) {
      const deck = data.decks.find((d) => d.id === b.deckId);
      if (deck) {
        navigate(deckUrl(data, deck));
        return;
      }
    }
    if (b.skillId) {
      navigate(`/skills/${b.skillId}`);
      return;
    }
    if (b.homeworkId) {
      navigate(`/homework?doc=${encodeURIComponent(b.homeworkId)}`);
      return;
    }
    if (b.courseId) {
      const c = courseMap.get(b.courseId);
      const w = c && data.workspaces.find((ws) => ws.id === c.workspaceId);
      if (c && w) {
        navigate(`/library/${w.slug}/${c.slug}`);
        return;
      }
    }
    notify(`Lernblock gestartet (${dur} Min.): ${b.title}`);
  };

  const handleDropOnColumn = (e: DragEvent<HTMLDivElement>, targetDate: string) => {
    e.preventDefault();
    setDropDay(null);
    const id = dragBlockId || e.dataTransfer.getData('text/plain');
    setDragBlockId(null);
    if (!id) return;
    const block = (data.studyBlocks ?? []).find((b) => b.id === id);
    if (!block) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const relY = Math.max(0, Math.min(rect.height - 20, e.clientY - rect.top));
    const minutesOffset = Math.round(((relY / HOUR_PX) * 60) / 15) * 15;
    const dur = Math.max(15, block.endMin - block.startMin);
    const startMin = Math.max(GRID_START, Math.min(GRID_END - dur, GRID_START + minutesOffset));
    updateStudyBlock(block.id, { date: targetDate, startMin, endMin: startMin + dur, auto: false });
    notify(`Verschoben auf ${fmtMin(startMin)}–${fmtMin(startMin + dur)}`);
  };

  const nowMin = new Date(now).getHours() * 60 + new Date(now).getMinutes();
  const showNowLine = visibleDates.includes(today) && nowMin >= GRID_START && nowMin <= GRID_END;

  const freeTodayCount = useMemo(() => {
    const idx = weekDayIndexFromYmd(today);
    return findFreeSlots(idx, today, timetable, data.studyBlocks ?? []).length;
  }, [today, timetable, data.studyBlocks]);

  const navigateToTimetableSlot = (e: TimetableEntry) => {
    if (e.courseId) {
      const c = courseMap.get(e.courseId);
      const w = c && data.workspaces.find((ws) => ws.id === c.workspaceId);
      if (c && w) {
        navigate(`/library/${w.slug}/${c.slug}`);
        return;
      }
    }
    setTimetableOpen(true);
  };

  const colCount = visibleDates.length;

  return (
    <div className="pl-week">
      <div className="pl-week-toolbar">
        <div className="pl-week-nav">
          <button type="button" className="icon-btn sm" aria-label="Vorherige Woche" onClick={() => setAnchorYmd(shiftWeekYmd(anchorYmd, -1))}>
            <IconChevron size={15} style={{ transform: 'rotate(180deg)' }} />
          </button>
          <button type="button" className="btn ghost sm" onClick={() => setAnchorYmd(today)}>
            Diese Woche
          </button>
          <button type="button" className="icon-btn sm" aria-label="Nächste Woche" onClick={() => setAnchorYmd(shiftWeekYmd(anchorYmd, 1))}>
            <IconChevron size={15} />
          </button>
          <b className="pl-week-range">{weekRangeLabel(visibleDates, locale)}</b>
        </div>

        <div className="pl-week-actions">
          <button
            type="button"
            className={`chip sm${showWeekend ? ' on' : ''}`}
            aria-pressed={showWeekend}
            onClick={() => setShowWeekend((v) => !v)}
          >
            Sa/So
          </button>
          {autoCountInWeek > 0 && (
            <button type="button" className="btn ghost sm" onClick={handleClearAuto} title="Nur automatisch geplante Lernblöcke entfernen">
              Auto-Blöcke leeren ({autoCountInWeek})
            </button>
          )}
          <button type="button" className="btn outline sm" onClick={() => setTimetableOpen(true)}>
            <IconCalendar size={14} /> Stundenplan verwalten
          </button>
          <button type="button" className="btn outline sm" onClick={handleAutoFill} title={`Prüfungen, fällige Decks, Skills & Todos in freie Lücken einplanen (${freeTodayCount} Lücken heute)`}>
            <IconSparkle size={14} /> Freie Lücken füllen
          </button>
          <button type="button" className="btn primary sm" onClick={() => openCreate(today)}>
            <IconPlus size={14} /> Lernblock
          </button>
        </div>
      </div>

      {/* Deadlines strip (exams, homework & todos per day of the visible week) */}
      <div className="pl-grid-scroll">
        <div className="pl-week-matrix" style={{ ['--cols' as string]: String(colCount) }}>
          <div className="pl-deadlines-row">
            <div className="pl-time-gutter pl-gutter-head">
              <span className="small muted">Fristen</span>
            </div>
            {visibleDates.map((d) => {
              const dayIdx = weekDayIndexFromYmd(d);
              const dayObj = new Date(`${d}T12:00:00`);
              const dayExams = (data.exams ?? []).filter((e) => e.date === d);
              const dayHw = hwDocs.filter((h) => h.dueDate === d && h.status !== 'done');
              const dayTodos = (data.todos ?? []).filter((t) => t.due === d && !t.doneAt);
              const isToday = d === today;
              return (
                <div key={d} className={`pl-day-head${isToday ? ' today' : ''}`}>
                  <div className="pl-day-title">
                    <span>{(DAY_SHORT as readonly string[])[dayIdx] ?? 'So'}</span>
                    <b>{dayObj.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}</b>
                  </div>
                  <div className="pl-day-chips">
                    {dayExams.map((e) => (
                      <span key={e.id} className="pl-due-chip exam" title={`Prüfung: ${e.title}`}>
                        Prüfung: {e.title}
                      </span>
                    ))}
                    {dayHw.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        className="pl-due-chip hw"
                        onClick={() => navigate(`/homework?doc=${encodeURIComponent(h.id)}`)}
                        title={`Abgabe: ${h.title}`}
                      >
                        Abgabe: {h.title}
                      </button>
                    ))}
                    {dayTodos.slice(0, 2).map((t) => (
                      <span key={t.id} className="pl-due-chip todo" title={t.text}>
                        {t.text}
                      </span>
                    ))}
                    {dayTodos.length > 2 && <span className="pl-due-more">+{dayTodos.length - 2}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hourly week grid */}
          <div className="pl-hours-wrap" style={{ height: HOURS.length * HOUR_PX }}>
            <div className="pl-time-gutter">
              {HOURS.map((h) => (
                <div key={h} className="pl-hour-label" style={{ height: HOUR_PX }}>
                  {String(h).padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {visibleDates.map((d) => {
              const dayIdx = weekDayIndexFromYmd(d);
              const slots = dayIdx <= 5 ? timetable.filter((e) => e.day === dayIdx) : [];
              const blocks = weekBlocks.filter((b) => b.date === d);
              const isToday = d === today;

              return (
                <div
                  key={d}
                  className={`pl-day-col${isToday ? ' today' : ''}${dropDay === d ? ' drop-over' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dropDay !== d) setDropDay(d);
                  }}
                  onDragLeave={() => {
                    if (dropDay === d) setDropDay(null);
                  }}
                  onDrop={(e) => handleDropOnColumn(e, d)}
                >
                  {HOURS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      className="pl-hour-slot"
                      style={{ height: HOUR_PX }}
                      aria-label={`Lernblock am ${d} um ${String(h).padStart(2, '0')}:00 anlegen`}
                      onClick={() => openCreate(d, h * 60)}
                    />
                  ))}

                  {isToday && showNowLine && (
                    <div className="pl-now-line" style={{ top: blockTopPx(nowMin) }} aria-hidden="true">
                      <span />
                    </div>
                  )}

                  {slots.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`pl-event tt c${s.color ?? 1}`}
                      style={{ top: blockTopPx(s.startMin), height: blockHeightPx(s.startMin, s.endMin) }}
                      title={`${s.title} (${TIMETABLE_KIND_LABEL[s.kind]}, ${fmtMin(s.startMin)}–${fmtMin(s.endMin)}${s.room ? ` · ${s.room}` : ''})`}
                      onClick={() => navigateToTimetableSlot(s)}
                    >
                      <span className="pl-ev-time">{fmtMin(s.startMin)}–{fmtMin(s.endMin)}</span>
                      <b className="pl-ev-title">{s.title}</b>
                      {s.room && <small className="pl-ev-sub">{s.room}</small>}
                    </button>
                  ))}

                  {blocks.map((b) => {
                    const dur = Math.max(15, b.endMin - b.startMin);
                    return (
                      <div
                        key={b.id}
                        role="button"
                        tabIndex={0}
                        draggable={!b.doneAt}
                        onDragStart={(e) => {
                          setDragBlockId(b.id);
                          e.dataTransfer.setData('text/plain', b.id);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragEnd={() => {
                          setDragBlockId(null);
                          setDropDay(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedBlock(b);
                          }
                        }}
                        className={`pl-event blk c${b.color ?? STUDY_BLOCK_KIND_COLOR[b.kind]}${b.doneAt ? ' done' : ''}${b.auto ? ' auto' : ''}`}
                        style={{ top: blockTopPx(b.startMin), height: blockHeightPx(b.startMin, b.endMin) }}
                        title={`${b.title} (${fmtMin(b.startMin)}–${fmtMin(b.endMin)}) – klicken für Aktionen oder ziehen zum Verschieben`}
                        onClick={() => setSelectedBlock(b)}
                      >
                        {!b.doneAt && (
                          <button
                            type="button"
                            className="wp-block-play-btn"
                            title={`Lernblock starten (${dur} Min.)`}
                            aria-label={`${b.title} sofort starten (${dur} Min.)`}
                            onClick={(e) => {
                              e.stopPropagation();
                              startStudyBlock(b, blockSound);
                            }}
                          >
                            <IconPlay size={10} />
                          </button>
                        )}
                        <span className="pl-ev-time">
                          {fmtMin(b.startMin)}–{fmtMin(b.endMin)}
                          {b.doneAt ? ' ✓' : b.auto ? ' · Auto' : ''}
                        </span>
                        <b className="pl-ev-title">{b.title}</b>
                        {b.note && <small className="pl-ev-sub">{b.note}</small>}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Block quick-action modal */}
      {selectedBlock && (
        <Modal
          title={selectedBlock.title}
          onClose={() => setSelectedBlock(null)}
          footer={
            <div className="row-gap between" style={{ width: '100%', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn ghost sm danger"
                onClick={() => {
                  const snap = selectedBlock;
                  setSelectedBlock(null);
                  undoable(`Lernblock „${snap.title}“ gelöscht`, () => deleteStudyBlock(snap.id));
                }}
              >
                <IconTrash size={14} /> Löschen
              </button>
              <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                <button type="button" className="btn ghost sm" onClick={() => openEdit(selectedBlock)}>
                  <IconEdit size={14} /> Bearbeiten
                </button>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => {
                    toggleStudyBlockDone(selectedBlock.id);
                    setSelectedBlock(null);
                  }}
                >
                  <IconCheck size={14} /> {selectedBlock.doneAt ? 'Wieder öffnen' : 'Abhaken'}
                </button>
                <button type="button" className="btn primary sm" onClick={() => startStudyBlock(selectedBlock, blockSound)}>
                  <IconPlay size={14} /> Jetzt starten ({Math.max(15, selectedBlock.endMin - selectedBlock.startMin)} Min.)
                </button>
              </div>
            </div>
          }
        >
          <div className="stack" style={{ gap: 8 }}>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <span className="pill">{STUDY_BLOCK_KIND_LABEL[selectedBlock.kind]}</span>
              <span className="pill">
                <IconClock size={12} /> {selectedBlock.date} · {fmtMin(selectedBlock.startMin)}–{fmtMin(selectedBlock.endMin)}
              </span>
              {selectedBlock.auto && <span className="pill">Automatisch geplant</span>}
            </div>
            {selectedBlock.note && <p className="muted small" style={{ margin: 0 }}>{selectedBlock.note}</p>}
            <label className="check-row small">
              <input type="checkbox" checked={blockSound} onChange={(e) => setBlockSound(e.target.checked)} />
              <span>Lernklänge direkt mitstarten</span>
            </label>
          </div>
        </Modal>
      )}

      {/* Add / Edit study block modal */}
      {formOpen && (
        <Modal
          title={editingId ? 'Lernblock bearbeiten' : 'Neuen Lernblock planen'}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setFormOpen(false)}>
                Abbrechen
              </button>
              <button type="button" className="btn primary" onClick={saveBlock}>
                {editingId ? 'Speichern' : 'Einplanen'}
              </button>
            </>
          }
        >
          <div className="stack" style={{ gap: 10 }}>
            <label className="stack" style={{ gap: 4 }}>
              <span className="small muted">Titel</span>
              <input
                className="input"
                autoFocus
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="z. B. Lineare Algebra – Altklausur & Karten"
              />
            </label>

            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <label className="stack grow" style={{ gap: 4, minWidth: 140 }}>
                <span className="small muted">Datum</span>
                <DatePicker value={bDate} onChange={setBDate} ariaLabel="Datum des Lernblocks" />
              </label>
              <label className="stack" style={{ gap: 4 }}>
                <span className="small muted">Start</span>
                <TimePicker value={bStart} onChange={setBStart} ariaLabel="Startzeit" />
              </label>
              <label className="stack" style={{ gap: 4 }}>
                <span className="small muted">Ende</span>
                <TimePicker value={bEnd} onChange={setBEnd} ariaLabel="Endzeit" />
              </label>
            </div>

            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <label className="stack grow" style={{ gap: 4, minWidth: 150 }}>
                <span className="small muted">Art</span>
                <select
                  className="input"
                  value={bKind}
                  onChange={(e) => {
                    const nextK = e.target.value as StudyBlockKind;
                    setBKind(nextK);
                    if (!editingId) {
                      const sMin = parseHm(bStart);
                      setBEnd(fmtMin(Math.min(GRID_END, sMin + resolveBlockDefaultDuration(nextK))));
                    }
                  }}
                >
                  {(Object.keys(STUDY_BLOCK_KIND_LABEL) as StudyBlockKind[]).map((k) => (
                    <option key={k} value={k}>
                      {STUDY_BLOCK_KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
              </label>

              {activeCourses.length > 0 && (
                <label className="stack grow" style={{ gap: 4, minWidth: 150 }}>
                  <span className="small muted">Kurs / Modul</span>
                  <select className="input" value={bCourseId} onChange={(e) => setBCourseId(e.target.value)}>
                    <option value="">Kein Kurs</option>
                    {activeCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              {activeDecks.length > 0 && (
                <label className="stack grow" style={{ gap: 4, minWidth: 150 }}>
                  <span className="small muted">Deck verknüpfen (optional)</span>
                  <select
                    className="input"
                    value={bDeckId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setBDeckId(id);
                      const d = activeDecks.find((x) => x.id === id);
                      if (d && !bTitle.trim()) setBTitle(d.name);
                      if (d?.courseId && !bCourseId) setBCourseId(d.courseId);
                    }}
                  >
                    <option value="">Kein Deck</option>
                    {activeDecks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {activeSkills.length > 0 && (
                <label className="stack grow" style={{ gap: 4, minWidth: 150 }}>
                  <span className="small muted">Skill verknüpfen (optional)</span>
                  <select
                    className="input"
                    value={bSkillId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setBSkillId(id);
                      const s = activeSkills.find((x) => x.id === id);
                      if (s && !bTitle.trim()) setBTitle(s.title);
                      if (s?.courseId && !bCourseId) setBCourseId(s.courseId);
                    }}
                  >
                    <option value="">Kein Skill</option>
                    {activeSkills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {data.exams.length > 0 && (
              <label className="stack" style={{ gap: 4 }}>
                <span className="small muted">Prüfung verknüpfen (optional)</span>
                <select className="input" value={bExamId} onChange={(e) => setBExamId(e.target.value)}>
                  <option value="">Keine Prüfung</option>
                  {data.exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.title} ({ex.date})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="stack" style={{ gap: 4 }}>
              <span className="small muted">Notiz (optional)</span>
              <input
                className="input"
                value={bNote}
                onChange={(e) => setBNote(e.target.value)}
                placeholder="z. B. Fokus auf Kapitel 3–4"
              />
            </label>
          </div>
        </Modal>
      )}

      {/* Embedded Timetable management dialog */}
      {timetableOpen && (
        <Modal
          title="Stundenplan & Import verwalten"
          wide
          onClose={() => setTimetableOpen(false)}
        >
          <TimetableTool />
        </Modal>
      )}
    </div>
  );
}
