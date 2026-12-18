import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
} from 'react';
import type * as THREE from 'three';
import type { Hotspot3D, Vec3 } from '../../lib/models3d';
import {
  ThreeStudioEngine,
  loadCustom3DFile,
  type ProjectedHotspot,
} from '../../lib/threeStudio';

export type Three3DViewportHandle = {
  zoomBy: (factor: number) => void;
  resetCamera: (defaultRot?: [number, number]) => void;
  focusHotspot: (pos: Vec3) => void;
};

type Props = {
  modelId: string;
  variantId?: string;
  custom?: { id: string; group: THREE.Group; hotspots: Hotspot3D[] } | null;
  hiddenLayers: ReadonlySet<string>;
  explode: number;
  clip: number;
  xray: boolean;
  spaceFilling: boolean;
  autoSpin: boolean;
  showLabels: boolean;
  activeSpot: string | null;
  quizOn?: boolean;
  embed?: boolean;
  onHotspotClick?: (id: string) => void;
  onDropCustomFile?: (file: File) => void;
  onWebglStatus?: (ok: boolean) => void;
};

export { loadCustom3DFile };

export const Three3DViewport = forwardRef<Three3DViewportHandle, Props>(function Three3DViewport(
  {
    modelId,
    variantId,
    custom,
    hiddenLayers,
    explode,
    clip,
    xray,
    spaceFilling,
    autoSpin,
    showLabels,
    activeSpot,
    quizOn = false,
    embed = false,
    onHotspotClick,
    onDropCustomFile,
    onWebglStatus,
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ThreeStudioEngine | null>(null);
  const spotsRef = useRef<ProjectedHotspot[]>([]);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const propsRef = useRef({ showLabels, activeSpot, quizOn, onHotspotClick });
  propsRef.current = { showLabels, activeSpot, quizOn, onHotspotClick };

  useImperativeHandle(ref, () => ({
    zoomBy: (factor) => engineRef.current?.zoomBy(factor),
    resetCamera: (defaultRot) => engineRef.current?.resetCamera(defaultRot),
    focusHotspot: (pos) => engineRef.current?.focusHotspot(pos),
  }));

  useEffect(() => {
    const host = hostRef.current;
    const hud = hudRef.current;
    if (!host || !hud) return;

    let cachedW = Math.max(240, Math.round(host.clientWidth || 320));
    let cachedH = Math.max(220, Math.round(host.clientHeight || 240));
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

      const { showLabels: labelsOn, activeSpot: curActive, quizOn: inQuiz } = propsRef.current;
      if (!labelsOn && !inQuiz) return;

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      for (const hs of spots) {
        if (!hs.visible) continue;
        const isSel = curActive === hs.id;

        ctx.save();
        ctx.beginPath();
        ctx.arc(hs.x, hs.y, isSel ? 9 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#ffffff' : hs.color;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isSel ? hs.color : '#ffffff';
        ctx.stroke();

        if (!inQuiz && labelsOn) {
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
        } else if (inQuiz) {
          ctx.font = '700 12px Manrope, system-ui, sans-serif';
          ctx.fillStyle = '#0f172a';
          ctx.textAlign = 'center';
          ctx.fillText('?', hs.x, hs.y + 4);
        }
        ctx.restore();
      }
    };

    const eng = ThreeStudioEngine.create(host, drawHud);
    engineRef.current = eng;
    onWebglStatus?.(!!eng);
    if (!eng) {
      ro?.disconnect();
      return;
    }

    const el = eng.domElement;
    const onDown = (e: PointerEvent) => {
      downPosRef.current = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      const start = downPosRef.current;
      downPosRef.current = null;
      if (!start) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = spotsRef.current.find((s) => s.visible && Math.hypot(s.x - mx, s.y - my) < 28);
      if (hit) propsRef.current.onHotspotClick?.(hit.id);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);

    return () => {
      ro?.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      eng.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    engineRef.current?.updateState({
      modelId,
      variantId,
      custom,
      hiddenLayers: new Set(hiddenLayers),
      explode,
      clip,
      xray,
      spaceFilling,
      autoSpin,
      isDark,
      activeSpot,
    });
  }, [modelId, variantId, custom, hiddenLayers, explode, clip, xray, spaceFilling, autoSpin, activeSpot]);

  const handleDragOver = (e: ReactDragEvent<HTMLDivElement>) => {
    if (!onDropCustomFile) return;
    e.preventDefault();
    setDragOver(true);
  };

  const handleDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    if (!onDropCustomFile) return;
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onDropCustomFile(f);
  };

  return (
    <div
      className={`m3d-canvas-wrap m3d-studio-bg${dragOver ? ' is-drop' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div ref={hostRef} className={`m3d-three-host${embed ? ' embed' : ''}`} />
      <canvas ref={hudRef} className={`m3d-canvas${embed ? ' m3d-canvas-embed' : ''} m3d-hud-canvas`} style={{ pointerEvents: 'none' }} />
      {dragOver && (
        <div className="m3d-drop-overlay">
          <b>3D-Datei hier ablegen (.glb, .gltf, .stl, .obj, .pdb, .xyz)</b>
        </div>
      )}
      <span className="m3d-hint">
        {quizOn
          ? 'Drehe das Modell und klicke den gesuchten ?-Punkt an'
          : 'Ziehen zum Drehen · Rechtsklick schieben · Scrollen Zoom · Punkte anklicken'}
      </span>
    </div>
  );
});

export default Three3DViewport;
