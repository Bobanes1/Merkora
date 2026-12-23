import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCards, IconDownload, IconNote } from '../Icons';
import { mediaPutMany } from '../../lib/db';
import { DIAGRAM_TEMPLATES, detectDiagramKind, renderDiagramSvg, type DiagramKind } from '../../lib/diagramStudio';
import { addCards, addCourseNote, setScratchNotes, useStore } from '../../lib/store';
import { notify } from '../../lib/undo';
import { download } from '../../lib/util';

let mermaidSeq = 0;

const SCRATCHPAD_VALUE = '__scratchpad__';

export type DiagramStudioToolProps = {
  compact?: boolean;
  initialCode?: string;
};

/**
 * Interactive Diagram Studio powered by lazy-loaded Mermaid.js (Flowchart, UML Class, Sequence, ER, State, Gantt, Mindmap)
 * with instant dark/light sync, SVG + PNG export, 1-click Save-as-Course-Note, and 1-click Save-as-Flashcard.
 */
export function DiagramStudioTool({ compact = false, initialCode }: DiagramStudioToolProps = {}) {
  const data = useStore((s) => s.data);
  const decks = data.decks.filter((d) => !d.archived);
  const courses = data.courses.filter((c) => !c.archived);
  const dark = data.settings.theme === 'dark';

  const [code, setCode] = useState(() => (initialCode?.trim() ? initialCode : DIAGRAM_TEMPLATES.flowchart.code));
  const [zoom, setZoom] = useState(100);
  const [saveOpen, setSaveOpen] = useState(false);
  const [noteSaveOpen, setNoteSaveOpen] = useState(false);
  const [targetDeckId, setTargetDeckId] = useState(() => decks[0]?.id ?? '');
  const [targetCourseId, setTargetCourseId] = useState(() => courses[0]?.id ?? SCRATCHPAD_VALUE);
  const [noteTitle, setNoteTitle] = useState('');
  const [cardFront, setCardFront] = useState('Beschreibe dieses Diagramm:');
  const [diagramSide, setDiagramSide] = useState<'front' | 'back'>('back');

  useEffect(() => {
    if (initialCode?.trim()) setCode(initialCode);
  }, [initialCode]);

  const kind = useMemo(() => detectDiagramKind(code), [code]);
  const fallback = useMemo(() => renderDiagramSvg(code, dark ? 'dark' : 'light'), [code, dark]);
  const [mermaidSvg, setMermaidSvg] = useState<string>('');
  const [syntaxError, setSyntaxError] = useState<string>('');
  const [engineReady, setEngineReady] = useState(false);
  const lastValidSvgRef = useRef<string>(fallback.svg);

  useEffect(() => {
    let alive = true;
    const timer = window.setTimeout(async () => {
      try {
        const mod = await import('mermaid');
        const mermaid = mod.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: dark ? 'dark' : 'default',
          fontFamily: 'Manrope, system-ui, sans-serif',
        });
        const id = `merkora_mmd_${++mermaidSeq}`;
        const { svg } = await mermaid.render(id, code.trim() || 'flowchart TD\nA[Leer]');
        if (!alive) return;
        lastValidSvgRef.current = svg;
        setMermaidSvg(svg);
        setSyntaxError('');
        setEngineReady(true);
      } catch (err) {
        if (!alive) return;
        const msg = err instanceof Error ? err.message.split('\n')[0] : 'Syntaxfehler im Diagramm-Code.';
        setSyntaxError(msg);
      }
    }, 160);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [code, dark]);

  const activeSvg = mermaidSvg || fallback.svg;
  const previewSrc = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(activeSvg)}`, [activeSvg]);

  const loadTemplate = (k: DiagramKind) => {
    setCode(DIAGRAM_TEMPLATES[k].code);
    setSyntaxError('');
  };

  const downloadSvg = () => {
    download(`merkora-${kind}.svg`, activeSvg, 'image/svg+xml');
    notify('SVG-Diagramm heruntergeladen.');
  };

  const downloadPng = () => {
    const img = new Image();
    const blob = new Blob([activeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const w = Math.max(400, img.naturalWidth || 960);
      const h = Math.max(240, img.naturalHeight || 540);
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = dark ? '#0b1414' : '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const a = document.createElement('a');
            const pngUrl = URL.createObjectURL(pngBlob);
            a.href = pngUrl;
            a.download = `merkora-${kind}.png`;
            a.click();
            URL.revokeObjectURL(pngUrl);
            notify('PNG-Diagramm heruntergeladen.');
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      notify('PNG-Export fehlgeschlagen — nutze bitte SVG.');
    };
    img.src = url;
  };

  const saveAsCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const did = targetDeckId || decks[0]?.id;
    if (!did) return;
    const mediaId = `diag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const blob = new Blob([activeSvg], { type: 'image/svg+xml' });
    await mediaPutMany([{ id: mediaId, rec: { blob, name: `${kind}.svg`, type: 'image/svg+xml' } }]);
    const imgHtml = `<img data-media="${mediaId}" alt="${kind} Diagramm">`;
    const q = cardFront.trim() || 'Erkläre dieses Diagramm:';
    addCards(did, [
      diagramSide === 'front'
        ? { front: `<p>${q}</p>${imgHtml}`, back: `<pre>${code.replace(/</g, '&lt;')}</pre>`, html: true }
        : { front: q, back: imgHtml, html: true },
    ]);
    setSaveOpen(false);
    notify('Diagramm als Bild-Lernkarte ins Deck gespeichert.');
  };

  const saveAsCourseNote = (e: React.FormEvent) => {
    e.preventDefault();
    const label = DIAGRAM_TEMPLATES[kind].label;
    const title = noteTitle.trim() || `Diagramm: ${label}`;
    const body = `## ${title}\n\n\`\`\`mermaid\n${code.trim()}\n\`\`\``;
    const picked = targetCourseId && courses.some((c) => c.id === targetCourseId) ? targetCourseId : courses.length && targetCourseId !== SCRATCHPAD_VALUE ? courses[0].id : SCRATCHPAD_VALUE;
    if (picked === SCRATCHPAD_VALUE) {
      setScratchNotes((prev) => [
        { id: `diag_${Date.now().toString(36)}`, title, body, updatedAt: Date.now() },
        ...prev,
      ]);
      notify(`Diagramm als Notiz „${title}“ im Notizblock gespeichert.`);
    } else {
      const course = courses.find((c) => c.id === picked);
      addCourseNote(picked, {
        title,
        mode: 'markdown',
        body,
        tags: ['diagramm', kind],
      });
      notify(`Diagramm als Kurs-Notiz in „${course?.name ?? 'Kurs'}“ gespeichert.`);
    }
    setNoteSaveOpen(false);
  };

  const inner = (
    <>
      <div className="panel-head">
        {!compact && (
          <div>
            <h2>Diagramm-Studio {engineReady && <span className="badge">Mermaid.js</span>}</h2>
            <p className="muted small">
              Flowchart, UML, Sequenz, ER, State, Gantt &amp; Mindmap mit Live-Vorschau, SVG/PNG-Export, Kurs-Notiz und 1-Klick-Karteikarte.
            </p>
          </div>
        )}
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn outline sm" onClick={downloadSvg}>
            <IconDownload size={14} /> SVG
          </button>
          <button type="button" className="btn outline sm" onClick={downloadPng}>
            <IconDownload size={14} /> PNG
          </button>
          <button
            type="button"
            className="btn outline sm"
            onClick={() => {
              setSaveOpen(false);
              setNoteTitle((t) => t || `Diagramm: ${DIAGRAM_TEMPLATES[kind].label}`);
              setNoteSaveOpen((v) => !v);
            }}
          >
            <IconNote size={14} /> Als Kurs-Notiz speichern
          </button>
          {decks.length > 0 && (
            <button
              type="button"
              className="btn outline sm"
              onClick={() => {
                setNoteSaveOpen(false);
                setSaveOpen((v) => !v);
              }}
            >
              <IconCards size={14} /> Als Karte speichern
            </button>
          )}
        </div>
      </div>

      <div className="chips" style={{ marginBottom: 10 }}>
        {(Object.keys(DIAGRAM_TEMPLATES) as DiagramKind[]).map((k) => (
          <button
            key={k}
            type="button"
            className={'chip' + (kind === k ? ' on' : '')}
            onClick={() => loadTemplate(k)}
          >
            {DIAGRAM_TEMPLATES[k].label}
          </button>
        ))}
      </div>

      {noteSaveOpen && (
        <form className="diag-save-bar" onSubmit={saveAsCourseNote}>
          <select
            className="input sm"
            value={targetCourseId}
            onChange={(e) => setTargetCourseId(e.target.value)}
            aria-label="Ziel-Kurs oder Notizblock"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                Kurs: {c.name}
              </option>
            ))}
            <option value={SCRATCHPAD_VALUE}>Notizblock (Schmierzettel)</option>
          </select>
          <input
            className="input sm grow"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder={`Titel (z. B. Diagramm: ${DIAGRAM_TEMPLATES[kind].label})`}
          />
          <button type="submit" className="btn primary sm">
            Speichern
          </button>
        </form>
      )}

      {saveOpen && (
        <form className="diag-save-bar" onSubmit={(e) => void saveAsCard(e)}>
          <select className="input sm" value={targetDeckId} onChange={(e) => setTargetDeckId(e.target.value)} aria-label="Ziel-Deck">
            {decks.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <input
            className="input sm grow"
            value={cardFront}
            onChange={(e) => setCardFront(e.target.value)}
            placeholder="Frage auf der Vorderseite …"
          />
          <select className="input sm" value={diagramSide} onChange={(e) => setDiagramSide(e.target.value as 'front' | 'back')}>
            <option value="back">Bild auf Rückseite</option>
            <option value="front">Bild auf Vorderseite</option>
          </select>
          <button type="submit" className="btn primary sm">In Deck legen</button>
        </form>
      )}

      <div className="diag-split">
        <div className="diag-editor">
          <textarea
            className="input diag-code"
            rows={compact ? 10 : 15}
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Diagramm-Code"
          />
          {syntaxError ? (
            <small className="form-error">{syntaxError}</small>
          ) : (
            <small className="muted">
              Mermaid-Syntax: <code>flowchart TD</code> · <code>classDiagram</code> · <code>sequenceDiagram</code> · <code>erDiagram</code> · <code>stateDiagram-v2</code> · <code>gantt</code> · <code>mindmap</code>
            </small>
          )}
        </div>

        <div className="diag-preview">
          <div className="diag-preview-bar">
            <small className="muted">Live-SVG ({DIAGRAM_TEMPLATES[kind].label})</small>
            <label className="row-gap small muted">
              Zoom {zoom}%
              <input type="range" min={60} max={180} step={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </label>
          </div>
          <div className="diag-svg-scroll">
            <img src={previewSrc} alt="Diagramm-Vorschau" style={{ width: `${zoom}%`, minWidth: 240, maxWidth: 'none', height: 'auto', display: 'block' }} />
          </div>
        </div>
      </div>
    </>
  );

  return compact ? <div className="diag-tool embedded">{inner}</div> : <section className="panel diag-tool">{inner}</section>;
}
