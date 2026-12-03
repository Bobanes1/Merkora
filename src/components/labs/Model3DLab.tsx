import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { MODELS_3D } from '../../lib/models3d';
import type { LabSpec } from '../../lib/practice';
import { IconPause, IconPlay, IconRefresh } from '../Icons';
import type { Three3DViewportHandle } from '../tools/Three3DViewport';

const LazyViewport = lazy(() => import('../tools/Three3DViewport'));

type Model3DLabSpec = Extract<LabSpec, { type: 'model3d' }>;

/**
 * Compact embedded Three.js PBR 3D Model viewer for Skill lessons & Practice sets.
 * Starts preconfigured on the lesson's model, variant, and optional focus hotspot,
 * with smooth orbit rotation, zoom, removable layers, exploded view, live cross-section & X-Ray mode.
 */
export function Model3DLab({ spec }: { spec: Model3DLabSpec }) {
  const model = useMemo(() => MODELS_3D.find((m) => m.id === spec.modelId) ?? MODELS_3D[0], [spec.modelId]);
  const [variantId, setVariantId] = useState<string | undefined>(() =>
    spec.variantId && model.variants?.some((v) => v.id === spec.variantId) ? spec.variantId : model.variants?.[0]?.id,
  );
  const [autoSpin, setAutoSpin] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [xray, setXray] = useState(false);
  const [spaceFilling, setSpaceFilling] = useState(false);
  const [explode, setExplode] = useState(0);
  const [clip, setClip] = useState(0);
  const [hiddenLayers, setHiddenLayers] = useState<string[]>([]);
  const [activeSpot, setActiveSpot] = useState<string | null>(spec.focusPart ?? null);

  const vpRef = useRef<Three3DViewportHandle>(null);

  const currentVariant = variantId && model.variants?.some((v) => v.id === variantId) ? variantId : model.variants?.[0]?.id;
  const hiddenSet = useMemo(() => new Set(hiddenLayers), [hiddenLayers]);
  const staticScene = useMemo(() => model.build(0, currentVariant), [model, currentVariant]);
  const visibleHotspots = useMemo(
    () => staticScene.hotspots.filter((h) => !h.layer || !hiddenSet.has(h.layer)),
    [staticScene, hiddenSet],
  );
  const selectedHotspot = visibleHotspots.find((h) => h.id === activeSpot) ?? visibleHotspots[0] ?? null;

  const toggleLayer = (id: string) => {
    setHiddenLayers((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const pickHotspot = (id: string) => {
    const next = activeSpot === id ? null : id;
    setActiveSpot(next);
    if (next) {
      const hs = visibleHotspots.find((h) => h.id === next);
      if (hs) vpRef.current?.focusHotspot(hs.pos);
    } else {
      vpRef.current?.focusHotspot([0, 0, 0]);
    }
  };

  const isMolOrDna = model.id === 'molecules' || model.id === 'dna';

  return (
    <div className="m3d-lab">
      <div className="row-gap" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 }}>
        <div className="chips" style={{ margin: 0 }}>
          {model.variants?.map((v) => (
            <button
              key={v.id}
              type="button"
              className={'chip sm' + (currentVariant === v.id ? ' on' : '')}
              onClick={() => (setVariantId(v.id), setActiveSpot(null))}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn ghost sm" onClick={() => setAutoSpin((v) => !v)}>
            {autoSpin ? <IconPause size={12} /> : <IconPlay size={12} />} {autoSpin ? 'Stopp' : 'Drehen'}
          </button>
          <button type="button" className={'chip sm' + (showLabels ? ' on' : '')} onClick={() => setShowLabels((v) => !v)}>
            Labels
          </button>
          <button type="button" className={'chip sm' + (xray ? ' on' : '')} onClick={() => setXray((v) => !v)}>
            Röntgen
          </button>
          {isMolOrDna && (
            <button type="button" className={'chip sm' + (spaceFilling ? ' on' : '')} onClick={() => setSpaceFilling((v) => !v)}>
              Kalotten
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm"
            title="Ansicht zurücksetzen"
            onClick={() => {
              setExplode(0);
              setClip(0);
              setXray(false);
              setSpaceFilling(false);
              setHiddenLayers([]);
              setActiveSpot(spec.focusPart ?? null);
              vpRef.current?.resetCamera(model.defaultRot);
            }}
          >
            <IconRefresh size={12} />
          </button>
        </div>
      </div>

      <div className="m3d-pro-bar" style={{ marginBottom: 8 }}>
        {model.layers && model.layers.length > 0 && (
          <div className="m3d-layers">
            <small className="muted">Schichten:</small>
            {model.layers.map((l) => {
              const visible = !hiddenSet.has(l.id);
              return (
                <button key={l.id} type="button" className={`chip sm${visible ? ' on' : ''}`} onClick={() => toggleLayer(l.id)}>
                  <i className="m3d-layer-dot" style={{ background: l.color }} aria-hidden="true" />
                  {l.label}
                </button>
              );
            })}
          </div>
        )}
        <div className="m3d-sliders">
          {model.layers && model.layers.length > 0 && (
            <label className="m3d-explode">
              <small className="muted">Explosion</small>
              <input type="range" min={0} max={1} step={0.02} value={explode} onChange={(e) => setExplode(Number(e.target.value))} aria-label="Explosionsansicht" />
              <small className="muted">{Math.round(explode * 100)}%</small>
            </label>
          )}
          <label className="m3d-explode">
            <small className="muted">Querschnitt</small>
            <input type="range" min={0} max={1} step={0.02} value={clip} onChange={(e) => setClip(Number(e.target.value))} aria-label="Querschnitt" />
            <small className="muted">{Math.round(clip * 100)}%</small>
          </label>
        </div>
      </div>

      <Suspense fallback={<div className="m3d-canvas-wrap m3d-studio-bg" style={{ minHeight: 280, display: 'grid', placeItems: 'center' }}><span className="muted small">3D-Modell lädt …</span></div>}>
        <LazyViewport
          ref={vpRef}
          modelId={model.id}
          variantId={currentVariant}
          hiddenLayers={hiddenSet}
          explode={explode}
          clip={clip}
          xray={xray}
          spaceFilling={spaceFilling}
          autoSpin={autoSpin}
          showLabels={showLabels}
          activeSpot={activeSpot}
          embed
          onHotspotClick={pickHotspot}
        />
      </Suspense>

      <div className="m3d-info" style={{ marginTop: 8 }}>
        <div className="chips" style={{ marginTop: 0 }}>
          {visibleHotspots.map((hs) => (
            <button
              key={hs.id}
              type="button"
              className={'chip sm' + (selectedHotspot?.id === hs.id ? ' on' : '')}
              onClick={() => pickHotspot(hs.id)}
            >
              {hs.label}
            </button>
          ))}
        </div>
        {selectedHotspot ? (
          <p className="m3d-note">
            <b>{selectedHotspot.label}:</b> {selectedHotspot.note}
          </p>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            {model.summary}
          </p>
        )}
      </div>
    </div>
  );
}
