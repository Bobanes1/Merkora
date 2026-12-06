/**
 * Sketchcraft Studio – High-DPI Stylus & Pointer Drawing Canvas:
 * - Native PointerEvent pressure (Apple Pencil / S-Pen / Wacom) + speed-based mouse dynamics
 * - Real-time stroke smoothing (stabilizer), 5 brush engines, live Symmetry mirroring
 * - Layer-aware compositing + non-destructive overlay hook for ghosts, perspective rays & grids
 */
import React, { useEffect, useRef } from 'react';
import { mirrorLogicalX, smoothStroke, type BrushTool, type StrokePoint, type StrokeRecord } from './strokeMath';
import type { SymmetryAxis } from './sketchStore';

type Props = {
  strokes: StrokeRecord[];
  activeLayerId?: string;
  hiddenLayers?: Set<string>;
  layerOpacities?: Record<string, number>;
  tool: BrushTool;
  color: string;
  size: number;
  opacity: number;
  stabilizer: number;
  symmetryAxis?: SymmetryAxis;
  grayscaleCheck?: boolean;
  flippedH?: boolean;
  refOverlayImg?: HTMLImageElement | null;
  refOverlayOpacity?: number;
  logicalWidth?: number;
  logicalHeight?: number;
  exportCanvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onStrokeComplete?: (stroke: StrokeRecord) => void;
  onTwoFingerUndo?: () => void;
  renderOverlay?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
};

function drawSingleStroke(
  ctx: CanvasRenderingContext2D,
  stroke: StrokeRecord,
  layerOpacity = 1,
) {
  const pts = stroke.points;
  if (pts.length < 2) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.globalAlpha = 1;
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = stroke.color;
    const toolAlpha =
      stroke.tool === 'marker'
        ? 0.42
        : stroke.tool === 'pencil'
          ? 0.85
          : stroke.tool === 'charcoal'
            ? 0.72
            : 0.98;
    ctx.globalAlpha = Math.max(0.05, Math.min(1, stroke.opacity * toolAlpha * layerOpacity));
  }

  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const pMid = (a.pressure + b.pressure) / 2;
    const widthScale =
      stroke.tool === 'fineliner'
        ? 0.7 + pMid * 0.45
        : stroke.tool === 'charcoal'
          ? 0.75 + pMid * 1.15
          : 0.4 + pMid * 1.1;

    ctx.beginPath();
    ctx.lineWidth = Math.max(0.8, stroke.size * widthScale);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    if (stroke.tool === 'charcoal') {
      ctx.beginPath();
      ctx.globalAlpha *= 0.45;
      ctx.lineWidth = Math.max(1.2, stroke.size * widthScale * 1.45);
      ctx.moveTo(a.x + 1.2, a.y - 1.1);
      ctx.lineTo(b.x - 1.1, b.y + 1.2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export const SketchCanvas: React.FC<Props> = ({
  strokes,
  activeLayerId = 'sketch',
  hiddenLayers,
  layerOpacities,
  tool,
  color,
  size,
  opacity,
  stabilizer,
  symmetryAxis = 'none',
  grayscaleCheck = false,
  flippedH = false,
  refOverlayImg = null,
  refOverlayOpacity = 0,
  logicalWidth = 800,
  logicalHeight = 500,
  exportCanvasRef,
  onStrokeComplete,
  onTwoFingerUndo,
  renderOverlay,
}) => {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const draftPtsRef = useRef<StrokePoint[]>([]);
  const activePointerRef = useRef<number | null>(null);
  const lastSampleRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const touchPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const twoFingerCandRef = useRef<{ active: boolean; startedAt: number; moved: boolean }>({
    active: false,
    startedAt: 0,
    moved: false,
  });

  const setRefs = (el: HTMLCanvasElement | null) => {
    internalRef.current = el;
    if (exportCanvasRef && 'current' in exportCanvasRef) {
      (exportCanvasRef as React.MutableRefObject<HTMLCanvasElement | null>).current = el;
    }
  };

  const redraw = (draft?: StrokePoint[]) => {
    const canvas = internalRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(logicalWidth * dpr);
    const targetH = Math.round(logicalHeight * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Paint clean off-screen/on-canvas studio paper background
    ctx.fillStyle = '#0f1420';
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);

    // Subtle paper grain dots
    ctx.fillStyle = 'rgba(148,163,184,0.035)';
    for (let gx = 20; gx < logicalWidth; gx += 40) {
      for (let gy = 20; gy < logicalHeight; gy += 40) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    if (refOverlayImg && refOverlayOpacity > 0 && refOverlayImg.complete && refOverlayImg.naturalWidth > 0) {
      const iw = refOverlayImg.naturalWidth;
      const ih = refOverlayImg.naturalHeight;
      const scale = Math.min(logicalWidth / iw, logicalHeight / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (logicalWidth - dw) / 2;
      const dy = (logicalHeight - dh) / 2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(0.8, refOverlayOpacity));
      ctx.drawImage(refOverlayImg, dx, dy, dw, dh);
      ctx.restore();
    }

    if (renderOverlay) {
      renderOverlay(ctx, logicalWidth, logicalHeight);
    }

    // Group strokes onto temporary compositing buffer so eraser clears ink without eating background paper!
    const layerIds = Array.from(new Set(strokes.map((s) => s.layerId)));
    if (!layerIds.includes(activeLayerId)) layerIds.push(activeLayerId);

    const off = document.createElement('canvas');
    off.width = targetW;
    off.height = targetH;
    const octx = off.getContext('2d');

    if (octx) {
      octx.scale(dpr, dpr);
      for (const lid of layerIds) {
        if (hiddenLayers?.has(lid)) continue;
        octx.clearRect(0, 0, logicalWidth, logicalHeight);
        const lOp = layerOpacities?.[lid] ?? 1;
        for (const s of strokes) {
          if (s.layerId === lid) drawSingleStroke(octx, s, 1);
        }
        if (lid === activeLayerId && draft && draft.length >= 2) {
          const smoothed = smoothStroke(draft, stabilizer);
          drawSingleStroke(
            octx,
            {
              id: 'draft',
              layerId: lid,
              tool,
              color,
              size,
              opacity,
              points: smoothed,
            },
            1,
          );
        }
        ctx.save();
        ctx.globalAlpha = lOp;
        ctx.drawImage(off, 0, 0, logicalWidth, logicalHeight);
        ctx.restore();
      }
    }

    ctx.restore();
  };

  useEffect(() => {
    redraw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, activeLayerId, hiddenLayers, layerOpacities, renderOverlay, logicalWidth, logicalHeight, refOverlayImg, refOverlayOpacity]);

  const toLogical = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = internalRef.current!;
    const rect = canvas.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * logicalWidth;
    const x = mirrorLogicalX(rawX, logicalWidth, flippedH);
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * logicalHeight;
    const now = performance.now();

    // Real stylus reports continuous pressure != 0.5; mouse typically reports 0 or 0.5
    let pressure = e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : 0.58;
    if (e.pointerType !== 'pen' && lastSampleRef.current) {
      const dt = Math.max(4, now - lastSampleRef.current.t);
      const speed = Math.hypot(x - lastSampleRef.current.x, y - lastSampleRef.current.y) / dt;
      pressure = Math.max(0.28, Math.min(0.92, 0.86 - speed * 0.25));
    }
    lastSampleRef.current = { x, y, t: now };
    return { x, y, pressure, t: now, tiltX: e.tiltX, tiltY: e.tiltY };
  };

  const emitWithSymmetry = (pts: StrokePoint[]) => {
    if (!onStrokeComplete || pts.length < 2) return;
    const smoothed = smoothStroke(pts, stabilizer);
    const idBase = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onStrokeComplete({
      id: idBase,
      layerId: activeLayerId,
      tool,
      color,
      size,
      opacity,
      points: smoothed,
    });
    if (symmetryAxis === 'vertical') {
      onStrokeComplete({
        id: `${idBase}-sym`,
        layerId: activeLayerId,
        tool,
        color,
        size,
        opacity,
        points: smoothed.map((p) => ({ ...p, x: logicalWidth - p.x })),
      });
    } else if (symmetryAxis === 'horizontal') {
      onStrokeComplete({
        id: `${idBase}-sym`,
        layerId: activeLayerId,
        tool,
        color,
        size,
        opacity,
        points: smoothed.map((p) => ({ ...p, y: logicalHeight - p.y })),
      });
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (e.pointerType === 'touch') {
      touchPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touchPointersRef.current.size === 2) {
        activePointerRef.current = null;
        draftPtsRef.current = [];
        redraw();
        twoFingerCandRef.current = { active: true, startedAt: performance.now(), moved: false };
        return;
      }
    }
    activePointerRef.current = e.pointerId;
    lastSampleRef.current = null;
    const pt = toLogical(e);
    draftPtsRef.current = [pt];
    redraw(draftPtsRef.current);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch' && twoFingerCandRef.current.active) {
      const start = touchPointersRef.current.get(e.pointerId);
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 14) {
        twoFingerCandRef.current.moved = true;
      }
      return;
    }
    if (activePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    const pt = toLogical(e);
    draftPtsRef.current.push(pt);
    redraw(draftPtsRef.current);
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') {
      touchPointersRef.current.delete(e.pointerId);
      if (touchPointersRef.current.size === 0 && twoFingerCandRef.current.active) {
        const cand = twoFingerCandRef.current;
        twoFingerCandRef.current = { active: false, startedAt: 0, moved: false };
        if (!cand.moved && performance.now() - cand.startedAt <= 320) {
          onTwoFingerUndo?.();
        }
        activePointerRef.current = null;
        draftPtsRef.current = [];
        return;
      }
    }
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    const pts = draftPtsRef.current;
    draftPtsRef.current = [];
    redraw();
    emitWithSymmetry(pts);
  };

  return (
    <canvas
      ref={setRefs}
      className={`sc-canvas${grayscaleCheck ? ' grayscale' : ''}${flippedH ? ' flipped-h' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      aria-label="Zeichenfläche"
    />
  );
};
