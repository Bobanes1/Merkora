import { useMemo, useState } from 'react';
import { IconArrowDown, IconArrowUp, IconCards, IconPlus, IconShuffle, IconTrash } from '../Icons';
import { addCards, setTimelines, useData } from '../../lib/store';
import {
  STARTER_TIMELINES,
  buildChronologyQuiz,
  formatYear,
  gradeChronologyOrder,
  type TimelineDoc,
  type TimelineEvent,
} from '../../lib/timelines';
import { notify } from '../../lib/undo';

export function TimelineStudioTool({
  compact = false,
  initialDocId,
  initialMode,
  inlineDoc,
}: {
  compact?: boolean;
  initialDocId?: string;
  initialMode?: 'view' | 'quiz';
  inlineDoc?: { title: string; events: { year: number; title: string; summary?: string }[] };
} = {}) {
  const data = useData();
  const customDocs = data.timelines ?? [];
  const allDocs = useMemo<TimelineDoc[]>(() => {
    const byId = new Map<string, TimelineDoc>();
    for (const s of STARTER_TIMELINES) byId.set(s.id, s);
    for (const c of customDocs) byId.set(c.id, c);
    return [...byId.values()];
  }, [customDocs]);

  const inlineTimeline = useMemo<TimelineDoc | null>(
    () =>
      inlineDoc
        ? {
            id: '__inline__',
            title: inlineDoc.title || 'Zeitleiste',
            subject: 'Lektion',
            epochs: [],
            events: inlineDoc.events.map((ev, idx) => ({
              id: `inl_${idx}`,
              year: Math.round(ev.year),
              title: ev.title,
              ...(ev.summary ? { summary: ev.summary } : {}),
            })),
            updatedAt: 0,
          }
        : null,
    [inlineDoc],
  );

  const [docId, setDocId] = useState(() => {
    if (initialDocId) {
      const hit = allDocs.find((d) => d.id === initialDocId || d.builtinId === initialDocId);
      if (hit) return hit.id;
    }
    return allDocs[0]?.id ?? '';
  });
  const curDoc = inlineTimeline ?? allDocs.find((d) => d.id === docId) ?? allDocs[0];
  const [mode, setMode] = useState<'view' | 'quiz'>(() => (initialMode === 'quiz' ? 'quiz' : 'view'));
  const [zoom, setZoom] = useState(120);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Add event / new timeline
  const [evYear, setEvYear] = useState('1969');
  const [evTitle, setEvTitle] = useState('');
  const [evSummary, setEvSummary] = useState('');
  const [newTlTitle, setNewTlTitle] = useState('');
  const [newTlOpen, setNewTlOpen] = useState(false);

  // Export to deck
  const decks = data.decks.filter((d) => !d.archived);
  const [exportDeckId, setExportDeckId] = useState(() => decks[0]?.id ?? '');

  // Chronology Quiz
  const [quizCount, setQuizCount] = useState(6);
  const [quizOrder, setQuizOrder] = useState<TimelineEvent[]>(() =>
    initialMode === 'quiz' && curDoc ? buildChronologyQuiz(curDoc.events, 6) : [],
  );
  const [quizResult, setQuizResult] = useState<ReturnType<typeof gradeChronologyOrder> | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const sortedEvents = useMemo(
    () => (curDoc ? [...curDoc.events].sort((a, b) => a.year - b.year) : []),
    [curDoc],
  );

  const persistDoc = (updated: TimelineDoc) => {
    const exists = customDocs.some((d) => d.id === updated.id);
    const nextDoc = { ...updated, updatedAt: Date.now() };
    setTimelines(exists ? customDocs.map((d) => (d.id === updated.id ? nextDoc : d)) : [...customDocs, nextDoc]);
  };

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!curDoc || !evTitle.trim()) return;
    const yr = Number(evYear.trim());
    if (!Number.isFinite(yr)) return;
    const ev: TimelineEvent = {
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      year: Math.round(yr),
      title: evTitle.trim(),
      ...(evSummary.trim() ? { summary: evSummary.trim() } : {}),
    };
    persistDoc({ ...curDoc, events: [...curDoc.events, ev] });
    setEvTitle('');
    setEvSummary('');
    setSelectedEventId(ev.id);
    notify('Ereignis zur Zeitleiste hinzugefügt.');
  };

  const deleteEvent = (evId: string) => {
    if (!curDoc) return;
    persistDoc({ ...curDoc, events: curDoc.events.filter((x) => x.id !== evId) });
    if (selectedEventId === evId) setSelectedEventId(null);
  };

  const createTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTlTitle.trim()) return;
    const doc: TimelineDoc = {
      id: `tl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: newTlTitle.trim(),
      subject: 'Eigene Zeitleiste',
      epochs: [],
      events: [],
      updatedAt: Date.now(),
    };
    setTimelines([...customDocs, doc]);
    setDocId(doc.id);
    setNewTlTitle('');
    setNewTlOpen(false);
    setMode('view');
  };

  const exportToDeck = () => {
    const did = exportDeckId || decks[0]?.id;
    if (!did || !curDoc || !sortedEvents.length) return;
    addCards(
      did,
      sortedEvents.map((ev) => ({
        front: `Wann geschah: ${ev.title}?`,
        back: `${formatYear(ev.year)}${ev.summary ? ` — ${ev.summary}` : ''}`,
        tags: ['zeitleiste', curDoc.subject.toLowerCase()],
      })),
    );
    notify(`${sortedEvents.length} Chronologie-Karten ins Deck exportiert.`);
  };

  const startQuiz = () => {
    if (!curDoc) return;
    setQuizResult(null);
    setQuizOrder(buildChronologyQuiz(curDoc.events, quizCount));
    setMode('quiz');
  };

  const moveQuizItem = (from: number, to: number) => {
    if (to < 0 || to >= quizOrder.length || from === to) return;
    setQuizOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setQuizResult(null);
  };

  const checkQuiz = () => {
    if (!curDoc) return;
    setQuizResult(gradeChronologyOrder(quizOrder.map((e) => e.id), curDoc.events));
  };

  const minY = useMemo(() => {
    const yrs = [...sortedEvents.map((e) => e.year), ...(curDoc?.epochs.map((ep) => ep.startYear) ?? [])];
    return yrs.length ? Math.min(...yrs) : 1800;
  }, [sortedEvents, curDoc]);
  const maxY = useMemo(() => {
    const yrs = [...sortedEvents.map((e) => e.year), ...(curDoc?.epochs.map((ep) => ep.endYear) ?? [])];
    return yrs.length ? Math.max(...yrs) : 2025;
  }, [sortedEvents, curDoc]);
  const spanY = Math.max(10, maxY - minY);
  const selectedEvent = sortedEvents.find((e) => e.id === selectedEventId) ?? sortedEvents[0] ?? null;

  const timelineLayout = useMemo(() => {
    let trackPx = Math.round(Math.max(820, sortedEvents.length * 150) * (zoom / 100));
    const computeLefts = (px: number) => {
      const minGapPct = (138 / px) * 100;
      const lefts = new Array<number>(sortedEvents.length);
      const lastByRow = [-Infinity, -Infinity];
      for (let i = 0; i < sortedEvents.length; i++) {
        const row = i % 2;
        const raw = Math.max(3, Math.min(97, ((sortedEvents[i].year - minY) / spanY) * 100));
        const placed = Math.max(raw, lastByRow[row] + minGapPct);
        lefts[i] = placed;
        lastByRow[row] = placed;
      }
      return { lefts, maxPct: Math.max(...lefts, 0) };
    };
    let pass = computeLefts(trackPx);
    if (pass.maxPct > 97 && trackPx < 3600) {
      trackPx = Math.min(3600, Math.ceil(trackPx * (pass.maxPct / 95)));
      pass = computeLefts(trackPx);
    }
    if (pass.maxPct > 97) {
      const scale = 94 / Math.max(1, pass.maxPct - 3);
      pass.lefts = pass.lefts.map((x) => 3 + (x - 3) * scale);
    }
    return { trackPx, pinLefts: pass.lefts };
  }, [sortedEvents, minY, spanY, zoom]);

  const Wrap = compact ? 'div' : 'section';
  return (
    <Wrap className={compact ? 'tl-tool compact' : 'panel tl-tool'}>
      {compact ? (
        <div className="tl-top-row" style={{ marginBottom: 8 }}>
          <div className="seg compact">
            <button type="button" className={mode === 'view' ? 'on' : ''} onClick={() => setMode('view')}>
              Zeitleiste
            </button>
            <button type="button" className={mode === 'quiz' ? 'on' : ''} onClick={startQuiz}>
              Chronologie-Trainer
            </button>
          </div>
          {!inlineTimeline && curDoc && <span className="muted small grow">{curDoc.title}</span>}
          {mode === 'view' && (
            <label className="row-gap small muted">
              Zoom {zoom}%
              <input type="range" min={60} max={240} step={20} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </label>
          )}
        </div>
      ) : (
        <>
          <div className="panel-head">
            <div>
              <h2>Zeitleisten-Studio &amp; Chronologie-Trainer</h2>
              <p className="muted small">
                Zoombare Epochen- &amp; Ereignis-Zeitleisten für Geschichte, Literatur, Informatik &amp; Biologie – inklusive Reihenfolge-Training.
              </p>
            </div>
            <div className="row-gap">
              <div className="seg compact">
                <button type="button" className={mode === 'view' ? 'on' : ''} onClick={() => setMode('view')}>
                  Zeitleiste
                </button>
                <button type="button" className={mode === 'quiz' ? 'on' : ''} onClick={startQuiz}>
                  Chronologie-Trainer
                </button>
              </div>
              <button type="button" className="btn outline sm" onClick={() => setNewTlOpen((v) => !v)}>
                <IconPlus size={14} /> Neue Zeitleiste
              </button>
            </div>
          </div>

          {newTlOpen && (
            <form className="input-row" style={{ marginBottom: 10 }} onSubmit={createTimeline}>
              <input
                className="input sm grow"
                placeholder="Titel der neuen Zeitleiste (z. B. Kalter Krieg)"
                value={newTlTitle}
                onChange={(e) => setNewTlTitle(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn primary sm">Anlegen</button>
            </form>
          )}

          <div className="tl-top-row">
            <select
              className="input sm grow"
              value={curDoc?.id ?? ''}
              onChange={(e) => {
                setDocId(e.target.value);
                setQuizOrder([]);
                setQuizResult(null);
                setSelectedEventId(null);
              }}
              aria-label="Zeitleiste wählen"
            >
              {allDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.subject}: {d.title} ({d.events.length} Ereignisse)
                </option>
              ))}
            </select>

            {mode === 'view' && (
              <label className="row-gap small muted">
                Zoom {zoom}%
                <input type="range" min={60} max={280} step={20} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
              </label>
            )}
          </div>
        </>
      )}

      {mode === 'view' && curDoc && (
        <>
          <div className="tl-track-scroll">
            <div className="tl-track" style={{ minWidth: `${timelineLayout.trackPx}px`, width: `${Math.max(100, zoom)}%` }}>
              {curDoc.epochs.length > 0 && (
                <div className="tl-epochs">
                  {curDoc.epochs.map((ep) => {
                    const left = ((ep.startYear - minY) / spanY) * 100;
                    const width = Math.max(4, ((ep.endYear - ep.startYear) / spanY) * 100);
                    return (
                      <div key={ep.id} className={`tl-epoch nav-c${ep.color}`} style={{ left: `${left}%`, width: `${width}%` }}>
                        <span>{ep.label}</span>
                        <small>{formatYear(ep.startYear)}–{formatYear(ep.endYear)}</small>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="tl-axis" />
              <div className="tl-pins">
                {sortedEvents.map((ev, i) => {
                  const pct = timelineLayout.pinLefts[i] ?? 50;
                  const active = selectedEvent?.id === ev.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      className={`tl-pin${i % 2 === 0 ? ' top' : ' bot'}${active ? ' on' : ''}`}
                      style={{ left: `${pct}%` }}
                      onClick={() => setSelectedEventId(ev.id)}
                    >
                      <span className="tl-pin-dot" />
                      <span className="tl-pin-card">
                        <b>{formatYear(ev.year)}</b>
                        <small>{ev.title}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {selectedEvent && (
            <div className="tl-detail-box">
              <div className="grow">
                <span className="badge">{formatYear(selectedEvent.year)}</span>{' '}
                {selectedEvent.category && <span className="badge soft">{selectedEvent.category}</span>}
                <h3 style={{ marginTop: 6 }}>{selectedEvent.title}</h3>
                {selectedEvent.summary && <p className="muted">{selectedEvent.summary}</p>}
              </div>
              <button type="button" className="btn ghost sm" onClick={() => deleteEvent(selectedEvent.id)}>
                <IconTrash size={14} /> Entfernen
              </button>
            </div>
          )}

          {!compact && (
            <div className="tl-bottom-grid">
              <form className="tl-add-form" onSubmit={addEvent}>
                <b>Ereignis ergänzen</b>
                <div className="input-row">
                  <input
                    className="input sm"
                    style={{ width: 110 }}
                    placeholder="Jahr (-44)"
                    value={evYear}
                    onChange={(e) => setEvYear(e.target.value)}
                  />
                  <input
                    className="input sm grow"
                    placeholder="Ereignis-Titel …"
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                  />
                </div>
                <input
                  className="input sm"
                  placeholder="Kurze Erklärung / Bedeutung (optional)"
                  value={evSummary}
                  onChange={(e) => setEvSummary(e.target.value)}
                />
                <button type="submit" className="btn primary sm" disabled={!evTitle.trim()}>
                  <IconPlus size={14} /> Zur Zeitleiste hinzufügen
                </button>
              </form>

              {decks.length > 0 && (
                <div className="tl-export-box">
                  <b>Als Lernkarten übernehmen</b>
                  <p className="muted small">Erstellt zu jedem Ereignis eine Frage-/Jahreszahl-Karte im gewählten Deck.</p>
                  <div className="input-row">
                    <select className="input sm grow" value={exportDeckId} onChange={(e) => setExportDeckId(e.target.value)}>
                      {decks.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                    <button type="button" className="btn outline sm" disabled={!sortedEvents.length} onClick={exportToDeck}>
                      <IconCards size={14} /> Export ({sortedEvents.length})
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {mode === 'quiz' && curDoc && (
        <div className="tl-quiz-wrap">
          <div className="panel-head">
            <p className="muted small">
              Bringe die Ereignisse von <b>oben (frühestes)</b> nach <b>unten (spätestes)</b> – per Drag &amp; Drop oder Pfeil-Tasten.
            </p>
            <div className="row-gap">
              <select className="input sm" value={quizCount} onChange={(e) => setQuizCount(Number(e.target.value))}>
                <option value={5}>5 Ereignisse</option>
                <option value={8}>8 Ereignisse</option>
                <option value={99}>Alle ({curDoc.events.length})</option>
              </select>
              <button type="button" className="btn outline sm" onClick={startQuiz}>
                <IconShuffle size={14} /> Neu mischen
              </button>
            </div>
          </div>

          <div className="tl-quiz-list">
            {(quizOrder.length ? quizOrder : buildChronologyQuiz(curDoc.events, quizCount)).map((ev, idx) => {
              const detail = quizResult?.details[idx];
              return (
                <div
                  key={ev.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) moveQuizItem(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  className={`tl-quiz-item${detail ? (detail.correct ? ' ok' : ' bad') : ''}`}
                >
                  <span className="tl-quiz-num">{idx + 1}.</span>
                  <div className="grow">
                    <b>{ev.title}</b>
                    {detail && <small className="muted"> · {formatYear(ev.year)} (Soll-Position #{detail.expectedIndex + 1})</small>}
                  </div>
                  <div className="row-gap">
                    <button type="button" className="icon-btn" aria-label="Nach oben" disabled={idx === 0} onClick={() => moveQuizItem(idx, idx - 1)}>
                      <IconArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Nach unten"
                      disabled={idx === (quizOrder.length || 1) - 1}
                      onClick={() => moveQuizItem(idx, idx + 1)}
                    >
                      <IconArrowDown size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="row-gap" style={{ marginTop: 12 }}>
            <button type="button" className="btn primary" onClick={checkQuiz}>
              Reihenfolge prüfen
            </button>
            {quizResult && (
              <span className={quizResult.pairScorePct >= 80 ? 'form-ok' : 'form-error'}>
                {quizResult.exactMatches}/{quizResult.total} Positionen exakt · Relative Ordnung: {quizResult.pairScorePct} %
              </span>
            )}
          </div>
        </div>
      )}
    </Wrap>
  );
}
