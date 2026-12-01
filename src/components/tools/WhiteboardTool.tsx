import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { addCards, useStore } from '../../lib/store';
import { IconCheck, IconDownload, IconRefresh, IconTrash } from '../Icons';

type DrawTool = 'select' | 'pen' | 'rect' | 'circle' | 'arrow' | 'sticky' | 'text';

type BoardItem =
  | { id: string; kind: 'pen'; color: string; width: number; points: [number, number][] }
  | { id: string; kind: 'rect'; color: string; width: number; x1: number; y1: number; x2: number; y2: number }
  | { id: string; kind: 'circle'; color: string; width: number; x1: number; y1: number; x2: number; y2: number }
  | { id: string; kind: 'arrow'; color: string; width: number; x1: number; y1: number; x2: number; y2: number }
  | { id: string; kind: 'sticky'; color: string; x: number; y: number; text: string }
  | { id: string; kind: 'text'; color: string; x: number; y: number; text: string };

const STORE_KEY = 'merkora.whiteboard.v1';
const COLORS = ['#0f9390', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444', '#e2f4f3'];

function loadBoard(): BoardItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
    return Array.isArray(raw) ? (raw as BoardItem[]) : [];
  } catch {
    return [];
  }
}

function uidItem() {
  return `wb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Clean offline visual whiteboard (freehand, shapes, arrows, sticky notes, text) with PNG export & 1-click Save-as-Card. */
export function WhiteboardTool() {
  const decks = useStore((s) => s.data.decks);
  const [items, setItems] = useState<BoardItem[]>(loadBoard);
  const [tool, setTool] = useState<DrawTool>('pen');
  const [color, setColor] = useState(COLORS[0]);
  const [strokeW, setStrokeW] = useState(3);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<BoardItem | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [deckId, setDeckId] = useState(() => decks[0]?.id ?? '');
  const [cardTitle, setCardTitle] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const svgRef = useRef<SVGSVGElement>(null);
  const moveRef = useRef<{ id: string; lastX: number; lastY: number } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(items.slice(-250)));
    } catch {
      /* ignore */
    }
  }, [items]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        setItems((list) => list.filter((x) => x.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const toSvg = (clientX: number, clientY: number): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [0, 0];
    const r = svg.getBoundingClientRect();
    return [
      Math.round(((clientX - r.left) / Math.max(1, r.width)) * 960),
      Math.round(((clientY - r.top) / Math.max(1, r.height)) * 520),
    ];
  };

  const onDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button > 0) return;
    const [x, y] = toSvg(e.clientX, e.clientY);
    if (tool === 'select') {
      setSelectedId(null);
      return;
    }
    if (tool === 'sticky' || tool === 'text') {
      const label = textDraft.trim() || (tool === 'sticky' ? 'Merksatz …' : 'Beschriftung');
      const item: BoardItem =
        tool === 'sticky'
          ? { id: uidItem(), kind: 'sticky', color, x, y, text: label }
          : { id: uidItem(), kind: 'text', color, x, y, text: label };
      setItems((list) => [...list, item]);
      setSelectedId(item.id);
      setTextDraft('');
      return;
    }
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    if (tool === 'pen') {
      setDraft({ id: uidItem(), kind: 'pen', color, width: strokeW, points: [[x, y]] });
    } else if (tool === 'rect') {
      setDraft({ id: uidItem(), kind: 'rect', color, width: strokeW, x1: x, y1: y, x2: x, y2: y });
    } else if (tool === 'circle') {
      setDraft({ id: uidItem(), kind: 'circle', color, width: strokeW, x1: x, y1: y, x2: x, y2: y });
    } else {
      setDraft({ id: uidItem(), kind: 'arrow', color, width: strokeW, x1: x, y1: y, x2: x, y2: y });
    }
  };

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const [x, y] = toSvg(e.clientX, e.clientY);
    if (moveRef.current) {
      const { id, lastX, lastY } = moveRef.current;
      const dx = x - lastX;
      const dy = y - lastY;
      moveRef.current = { id, lastX: x, lastY: y };
      setItems((list) =>
        list.map((it) => {
          if (it.id !== id) return it;
          if (it.kind === 'pen') return { ...it, points: it.points.map(([px, py]) => [px + dx, py + dy] as [number, number]) };
          if (it.kind === 'sticky' || it.kind === 'text') return { ...it, x: it.x + dx, y: it.y + dy };
          return { ...it, x1: it.x1 + dx, y1: it.y1 + dy, x2: it.x2 + dx, y2: it.y2 + dy };
        }),
      );
      return;
    }
    if (!draft) return;
    if (draft.kind === 'pen') {
      setDraft({ ...draft, points: [...draft.points, [x, y]] });
    } else if (draft.kind === 'rect' || draft.kind === 'circle' || draft.kind === 'arrow') {
      setDraft({ ...draft, x2: x, y2: y });
    }
  };

  const onUp = () => {
    moveRef.current = null;
    if (draft) {
      setItems((list) => [...list, draft]);
      setDraft(null);
    }
  };

  const renderSvgDataUrl = (): string | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('style', 'background:#0f172a;color:#e2f4f3;');
    const xml = new XMLSerializer().serializeToString(clone);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  };

  const exportSvg = () => {
    const url = renderSvgDataUrl();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `merkora-whiteboard-${Date.now()}.svg`;
    a.click();
  };

  const saveAsCard = () => {
    const targetDeck = deckId || decks[0]?.id;
    const url = renderSvgDataUrl();
    if (!targetDeck || !url || items.length === 0) return;
    const front = cardTitle.trim() || 'Whiteboard-Skizze';
    addCards(targetDeck, [{ front, back: `![${front}](${url})` }]);
    const dName = decks.find((d) => d.id === targetDeck)?.name ?? 'Deck';
    setSavedMsg(`Als Karte in „${dName}“ gespeichert!`);
    setTimeout(() => setSavedMsg(''), 2600);
  };

  const allItems = draft ? [...items, draft] : items;
  const selectedItem = items.find((i) => i.id === selectedId);

  return (
    <section className="panel wb-tool">
      <div className="panel-head">
        <div>
          <h2>Whiteboard &amp; Skizzenbrett</h2>
          <p className="muted small">
            Freihand zeichnen, Boxen, Pfeile &amp; Haftnotizen anordnen – lokal gespeichert und mit 1 Klick als Karteikarte übernehmbar.
          </p>
        </div>
      </div>

      <div className="wb-toolbar">
        <div className="seg compact wrap" role="tablist" aria-label="Zeichenwerkzeug">
          {(
            [
              ['select', 'Auswahl'],
              ['pen', 'Stift'],
              ['rect', 'Box'],
              ['circle', 'Kreis'],
              ['arrow', 'Pfeil'],
              ['sticky', 'Notiz'],
              ['text', 'Text'],
            ] as [DrawTool, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tool === id} className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>
              {label}
            </button>
          ))}
        </div>

        <div className="wb-colors" aria-label="Farbe">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`wb-swatch${color === c ? ' on' : ''}`}
              style={{ background: c }}
              aria-label={`Farbe ${c}`}
              onClick={() => setColor(c)}
            />
          ))}
        </div>

        <div className="wb-widths" role="radiogroup" aria-label="Strichstärke">
          {(
            [
              [1.8, 6, 'Fein'],
              [3, 10, 'Mittel'],
              [5.2, 15, 'Stark'],
            ] as [number, number, string][]
          ).map(([val, px, label]) => {
            const on = Math.abs(strokeW - val) < 0.6;
            return (
              <button
                key={val}
                type="button"
                role="radio"
                aria-checked={on}
                className={`wb-width-btn${on ? ' on' : ''}`}
                title={`Strichstärke: ${label}`}
                aria-label={`Strichstärke ${label}`}
                onClick={() => setStrokeW(val)}
              >
                <span className="wb-width-dot" style={{ width: px, height: px, background: color }} />
              </button>
            );
          })}
        </div>

        {(tool === 'sticky' || tool === 'text') && (
          <input
            className="input sm"
            style={{ width: 180 }}
            value={textDraft}
            onChange={(e) => setTextDraft(e.target.value)}
            placeholder={tool === 'sticky' ? 'Notiz-Text vor Klick …' : 'Text vor Klick …'}
          />
        )}

        <div className="row-gap" style={{ marginLeft: 'auto' }}>
          <button type="button" className="btn ghost sm" disabled={items.length === 0} onClick={() => setItems((list) => list.slice(0, -1))}>
            Rückgängig
          </button>
          {selectedId && (
            <button type="button" className="btn ghost sm" onClick={() => (setItems((l) => l.filter((x) => x.id !== selectedId)), setSelectedId(null))}>
              <IconTrash size={13} /> Löschen
            </button>
          )}
          <button type="button" className="btn ghost sm" disabled={items.length === 0} onClick={() => (setItems([]), setSelectedId(null))}>
            <IconRefresh size={13} /> Leeren
          </button>
          <button type="button" className="btn outline sm" disabled={items.length === 0} onClick={exportSvg}>
            <IconDownload size={13} /> SVG
          </button>
        </div>
      </div>

      {selectedItem && (selectedItem.kind === 'sticky' || selectedItem.kind === 'text') && (
        <div className="row-gap">
          <small className="muted">Ausgewählter Text:</small>
          <input
            className="input sm"
            style={{ maxWidth: 320 }}
            value={selectedItem.text}
            onChange={(e) =>
              setItems((list) =>
                list.map((x) => (x.id === selectedItem.id && (x.kind === 'sticky' || x.kind === 'text') ? { ...x, text: e.target.value } : x)),
              )
            }
          />
        </div>
      )}

      <div className={`wb-canvas-wrap tool-${tool}`}>
        <svg
          ref={svgRef}
          className="wb-svg"
          viewBox="0 0 960 520"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
        >
          <defs>
            <pattern id="wb-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="currentColor" opacity="0.14" />
            </pattern>
            <marker id="wb-arrowhead" markerWidth="9" markerHeight="7" refX="7" refY="3.5" orient="auto">
              <polygon points="0 0, 9 3.5, 0 7" fill="context-stroke" />
            </marker>
          </defs>
          <rect width="960" height="520" fill="url(#wb-dots)" />

          {allItems.length === 0 && (
            <text x={480} y={260} textAnchor="middle" fontSize={14} fill="currentColor" opacity={0.35} pointerEvents="none">
              Freie Zeichenfläche – wähle oben Stift, Box, Pfeil oder Notiz
            </text>
          )}

          {allItems.map((it) => {
            const isSel = it.id === selectedId;
            const grabProps =
              tool === 'select'
                ? {
                    style: { cursor: 'move' },
                    onPointerDown: (e: ReactPointerEvent) => {
                      e.stopPropagation();
                      const [x, y] = toSvg(e.clientX, e.clientY);
                      setSelectedId(it.id);
                      moveRef.current = { id: it.id, lastX: x, lastY: y };
                    },
                  }
                : {};

            if (it.kind === 'pen') {
              const d = it.points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`).join(' ');
              return (
                <path
                  key={it.id}
                  d={d}
                  fill="none"
                  stroke={it.color}
                  strokeWidth={it.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isSel ? 0.8 : 1}
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'rect') {
              const rx = Math.min(it.x1, it.x2);
              const ry = Math.min(it.y1, it.y2);
              const rw = Math.abs(it.x2 - it.x1);
              const rh = Math.abs(it.y2 - it.y1);
              return (
                <rect
                  key={it.id}
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  rx={8}
                  fill={it.color}
                  fillOpacity={0.12}
                  stroke={it.color}
                  strokeWidth={isSel ? it.width + 1.5 : it.width}
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'circle') {
              const cx = (it.x1 + it.x2) / 2;
              const cy = (it.y1 + it.y2) / 2;
              const rx = Math.abs(it.x2 - it.x1) / 2;
              const ry = Math.abs(it.y2 - it.y1) / 2;
              return (
                <ellipse
                  key={it.id}
                  cx={cx}
                  cy={cy}
                  rx={rx}
                  ry={ry}
                  fill={it.color}
                  fillOpacity={0.12}
                  stroke={it.color}
                  strokeWidth={isSel ? it.width + 1.5 : it.width}
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'arrow') {
              return (
                <line
                  key={it.id}
                  x1={it.x1}
                  y1={it.y1}
                  x2={it.x2}
                  y2={it.y2}
                  stroke={it.color}
                  strokeWidth={isSel ? it.width + 1.5 : it.width}
                  strokeLinecap="round"
                  markerEnd="url(#wb-arrowhead)"
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'sticky') {
              return (
                <g key={it.id} {...grabProps}>
                  <rect
                    x={it.x - 76}
                    y={it.y - 34}
                    width={152}
                    height={68}
                    rx={10}
                    fill={it.color}
                    fillOpacity={0.22}
                    stroke={it.color}
                    strokeWidth={isSel ? 2.4 : 1.4}
                  />
                  <text x={it.x} y={it.y + 4} textAnchor="middle" fontSize={13} fontWeight={600} fill="currentColor">
                    {it.text.slice(0, 24)}
                  </text>
                </g>
              );
            }
            return (
              <text key={it.id} x={it.x} y={it.y} fontSize={15} fontWeight={600} fill={it.color} {...grabProps}>
                {it.text}
              </text>
            );
          })}
        </svg>
      </div>

      {decks.length > 0 && (
        <div className="wb-foot">
          <input
            className="input sm"
            style={{ width: 200 }}
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            placeholder="Karten-Titel (z. B. ER-Diagramm)"
          />
          <select className="input sm" value={deckId || decks[0]?.id || ''} onChange={(e) => setDeckId(e.target.value)} aria-label="Ziel-Deck">
            {decks.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <button type="button" className="btn outline sm" disabled={items.length === 0} onClick={saveAsCard}>
            <IconCheck size={13} /> Als Karte speichern
          </button>
          {savedMsg && <small className="form-ok">{savedMsg}</small>}
        </div>
      )}
    </section>
  );
}
