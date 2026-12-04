import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import type * as THREE from 'three';
import {
  MODELS_3D,
  PACK_3D_MODELS,
  type Hotspot3D,
  type Model3DCat,
  type Model3DDef,
} from '../../lib/models3d';
import { useInstalledPacks } from '../../lib/packHooks';
import { IconPause, IconPlay, IconRefresh, IconUpload } from '../Icons';
import type { Three3DViewportHandle } from './Three3DViewport';

const LazyViewport = lazy(() => import('./Three3DViewport'));

const CATS: ('Alle' | Model3DCat)[] = ['Alle', 'Biologie', 'Chemie', 'Physik', 'Astronomie', 'Mathematik'];

/**
 * Interactive 60-FPS Three.js PBR 3D Models Studio:
 * - Procedural Studio HDRI + 3-point lighting, real-time cross-section clipping plane, X-Ray glass & 0-100% Exploded View
 * - High-detail procedural biological, chemical, physical & mathematical models + .glb / .gltf / .stl / .obj / .pdb / .xyz import
 */
export function Models3DTool() {
  const [cat, setCat] = useState<'Alle' | Model3DCat>('Alle');
  const [modelId, setModelId] = useState(MODELS_3D[0].id);
  const [variantId, setVariantId] = useState<string | undefined>(undefined);
  const [customModel, setCustomModel] = useState<{ id: string; name: string; group: THREE.Group; hotspots: Hotspot3D[] } | null>(null);
  const [customError, setCustomError] = useState('');
  const [autoSpin, setAutoSpin] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [xray, setXray] = useState(false);
  const [spaceFilling, setSpaceFilling] = useState(false);
  const [explode, setExplode] = useState(0);
  const [clip, setClip] = useState(0);
  const [hiddenLayers, setHiddenLayers] = useState<string[]>([]);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);
  const [quizOn, setQuizOn] = useState(false);
  const [quizTargetId, setQuizTargetId] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [quizScore, setQuizScore] = useState({ right: 0, total: 0 });
  const [webglReady, setWebglReady] = useState(true);
  const installedPacks = useInstalledPacks();
  const hasAtlasPro = installedPacks.includes('pack-3d-atlas');
  const availableModels = useMemo(() => (hasAtlasPro ? [...MODELS_3D, ...PACK_3D_MODELS] : MODELS_3D), [hasAtlasPro]);

  const vpRef = useRef<Three3DViewportHandle>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const builtInModel = useMemo(() => availableModels.find((m) => m.id === modelId) ?? availableModels[0], [availableModels, modelId]);
  const model: Model3DDef = useMemo(() => {
    if (customModel) {
      return {
        id: '__custom__',
        title: customModel.name,
        category: 'Chemie',
        summary: 'Eigenes 3D-Modell / Molekül – lokal per Three.js PBR gerendert.',
        defaultRot: [0.32, 0.55],
        build: () => ({ primitives: [], hotspots: customModel.hotspots }),
      };
    }
    return builtInModel;
  }, [builtInModel, customModel]);

  const currentVariant = variantId && model.variants?.some((v) => v.id === variantId) ? variantId : model.variants?.[0]?.id;
  const filteredModels = useMemo(() => availableModels.filter((m) => cat === 'Alle' || m.category === cat), [availableModels, cat]);
  const hiddenSet = useMemo(() => new Set(hiddenLayers), [hiddenLayers]);

  const staticScene = useMemo(() => model.build(0, currentVariant), [model, currentVariant]);
  const visibleHotspots = useMemo(
    () => (customModel ? customModel.hotspots : staticScene.hotspots.filter((h) => !h.layer || !hiddenSet.has(h.layer))),
    [customModel, staticScene, hiddenSet],
  );
  const selectedHotspot = visibleHotspots.find((h) => h.id === activeSpot) ?? visibleHotspots[0] ?? null;

  const pickNextQuiz = (spots: typeof visibleHotspots, excludeId?: string | null) => {
    const pool = spots.filter((s) => s.id !== excludeId);
    const list = pool.length ? pool : spots;
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)].id;
  };

  const resetViewFor = (next: Model3DDef) => {
    setActiveSpot(null);
    setHiddenLayers([]);
    setExplode(0);
    setClip(0);
    setXray(false);
    setSpaceFilling(false);
    setQuizOn(false);
    setQuizTargetId(null);
    setQuizFeedback(null);
    vpRef.current?.resetCamera(next.defaultRot);
  };

  const selectModel = (id: string) => {
    const next = availableModels.find((m) => m.id === id);
    if (!next) return;
    setCustomModel(null);
    setCustomError('');
    setModelId(next.id);
    setVariantId(next.variants?.[0]?.id);
    resetViewFor(next);
  };

  const toggleLayer = (id: string) => {
    setHiddenLayers((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const startOrStopQuiz = () => {
    if (quizOn) {
      setQuizOn(false);
      setQuizTargetId(null);
      setQuizFeedback(null);
      return;
    }
    if (visibleHotspots.length < 2) return;
    setQuizOn(true);
    setQuizScore({ right: 0, total: 0 });
    setQuizFeedback(null);
    setActiveSpot(null);
    setQuizTargetId(pickNextQuiz(visibleHotspots, null));
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setCustomError('');
    try {
      const { loadCustom3DFile } = await import('../../lib/threeStudio');
      const loaded = await loadCustom3DFile(file);
      setCustomModel({ id: String(Date.now()), name: loaded.name, group: loaded.group, hotspots: loaded.hotspots });
      resetViewFor({
        id: '__custom__',
        title: loaded.name,
        category: 'Chemie',
        summary: '',
        defaultRot: [0.32, 0.55],
        build: () => ({ primitives: [], hotspots: loaded.hotspots }),
      });
    } catch (e) {
      setCustomError((e as Error).message || 'Datei konnte nicht als 3D-Modell gelesen werden.');
    }
  };

  const onHotspotPick = (id: string) => {
    if (quizOn && quizTargetId) {
      const target = visibleHotspots.find((h) => h.id === quizTargetId);
      const clicked = visibleHotspots.find((h) => h.id === id);
      if (id === quizTargetId) {
        setQuizScore((s) => ({ right: s.right + 1, total: s.total + 1 }));
        setQuizFeedback({ ok: true, msg: `Richtig! ${target?.label ?? ''}` });
        setQuizTargetId(pickNextQuiz(visibleHotspots, quizTargetId));
      } else {
        setQuizScore((s) => ({ right: s.right, total: s.total + 1 }));
        setQuizFeedback({ ok: false, msg: `Das war „${clicked?.label ?? ''}“ – gesucht ist „${target?.label ?? ''}“.` });
      }
      return;
    }
    const nextId = activeSpot === id ? null : id;
    setActiveSpot(nextId);
    if (nextId) {
      const hs = visibleHotspots.find((h) => h.id === nextId);
      if (hs) vpRef.current?.focusHotspot(hs.pos);
    } else {
      vpRef.current?.focusHotspot([0, 0, 0]);
    }
  };

  const quizTarget = quizOn && quizTargetId ? visibleHotspots.find((h) => h.id === quizTargetId) : null;
  const hasLayers = !customModel && Boolean(model.layers?.length);
  const isMolOrDna = !customModel && (model.id === 'molecules' || model.id === 'dna');

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Interaktive 3D-Modelle {webglReady && <span className="badge">Three.js PBR</span>}</h2>
          <p className="muted small">
            {availableModels.length} hochdetaillierte 3D-Modelle mit Querschnitt, Röntgen-Modus, 3D-Quiz &amp; .glb/.gltf/.stl/.obj/.pdb/.xyz-Import – 100 % offline.
          </p>
        </div>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <input
            ref={fileRef}
            type="file"
            accept=".glb,.gltf,.stl,.obj,.pdb,.xyz"
            style={{ display: 'none' }}
            onChange={(e) => {
              void handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()} title="Eigenes 3D-Modell (.glb, .gltf, .stl, .obj) oder Molekül (.pdb, .xyz) laden">
            <IconUpload size={13} /> 3D / .glb laden
          </button>
          <button type="button" className="btn ghost sm" onClick={() => setAutoSpin((v) => !v)}>
            {autoSpin ? <IconPause size={13} /> : <IconPlay size={13} />} {autoSpin ? 'Stopp' : 'Drehen'}
          </button>
          <button type="button" className={'chip' + (showLabels ? ' on' : '')} onClick={() => setShowLabels((v) => !v)}>
            Labels
          </button>
          <button type="button" className={'chip' + (xray ? ' on' : '')} onClick={() => setXray((v) => !v)} title="Röntgen- / Glas-Ansicht">
            Röntgen
          </button>
          {isMolOrDna && (
            <button type="button" className={'chip' + (spaceFilling ? ' on' : '')} onClick={() => setSpaceFilling((v) => !v)} title="Zwischen Kugel-Stab und Kalottenmodell wechseln">
              Kalotten
            </button>
          )}
          {visibleHotspots.length >= 2 && (
            <button type="button" className={'chip' + (quizOn ? ' on' : '')} onClick={startOrStopQuiz}>
              3D-Quiz
            </button>
          )}
          <button type="button" className="btn ghost sm" onClick={() => vpRef.current?.zoomBy(1.18)} aria-label="Verkleinern">
            −
          </button>
          <button type="button" className="btn ghost sm" onClick={() => vpRef.current?.zoomBy(0.84)} aria-label="Vergrößern">
            +
          </button>
          <button type="button" className="btn ghost sm" onClick={() => resetViewFor(model)} title="Ansicht zurücksetzen">
            <IconRefresh size={13} /> Reset
          </button>
        </div>
      </div>

      {customError && <p className="form-error" style={{ marginBottom: 10 }}>{customError}</p>}

      <div className="chips" style={{ marginBottom: 10 }}>
        {CATS.map((c) => (
          <button key={c} type="button" className={'chip' + (cat === c && !customModel ? ' on' : '')} onClick={() => (setCustomModel(null), setCat(c))}>
            {c}
          </button>
        ))}
        {customModel && <span className="chip on">Eigene Datei: {customModel.name}</span>}
      </div>

      <div className="m3d-layout">
        <div className="m3d-list">
          {filteredModels.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`m3d-card${!customModel && m.id === builtInModel.id ? ' on' : ''}`}
              onClick={() => selectModel(m.id)}
            >
              <small className="muted">{m.category}</small>
              <b>{m.title}</b>
            </button>
          ))}
        </div>

        <div className="m3d-stage-col">
          {model.variants && (
            <div className="chips" style={{ marginTop: 0 }}>
              {model.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={'chip' + (currentVariant === v.id ? ' on' : '')}
                  onClick={() => {
                    setVariantId(v.id);
                    setActiveSpot(null);
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          <div className="m3d-pro-bar">
            {hasLayers && (
              <div className="m3d-layers">
                <small className="muted">Schichten:</small>
                {model.layers!.map((l) => {
                  const visible = !hiddenSet.has(l.id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`chip sm${visible ? ' on' : ''}`}
                      onClick={() => toggleLayer(l.id)}
                      title={visible ? `${l.label} ausblenden` : `${l.label} einblenden`}
                    >
                      <i className="m3d-layer-dot" style={{ background: l.color }} aria-hidden="true" />
                      {l.label}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="m3d-sliders">
              {hasLayers && (
                <label className="m3d-explode">
                  <small className="muted">Explosion</small>
                  <input type="range" min={0} max={1} step={0.02} value={explode} onChange={(e) => setExplode(Number(e.target.value))} aria-label="Explosionsansicht" />
                  <small className="muted">{Math.round(explode * 100)}%</small>
                </label>
              )}
              <label className="m3d-explode" title="Schneidet das 3D-Modell live auf, um ins Innere zu blicken">
                <small className="muted">Querschnitt</small>
                <input type="range" min={0} max={1} step={0.02} value={clip} onChange={(e) => setClip(Number(e.target.value))} aria-label="3D-Querschnitt" />
                <small className="muted">{Math.round(clip * 100)}%</small>
              </label>
            </div>
          </div>

          {quizOn && quizTarget && (
            <div className="m3d-quiz-banner">
              <div>
                <small className="muted">3D-Quiz ({quizScore.right}/{quizScore.total} richtig)</small>
                <b>Finde im 3D-Modell: {quizTarget.label}</b>
                {quizFeedback && (
                  <small className={quizFeedback.ok ? 'm3d-q-ok' : 'm3d-q-err'}>{quizFeedback.msg}</small>
                )}
              </div>
              <button type="button" className="btn ghost sm" onClick={startOrStopQuiz}>
                Quiz beenden
              </button>
            </div>
          )}

          <Suspense fallback={<div className="m3d-canvas-wrap m3d-studio-bg" style={{ minHeight: 380, display: 'grid', placeItems: 'center' }}><span className="muted small">3D-Engine wird geladen …</span></div>}>
            <LazyViewport
              ref={vpRef}
              modelId={model.id}
              variantId={currentVariant}
              custom={customModel}
              hiddenLayers={hiddenSet}
              explode={explode}
              clip={clip}
              xray={xray}
              spaceFilling={spaceFilling}
              autoSpin={autoSpin}
              showLabels={showLabels}
              activeSpot={activeSpot}
              quizOn={quizOn}
              onHotspotClick={onHotspotPick}
              onDropCustomFile={(f) => void handleImportFile(f)}
              onWebglStatus={setWebglReady}
            />
          </Suspense>

          {!quizOn && (
            <div className="m3d-info">
              <div className="chips" style={{ marginTop: 0 }}>
                {visibleHotspots.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    className={'chip' + (selectedHotspot?.id === hs.id ? ' on' : '')}
                    onClick={() => onHotspotPick(hs.id)}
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
          )}
        </div>
      </div>
    </section>
  );
}
