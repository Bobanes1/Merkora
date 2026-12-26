/**
 * Interactive 0-token Knowledge Graph & Forgetting-Radar ("Vergessens-Radar") for a course/module or whole library.
 * Renders decks, concept clusters, notes, and skills on a crisp HiDPI canvas colored by FSRS recall probability R(t),
 * with ResizeObserver, smooth Pan & Zoom, Gap-Hunt ("Lücken-Jagd") mode, and direct inspector actions.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cornellToFlashcards } from '../lib/courseNotes';
import { examAt, upcomingExams } from '../lib/exams';
import { atRiskCardIds, buildCourseGraph, type GraphNode } from '../lib/knowledgeGraph';
import { addCards, addDeck, deckUrl, useData } from '../lib/store';
import { notify } from '../lib/undo';
import { DAY } from '../lib/util';
import { IconCards, IconDoc, IconNote, IconPlay, IconRefresh, IconTarget } from './Icons';
import { StudySession, type SessionItem } from './StudySession';

function colorForRetention(pct: number): string {
  if (pct >= 85) return '#2f9e69';
  if (pct >= 65) return '#d69e2e';
  if (pct >= 45) return '#e07a3d';
  return '#d9485f';
}

export function KnowledgeGraphView({
  courseId,
  initialGapHunt = false,
}: {
  courseId?: string;
  initialGapHunt?: boolean;
}) {
  const data = useData();
  const navigate = useNavigate();
  const [daysAhead, setDaysAhead] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gapHunt, setGapHunt] = useState(initialGapHunt);
  const [session, setSession] = useState<{ title: string; items: SessionItem[] } | null>(null);
  const [cam, setCam] = useState({ x: 0, y: 0, zoom: 1 });
  const [resizeTick, setResizeTick] = useState(0);
  const [now] = useState(() => Date.now());

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    camX: number;
    camY: number;
    pointerId: number;
  } | null>(null);

  useEffect(() => {
    if (initialGapHunt) setGapHunt(true);
  }, [initialGapHunt]);

  // Observe canvas container resize for crisp HiDPI rendering
  useEffect(() => {
    const el = canvasBoxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setResizeTick((n) => n + 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const nextExam = useMemo(() => {
    const all = upcomingExams(data, now);
    if (!courseId) return all[0];
    return (
      all.find(
        (e) =>
          e.courseIds?.includes(courseId) ||
          e.deckIds.some((id) => data.decks.find((d) => d.id === id)?.courseId === courseId),
      ) ?? all[0]
    );
  }, [data, courseId, now]);

  const examDays = useMemo(() => {
    if (!nextExam) return null;
    const diff = Math.max(1, Math.round((examAt(nextExam) - now) / DAY));
    return Math.min(60, diff);
  }, [nextExam, now]);

  const targetAt = now + daysAhead * DAY;
  const graph = useMemo(() => buildCourseGraph(data, courseId, targetAt), [data, courseId, targetAt]);
  const selected = useMemo(() => graph.nodes.find((n) => n.id === selectedId) ?? null, [graph.nodes, selectedId]);
  const riskItems = useMemo(() => atRiskCardIds(graph, 65), [graph]);

  const edgeDegree = useMemo(() => {
    const deg = new Map<string, number>();
    for (const e of graph.edges) {
      deg.set(e.from, (deg.get(e.from) ?? 0) + 1);
      deg.set(e.to, (deg.get(e.to) ?? 0) + 1);
    }
    return deg;
  }, [graph.edges]);

  const unlinkedNotes = useMemo(
    () => graph.nodes.filter((n) => n.kind === 'note' && (edgeDegree.get(n.id) ?? 0) === 0),
    [graph.nodes, edgeDegree],
  );
  const weakNodes = useMemo(
    () => graph.nodes.filter((n) => n.kind !== 'note' && n.retention < 65),
    [graph.nodes],
  );

  // Smooth wheel zoom toward cursor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left - rect.width / 2;
      const my = e.clientY - rect.top - rect.height / 2;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      setCam((prev) => {
        const nextZoom = Math.max(0.45, Math.min(2.8, prev.zoom * factor));
        const ratio = nextZoom / prev.zoom;
        return {
          x: mx - (mx - prev.x) * ratio,
          y: my - (my - prev.y) * ratio,
          zoom: nextZoom,
        };
      });
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  // Draw crisp HiDPI canvas graph with Pan & Zoom and Gap-Hunt highlighting
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(280, Math.round(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const style = getComputedStyle(document.documentElement);
    const ink = style.getPropertyValue('--ink').trim() || '#002a29';
    const muted = style.getPropertyValue('--muted').trim() || '#757575';
    const surface = style.getPropertyValue('--white').trim() || '#ffffff';
    const border = style.getPropertyValue('--line').trim() || 'rgba(128,128,128,0.22)';

    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const rx = (w - 110) / 2;
    const ry = (h - 90) / 2;

    const toScreen = (nx: number, ny: number) => ({
      x: cx + cam.x + nx * rx * cam.zoom,
      y: cy + cam.y + ny * ry * cam.zoom,
    });

    const isGapNode = (n: GraphNode) =>
      (n.kind !== 'note' && n.retention < 65) ||
      (n.kind === 'note' && (edgeDegree.get(n.id) ?? 0) === 0);

    const pos = new Map<string, { x: number; y: number; r: number }>();
    for (const n of graph.nodes) {
      const baseR = n.kind === 'deck' ? 21 : n.kind === 'skill' ? 18 : n.kind === 'note' ? 16 : 13;
      const r = Math.max(9, Math.min(34, baseR * Math.sqrt(cam.zoom)));
      const pt = toScreen(n.x, n.y);
      pos.set(n.id, { x: pt.x, y: pt.y, r });
    }

    // Draw edges
    ctx.lineCap = 'round';
    for (const e of graph.edges) {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) continue;
      const highlight = selectedId && (e.from === selectedId || e.to === selectedId);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = highlight ? ink : border;
      ctx.globalAlpha = gapHunt && !highlight ? 0.2 : highlight ? 0.55 : 0.7;
      ctx.lineWidth = highlight ? 2 : Math.min(2, 0.8 + e.strength * 0.4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Draw nodes
    for (const n of graph.nodes) {
      const p = pos.get(n.id);
      if (!p) continue;
      const unlinkedNote = n.kind === 'note' && (edgeDegree.get(n.id) ?? 0) === 0;
      const col = n.kind === 'note' ? '#6366f1' : colorForRetention(n.retention);
      const isSel = n.id === selectedId;
      const gapFocus = isGapNode(n);
      const dim = gapHunt && !gapFocus && !isSel;

      ctx.save();
      if (dim) ctx.globalAlpha = 0.22;

      // Gap-Hunt halo for weak clusters & unlinked notes
      if (gapHunt && gapFocus) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 7, 0, Math.PI * 2);
        ctx.fillStyle = unlinkedNote ? '#6366f1' : '#d9485f';
        ctx.globalAlpha = 0.16;
        ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.setLineDash(unlinkedNote ? [4, 3] : []);
        ctx.lineWidth = 2;
        ctx.strokeStyle = unlinkedNote ? '#6366f1' : '#d9485f';
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      if (isSel) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.2;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.lineWidth = isSel ? 3.2 : n.kind === 'deck' ? 2.6 : 2;
      ctx.strokeStyle = col;
      ctx.stroke();

      // Subtle inner fill tint
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(2, p.r - 2), 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = dim ? 0.08 : 0.14;
      ctx.fill();
      ctx.globalAlpha = dim ? 0.22 : 1;

      // Retention % inside larger non-note nodes (or note icon marker)
      if (p.r >= 15) {
        ctx.fillStyle = ink;
        ctx.font = '600 10px Manrope, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.kind === 'note' ? (unlinkedNote ? '!' : '✎') : `${n.retention}%`, p.x, p.y);
      }

      // Label below node
      const label = n.label.length > 22 ? n.label.slice(0, 21) + '…' : n.label;
      ctx.fillStyle = isSel || (gapHunt && gapFocus) ? ink : muted;
      ctx.font = `${isSel || n.kind === 'deck' || (gapHunt && gapFocus) ? '600' : '500'} 11px Manrope, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, p.x, p.y + p.r + 5);
      ctx.restore();
    }
  }, [graph, selectedId, cam, gapHunt, edgeDegree, resizeTick]);

  const hitTest = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = (rect.width - 110) / 2;
    const ry = (rect.height - 90) / 2;

    let hit: GraphNode | null = null;
    let bestD = 32 * Math.max(0.8, Math.sqrt(cam.zoom));
    for (const n of graph.nodes) {
      const nx = cx + cam.x + n.x * rx * cam.zoom;
      const ny = cy + cam.y + n.y * ry * cam.zoom;
      const d = Math.hypot(x - nx, y - ny);
      if (d < bestD) {
        bestD = d;
        hit = n;
      }
    }
    return hit;
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camX: cam.x,
      camY: cam.y,
      pointerId: e.pointerId,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d || !d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 4) d.moved = true;
    if (d.moved) {
      setCam((prev) => ({ ...prev, x: d.camX + dx, y: d.camY + dy }));
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (d && !d.moved) {
      const hit = hitTest(e.clientX, e.clientY);
      setSelectedId(hit ? hit.id : null);
    }
  };

  const zoomBy = (factor: number) => {
    setCam((prev) => ({
      ...prev,
      zoom: Math.max(0.45, Math.min(2.8, prev.zoom * factor)),
    }));
  };

  const resetCam = () => setCam({ x: 0, y: 0, zoom: 1 });

  if (session) {
    return <StudySession title={session.title} items={session.items} onExit={() => setSession(null)} />;
  }

  if (!graph.nodes.length) {
    return (
      <div className="empty">
        <b>Noch kein Wissens-Graph</b>
        <p className="muted">
          Erstelle zuerst Decks, Notizen oder Skills {courseId ? 'in diesem Modul' : 'in deiner Bibliothek'} – Merkora vernetzt sie automatisch lokal.
        </p>
      </div>
    );
  }

  const selDeck = selected?.deckId ? data.decks.find((d) => d.id === selected.deckId) : undefined;
  const selNote = selected?.noteId ? (data.courseNotes ?? []).find((n) => n.id === selected.noteId) : undefined;
  const selCourseId = selected?.courseId ?? selDeck?.courseId ?? selNote?.courseId ?? courseId;
  const selCourse = selCourseId ? data.courses.find((c) => c.id === selCourseId) : undefined;
  const selWorkspace = selCourse ? data.workspaces.find((w) => w.id === selCourse.workspaceId) : undefined;

  // Find first PDF-linked card (`Card.sourceRef`) in the selected node
  const selPdfCard = (() => {
    if (!selected?.cardRefs.length) return null;
    for (const ref of selected.cardRefs) {
      const d = data.decks.find((x) => x.id === ref.deckId);
      const c = d?.cards.find((x) => x.id === ref.cardId);
      if (d && c?.sourceRef) return { deck: d, card: c, sourceRef: c.sourceRef };
    }
    return null;
  })();

  const createCardFromSelectedNote = () => {
    if (!selNote) return;
    const courseDecks = data.decks.filter((d) => d.courseId === selNote.courseId && !d.archived);
    let targetDeck = courseDecks[0];
    if (!targetDeck) {
      targetDeck = addDeck(selNote.courseId, selNote.title || selCourse?.name || 'Notiz-Karten');
    }
    const cornellCards = selNote.mode === 'cornell' ? cornellToFlashcards(selNote) : [];
    if (cornellCards.length > 0) {
      addCards(targetDeck.id, cornellCards);
      notify(`${cornellCards.length} ${cornellCards.length === 1 ? 'Karte' : 'Karten'} in „${targetDeck.name}“ gespeichert`);
      return;
    }
    const back = (selNote.summary || selNote.body || '').trim().slice(0, 420);
    if (!back) {
      notify('Notiz hat noch keinen Inhalt für eine Karteikarte.');
      return;
    }
    addCards(targetDeck.id, [{ front: selNote.title || 'Notiz-Frage', back }]);
    notify(`Karte aus Notiz in „${targetDeck.name}“ gespeichert`);
  };

  const openNoteUrl =
    selNote && selCourse && selWorkspace
      ? `/library/${selWorkspace.slug}/${selCourse.slug}?tab=notes&note=${encodeURIComponent(selNote.id)}`
      : null;

  const openPdfUrl = (() => {
    if (!selPdfCard) return null;
    const c = data.courses.find((x) => x.id === selPdfCard.deck.courseId);
    const w = c ? data.workspaces.find((x) => x.id === c.workspaceId) : undefined;
    if (!c || !w) return null;
    const docKey = selPdfCard.sourceRef.fileName || selPdfCard.sourceRef.fileId || '';
    const params = new URLSearchParams({ tab: 'docs' });
    if (docKey) params.set('docKey', docKey);
    if (selPdfCard.sourceRef.page > 0) params.set('page', String(selPdfCard.sourceRef.page));
    return `/library/${w.slug}/${c.slug}?${params.toString()}`;
  })();

  return (
    <div className="kg-wrap">
      <div className="kg-head">
        <div>
          <b>{courseId ? 'Wissens-Graph & Vergessens-Radar' : 'Globaler Bibliotheks-Wissens-Graph'}</b>
          <p className="muted small">
            Ø Abrufwahrscheinlichkeit {daysAhead === 0 ? 'heute' : `in ${daysAhead} Tagen`}: <b>{graph.avgRetention} %</b>
            {graph.atRiskNodes > 0 ? ` · ${graph.atRiskNodes} Knoten gefährdet` : ' · alles stabil'}
            {unlinkedNotes.length > 0 ? ` · ${unlinkedNotes.length} unverknüpfte ${unlinkedNotes.length === 1 ? 'Notiz' : 'Notizen'}` : ''}
          </p>
        </div>
        <span className="grow" />
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${gapHunt ? 'primary' : 'outline'} sm`}
            aria-pressed={gapHunt}
            title="Hebt schwache Cluster (<65 %), vergessene Karten und unverknüpfte Notizen hervor"
            onClick={() => setGapHunt((v) => !v)}
          >
            🎯 Lücken-Jagd{weakNodes.length + unlinkedNotes.length > 0 ? ` (${weakNodes.length + unlinkedNotes.length})` : ''}
          </button>
          {riskItems.length > 0 && (
            <button
              type="button"
              className="btn primary sm"
              onClick={() =>
                setSession({
                  title: gapHunt
                    ? 'Lücken-Jagd · Schwache Knoten'
                    : daysAhead === 0
                      ? 'Wissens-Graph · Rettungs-Sprint'
                      : `Rettungs-Sprint (+${daysAhead} Tage)`,
                  items: riskItems.slice(0, 30),
                })
              }
            >
              <IconPlay size={13} /> {gapHunt ? 'Schwache Knoten drillen' : 'Gefährdete retten'} ({Math.min(30, riskItems.length)})
            </button>
          )}
        </div>
      </div>

      {gapHunt && (
        <div
          className="row-gap between"
          style={{
            flexWrap: 'wrap',
            padding: '8px 12px',
            borderRadius: 'var(--r-md, 10px)',
            border: '1px solid rgba(217, 72, 95, 0.35)',
            background: 'rgba(217, 72, 95, 0.08)',
            marginBottom: 10,
            gap: 8,
          }}
        >
          <span className="small">
            <b>🎯 Lücken-Jagd aktiv:</b> {weakNodes.length} schwache Cluster (&lt;65 %) · {riskItems.length} gefährdete Karten ·{' '}
            {unlinkedNotes.length} unverknüpfte {unlinkedNotes.length === 1 ? 'Notiz' : 'Notizen'}
          </span>
          {riskItems.length > 0 && (
            <button
              type="button"
              className="btn primary sm"
              onClick={() =>
                setSession({
                  title: 'Lücken-Jagd · Schwache Knoten',
                  items: riskItems.slice(0, 30),
                })
              }
            >
              <IconPlay size={12} /> Jetzt drillen ({Math.min(30, riskItems.length)})
            </button>
          )}
        </div>
      )}

      {/* Forgetting-Radar Time Slider */}
      <div className="kg-radar">
        <label className="small" htmlFor="kg-days-slider">
          <IconTarget size={13} /> Vergessens-Radar: <b>{daysAhead === 0 ? 'Heute' : `In ${daysAhead} ${daysAhead === 1 ? 'Tag' : 'Tagen'}`}</b>
        </label>
        <input
          id="kg-days-slider"
          type="range"
          min={0}
          max={Math.max(30, examDays ?? 30)}
          value={daysAhead}
          onChange={(e) => setDaysAhead(Number(e.target.value))}
          className="kg-slider"
        />
        <div className="row-gap">
          <button type="button" className={`chip sm${daysAhead === 0 ? ' on' : ''}`} onClick={() => setDaysAhead(0)}>
            Heute
          </button>
          <button type="button" className={`chip sm${daysAhead === 7 ? ' on' : ''}`} onClick={() => setDaysAhead(7)}>
            +7 T.
          </button>
          <button type="button" className={`chip sm${daysAhead === 14 ? ' on' : ''}`} onClick={() => setDaysAhead(14)}>
            +14 T.
          </button>
          {examDays && (
            <button
              type="button"
              className={`chip sm${daysAhead === examDays ? ' on' : ''}`}
              onClick={() => setDaysAhead(examDays)}
              title={nextExam?.title}
            >
              Prüfungstag (+{examDays} T.)
            </button>
          )}
        </div>
      </div>

      <div className="kg-stage-grid">
        <div ref={canvasBoxRef} className="kg-canvas-box" style={{ position: 'relative' }}>
          <canvas
            ref={canvasRef}
            className="kg-canvas"
            style={{ cursor: 'grab', touchAction: 'none' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
          <div
            className="row-gap"
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              gap: 4,
              background: 'var(--surface, var(--white))',
              border: '1px solid var(--line)',
              borderRadius: 8,
              padding: '3px 5px',
            }}
            aria-label="Graph-Ansicht steuern"
          >
            <button type="button" className="icon-btn sm" aria-label="Herauszoomen" title="Herauszoomen" onClick={() => zoomBy(1 / 1.2)}>
              −
            </button>
            <span className="small muted" style={{ minWidth: 36, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
              {Math.round(cam.zoom * 100)} %
            </span>
            <button type="button" className="icon-btn sm" aria-label="Hineinzoomen" title="Hineinzoomen" onClick={() => zoomBy(1.2)}>
              +
            </button>
            <button type="button" className="icon-btn sm" aria-label="Ansicht zurücksetzen" title="Pan & Zoom zurücksetzen" onClick={resetCam}>
              <IconRefresh size={12} />
            </button>
          </div>
          <div className="kg-legend small muted">
            <span><i style={{ background: '#2f9e69' }} /> ≥ 85 % sicher</span>
            <span><i style={{ background: '#d69e2e' }} /> 65–84 % stabil</span>
            <span><i style={{ background: '#d9485f' }} /> &lt; 65 % gefährdet</span>
            <span><i style={{ background: '#6366f1' }} /> Notiz</span>
          </div>
        </div>

        <aside className="kg-inspector">
          {selected ? (
            <>
              <span className="badge">
                {selected.kind === 'deck' ? 'Deck' : selected.kind === 'skill' ? 'Skill' : selected.kind === 'note' ? 'Notiz' : 'Konzept'}
              </span>
              <h3 className="kg-insp-title">{selected.label}</h3>
              {selected.kind === 'note' ? (
                <p className="muted small">
                  {selNote?.body.slice(0, 140) || 'Verknüpfte Fach-Notiz im Second Brain.'}
                  {(edgeDegree.get(selected.id) ?? 0) === 0 && (
                    <>
                      <br />
                      <b style={{ color: '#6366f1' }}>Noch unverknüpft</b> – füge <code>[[Links]]</code> in der Notiz hinzu.
                    </>
                  )}
                </p>
              ) : (
                <p className="muted small">
                  Prognose {daysAhead === 0 ? 'heute' : `in ${daysAhead} Tagen`}:{' '}
                  <b style={{ color: colorForRetention(selected.retention) }}>{selected.retention} %</b>
                  {selected.cardRefs.length > 0 ? ` · ${selected.cardRefs.length} Karten` : ''}
                </p>
              )}
              <div className="kg-insp-actions">
                {selected.cardRefs.length > 0 && (
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => setSession({ title: selected.label, items: selected.cardRefs.slice(0, 25) })}
                  >
                    <IconPlay size={13} /> Diesen Knoten üben
                  </button>
                )}
                {selDeck && (
                  <Link className="btn outline sm" to={deckUrl(data, selDeck)}>
                    Deck öffnen
                  </Link>
                )}
                {selected.skillId && (
                  <Link className="btn outline sm" to={`/skills/${selected.skillId}`}>
                    Skill öffnen
                  </Link>
                )}
                {selected.kind === 'note' && openNoteUrl && (
                  <button type="button" className="btn primary sm" onClick={() => navigate(openNoteUrl)}>
                    <IconNote size={13} /> Notiz öffnen
                  </button>
                )}
                {selected.kind === 'note' && selNote && (
                  <button type="button" className="btn outline sm" onClick={createCardFromSelectedNote}>
                    <IconCards size={13} /> Karte aus Notiz
                  </button>
                )}
                {selPdfCard && openPdfUrl && (
                  <button type="button" className="btn outline sm" onClick={() => navigate(openPdfUrl)}>
                    <IconDoc size={13} /> Im PDF-Skript öffnen (S. {selPdfCard.sourceRef.page})
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="muted small">
              <b>Knoten anklicken</b>
              <p style={{ marginTop: 6 }}>
                Wähle einen Punkt im Graphen, um seine FSRS-Prognose zu prüfen oder gezielt diesen Bereich zu trainieren. Ziehen zum Verschieben, Mausrad zum Zoomen.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
