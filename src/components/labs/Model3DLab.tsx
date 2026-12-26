import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_MODELS_3D,
  findModel3D,
  getLayerHintForHotspot,
  project3D,
  resolveModel3DFromQuery,
  rotate3D,
  type Hotspot3D,
  type Model3DDef,
  type Vec3,
} from '../../lib/models3d';
import type { LabSpec } from '../../lib/practice';
import type { ProjectedHotspot, ThreeStudioEngine } from '../../lib/threeStudio';
import { playUi } from '../../lib/uiSound';
import { IconPause, IconPlay, IconRefresh } from '../Icons';

type Model3DLabSpec = Extract<LabSpec, { type: 'model3d' }>;

type QuizHighlight = { partId: string; tone: 'ok' | 'bad' | 'focus' } | null;

type QuizFeedback = {
  ok: boolean;
  clickedId: string;
  clickedLabel: string;
  msg: string;
  note?: string;
} | null;

function readInitialQuery(): { modelId: string; variantId?: string; elementSym?: string } | null {
  if (typeof window === 'undefined') return null;
  return resolveModel3DFromQuery(window.location.search);
}

function resolveInitialModel(spec: Model3DLabSpec): { modelId: string; variantId?: string; elementSym?: string } {
  const q = readInitialQuery();
  if (q && (!spec.modelId || spec.modelId === q.modelId || q.elementSym)) {
    return q;
  }
  const found = findModel3D(spec.modelId) ?? ALL_MODELS_3D[0];
  const variantId =
    spec.variantId && found.variants?.some((v) => v.id === spec.variantId)
      ? spec.variantId
      : found.variants?.[0]?.id;
  return { modelId: found.id, variantId };
}

/**
 * Interactive Three.js PBR 3D Model Viewer + „3D-Chirurg“ Raycast Quiz for ALL 15 built-in 3D models.
 * Supports smooth orbit rotation, zoom, removable layers, exploded view, live cross-section clipping,
 * X-Ray mode, direct 3D mesh raycasting with green/red glow feedback, URL `?el=Fe` hints & 2D Canvas fallback.
 */
export function Model3DLab({ spec }: { spec: Model3DLabSpec }) {
  const init = useMemo(() => resolveInitialModel(spec), [spec]);

  const [modelId, setModelId] = useState<string>(init.modelId);
  const [variantId, setVariantId] = useState<string | undefined>(init.variantId);
  const [elementSym] = useState<string | undefined>(init.elementSym);
  const [autoSpin, setAutoSpin] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [xray, setXray] = useState(false);
  const [spaceFilling, setSpaceFilling] = useState(false);
  const [explode, setExplode] = useState(0);
  const [clip, setClip] = useState(0);
  const [hiddenLayers, setHiddenLayers] = useState<string[]>([]);
  const [activeSpot, setActiveSpot] = useState<string | null>(spec.focusPart ?? null);

  // 3D-Chirurg Raycast Quiz state
  const [surgeonOn, setSurgeonOn] = useState(false);
  const [showQuizPins, setShowQuizPins] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<QuizFeedback>(null);
  const [highlightPart, setHighlightPart] = useState<QuizHighlight>(null);

  // Viewport engine / fallback state
  const [webglMode, setWebglMode] = useState<'loading' | 'webgl' | 'canvas2d'>('loading');
  const hostRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLCanvasElement>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ThreeStudioEngine | null>(null);
  const spotsRef = useRef<ProjectedHotspot[]>([]);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const fallbackRotRef = useRef<[number, number]>([0.28, 0.5]);
  const fallbackZoomRef = useRef(1);
  const fallbackHitListRef = useRef<{ partId: string; x: number; y: number; r: number; z: number }[]>([]);
  const fallbackDragRef = useRef<{ lastX: number; lastY: number; moved: boolean } | null>(null);

  const model: Model3DDef = useMemo(() => findModel3D(modelId) ?? ALL_MODELS_3D[0], [modelId]);
  const currentVariant =
    variantId && model.variants?.some((v) => v.id === variantId) ? variantId : model.variants?.[0]?.id;
  const hiddenSet = useMemo(() => new Set(hiddenLayers), [hiddenLayers]);
  const staticScene = useMemo(() => model.build(0, currentVariant), [model, currentVariant]);
  const allHotspots = staticScene.hotspots;
  const visibleHotspots = useMemo(
    () => allHotspots.filter((h) => !h.layer || !hiddenSet.has(h.layer)),
    [allHotspots, hiddenSet],
  );
  const selectedHotspot = visibleHotspots.find((h) => h.id === activeSpot) ?? visibleHotspots[0] ?? null;
  const quizTarget = useMemo(
    () => (surgeonOn && targetId ? allHotspots.find((h) => h.id === targetId) ?? null : null),
    [surgeonOn, targetId, allHotspots],
  );

  // Sync when spec prop changes externally
  useEffect(() => {
    const resolved = resolveInitialModel(spec);
    setModelId(resolved.modelId);
    setVariantId(resolved.variantId);
    setActiveSpot(spec.focusPart ?? null);
    setHiddenLayers([]);
    setExplode(0);
    setClip(0);
    setXray(false);
    setSpaceFilling(false);
    setSurgeonOn(false);
    setFeedback(null);
    setHighlightPart(null);
  }, [spec.modelId, spec.variantId, spec.focusPart]);

  // Helper to flash temporary green/red 3D glow
  const flashHighlight = useCallback((partId: string, tone: 'ok' | 'bad' | 'focus', ms = 1800) => {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    setHighlightPart({ partId, tone });
    if (ms > 0) {
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightPart(null);
        highlightTimerRef.current = null;
      }, ms);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const pickNextTarget = useCallback(
    (spots: Hotspot3D[], done: string[], excludeId?: string | null): string | null => {
      const remaining = spots.filter((s) => !done.includes(s.id) && s.id !== excludeId);
      if (remaining.length > 0) {
        return remaining[Math.floor(Math.random() * remaining.length)].id;
      }
      const fallback = spots.filter((s) => !done.includes(s.id));
      if (fallback.length > 0) return fallback[0].id;
      return null;
    },
    [],
  );

  const startSurgeonQuiz = useCallback(
    (spots: Hotspot3D[] = allHotspots) => {
      if (spots.length < 1) return;
      setSurgeonOn(true);
      setAutoSpin(false);
      setFoundIds([]);
      setStreak(0);
      setAttempts(0);
      setShowHint(false);
      setFeedback(null);
      setHighlightPart(null);
      setActiveSpot(null);
      const first = spots[Math.floor(Math.random() * spots.length)].id;
      setTargetId(first);
      playUi('step');
    },
    [allHotspots],
  );

  const stopSurgeonQuiz = useCallback(() => {
    setSurgeonOn(false);
    setTargetId(null);
    setFeedback(null);
    setHighlightPart(null);
    setShowHint(false);
  }, []);

  const switchToModel = useCallback(
    (nextId: string, keepSurgeon = false) => {
      const nextModel = findModel3D(nextId) ?? ALL_MODELS_3D[0];
      const nextVar = nextModel.variants?.[0]?.id;
      setModelId(nextModel.id);
      setVariantId(nextVar);
      setHiddenLayers([]);
      setExplode(0);
      setClip(0);
      setXray(false);
      setSpaceFilling(false);
      setActiveSpot(null);
      setFeedback(null);
      setHighlightPart(null);
      setShowHint(false);
      fallbackRotRef.current = [...nextModel.defaultRot];
      fallbackZoomRef.current = 1;
      engineRef.current?.resetCamera(nextModel.defaultRot);
      if (keepSurgeon) {
        const nextSpots = nextModel.build(0, nextVar).hotspots;
        setFoundIds([]);
        setStreak(0);
        setAttempts(0);
        setTargetId(nextSpots.length ? nextSpots[Math.floor(Math.random() * nextSpots.length)].id : null);
      } else {
        setSurgeonOn(false);
        setTargetId(null);
      }
    },
    [],
  );

  const handlePartHit = useCallback(
    (hitPartId: string) => {
      if (!surgeonOn) {
        const match = visibleHotspots.find((h) => h.id === hitPartId);
        if (!match) return;
        const next = activeSpot === match.id ? null : match.id;
        setActiveSpot(next);
        if (next) {
          engineRef.current?.focusHotspot(match.pos);
          flashHighlight(match.id, 'focus', 1200);
        } else {
          engineRef.current?.focusHotspot([0, 0, 0]);
        }
        return;
      }

      if (!quizTarget) return;
      const clickedSpot = allHotspots.find((h) => h.id === hitPartId);
      const clickedLabel = clickedSpot?.label ?? hitPartId;
      setAttempts((a) => a + 1);

      if (hitPartId === quizTarget.id) {
        const nextFound = foundIds.includes(quizTarget.id) ? foundIds : [...foundIds, quizTarget.id];
        const nextStreak = streak + 1;
        setFoundIds(nextFound);
        setStreak(nextStreak);
        setShowHint(false);
        flashHighlight(quizTarget.id, 'ok', 2200);
        engineRef.current?.focusHotspot(quizTarget.pos);
        if (nextStreak >= 2) playUi('combo', { streak: nextStreak });
        else playUi('right');

        const remaining = allHotspots.filter((h) => !nextFound.includes(h.id));
        setFeedback({
          ok: true,
          clickedId: quizTarget.id,
          clickedLabel: quizTarget.label,
          msg:
            remaining.length === 0
              ? `Perfekt operiert! Alle ${allHotspots.length} Strukturen in „${model.title}“ gefunden!`
              : `Volltreffer! ${quizTarget.label} erkannt.`,
          note: quizTarget.note,
        });
      } else {
        setStreak(0);
        flashHighlight(hitPartId, 'bad', 1400);
        playUi('wrong');
        const targetLayerHidden = !!quizTarget.layer && hiddenSet.has(quizTarget.layer);
        const layerTip = targetLayerHidden
          ? `Hinweis: Die Schicht für „${quizTarget.label}“ ist gerade ausgeblendet — blende sie wieder ein!`
          : model.layers?.length
            ? `Tipp: Nutze Schichten, Explosion oder Querschnitt, um „${quizTarget.label}“ freizulegen.`
            : undefined;
        setFeedback({
          ok: false,
          clickedId: hitPartId,
          clickedLabel,
          msg: `Das war „${clickedLabel}“ — gesucht ist „${quizTarget.label}“.`,
          note: layerTip,
        });
      }
    },
    [surgeonOn, visibleHotspots, activeSpot, quizTarget, allHotspots, foundIds, streak, flashHighlight, model, hiddenSet],
  );

  const advanceNextStructure = useCallback(() => {
    const next = pickNextTarget(allHotspots, foundIds, targetId);
    setTargetId(next);
    setFeedback(null);
    setHighlightPart(null);
    setShowHint(false);
    engineRef.current?.focusHotspot([0, 0, 0]);
  }, [allHotspots, foundIds, targetId, pickNextTarget]);

  const skipCurrentStructure = useCallback(() => {
    const remaining = allHotspots.filter((h) => !foundIds.includes(h.id) && h.id !== targetId);
    const next = remaining.length
      ? remaining[Math.floor(Math.random() * remaining.length)].id
      : targetId;
    setTargetId(next);
    setFeedback(null);
    setHighlightPart(null);
    setShowHint(false);
  }, [allHotspots, foundIds, targetId]);

  const jumpNextModel = useCallback(() => {
    const idx = ALL_MODELS_3D.findIndex((m) => m.id === model.id);
    const next = ALL_MODELS_3D[(idx + 1) % ALL_MODELS_3D.length];
    switchToModel(next.id, surgeonOn);
  }, [model.id, surgeonOn, switchToModel]);

  // Ref snapshot for event handlers & HUD drawing inside WebGL effect
  const liveRef = useRef({
    showLabels,
    activeSpot,
    surgeonOn,
    showQuizPins,
    highlightPart,
    foundIds,
    handlePartHit,
  });
  liveRef.current = {
    showLabels,
    activeSpot,
    surgeonOn,
    showQuizPins,
    highlightPart,
    foundIds,
    handlePartHit,
  };

  // Mount ThreeStudioEngine (code-split) with real 3D Raycasting + HUD overlay
  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    const hud = hudRef.current;
    if (!host || !hud) return;

    let cachedW = Math.max(240, Math.round(host.clientWidth || 320));
    let cachedH = Math.max(220, Math.round(host.clientHeight || 280));
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const cr = entries[0]?.contentRect;
            if (!cr) return;
            cachedW = Math.max(240, Math.round(cr.width));
            cachedH = Math.max(220, Math.round(cr.height));
          })
        : null;
    ro?.observe(host);

    const drawHud = (spots: ProjectedHotspot[], rw?: number, rh?: number) => {
      spotsRef.current = spots;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(240, Math.round(rw ?? cachedW));
      const h = Math.max(220, Math.round(rh ?? cachedH));
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (hud.width !== pw || hud.height !== ph) {
        hud.width = pw;
        hud.height = ph;
      }
      const ctx = hud.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const {
        showLabels: labelsOn,
        activeSpot: curActive,
        surgeonOn: inQuiz,
        showQuizPins: pinsOn,
        highlightPart: hi,
        foundIds: doneIds,
      } = liveRef.current;

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      for (const hs of spots) {
        if (!hs.visible) continue;
        const isHi = hi?.partId === hs.id;
        const isDone = inQuiz && doneIds.includes(hs.id);

        if (isHi) {
          const ringCol = hi!.tone === 'ok' ? '#22c55e' : hi!.tone === 'bad' ? '#ef4444' : '#38bdf8';
          ctx.save();
          ctx.beginPath();
          ctx.arc(hs.x, hs.y, 17, 0, Math.PI * 2);
          ctx.strokeStyle = ringCol;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = hi!.tone === 'ok' ? 'rgba(34,197,94,0.22)' : hi!.tone === 'bad' ? 'rgba(239,68,68,0.22)' : 'rgba(56,189,248,0.2)';
          ctx.fill();
          ctx.restore();
        }

        if (inQuiz) {
          if (isDone) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(hs.x, hs.y, 7.5, 0, Math.PI * 2);
            ctx.fillStyle = '#22c55e';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
            ctx.font = '700 10px Manrope, system-ui, sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText('✓', hs.x, hs.y + 3.5);
            ctx.restore();
          } else if (pinsOn) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(hs.x, hs.y, 8, 0, Math.PI * 2);
            ctx.fillStyle = isHi && hi?.tone === 'bad' ? '#ef4444' : 'rgba(248,250,252,0.92)';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = hs.color;
            ctx.stroke();
            ctx.font = '700 11px Manrope, system-ui, sans-serif';
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.fillText('?', hs.x, hs.y + 3.8);
            ctx.restore();
          }
          continue;
        }

        if (!labelsOn) continue;
        const isSel = curActive === hs.id;
        ctx.save();
        ctx.beginPath();
        ctx.arc(hs.x, hs.y, isSel ? 9 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#ffffff' : hs.color;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isSel ? hs.color : '#ffffff';
        ctx.stroke();

        ctx.font = isSel ? '600 12px Manrope, system-ui, sans-serif' : '500 11px Manrope, system-ui, sans-serif';
        const textW = ctx.measureText(hs.label).width;
        const bx = Math.min(w - textW - 16, Math.max(8, hs.x + 11));
        const by = Math.min(h - 24, Math.max(8, hs.y - 11));
        ctx.fillStyle = isDark ? 'rgba(9, 17, 17, 0.84)' : 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = isSel ? hs.color : 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = isSel ? 1.6 : 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, textW + 12, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isDark ? '#e2f4f3' : '#0f172a';
        ctx.fillText(hs.label, bx + 6, by + 14.5);
        ctx.restore();
      }
    };

    let cleanupEl: (() => void) | null = null;

    void import('../../lib/threeStudio').then(({ ThreeStudioEngine: EngineCls }) => {
      if (cancelled || !hostRef.current) return;
      const eng = EngineCls.create(hostRef.current, drawHud);
      engineRef.current = eng;
      if (!eng) {
        setWebglMode('canvas2d');
        return;
      }
      setWebglMode('webgl');

      const el = eng.domElement;
      const onDown = (e: PointerEvent) => {
        downPosRef.current = { x: e.clientX, y: e.clientY };
      };
      const onUp = (e: PointerEvent) => {
        const start = downPosRef.current;
        downPosRef.current = null;
        if (!start) return;
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;
        const rayHit = eng.raycastPart(e.clientX, e.clientY);
        if (rayHit) {
          liveRef.current.handlePartHit(rayHit.hotspotId ?? rayHit.partId);
          return;
        }
        const rect = el.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const spotHit = spotsRef.current.find((s) => s.visible && Math.hypot(s.x - mx, s.y - my) < 28);
        if (spotHit) liveRef.current.handlePartHit(spotHit.id);
      };

      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointerup', onUp);
      cleanupEl = () => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointerup', onUp);
      };

      // Sync initial state right after engine creation
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      eng.updateState({
        modelId,
        variantId: currentVariant,
        hiddenLayers: new Set(hiddenLayers),
        explode,
        clip,
        xray,
        spaceFilling,
        autoSpin,
        isDark,
        activeSpot,
        highlightPart,
      });
    });

    return () => {
      cancelled = true;
      ro?.disconnect();
      cleanupEl?.();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push reactive view state updates to ThreeStudioEngine
  useEffect(() => {
    if (webglMode !== 'webgl' || !engineRef.current) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    engineRef.current.updateState({
      modelId: model.id,
      variantId: currentVariant,
      hiddenLayers: new Set(hiddenLayers),
      explode,
      clip,
      xray,
      spaceFilling,
      autoSpin,
      isDark,
      activeSpot,
      highlightPart,
    });
  }, [webglMode, model.id, currentVariant, hiddenLayers, explode, clip, xray, spaceFilling, autoSpin, activeSpot, highlightPart]);

  // 2D Canvas 3D fallback renderer (when WebGL is unavailable) with orbit drag + primitive/hotspot hit-testing
  useEffect(() => {
    if (webglMode !== 'canvas2d') return;
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;

    fallbackRotRef.current = [...model.defaultRot];
    let raf = 0;
    const startMs = performance.now();

    const renderFrame = (nowMs: number) => {
      const t = (nowMs - startMs) / 1000;
      if (autoSpin) fallbackRotRef.current[1] += 0.008;
      const [rx, ry] = fallbackRotRef.current;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(260, Math.round(canvas.clientWidth || 540));
      const h = Math.max(240, Math.round(canvas.clientHeight || 300));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const scene = model.build(t, currentVariant);
      const expMap = scene.layerExplode ?? {};
      const offsetOf = (layer?: string): Vec3 => {
        const d = (layer && expMap[layer]) || [0, 0, 0];
        return [d[0] * explode, d[1] * explode, d[2] * explode];
      };
      const addV = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      const clipX = clip > 0.01 ? 1.9 - clip * 3.5 : 99;
      const zoom = fallbackZoomRef.current;
      const cx = w / 2;
      const cy = h / 2;

      type DrawItem = { z: number; draw: () => void };
      const drawList: DrawItem[] = [];
      const hitList: { partId: string; x: number; y: number; r: number; z: number }[] = [];

      for (const pr of scene.primitives) {
        const lKey = pr.layer ?? pr.partId;
        if (lKey && hiddenSet.has(lKey)) continue;
        const off = offsetOf(pr.layer ?? pr.partId);
        const pId = pr.partId ?? pr.layer ?? 'base';
        const isHi = highlightPart?.partId === pId;
        const hiCol = highlightPart?.tone === 'ok' ? '#22c55e' : highlightPart?.tone === 'bad' ? '#ef4444' : '#38bdf8';

        if (pr.kind === 'sphere') {
          const wp = addV(pr.pos, off);
          if (wp[0] > clipX) continue;
          const rp = rotate3D(wp, rx, ry);
          const p = project3D(rp, cx, cy, 360, 5.2, zoom);
          const rad = Math.max(3, pr.r * p.scale * (spaceFilling && (model.id === 'molecules' || model.id === 'dna') ? 1.5 : 1));
          hitList.push({ partId: pId, x: p.x, y: p.y, r: Math.max(12, rad), z: p.z });
          drawList.push({
            z: p.z,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = xray && !isHi ? Math.min(0.28, pr.alpha ?? 1) : (pr.alpha ?? 1);
              ctx.beginPath();
              ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
              ctx.fillStyle = isHi ? hiCol : pr.color;
              ctx.fill();
              if (isHi) {
                ctx.lineWidth = 3;
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();
              }
              ctx.restore();
            },
          });
        } else if (pr.kind === 'bond') {
          const wa = addV(pr.a, off);
          const wb = addV(pr.b, off);
          if (wa[0] > clipX && wb[0] > clipX) continue;
          const pa = project3D(rotate3D(wa, rx, ry), cx, cy, 360, 5.2, zoom);
          const pb = project3D(rotate3D(wb, rx, ry), cx, cy, 360, 5.2, zoom);
          const mz = (pa.z + pb.z) * 0.5;
          hitList.push({ partId: pId, x: (pa.x + pb.x) * 0.5, y: (pa.y + pb.y) * 0.5, r: 16, z: mz });
          drawList.push({
            z: mz,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = xray && !isHi ? 0.28 : (pr.alpha ?? 1);
              ctx.strokeStyle = isHi ? hiCol : pr.color;
              ctx.lineWidth = Math.max(2, pr.radius * pa.scale * 1.4);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(pa.x, pa.y);
              ctx.lineTo(pb.x, pb.y);
              ctx.stroke();
              ctx.restore();
            },
          });
        } else if (pr.kind === 'curve' && pr.pts.length >= 2) {
          const proj = pr.pts.map((pt) => project3D(rotate3D(addV(pt, off), rx, ry), cx, cy, 360, 5.2, zoom));
          const mz = proj.reduce((s, p) => s + p.z, 0) / proj.length;
          drawList.push({
            z: mz,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = xray && !isHi ? 0.28 : (pr.alpha ?? 0.85);
              ctx.strokeStyle = isHi ? hiCol : pr.color;
              ctx.lineWidth = Math.max(1.5, pr.width * 0.7);
              if (pr.dashed) ctx.setLineDash([5, 4]);
              ctx.beginPath();
              proj.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
              ctx.stroke();
              ctx.restore();
            },
          });
        } else if (pr.kind === 'face' && pr.pts.length >= 3) {
          const proj = pr.pts.map((pt) => project3D(rotate3D(addV(pt, off), rx, ry), cx, cy, 360, 5.2, zoom));
          const mz = proj.reduce((s, p) => s + p.z, 0) / proj.length;
          const mx = proj.reduce((s, p) => s + p.x, 0) / proj.length;
          const my = proj.reduce((s, p) => s + p.y, 0) / proj.length;
          hitList.push({ partId: pId, x: mx, y: my, r: 18, z: mz });
          drawList.push({
            z: mz,
            draw: () => {
              ctx.save();
              ctx.globalAlpha = xray && !isHi ? 0.25 : (pr.alpha ?? 0.65);
              ctx.fillStyle = isHi ? hiCol : pr.fill;
              ctx.beginPath();
              proj.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
              ctx.closePath();
              ctx.fill();
              if (pr.stroke) {
                ctx.strokeStyle = pr.stroke;
                ctx.lineWidth = 1;
                ctx.stroke();
              }
              ctx.restore();
            },
          });
        }
      }

      drawList.sort((a, b) => a.z - b.z);
      for (const item of drawList) item.draw();

      // Project hotspots & draw HUD markers
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      for (const hs of scene.hotspots) {
        if (hs.layer && hiddenSet.has(hs.layer)) continue;
        const wp = addV(hs.pos, offsetOf(hs.layer ?? hs.id));
        const p = project3D(rotate3D(wp, rx, ry), cx, cy, 360, 5.2, zoom);
        hitList.push({ partId: hs.id, x: p.x, y: p.y, r: 22, z: p.z + 2 });
        const isHi = highlightPart?.partId === hs.id;
        const isDone = surgeonOn && foundIds.includes(hs.id);

        if (isHi) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
          ctx.strokeStyle = highlightPart?.tone === 'ok' ? '#22c55e' : highlightPart?.tone === 'bad' ? '#ef4444' : '#38bdf8';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }
        if (surgeonOn) {
          if (isDone) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
            ctx.fillStyle = '#22c55e';
            ctx.fill();
          } else if (showQuizPins) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = hs.color;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        } else if (showLabels) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, activeSpot === hs.id ? 8 : 6, 0, Math.PI * 2);
          ctx.fillStyle = hs.color;
          ctx.fill();
          ctx.font = '500 11px Manrope, system-ui, sans-serif';
          const tw = ctx.measureText(hs.label).width;
          const bx = Math.min(w - tw - 14, Math.max(6, p.x + 10));
          const by = Math.min(h - 22, Math.max(6, p.y - 10));
          ctx.fillStyle = isDark ? 'rgba(9,17,17,0.85)' : 'rgba(255,255,255,0.92)';
          ctx.beginPath();
          ctx.roundRect(bx, by, tw + 10, 20, 5);
          ctx.fill();
          ctx.fillStyle = isDark ? '#e2f4f3' : '#0f172a';
          ctx.fillText(hs.label, bx + 5, by + 13.5);
        }
      }

      fallbackHitListRef.current = hitList;
      raf = requestAnimationFrame(renderFrame);
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [webglMode, model, currentVariant, autoSpin, explode, clip, xray, spaceFilling, hiddenSet, showLabels, showQuizPins, surgeonOn, activeSpot, highlightPart, foundIds]);

  const toggleLayer = (id: string) => {
    setHiddenLayers((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const pickHotspotChip = (id: string) => {
    if (surgeonOn) return;
    const next = activeSpot === id ? null : id;
    setActiveSpot(next);
    if (next) {
      const hs = visibleHotspots.find((h) => h.id === next);
      if (hs) {
        engineRef.current?.focusHotspot(hs.pos);
        flashHighlight(hs.id, 'focus', 1200);
      }
    } else {
      engineRef.current?.focusHotspot([0, 0, 0]);
    }
  };

  const isMolOrDna = model.id === 'molecules' || model.id === 'dna';
  const allFound = surgeonOn && allHotspots.length > 0 && foundIds.length >= allHotspots.length;
  const quizHintText = quizTarget ? getLayerHintForHotspot(model, quizTarget) : '';

  return (
    <div className="m3d-lab">
      <div className="row-gap" style={{ flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 }}>
        <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <label className="sr-only" htmlFor="m3d-lab-model-select">
            3D-Modell wählen
          </label>
          <select
            id="m3d-lab-model-select"
            className="input"
            style={{ width: 'auto', minHeight: 30, padding: '3px 8px', fontSize: 12 }}
            value={model.id}
            onChange={(e) => switchToModel(e.target.value, surgeonOn)}
            aria-label="3D-Modell wechseln"
          >
            {ALL_MODELS_3D.map((m) => (
              <option key={m.id} value={m.id}>
                {m.category}: {m.title}
              </option>
            ))}
          </select>
          {elementSym && model.id === 'atom' && (
            <span className="badge ok" title="Aus dem Periodensystem übernommen">
              Element {elementSym}
            </span>
          )}
          <div className="chips" style={{ margin: 0 }}>
            {model.variants?.map((v) => (
              <button
                key={v.id}
                type="button"
                className={'chip sm' + (currentVariant === v.id ? ' on' : '')}
                onClick={() => {
                  setVariantId(v.id);
                  setActiveSpot(null);
                  setFeedback(null);
                  setHighlightPart(null);
                  if (surgeonOn) {
                    const nextSpots = model.build(0, v.id).hotspots;
                    setFoundIds([]);
                    setStreak(0);
                    setTargetId(nextSpots[0]?.id ?? null);
                  }
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className={'chip sm' + (surgeonOn ? ' on' : '')}
            onClick={() => (surgeonOn ? stopSurgeonQuiz() : startSurgeonQuiz(allHotspots))}
            title="Interaktiver 3D-Chirurg: Finde und klicke Organe, Bauteile oder Orbitale direkt im 3D-Modell"
          >
            🔬 3D-Chirurg {surgeonOn ? '(Aktiv)' : '(Quiz)'}
          </button>
          <button type="button" className="btn ghost sm" onClick={() => setAutoSpin((v) => !v)}>
            {autoSpin ? <IconPause size={12} /> : <IconPlay size={12} />} {autoSpin ? 'Stopp' : 'Drehen'}
          </button>
          {!surgeonOn && (
            <button type="button" className={'chip sm' + (showLabels ? ' on' : '')} onClick={() => setShowLabels((v) => !v)}>
              Labels
            </button>
          )}
          {surgeonOn && (
            <button
              type="button"
              className={'chip sm' + (showQuizPins ? ' on' : '')}
              onClick={() => setShowQuizPins((v) => !v)}
              title="Optionale ?-Markierungen anzeigen oder komplett frei aufs 3D-Modell klicken"
            >
              ?-Pins
            </button>
          )}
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
              setHighlightPart(null);
              fallbackRotRef.current = [...model.defaultRot];
              fallbackZoomRef.current = 1;
              engineRef.current?.resetCamera(model.defaultRot);
            }}
          >
            <IconRefresh size={12} />
          </button>
        </div>
      </div>

      {surgeonOn && (
        <div
          className="m3d-quiz-bar"
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            marginBottom: 8,
            border: feedback
              ? feedback.ok
                ? '1.5px solid #22c55e'
                : '1.5px solid #ef4444'
              : '1.5px solid var(--primary)',
            background: feedback
              ? feedback.ok
                ? 'rgba(34, 197, 94, 0.10)'
                : 'rgba(239, 68, 68, 0.10)'
              : 'var(--surface-2, rgba(14, 165, 233, 0.08))',
          }}
        >
          <div className="row-gap" style={{ justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              {allFound ? (
                <strong>🎉 OP abgeschlossen! Alle {allHotspots.length} Strukturen gefunden!</strong>
              ) : quizTarget ? (
                <span>
                  <small className="muted" style={{ marginRight: 6 }}>
                    🔬 3D-Chirurg · Finde und klicke direkt im 3D-Modell:
                  </small>
                  <strong>{quizTarget.label}</strong>
                </span>
              ) : null}
            </div>
            <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge ok">
                {foundIds.length}/{allHotspots.length} gefunden
              </span>
              {streak >= 2 && <span className="badge">🔥 Serie {streak}</span>}
              {attempts > 0 && (
                <small className="muted">{attempts} {attempts === 1 ? 'Klick' : 'Klicks'}</small>
              )}
            </div>
          </div>

          {showHint && quizHintText && !allFound && (
            <p className="muted small" style={{ margin: '6px 0 0' }}>
              💡 {quizHintText}
            </p>
          )}

          {feedback && (
            <div style={{ marginTop: 6 }}>
              <p style={{ margin: 0, fontWeight: 600, color: feedback.ok ? '#16a34a' : '#dc2626' }}>
                {feedback.ok ? '✅ ' : '❌ '}
                {feedback.msg}
              </p>
              {feedback.note && (
                <p className="muted small" style={{ margin: '2px 0 0' }}>
                  {feedback.note}
                </p>
              )}
            </div>
          )}

          <div className="row-gap" style={{ marginTop: 8, flexWrap: 'wrap' }}>
            {!allFound && !feedback?.ok && (
              <>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    setShowHint((v) => !v);
                    playUi('hint');
                  }}
                >
                  💡 {showHint ? 'Tipp verbergen' : 'Schicht-Tipp'}
                </button>
                {allHotspots.length - foundIds.length > 1 && (
                  <button type="button" className="btn ghost sm" onClick={skipCurrentStructure}>
                    Überspringen →
                  </button>
                )}
              </>
            )}
            {feedback?.ok && !allFound && (
              <button type="button" className="btn sm" onClick={advanceNextStructure}>
                Nächste Struktur →
              </button>
            )}
            {allFound && (
              <button type="button" className="btn sm" onClick={() => startSurgeonQuiz(allHotspots)}>
                Nochmal spielen
              </button>
            )}
            <button type="button" className="btn outline sm" onClick={jumpNextModel}>
              Nächstes 3D-Modell →
            </button>
          </div>
        </div>
      )}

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
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                aria-label="Explosionsansicht"
              />
              <small className="muted">{Math.round(explode * 100)}%</small>
            </label>
          )}
          <label className="m3d-explode">
            <small className="muted">Querschnitt</small>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={clip}
              onChange={(e) => setClip(Number(e.target.value))}
              aria-label="Querschnitt"
            />
            <small className="muted">{Math.round(clip * 100)}%</small>
          </label>
        </div>
      </div>

      <div className="m3d-canvas-wrap m3d-studio-bg" style={{ position: 'relative' }}>
        {webglMode === 'canvas2d' ? (
          <canvas
            ref={fallbackCanvasRef}
            className="m3d-canvas m3d-canvas-embed"
            style={{ width: '100%', height: 300, cursor: surgeonOn ? 'crosshair' : 'grab', touchAction: 'none' }}
            onPointerDown={(e) => {
              fallbackDragRef.current = { lastX: e.clientX, lastY: e.clientY, moved: false };
              (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const st = fallbackDragRef.current;
              if (!st || e.buttons === 0) return;
              const dx = e.clientX - st.lastX;
              const dy = e.clientY - st.lastY;
              if (Math.hypot(dx, dy) > 3) {
                st.moved = true;
                fallbackRotRef.current[1] += dx * 0.008;
                fallbackRotRef.current[0] = Math.max(-1.3, Math.min(1.3, fallbackRotRef.current[0] + dy * 0.008));
                st.lastX = e.clientX;
                st.lastY = e.clientY;
                setAutoSpin(false);
              }
            }}
            onPointerUp={(e) => {
              const st = fallbackDragRef.current;
              fallbackDragRef.current = null;
              if (!st || st.moved) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const mx = e.clientX - rect.left;
              const my = e.clientY - rect.top;
              const hits = fallbackHitListRef.current
                .filter((h) => Math.hypot(h.x - mx, h.y - my) <= h.r)
                .sort((a, b) => b.z - a.z);
              if (hits[0]) handlePartHit(hits[0].partId);
            }}
          />
        ) : (
          <>
            <div
              ref={hostRef}
              className="m3d-three-host embed"
              style={{ cursor: surgeonOn ? 'crosshair' : 'grab' }}
            />
            <canvas
              ref={hudRef}
              className="m3d-canvas m3d-canvas-embed m3d-hud-canvas"
              style={{ pointerEvents: 'none' }}
            />
          </>
        )}
        <span className="m3d-hint">
          {surgeonOn
            ? '🔬 3D-Chirurg: Drehe das Modell, schäle Schichten weg und klicke direkt aufs gesuchte Bauteil!'
            : 'Ziehen zum Drehen · Scrollen Zoom · Bauteile oder Punkte direkt anklicken'}
        </span>
      </div>

      {!surgeonOn && (
        <div className="m3d-info" style={{ marginTop: 8 }}>
          <div className="chips" style={{ marginTop: 0 }}>
            {visibleHotspots.map((hs) => (
              <button
                key={hs.id}
                type="button"
                className={'chip sm' + (selectedHotspot?.id === hs.id ? ' on' : '')}
                onClick={() => pickHotspotChip(hs.id)}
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
  );
}
