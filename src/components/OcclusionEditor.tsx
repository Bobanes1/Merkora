import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { escapeHtml } from '../lib/content';
import { ocrImageBoxes } from '../lib/ocr';
import { addCards, type CardSourceRef, type Deck } from '../lib/store';
import { uid } from '../lib/util';
import { IconSparkle, IconTrash, IconUpload } from './Icons';
import { Modal } from './Modal';
import { storeImage } from './RichField';

export type OcclusionRect = { x: number; y: number; w: number; h: number };
type Rect = OcclusionRect;
const r3 = (n: number) => Math.round(n * 10000) / 10000;

/** One card per masked area – same HTML as imported Anki image occlusions, so the same display is used. */
export function occlusionHtml(mediaId: string, rects: Rect[], active: number, answer: boolean, hideAll: boolean, header: string, extra: string) {
  const shapes = rects
    .map((r, i) => {
      const cls = i === active ? (answer ? 'io-revealed' : 'io-active') : hideAll ? 'io-inactive' : '';
      if (!cls) return '';
      return `<rect class="${cls}" x="${r3(r.x)}" y="${r3(r.y)}" width="${r3(r.w)}" height="${r3(r.h)}" vector-effect="non-scaling-stroke"/>`;
    })
    .join('');
  return (
    (header ? `<div class="io-header">${escapeHtml(header)}</div>` : '') +
    `<div class="io-wrap"><img data-media="${mediaId}"><svg class="io-overlay" viewBox="0 0 1 1" preserveAspectRatio="none">${shapes}</svg></div>` +
    (answer && extra ? `<div class="io-extra">${escapeHtml(extra)}</div>` : '')
  );
}

/** Image occlusion without AI: choose a picture, draw boxes (or auto-detect labels) over the parts to learn – each box becomes a card. */
/** Shown inside another window: that window's footer element receives the buttons. */
export type Embed = { footerEl: HTMLElement | null };

function overlapsSignificantly(a: Rect, b: Rect): boolean {
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = ix * iy;
  const minArea = Math.min(a.w * a.h, b.w * b.h);
  return minArea > 0 && inter / minArea > 0.6;
}

export function OcclusionEditor({
  deck,
  onClose,
  embed,
  initialImage,
  initialRects,
  autoDetectOnMount,
  sourceRef,
}: {
  deck: Deck;
  onClose: () => void;
  embed?: Embed;
  initialImage?: { id: string; url: string };
  initialRects?: Rect[];
  autoDetectOnMount?: boolean;
  sourceRef?: CardSourceRef;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<{ id: string; url: string } | null>(initialImage ?? null);
  const [rects, setRects] = useState<Rect[]>(() => initialRects ?? []);
  const [history, setHistory] = useState<Rect[][]>([]);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [header, setHeader] = useState('');
  const [extra, setExtra] = useState('');
  const [hideAll, setHideAll] = useState(true);
  const [busy, setBusy] = useState(false);
  const [autoBusy, setAutoBusy] = useState(false);
  const [autoStatus, setAutoStatus] = useState('');
  const [autoErr, setAutoErr] = useState('');
  const start = useRef<{ x: number; y: number } | null>(null);
  const draftRef = useRef<Rect | null>(null);
  const autoRanRef = useRef(false);

  const setDraftBoth = (r: Rect | null) => {
    draftRef.current = r;
    setDraft(r);
  };

  const updateRects = (updater: (prev: Rect[]) => Rect[]) => {
    setRects((prev) => {
      const next = updater(prev);
      if (next !== prev) {
        setHistory((h) => [...h.slice(-24), prev]);
      }
      return next;
    });
  };

  const undo = () => {
    setHistory((h) => {
      if (h.length > 0) {
        const previous = h[h.length - 1];
        setRects(previous);
        return h.slice(0, -1);
      }
      setRects((all) => (all.length ? all.slice(0, -1) : all));
      return h;
    });
  };

  const clearAll = () => {
    if (!rects.length) return;
    updateRects(() => []);
    setAutoStatus('');
  };

  const runAutoOcclusion = async (targetUrl?: string) => {
    const url = targetUrl ?? img?.url;
    if (!url || autoBusy) return;
    setAutoBusy(true);
    setAutoErr('');
    setAutoStatus('Offline-OCR sucht Beschriftungen …');
    try {
      const boxes = await ocrImageBoxes(url, {
        lang: 'deu+eng',
        psm: 11,
        onProgress: (s) => setAutoStatus(s),
      });
      if (!boxes.length) {
        setAutoStatus('Keine eindeutigen Beschriftungen erkannt – du kannst Kästen einfach manuell ziehen.');
        return;
      }
      const detected: Rect[] = boxes.map((b) => ({
        x: Math.max(0, Math.min(0.98, b.x / 100)),
        y: Math.max(0, Math.min(0.98, b.y / 100)),
        w: Math.max(0.015, Math.min(1, b.w / 100)),
        h: Math.max(0.015, Math.min(1, b.h / 100)),
      }));
      let addedCount = 0;
      updateRects((prev) => {
        const merged = [...prev];
        for (const r of detected) {
          if (!merged.some((existing) => overlapsSignificantly(existing, r))) {
            merged.push(r);
            addedCount += 1;
          }
        }
        return merged;
      });
      setAutoStatus(
        addedCount > 0
          ? `✨ ${addedCount} ${addedCount === 1 ? 'Beschriftung' : 'Beschriftungen'} automatisch verdeckt (jeden Kasten kannst du löschen oder ergänzen).`
          : 'Alle erkannten Beschriftungen sind bereits abgedeckt.',
      );
    } catch (e) {
      setAutoStatus('');
      setAutoErr((e as Error).message || 'Auto-Verdeckung fehlgeschlagen.');
    } finally {
      setAutoBusy(false);
    }
  };

  useEffect(() => {
    if (autoDetectOnMount && initialImage && (!initialRects || initialRects.length === 0) && !autoRanRef.current) {
      autoRanRef.current = true;
      void runAutoOcclusion(initialImage.url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = async (f?: File | null) => {
    if (!f || !f.type.startsWith('image/')) return;
    setBusy(true);
    setAutoStatus('');
    setAutoErr('');
    try {
      setImg(await storeImage(f));
      setRects([]);
      setHistory([]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        undo();
      }
    };
    const onWindowPaste = (e: ClipboardEvent) => {
      if (img) return;
      const f = Array.from(e.clipboardData?.files ?? []).find((x) => x.type.startsWith('image/'));
      if (f) {
        e.preventDefault();
        void pick(f);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('paste', onWindowPaste);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('paste', onWindowPaste);
    };
  }, [img]);

  const pos = (e: React.PointerEvent) => {
    const b = areaRef.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y: Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)) };
  };
  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.io-del')) return;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* not all pointers can be captured */
    }
    start.current = pos(e);
    setDraftBoth({ ...start.current, w: 0, h: 0 });
  };
  const move = (e: React.PointerEvent) => {
    if (!start.current) return;
    const p = pos(e);
    const s = start.current;
    setDraftBoth({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), w: Math.abs(p.x - s.x), h: Math.abs(p.y - s.y) });
  };
  const up = () => {
    const d = draftRef.current;
    if (d && d.w > 0.01 && d.h > 0.01) updateRects((r) => [...r, d]);
    start.current = null;
    setDraftBoth(null);
  };

  const save = () => {
    if (!img || !rects.length) return;
    const siblingGroup = rects.length > 1 ? uid() : undefined;
    addCards(
      deck.id,
      rects.map((_, i) => ({
        front: occlusionHtml(img.id, rects, i, false, hideAll, header.trim(), extra.trim()),
        back: occlusionHtml(img.id, rects, i, true, hideAll, header.trim(), extra.trim()),
        html: true,
        tags: ['bildverdeckung'],
        ...(siblingGroup ? { siblingGroup } : {}),
        ...(sourceRef ? { sourceRef } : {}),
      })),
    );
    onClose();
  };

  const footer = (
    <>
      <button type="button" className="btn ghost" onClick={onClose}>
        Abbrechen
      </button>
      <button type="button" className="btn primary" onClick={save} disabled={!img || !rects.length}>
        {rects.length ? `${rects.length} ${rects.length === 1 ? 'Karte' : 'Karten'} erstellen` : 'Karten erstellen'}
      </button>
    </>
  );
  const body = (
    <>
      {!img ? (
        <div
          className="dropzone"
          role="button"
          tabIndex={0}
          onClick={() => fileRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void pick(e.dataTransfer.files[0]);
          }}
          onPaste={(e) => void pick(Array.from(e.clipboardData.files)[0])}
        >
          <IconUpload size={26} />
          <b>{busy ? 'Bild wird geladen …' : 'Bild hierher ziehen oder klicken'}</b>
          <span>z. B. eine Folie, Anatomie-Grafik, Karte oder ein Diagramm. Danach ziehst du Kästen – oder lässt Beschriftungen automatisch verdecken.</span>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />
        </div>
      ) : (
        <>
          <div className="row-gap between" style={{ marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <p className="muted small" style={{ margin: 0 }}>
              Ziehe Kästen über die Stellen, die verdeckt werden sollen ({rects.length} {rects.length === 1 ? 'Karte' : 'Karten'}).
            </p>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn outline sm"
                disabled={autoBusy}
                onClick={() => void runAutoOcclusion()}
                title="Erkennt Beschriftungen auf Anatomie-Grafiken, Karten & Diagrammen offline und legt sofort verdeckte Kästen darüber"
              >
                <IconSparkle size={14} />{' '}
                {autoBusy ? 'Erkennt Beschriftungen …' : '✨ Beschriftungen automatisch verdecken (Auto-Occlusion)'}
              </button>
              {(history.length > 0 || rects.length > 0) && (
                <button type="button" className="btn ghost sm" onClick={undo} title="Letzte Änderung rückgängig machen (Strg+Z)">
                  ↶ Rückgängig
                </button>
              )}
              {rects.length > 0 && (
                <button type="button" className="btn ghost sm" onClick={clearAll} title="Alle Kästen entfernen">
                  <IconTrash size={13} /> Alle leeren
                </button>
              )}
            </div>
          </div>
          {autoStatus && (
            <p className="muted small" style={{ margin: '0 0 8px' }}>
              {autoStatus}
            </p>
          )}
          {autoErr && (
            <div className="form-error" role="alert" style={{ marginBottom: 8 }}>
              {autoErr}
            </div>
          )}
          <div className="occl-area" ref={areaRef} onPointerDown={down} onPointerMove={move} onPointerUp={up}>
            <img src={img.url} alt="" draggable={false} />
            {[...rects, ...(draft ? [draft] : [])].map((r, i) => (
              <div
                key={i}
                className={`occl-rect ${i >= rects.length ? 'draft' : ''}`}
                style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` }}
              >
                {i < rects.length && (
                  <>
                    <span>{i + 1}</span>
                    <button
                      type="button"
                      className="io-del"
                      aria-label={`Kasten ${i + 1} entfernen`}
                      onClick={() => updateRects((all) => all.filter((_, k) => k !== i))}
                    >
                      <IconTrash size={12} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="form-grid">
            <div>
              <label className="field-label" htmlFor="occl-header">
                Überschrift (optional)
              </label>
              <input id="occl-header" className="input" value={header} onChange={(e) => setHeader(e.target.value)} placeholder="z. B. Aufbau des Herzens" />
            </div>
            <div>
              <label className="field-label" htmlFor="occl-extra">
                Zusatz auf der Rückseite (optional)
              </label>
              <input id="occl-extra" className="input" value={extra} onChange={(e) => setExtra(e.target.value)} />
            </div>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={hideAll} onChange={(e) => setHideAll(e.target.checked)} />
            <span>Alle Stellen verdecken, eine erraten (sonst ist nur die gefragte Stelle verdeckt)</span>
          </label>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setImg(null);
              setRects([]);
              setHistory([]);
              setAutoStatus('');
              setAutoErr('');
            }}
          >
            Anderes Bild wählen
          </button>
        </>
      )}
    </>
  );
  // inside the shared "Neue Karte" window: only the content, the buttons go into its footer
  if (embed) return <>{body}{embed.footerEl && createPortal(footer, embed.footerEl)}</>;
  return (
    <Modal wide title="Bildverdeckung erstellen" onClose={onClose} footer={footer}>
      {body}
    </Modal>
  );
}
