import { useMemo, useState } from 'react';
import { IconCards, IconDownload } from '../Icons';
import { mediaPutMany } from '../../lib/db';
import { DIAGRAM_TEMPLATES, renderDiagramSvg, type DiagramKind } from '../../lib/diagramStudio';
import { addCards, useData } from '../../lib/store';
import { notify } from '../../lib/undo';
import { download } from '../../lib/util';

export function DiagramStudioTool() {
  const data = useData();
  const decks = data.decks.filter((d) => !d.archived);
  const dark = data.settings.theme === 'dark';

  const [code, setCode] = useState(DIAGRAM_TEMPLATES.flowchart.code);
  const [zoom, setZoom] = useState(100);
  const [saveOpen, setSaveOpen] = useState(false);
  const [targetDeckId, setTargetDeckId] = useState(() => decks[0]?.id ?? '');
  const [cardFront, setCardFront] = useState('Beschreibe dieses Diagramm:');
  const [diagramSide, setDiagramSide] = useState<'front' | 'back'>('back');

  const rendered = useMemo(() => renderDiagramSvg(code, dark ? 'dark' : 'light'), [code, dark]);
  const previewSrc = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rendered.svg)}`, [rendered.svg]);

  const loadTemplate = (kind: DiagramKind) => {
    setCode(DIAGRAM_TEMPLATES[kind].code);
  };

  const downloadSvg = () => {
    download(`merkora-${rendered.kind}.svg`, rendered.svg, 'image/svg+xml');
    notify('SVG-Diagramm heruntergeladen.');
  };

  const saveAsCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const did = targetDeckId || decks[0]?.id;
    if (!did) return;
    const mediaId = `diag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const blob = new Blob([rendered.svg], { type: 'image/svg+xml' });
    await mediaPutMany([{ id: mediaId, rec: { blob, name: `${rendered.kind}.svg`, type: 'image/svg+xml' } }]);
    const imgHtml = `<img data-media="${mediaId}" alt="${rendered.kind} Diagramm">`;
    const q = cardFront.trim() || 'Erkläre dieses Diagramm:';
    addCards(did, [
      diagramSide === 'front'
        ? { front: `<p>${q}</p>${imgHtml}`, back: `<pre>${code.replace(/</g, '&lt;')}</pre>`, html: true }
        : { front: q, back: imgHtml, html: true },
    ]);
    setSaveOpen(false);
    notify('Diagramm als Bild-Lernkarte ins Deck gespeichert.');
  };

  return (
    <section className="panel diag-tool">
      <div className="panel-head">
        <div>
          <h2>Diagramm-Studio (Flowchart, UML, Sequenz, ER)</h2>
          <p className="muted small">
            Mermaid-ähnliche Textsyntax mit Live-SVG-Vorschau, Download und 1-Klick-Übernahme ins Karteikarten-Deck.
          </p>
        </div>
        <div className="row-gap">
          <button type="button" className="btn outline sm" onClick={downloadSvg}>
            <IconDownload size={14} /> SVG herunterladen
          </button>
          {decks.length > 0 && (
            <button type="button" className="btn outline sm" onClick={() => setSaveOpen((v) => !v)}>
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
            className={'chip' + (rendered.kind === k ? ' on' : '')}
            onClick={() => loadTemplate(k)}
          >
            {DIAGRAM_TEMPLATES[k].label}
          </button>
        ))}
        <span className="muted small" style={{ marginLeft: 'auto' }}>
          {rendered.nodeCount} Elemente · {rendered.edgeCount} Verbindungen
        </span>
      </div>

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
            rows={14}
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Diagramm-Code"
          />
          <small className="muted">
            Syntax: <code>A[Box] --&gt;|Ja| B&#123;Entscheidung&#125;</code> · <code>A-&gt;&gt;B: Text</code> · <code>A ||--o&#123; B : rel</code>
          </small>
        </div>

        <div className="diag-preview">
          <div className="diag-preview-bar">
            <small className="muted">Live-SVG ({DIAGRAM_TEMPLATES[rendered.kind].label})</small>
            <label className="row-gap small muted">
              Zoom {zoom}%
              <input type="range" min={60} max={160} step={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </label>
          </div>
          <div className="diag-svg-scroll">
            <img src={previewSrc} alt="Diagramm-Vorschau" style={{ width: `${zoom}%`, minWidth: 240, maxWidth: 'none', height: 'auto', display: 'block' }} />
          </div>
        </div>
      </div>
    </section>
  );
}
