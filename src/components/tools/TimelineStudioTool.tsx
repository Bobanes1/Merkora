import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { IconCards, IconCheck, IconChevron, IconGlobe, IconGrip, IconPlus, IconShuffle, IconTrash } from '../Icons';
import { addCards, setTimelines, useData } from '../../lib/store';
import { slotFor } from '../../lib/tasks';
import { playUi } from '../../lib/uiSound';
import {
  STARTER_TIMELINES,
  buildChronologyQuiz,
  formatYear,
  gradeChronologyOrder,
  type TimelineDoc,
  type TimelineEvent,
} from '../../lib/timelines';
import { notify } from '../../lib/undo';

const TIME_SPACE_SYNC_KEY = 'merkora.timeSpaceSync';
const TIME_SPACE_SYNC_EVENT = 'merkora:time-space-sync';

export interface TimeSpaceSyncDetail {
  year: number;
  epochLabel?: string;
  eventTitle?: string;
  timelineTitle?: string;
  timestamp: number;
}

export function TimelineStudioTool({
  compact = false,
  initialDocId,
  initialMode,
  inlineDoc,
  onSelectYear,
}: {
  compact?: boolean;
  initialDocId?: string;
  initialMode?: 'view' | 'quiz';
  inlineDoc?: { title: string; events: { year: number; title: string; summary?: string }[] };
  onSelectYear?: (detail: TimeSpaceSyncDetail) => void;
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
  const [quizCount, setQuizCount] = useState(5);
  const [quizOrder, setQuizOrder] = useState<TimelineEvent[]>(() =>
    initialMode === 'quiz' && curDoc ? buildChronologyQuiz(curDoc.events, 5) : [],
  );
  const [quizResult, setQuizResult] = useState<ReturnType<typeof gradeChronologyOrder> | null>(null);
  const trackScrollRef = useRef<HTMLDivElement>(null);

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

  const deleteTimeline = () => {
    if (!curDoc || curDoc.builtinId || inlineTimeline) return;
    setTimelines(customDocs.filter((d) => d.id !== curDoc.id));
    setDocId(STARTER_TIMELINES[0]?.id ?? '');
    setSelectedEventId(null);
    setQuizOrder([]);
    setQuizResult(null);
    notify(`Zeitleiste „${curDoc.title}“ gelöscht.`);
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

  const reshuffleQuiz = (doc: TimelineDoc | undefined = curDoc, count = quizCount) => {
    setQuizResult(null);
    setQuizOrder(doc ? buildChronologyQuiz(doc.events, count) : []);
  };

  const startQuiz = () => {
    reshuffleQuiz(curDoc, quizCount);
    setMode('quiz');
  };

  const handleReorderQuiz = (next: TimelineEvent[]) => {
    setQuizOrder(next);
    setQuizResult(null);
  };

  const checkQuiz = () => {
    if (!curDoc || !quizOrder.length) return;
    const res = gradeChronologyOrder(quizOrder.map((e) => e.id), curDoc.events);
    setQuizResult(res);
    playUi(res.exactMatches === res.total ? 'right' : 'step');
  };

  const solveQuizOrder = () => {
    const solved = [...quizOrder].sort((a, b) => a.year - b.year);
    setQuizOrder(solved);
    if (curDoc) setQuizResult(gradeChronologyOrder(solved.map((e) => e.id), curDoc.events));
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
  const selectedIndex = useMemo(() => {
    if (!sortedEvents.length) return -1;
    const idx = selectedEventId ? sortedEvents.findIndex((e) => e.id === selectedEventId) : 0;
    return idx >= 0 ? idx : 0;
  }, [sortedEvents, selectedEventId]);
  const selectedEvent = selectedIndex >= 0 ? sortedEvents[selectedIndex] : null;
  const selectedEpoch = useMemo(
    () => (selectedEvent && curDoc ? curDoc.epochs.find((ep) => selectedEvent.year >= ep.startYear && selectedEvent.year <= ep.endYear) ?? null : null),
    [curDoc, selectedEvent],
  );

  const emitTimeSpaceSync = (year: number, epochLabel?: string, eventTitle?: string) => {
    const detail: TimeSpaceSyncDetail = {
      year,
      ...(epochLabel ? { epochLabel } : {}),
      ...(eventTitle ? { eventTitle } : {}),
      ...(curDoc?.title ? { timelineTitle: curDoc.title } : {}),
      timestamp: Date.now(),
    };
    try {
      sessionStorage.setItem(TIME_SPACE_SYNC_KEY, JSON.stringify(detail));
    } catch {
      /* ignore private-mode storage errors */
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<TimeSpaceSyncDetail>(TIME_SPACE_SYNC_EVENT, { detail }));
    }
    onSelectYear?.(detail);
  };

  const selectEvent = (evId: string, scrollPin = false) => {
    setSelectedEventId(evId);
    const ev = sortedEvents.find((x) => x.id === evId);
    if (ev) {
      const ep = curDoc?.epochs.find((e) => ev.year >= e.startYear && ev.year <= e.endYear);
      emitTimeSpaceSync(ev.year, ep?.label, ev.title);
    }
    if (!scrollPin) return;
    requestAnimationFrame(() => {
      const el = trackScrollRef.current?.querySelector(`[data-ev-id="${evId}"]`) as HTMLElement | null;
      el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  };

  useEffect(() => {
    if (mode === 'quiz' && curDoc && quizOrder.length === 0 && curDoc.events.length >= 2) {
      setQuizOrder(buildChronologyQuiz(curDoc.events, quizCount));
    }
  }, [mode, curDoc, quizOrder.length, quizCount]);

  const timelineLayout = useMemo(() => {
    let trackPx = Math.round(Math.max(840, sortedEvents.length * 165) * (zoom / 100));
    const computeLefts = (px: number) => {
      const pinsPx = Math.max(360, px - 168);
      const minGapPct = (160 / pinsPx) * 100;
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
            <div className="tl-zoom">
              <button type="button" className="icon-btn sm" aria-label="Herauszoomen" disabled={zoom <= 60} onClick={() => setZoom((z) => Math.max(60, z - 20))}>
                −
              </button>
              <input type="range" min={60} max={240} step={20} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" />
              <button type="button" className="icon-btn sm" aria-label="Hineinzoomen" disabled={zoom >= 240} onClick={() => setZoom((z) => Math.min(240, z + 20))}>
                +
              </button>
              <button type="button" className="link-btn small" onClick={() => setZoom(120)} title="Zoom zurücksetzen">
                {zoom}%
              </button>
            </div>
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
                const nextId = e.target.value;
                const nextDoc = allDocs.find((d) => d.id === nextId);
                setDocId(nextId);
                setSelectedEventId(null);
                if (mode === 'quiz') reshuffleQuiz(nextDoc, quizCount);
                else {
                  setQuizOrder([]);
                  setQuizResult(null);
                }
              }}
              aria-label="Zeitleiste wählen"
            >
              {allDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.subject}: {d.title} ({d.events.length} Ereignisse)
                </option>
              ))}
            </select>

            {curDoc && !curDoc.builtinId && !inlineTimeline && (
              <button type="button" className="btn ghost sm danger" onClick={deleteTimeline} title="Eigene Zeitleiste löschen">
                <IconTrash size={14} />
              </button>
            )}

            {mode === 'view' && (
              <div className="tl-zoom">
                <button type="button" className="icon-btn sm" aria-label="Herauszoomen" disabled={zoom <= 60} onClick={() => setZoom((z) => Math.max(60, z - 20))}>
                  −
                </button>
                <input type="range" min={60} max={280} step={20} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" />
                <button type="button" className="icon-btn sm" aria-label="Hineinzoomen" disabled={zoom >= 280} onClick={() => setZoom((z) => Math.min(280, z + 20))}>
                  +
                </button>
                <button type="button" className="link-btn small" onClick={() => setZoom(120)} title="Zoom zurücksetzen">
                  {zoom}%
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {mode === 'view' && curDoc && (
        <>
          {sortedEvents.length === 0 ? (
            <div className="tl-empty muted small">
              Noch keine Ereignisse in „{curDoc.title}“. Füge unten das erste Ereignis hinzu.
            </div>
          ) : (
            <div className="tl-track-scroll" ref={trackScrollRef}>
              <div className="tl-track" style={{ minWidth: `${timelineLayout.trackPx}px`, width: `${Math.max(100, zoom)}%` }}>
                {curDoc.epochs.length > 0 && (
                  <div className="tl-epochs">
                    {curDoc.epochs.map((ep) => {
                      const left = ((ep.startYear - minY) / spanY) * 100;
                      const width = Math.max(4, ((ep.endYear - ep.startYear) / spanY) * 100);
                      const firstInEpoch = sortedEvents.find((ev) => ev.year >= ep.startYear && ev.year <= ep.endYear);
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          className={`tl-epoch nav-c${ep.color}${selectedEpoch?.id === ep.id ? ' active' : ''}`}
                          style={{ left: `${left}%`, width: `${width}%` }}
                          title={`${ep.label} (${formatYear(ep.startYear)}–${formatYear(ep.endYear)}) – Klick synchronisiert auch den Geo-Atlas`}
                          onClick={() => {
                            if (firstInEpoch) selectEvent(firstInEpoch.id, true);
                            else emitTimeSpaceSync(ep.startYear, ep.label);
                          }}
                        >
                          <span>{ep.label}</span>
                          <small>{formatYear(ep.startYear)}–{formatYear(ep.endYear)}</small>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="tl-stage">
                  <div className="tl-axis" />
                  <div className="tl-pins">
                    {sortedEvents.map((ev, i) => {
                      const pct = timelineLayout.pinLefts[i] ?? 50;
                      const active = selectedEvent?.id === ev.id;
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          data-ev-id={ev.id}
                          className={`tl-pin${i % 2 === 0 ? ' top' : ' bot'}${active ? ' on' : ''}`}
                          style={{ left: `${pct}%` }}
                          onClick={() => selectEvent(ev.id)}
                        >
                          <span className="tl-pin-dot" />
                          <span className="tl-pin-stem" aria-hidden="true" />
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
            </div>
          )}

          {selectedEvent && (
            <div className="tl-detail-box">
              <div className="grow">
                <div className="tl-detail-badges">
                  <span className="badge">{formatYear(selectedEvent.year)}</span>
                  {selectedEpoch && <span className="badge soft">{selectedEpoch.label}</span>}
                  {selectedEvent.category && <span className="badge soft">{selectedEvent.category}</span>}
                </div>
                <h3 style={{ marginTop: 6 }}>{selectedEvent.title}</h3>
                {selectedEvent.summary && <p className="muted">{selectedEvent.summary}</p>}
              </div>
              <div className="tl-detail-acts">
                {sortedEvents.length > 1 && (
                  <div className="tl-detail-nav" role="group" aria-label="Ereignis wechseln">
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label="Vorheriges Ereignis"
                      disabled={selectedIndex <= 0}
                      onClick={() => selectEvent(sortedEvents[selectedIndex - 1].id, true)}
                    >
                      <IconChevron size={14} style={{ transform: 'rotate(180deg)' }} />
                    </button>
                    <small className="muted">
                      {selectedIndex + 1} / {sortedEvents.length}
                    </small>
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label="Nächstes Ereignis"
                      disabled={selectedIndex >= sortedEvents.length - 1}
                      onClick={() => selectEvent(sortedEvents[selectedIndex + 1].id, true)}
                    >
                      <IconChevron size={14} />
                    </button>
                  </div>
                )}
                <Link
                  className="btn outline sm"
                  to={`/tools?tab=timeline&sub=atlas&year=${encodeURIComponent(String(selectedEvent.year))}${selectedEpoch ? `&epoch=${encodeURIComponent(selectedEpoch.label)}` : ''}&event=${encodeURIComponent(selectedEvent.title)}`}
                  onClick={() => emitTimeSpaceSync(selectedEvent.year, selectedEpoch?.label, selectedEvent.title)}
                  title="Passende historische Epoche & Region im Geo-Atlas öffnen"
                >
                  <IconGlobe size={14} /> Im Geo-Atlas zeigen
                </Link>
                {!inlineTimeline && (
                  <button type="button" className="btn ghost sm" onClick={() => deleteEvent(selectedEvent.id)}>
                    <IconTrash size={14} /> Entfernen
                  </button>
                )}
              </div>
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
          <div className="tl-quiz-bar">
            <p className="muted small">
              Ziehe die Ereignisse von <b>oben (frühestes)</b> nach <b>unten (spätestes)</b> in die richtige Reihenfolge.
            </p>
            <div className="row-gap">
              <select
                className="input sm"
                value={quizCount}
                aria-label="Anzahl Ereignisse"
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setQuizCount(n);
                  reshuffleQuiz(curDoc, n);
                }}
              >
                <option value={5}>5 Ereignisse</option>
                <option value={8}>8 Ereignisse</option>
                <option value={99}>Alle ({curDoc.events.length})</option>
              </select>
              <button type="button" className="btn outline sm" disabled={curDoc.events.length < 2} onClick={() => reshuffleQuiz(curDoc, quizCount)}>
                <IconShuffle size={14} /> Neu mischen
              </button>
            </div>
          </div>

          {curDoc.events.length < 2 ? (
            <div className="tl-empty muted small">
              Für den Chronologie-Trainer braucht diese Zeitleiste mindestens 2 Ereignisse.
            </div>
          ) : (
            <>
              <div className="tl-quiz-edge">Frühestes</div>
              <SortableChronologyList
                items={quizOrder}
                result={quizResult}
                onReorder={handleReorderQuiz}
              />
              <div className="tl-quiz-edge">Spätestes</div>

              <div className="tl-quiz-foot">
                <button type="button" className="btn primary" disabled={!quizOrder.length} onClick={checkQuiz}>
                  Reihenfolge prüfen
                </button>
                {quizResult && (
                  <>
                    <span className={`tl-quiz-score ${quizResult.pairScorePct >= 80 ? 'ok' : 'bad'}`}>
                      {quizResult.exactMatches}/{quizResult.total} Positionen exakt · {quizResult.pairScorePct} %
                    </span>
                    {quizResult.exactMatches < quizResult.total && (
                      <button type="button" className="btn outline sm" onClick={solveQuizOrder}>
                        <IconCheck size={14} /> Richtig anordnen
                      </button>
                    )}
                    <button type="button" className="btn ghost sm" onClick={() => reshuffleQuiz(curDoc, quizCount)}>
                      <IconShuffle size={14} /> Neue Runde
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </Wrap>
  );
}

/** Dynamic pointer + FLIP drag-and-drop list for ordering chronology events (no arrow buttons). */
function SortableChronologyList({
  items,
  result,
  onReorder,
}: {
  items: TimelineEvent[];
  result: ReturnType<typeof gradeChronologyOrder> | null;
  onReorder: (next: TimelineEvent[]) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);

  const dragOrderRef = useRef<string[] | null>(null);
  dragOrderRef.current = dragOrder;
  const activeIdRef = useRef<string | null>(null);
  const pointerY = useRef(0);
  const grabDy = useRef(0);
  const prevTops = useRef(new Map<string, number>());

  const byId = useMemo(() => new Map(items.map((x) => [x.id, x])), [items]);
  const renderedItems = useMemo(() => {
    if (!draggingId || !dragOrder) return items;
    const ordered = dragOrder.map((id) => byId.get(id)).filter((x): x is TimelineEvent => !!x);
    return ordered.length === items.length ? ordered : items;
  }, [draggingId, dragOrder, items, byId]);

  const calm = () =>
    document.documentElement.classList.contains('no-anim') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const children = () => (listRef.current ? ([...listRef.current.children] as HTMLElement[]) : []);

  const rememberTops = () => {
    prevTops.current.clear();
    for (const el of children()) {
      if (el.dataset.k && el.dataset.k !== activeIdRef.current) {
        prevTops.current.set(el.dataset.k, el.getBoundingClientRect().top);
      }
    }
  };

  const placeDragged = () => {
    const id = activeIdRef.current;
    if (!id || !listRef.current) return;
    const el = children().find((x) => x.dataset.k === id);
    if (!el) return;
    const natural = listRef.current.getBoundingClientRect().top + el.offsetTop;
    el.style.transform = `translateY(${pointerY.current - grabDy.current - natural}px) scale(1.015)`;
  };

  useLayoutEffect(() => {
    if (prevTops.current.size) {
      const glide = !calm();
      for (const el of children()) {
        const key = el.dataset.k ?? '';
        const prev = prevTops.current.get(key);
        if (prev === undefined) continue;
        el.style.transition = 'none';
        el.style.transform = '';
        const delta = prev - el.getBoundingClientRect().top;
        if (!delta || !glide) continue;
        el.style.transform = `translateY(${delta}px)`;
        void el.offsetHeight;
        el.style.transition = 'transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = '';
      }
      prevTops.current.clear();
    }
    if (activeIdRef.current) placeDragged();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragOrder]);

  const moveByKey = (idx: number, delta: -1 | 1) => {
    const to = idx + delta;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(to, 0, moved);
    playUi('step');
    onReorder(next);
  };

  const startPendingDrag = (e: ReactPointerEvent<HTMLLIElement>, id: string) => {
    if (items.length < 2) return;
    const target = e.target as HTMLElement;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const viaGrip = !!target.closest('.tl-quiz-grip');
    if (e.pointerType !== 'mouse' && !viaGrip) return;

    const rowEl = e.currentTarget;
    const rect = rowEl.getBoundingClientRect();
    const initGrabDy = e.clientY - rect.top;
    const initPointerY = e.clientY;
    let engaged = viaGrip;

    const engage = () => {
      engaged = true;
      activeIdRef.current = id;
      pointerY.current = initPointerY;
      grabDy.current = initGrabDy;
      const base = items.map((x) => x.id);
      dragOrderRef.current = base;
      rowEl.style.transition = 'none';
      setDragOrder(base);
      setDraggingId(id);
      requestAnimationFrame(() => placeDragged());
    };

    if (viaGrip) {
      e.preventDefault();
      engage();
    }

    const onMove = (ev: PointerEvent) => {
      if (!engaged) {
        if (Math.abs(ev.clientY - initPointerY) < 5) return;
        engage();
      }
      ev.preventDefault();
      pointerY.current = ev.clientY;
      placeDragged();

      const allEls = children();
      const me = allEls.find((x) => x.dataset.k === id);
      const curOrder = dragOrderRef.current;
      if (me && listRef.current && curOrder) {
        const from = curOrder.indexOf(id);
        const top = listRef.current.getBoundingClientRect().top;
        const others = allEls.filter((x) => x !== me).map((x) => top + x.offsetTop + x.offsetHeight / 2);
        const to = slotFor(others, ev.clientY - grabDy.current + me.offsetHeight / 2);
        if (from >= 0 && to !== from) {
          rememberTops();
          playUi('step');
          const next = [...curOrder];
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved);
          dragOrderRef.current = next;
          setDragOrder(next);
        }
      }

      const edge = 56;
      if (ev.clientY < edge) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 12);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('blur', onEnd);
    };

    const onEnd = () => {
      cleanup();
      if (!engaged) return;
      const finalOrder = dragOrderRef.current;
      const el = children().find((x) => x.dataset.k === id);
      if (el) {
        el.style.transition = calm() ? 'none' : 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = '';
      }
      activeIdRef.current = null;
      dragOrderRef.current = null;
      setDraggingId(null);
      setDragOrder(null);
      if (finalOrder && finalOrder.some((eid, idx) => eid !== items[idx]?.id)) {
        const nextItems = finalOrder.map((eid) => byId.get(eid)).filter((x): x is TimelineEvent => !!x);
        if (nextItems.length === items.length) onReorder(nextItems);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('blur', onEnd);
  };

  return (
    <ul className={`tl-quiz-list${draggingId ? ' is-dragging' : ''}`} ref={listRef}>
      {renderedItems.map((ev, idx) => {
        const detail = result?.details[idx];
        const dragging = draggingId === ev.id;
        return (
          <li
            key={ev.id}
            data-k={ev.id}
            tabIndex={0}
            aria-label={`Position ${idx + 1}: ${ev.title}. Zum Sortieren ziehen oder Alt+Pfeiltasten verwenden.`}
            onPointerDown={(e) => startPendingDrag(e, ev.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') (e.preventDefault(), moveByKey(idx, -1));
              else if (e.key === 'ArrowDown') (e.preventDefault(), moveByKey(idx, 1));
            }}
            className={
              'tl-quiz-item' +
              (items.length > 1 ? ' can-drag' : '') +
              (dragging ? ' dragging' : '') +
              (detail ? (detail.correct ? ' ok' : ' bad') : '')
            }
          >
            <span className="tl-quiz-num">{idx + 1}.</span>
            <div className="tl-quiz-body">
              <b>{ev.title}</b>
              {ev.category && !detail && <span className="tl-quiz-cat">{ev.category}</span>}
              {detail && (
                <small className="tl-quiz-meta">
                  {formatYear(ev.year)} · {detail.correct ? 'richtige Position' : `Soll #${detail.expectedIndex + 1}`}
                </small>
              )}
            </div>
            <span className="tl-quiz-grip" aria-hidden="true" title="Zum Sortieren ziehen">
              <IconGrip size={14} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
