/**
 * Sketchcraft Studio – Free Digital Atelier (3 Layers, Symmetry, Value-Check, Color Harmony & PNG/SVG Export)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconDownload, IconEye, IconEyeOff, IconGrid, IconRefresh, IconTrash } from '../../components/Icons';
import { download } from '../../lib/util';
import { computeHarmonyPalette, HARMONY_LABELS, hslToHex, relativeLuminance, type HarmonyMode } from './colorTheory';
import { SketchCanvas } from './SketchCanvas';
import {
  deleteGallerySketch,
  saveGallerySketch,
  updateSketchSettings,
  type SketchGalleryItem,
  type SketchSettings,
  type SymmetryAxis,
} from './sketchStore';
import { strokesToSvg, type BrushTool, type StrokeRecord } from './strokeMath';

type Props = {
  settings: SketchSettings;
  gallery: SketchGalleryItem[];
};

type LayerDef = { id: 'guides' | 'sketch' | 'ink'; name: string };
const LAYERS: LayerDef[] = [
  { id: 'ink', name: 'Reinzeichnung' },
  { id: 'sketch', name: 'Skizze' },
  { id: 'guides', name: 'Hilfslinien' },
];

type CompOverlay = 'none' | 'thirds' | 'golden' | 'grid';

const BRUSHES: Array<{ id: BrushTool; label: string }> = [
  { id: 'pencil', label: 'Bleistift' },
  { id: 'fineliner', label: 'Fineliner' },
  { id: 'charcoal', label: 'Kohle' },
  { id: 'marker', label: 'Marker' },
  { id: 'eraser', label: 'Radierer' },
];

export function AtelierView({ settings, gallery }: Props) {
  const [strokes, setStrokes] = useState<StrokeRecord[]>([]);
  const [redoStack, setRedoStack] = useState<StrokeRecord[]>([]);
  const [activeLayer, setActiveLayer] = useState<LayerDef['id']>('sketch');
  const [hiddenLayers, setHiddenLayers] = useState<Set<string>>(() => new Set());
  const [layerOpacities, setLayerOpacities] = useState<Record<string, number>>({
    guides: 0.6,
    sketch: 0.9,
    ink: 1,
  });
  const [compOverlay, setCompOverlay] = useState<CompOverlay>('none');
  const [title, setTitle] = useState('Meine Skizze');
  const [savedNotice, setSavedNotice] = useState('');

  // Color harmony state
  const [hue, setHue] = useState(210);
  const [sat, setSat] = useState(68);
  const [lig, setLig] = useState(62);
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>('complementary');
  const [zoom, setZoom] = useState(100);
  const [flippedH, setFlippedH] = useState(false);
  const [replayIdx, setReplayIdx] = useState<number | null>(null);
  const [replaySpeed, setReplaySpeed] = useState<1 | 2 | 4>(2);
  const [refPhotoUrl, setRefPhotoUrl] = useState<string | null>(null);
  const [refGrayscale, setRefGrayscale] = useState(false);
  const [refImgEl, setRefImgEl] = useState<HTMLImageElement | null>(null);
  const [refOverlayOpacity, setRefOverlayOpacity] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const refFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (refPhotoUrl) URL.revokeObjectURL(refPhotoUrl);
    };
  }, [refPhotoUrl]);

  useEffect(() => {
    if (!refPhotoUrl) {
      setRefImgEl(null);
      return;
    }
    const img = new Image();
    img.onload = () => setRefImgEl(img);
    img.src = refPhotoUrl;
  }, [refPhotoUrl]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setFlippedH((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (replayIdx === null) return;
    if (replayIdx >= strokes.length) {
      const t = window.setTimeout(() => setReplayIdx(null), 420);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(
      () => setReplayIdx((n) => (n === null ? null : n + 1)),
      Math.max(45, Math.round(180 / replaySpeed)),
    );
    return () => window.clearTimeout(t);
  }, [replayIdx, strokes.length, replaySpeed]);

  const handlePickRefPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const nextUrl = URL.createObjectURL(file);
    setRefPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
  };

  const palette = useMemo(
    () => computeHarmonyPalette(hue, sat, lig, harmonyMode),
    [hue, sat, lig, harmonyMode],
  );
  const activeColorValue = Math.round(relativeLuminance(settings.color) * 100);

  const hiddenSet = useMemo(() => hiddenLayers, [hiddenLayers]);

  const onStrokeComplete = (st: StrokeRecord) => {
    setStrokes((prev) => [...prev, st]);
    setRedoStack([]);
  };

  const undo = () => {
    setStrokes((prev) => {
      if (!prev.length) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [last, ...r]);
      return prev.slice(0, -1);
    });
  };

  const redo = () => {
    setRedoStack((r) => {
      if (!r.length) return r;
      const [head, ...rest] = r;
      setStrokes((prev) => [...prev, head]);
      return rest;
    });
  };

  const toggleLayerHidden = (id: string) => {
    setHiddenLayers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderOverlay = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.save();
      if (settings.symmetryAxis === 'vertical') {
        ctx.strokeStyle = 'rgba(34,211,238,0.4)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w / 2, h);
        ctx.stroke();
      } else if (settings.symmetryAxis === 'horizontal') {
        ctx.strokeStyle = 'rgba(34,211,238,0.4)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
      }

      if (compOverlay === 'thirds') {
        ctx.strokeStyle = 'rgba(245,158,11,0.28)';
        ctx.setLineDash([]);
        ctx.lineWidth = 1.1;
        [w / 3, (2 * w) / 3].forEach((x) => {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        });
        [h / 3, (2 * h) / 3].forEach((y) => {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        });
      } else if (compOverlay === 'golden') {
        ctx.strokeStyle = 'rgba(245,158,11,0.3)';
        ctx.lineWidth = 1.1;
        [w * 0.382, w * 0.618].forEach((x) => {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        });
        [h * 0.382, h * 0.618].forEach((y) => {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        });
      } else if (compOverlay === 'grid') {
        ctx.strokeStyle = 'rgba(148,163,184,0.16)';
        ctx.lineWidth = 1;
        for (let x = 50; x < w; x += 50) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 50; y < h; y += 50) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    [settings.symmetryAxis, compOverlay],
  );

  const exportPng = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.toBlob((blob) => {
      if (blob) download(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'sketch'}.png`, blob);
    }, 'image/png');
  };

  const exportSvg = () => {
    const visibleStrokes = strokes.filter((s) => !hiddenLayers.has(s.layerId));
    const svg = strokesToSvg(visibleStrokes, 800, 500);
    download(
      `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'sketch'}.svg`,
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
    );
  };

  const saveToBook = () => {
    const c = canvasRef.current;
    if (!c) return;
    saveGallerySketch(title, c.toDataURL('image/png'));
    setSavedNotice('Gespeichert!');
    window.setTimeout(() => setSavedNotice(''), 1800);
  };

  return (
    <div className="sc-atelier-grid">
      <div className="sc-atelier-main">
        {/* Top Tool Rail */}
        <div className="sc-tool-bar">
          <div className="sc-seg">
            {BRUSHES.map((b) => (
              <button
                key={b.id}
                type="button"
                className={settings.tool === b.id ? 'on' : ''}
                onClick={() => updateSketchSettings({ tool: b.id })}
              >
                {b.label}
              </button>
            ))}
          </div>

          <label className="sc-slider-lbl">
            <span>Größe {settings.size}px</span>
            <input
              type="range"
              min={1}
              max={32}
              value={settings.size}
              onChange={(e) => updateSketchSettings({ size: Number(e.target.value) })}
            />
          </label>

          <label className="sc-slider-lbl">
            <span>Deckkraft {Math.round(settings.opacity * 100)}%</span>
            <input
              type="range"
              min={15}
              max={100}
              value={Math.round(settings.opacity * 100)}
              onChange={(e) => updateSketchSettings({ opacity: Number(e.target.value) / 100 })}
            />
          </label>

          <label className="sc-slider-lbl">
            <span>Stabilisator {Math.round(settings.stabilizer * 100)}%</span>
            <input
              type="range"
              min={0}
              max={85}
              value={Math.round(settings.stabilizer * 100)}
              onChange={(e) => updateSketchSettings({ stabilizer: Number(e.target.value) / 100 })}
            />
          </label>

          <div className="sc-row-gap">
            <select
              className="sc-select sm"
              aria-label="Symmetrie"
              value={settings.symmetryAxis}
              onChange={(e) => updateSketchSettings({ symmetryAxis: e.target.value as SymmetryAxis })}
            >
              <option value="none">Symmetrie: Aus</option>
              <option value="vertical">Spiegel: Vertikal</option>
              <option value="horizontal">Spiegel: Horizontal</option>
            </select>

            <select
              className="sc-select sm"
              aria-label="Kompositionshilfe"
              value={compOverlay}
              onChange={(e) => setCompOverlay(e.target.value as CompOverlay)}
            >
              <option value="none">Raster: Aus</option>
              <option value="thirds">Drittelregel</option>
              <option value="golden">Goldener Schnitt</option>
              <option value="grid">Quadrat-Raster</option>
            </select>

            <button
              type="button"
              className={`sc-chip${settings.grayscaleCheck ? ' on' : ''}`}
              onClick={() => updateSketchSettings({ grayscaleCheck: !settings.grayscaleCheck })}
              title="Schaltet auf Graustufen um Tonwerte & Kontrast zu prüfen"
            >
              <IconGrid size={12} /> Graustufen
            </button>

            <button
              type="button"
              className={`sc-chip${flippedH ? ' on' : ''}`}
              onClick={() => setFlippedH((v) => !v)}
              title="Leinwand horizontal spiegeln zur Proportionskontrolle (Taste H)"
            >
              Spiegeln (H)
            </button>

            <button
              type="button"
              className={`sc-chip${replayIdx !== null ? ' on' : ''}`}
              disabled={!strokes.length}
              onClick={() => setReplayIdx((r) => (r === null ? (strokes.length ? 1 : null) : null))}
              title="Zeichen-Timelapse Schritt für Schritt abspielen"
            >
              {replayIdx !== null ? 'Stopp' : 'Replay'}
            </button>
            <button
              type="button"
              className="sc-btn ghost sm"
              disabled={!strokes.length}
              onClick={() => setReplaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
              title="Timelapse-Geschwindigkeit wechseln"
            >
              {replaySpeed}×
            </button>

            <div className="sc-zoom-grp" role="group" aria-label="Zeichenfläche Zoom">
              <button
                type="button"
                className="sc-btn ghost sm"
                disabled={zoom <= 50}
                onClick={() => setZoom((z) => Math.max(50, z - 25))}
                aria-label="Herauszoomen"
              >
                −
              </button>
              <button
                type="button"
                className="sc-btn ghost sm"
                onClick={() => setZoom(100)}
                aria-label="Zoom auf 100 Prozent zurücksetzen"
              >
                {zoom}%
              </button>
              <button
                type="button"
                className="sc-btn ghost sm"
                disabled={zoom >= 200}
                onClick={() => setZoom((z) => Math.min(200, z + 25))}
                aria-label="Hineinzoomen"
              >
                +
              </button>
            </div>

            <button type="button" className="sc-btn ghost sm" disabled={!strokes.length} onClick={undo}>
              Undo
            </button>
            <button type="button" className="sc-btn ghost sm" disabled={!redoStack.length} onClick={redo}>
              Redo
            </button>
            <button
              type="button"
              className="sc-btn ghost sm"
              onClick={() => {
                setStrokes([]);
                setRedoStack([]);
              }}
            >
              <IconRefresh size={12} /> Leeren
            </button>
          </div>
        </div>

        <div className="sc-canvas-frame">
          <div className="sc-canvas-zoom" style={{ width: `${zoom}%` }}>
            <SketchCanvas
              strokes={replayIdx === null ? strokes : strokes.slice(0, replayIdx)}
              activeLayerId={activeLayer}
              hiddenLayers={hiddenSet}
              layerOpacities={layerOpacities}
              tool={settings.tool}
              color={settings.color}
              size={settings.size}
              opacity={settings.opacity}
              stabilizer={settings.stabilizer}
              symmetryAxis={settings.symmetryAxis}
              grayscaleCheck={settings.grayscaleCheck}
              flippedH={flippedH}
              refOverlayImg={refImgEl}
              refOverlayOpacity={refOverlayOpacity}
              exportCanvasRef={canvasRef}
              onStrokeComplete={onStrokeComplete}
              onTwoFingerUndo={undo}
              renderOverlay={renderOverlay}
            />
          </div>
        </div>
      </div>

      {/* Right Atelier Panel: Layers + Color Harmony + Export */}
      <aside className="sc-atelier-side">
        <section className="sc-card">
          <div className="sc-side-head">
            <b>Ebenen (3)</b>
            <button
              type="button"
              className="sc-btn ghost sm"
              onClick={() => setStrokes((prev) => prev.filter((s) => s.layerId !== activeLayer))}
            >
              Ebene leeren
            </button>
          </div>
          <div className="sc-layer-list">
            {LAYERS.map((l) => {
              const hidden = hiddenLayers.has(l.id);
              const count = strokes.filter((s) => s.layerId === l.id).length;
              return (
                <div key={l.id} className={`sc-layer-row${activeLayer === l.id ? ' on' : ''}`}>
                  <button type="button" className="sc-layer-pick" onClick={() => setActiveLayer(l.id)}>
                    <b>{l.name}</b>
                    <small className="sc-muted">{count} Striche</small>
                  </button>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={Math.round((layerOpacities[l.id] ?? 1) * 100)}
                    aria-label={`${l.name} Deckkraft`}
                    onChange={(e) =>
                      setLayerOpacities((prev) => ({ ...prev, [l.id]: Number(e.target.value) / 100 }))
                    }
                    style={{ width: 62 }}
                  />
                  <button
                    type="button"
                    className="sc-btn ghost sm"
                    aria-label={hidden ? 'Ebene einblenden' : 'Ebene ausblenden'}
                    onClick={() => toggleLayerHidden(l.id)}
                  >
                    {hidden ? <IconEyeOff size={13} /> : <IconEye size={13} />}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="sc-card">
          <div className="sc-side-head">
            <b>Referenzfoto</b>
            <button
              type="button"
              className="sc-btn outline sm"
              onClick={() => refFileInputRef.current?.click()}
            >
              Foto wählen
            </button>
            <input
              ref={refFileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handlePickRefPhoto}
            />
          </div>
          {refPhotoUrl ? (
            <>
              <img
                src={refPhotoUrl}
                alt="Referenzfoto"
                className={`sc-ref-img${refGrayscale ? ' grayscale' : ''}`}
              />
              <div className="sc-row-gap">
                <button
                  type="button"
                  className={`sc-chip${refGrayscale ? ' on' : ''}`}
                  onClick={() => setRefGrayscale((v) => !v)}
                >
                  Graustufen
                </button>
                <button
                  type="button"
                  className="sc-btn ghost sm"
                  onClick={() => {
                    if (refPhotoUrl) URL.revokeObjectURL(refPhotoUrl);
                    setRefPhotoUrl(null);
                    setRefOverlayOpacity(0);
                  }}
                >
                  Entfernen
                </button>
              </div>
              <label className="sc-light-row" style={{ marginTop: 6 }}>
                <small className="sc-muted">Auf Zeichenfläche ({Math.round(refOverlayOpacity * 100)} %)</small>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={Math.round(refOverlayOpacity * 100)}
                  onChange={(e) => setRefOverlayOpacity(Number(e.target.value) / 100)}
                  aria-label="Referenzfoto Deckkraft auf Zeichenfläche"
                />
              </label>
            </>
          ) : (
            <small className="sc-muted">
              Lade lokal ein Motiv- oder Porträtfoto (Tonwert-Check in Graustufen inklusive).
            </small>
          )}
        </section>

        <section className="sc-card">
          <div className="sc-side-head">
            <b>Farbharmonie &amp; Tonwert</b>
            <span className="sc-badge">
              <span className="sc-swatch-dot" style={{ background: settings.color }} />
              Hell {activeColorValue} %
            </span>
          </div>

          <select
            className="sc-select sm"
            aria-label="Harmonie-Modus"
            value={harmonyMode}
            onChange={(e) => setHarmonyMode(e.target.value as HarmonyMode)}
          >
            {(Object.keys(HARMONY_LABELS) as HarmonyMode[]).map((m) => (
              <option key={m} value={m}>
                {HARMONY_LABELS[m]}
              </option>
            ))}
          </select>

          <div className="sc-hue-sliders">
            <label className="sc-slider-lbl">
              <span>Farbton {hue}°</span>
              <input
                type="range"
                min={0}
                max={359}
                value={hue}
                onChange={(e) => {
                  const h = Number(e.target.value);
                  setHue(h);
                  updateSketchSettings({ color: hslToHex(h, sat, lig), tool: settings.tool === 'eraser' ? 'pencil' : settings.tool });
                }}
              />
            </label>
            <label className="sc-slider-lbl">
              <span>Sättigung {sat}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={sat}
                onChange={(e) => {
                  const s = Number(e.target.value);
                  setSat(s);
                  updateSketchSettings({ color: hslToHex(hue, s, lig) });
                }}
              />
            </label>
            <label className="sc-slider-lbl">
              <span>Helligkeit {lig}%</span>
              <input
                type="range"
                min={10}
                max={95}
                value={lig}
                onChange={(e) => {
                  const lv = Number(e.target.value);
                  setLig(lv);
                  updateSketchSettings({ color: hslToHex(hue, sat, lv) });
                }}
              />
            </label>
          </div>

          <div className="sc-swatches">
            {['#f8fafc', '#94a3b8', '#0f172a', ...palette.map((p) => p.hex)].map((hex, i) => (
              <button
                key={`${hex}-${i}`}
                type="button"
                className={`sc-swatch-btn${settings.color.toLowerCase() === hex.toLowerCase() ? ' on' : ''}`}
                style={{ background: hex }}
                aria-label={`Farbe ${hex}`}
                onClick={() =>
                  updateSketchSettings({
                    color: hex,
                    tool: settings.tool === 'eraser' ? 'pencil' : settings.tool,
                  })
                }
              />
            ))}
          </div>
        </section>

        <section className="sc-card">
          <b>Skizzenbuch &amp; Export</b>
          <div className="sc-row-gap">
            <input
              type="text"
              className="sc-input sm"
              value={title}
              aria-label="Titel der Skizze"
              onChange={(e) => setTitle(e.target.value)}
            />
            <button type="button" className="sc-btn primary sm" onClick={saveToBook}>
              {savedNotice ? <IconCheck size={12} /> : null} {savedNotice || 'Speichern'}
            </button>
          </div>
          <div className="sc-row-gap">
            <button type="button" className="sc-btn outline sm" onClick={exportPng}>
              <IconDownload size={12} /> PNG
            </button>
            <button type="button" className="sc-btn outline sm" onClick={exportSvg}>
              <IconDownload size={12} /> SVG
            </button>
          </div>

          {gallery.length > 0 && (
            <div className="sc-thumb-strip" style={{ marginTop: 6 }}>
              {gallery.slice(0, 4).map((g) => (
                <div key={g.id} className="sc-thumb-card">
                  <img src={g.dataUrl} alt={g.title} />
                  <div className="sc-thumb-meta">
                    <small>{g.title}</small>
                    <button
                      type="button"
                      className="sc-btn ghost sm"
                      aria-label="Skizze löschen"
                      onClick={() => deleteGallerySketch(g.id)}
                    >
                      <IconTrash size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}
