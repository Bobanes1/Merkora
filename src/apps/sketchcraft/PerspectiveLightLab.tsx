/**
 * Sketchcraft Studio – Interactive 1/2/3-Point Perspective & 3D Light/Shadow Lab:
 * - Perspective mode: draggable Vanishing Points, live guide rays & automatic stroke ray-check
 * - 3D Light Study mode: draggable light source over Sphere/Cube/Cylinder/Cone beside a live sketchpad
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IconRefresh } from '../../components/Icons';
import { SketchCanvas } from './SketchCanvas';
import type { SketchSettings } from './sketchStore';
import { evaluatePerspectiveStroke, type StrokeRecord } from './strokeMath';

type Props = {
  settings: SketchSettings;
};

type PerspMode = '1pt' | '2pt' | '3pt';
type LightShape = 'sphere' | 'cube' | 'cylinder' | 'cone';

function defaultVps(mode: PerspMode): Array<{ x: number; y: number }> {
  if (mode === '1pt') return [{ x: 400, y: 210 }];
  if (mode === '2pt') return [{ x: 110, y: 210 }, { x: 690, y: 210 }];
  return [{ x: 110, y: 270 }, { x: 690, y: 270 }, { x: 400, y: 45 }];
}

export function PerspectiveLightLab({ settings }: Props) {
  const [labTab, setLabTab] = useState<'persp' | 'light'>('persp');

  // Perspective state
  const [perspMode, setPerspMode] = useState<PerspMode>('2pt');
  const [horizonY, setHorizonY] = useState(210);
  const [vps, setVps] = useState(() => defaultVps('2pt'));
  const [showGrid, setShowGrid] = useState(true);
  const [checkRays, setCheckRays] = useState(true);
  const [strokes, setStrokes] = useState<StrokeRecord[]>([]);
  const [rayFeedback, setRayFeedback] = useState<string>('Zeichne Raumkanten – der Vanishing-Point-Check prüft deine Fluchtlinien.');
  const draggingVpRef = useRef<number | null>(null);
  const perspBoxRef = useRef<HTMLDivElement | null>(null);

  // 3D Light Study state
  const [lightShape, setLightShape] = useState<LightShape>('sphere');
  const [lightAzDeg, setLightAzDeg] = useState(320); // top-left
  const [lightElevDeg, setLightElevDeg] = useState(48);
  const [showZones, setShowZones] = useState(true);
  const [studyStrokes, setStudyStrokes] = useState<StrokeRecord[]>([]);
  const lightCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const switchPerspMode = (m: PerspMode) => {
    setPerspMode(m);
    const next = defaultVps(m);
    setVps(next);
    setHorizonY(m === '3pt' ? 270 : 210);
    setStrokes([]);
  };

  // Drag vanishing point handle over canvas frame
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (draggingVpRef.current === null || !perspBoxRef.current) return;
      const rect = perspBoxRef.current.getBoundingClientRect();
      const x = Math.max(20, Math.min(780, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 800));
      const y = Math.max(20, Math.min(480, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 500));
      const idx = draggingVpRef.current;
      setVps((prev) =>
        prev.map((vp, i) => {
          if (i !== idx) return vp;
          if (perspMode === '3pt' && idx === 2) return { x, y };
          return { x, y: horizonY };
        }),
      );
    };
    const onUp = () => {
      draggingVpRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [horizonY, perspMode]);

  const handlePerspStroke = (st: StrokeRecord) => {
    setStrokes((prev) => [...prev, st]);
    if (st.tool === 'eraser') return;
    const res = evaluatePerspectiveStroke(st.points, vps, 70);
    setRayFeedback(`${res.details} · VP${res.nearestVpIndex + 1} (${res.feedback})`);
  };

  const renderPerspOverlay = useCallback(
    (ctx: CanvasRenderingContext2D, w: number) => {
      // Horizon line
      ctx.save();
      ctx.strokeStyle = 'rgba(56,189,248,0.55)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      if (showGrid) {
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
        vps.forEach((vp) => {
          ctx.strokeStyle = 'rgba(245,158,11,0.16)';
          for (let deg = 0; deg < 360; deg += 15) {
            const rad = (deg * Math.PI) / 180;
            ctx.beginPath();
            ctx.moveTo(vp.x, vp.y);
            ctx.lineTo(vp.x + Math.cos(rad) * 950, vp.y + Math.sin(rad) * 950);
            ctx.stroke();
          }
        });
      }

      if (checkRays) {
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.3;
        for (const st of strokes) {
          if (st.tool === 'eraser' || st.points.length < 2) continue;
          const p0 = st.points[0];
          const p1 = st.points[st.points.length - 1];
          // Skip nearly vertical lines in 1pt/2pt
          if (perspMode !== '3pt' && Math.abs(p1.x - p0.x) < Math.abs(p1.y - p0.y) * 0.25) continue;
          const ev = evaluatePerspectiveStroke(st.points, vps, 70);
          const vp = vps[ev.nearestVpIndex];
          ctx.strokeStyle =
            ev.angleErrorDeg <= 5
              ? 'rgba(52,211,153,0.65)'
              : ev.angleErrorDeg <= 10
                ? 'rgba(251,191,36,0.65)'
                : 'rgba(248,113,113,0.65)';
          ctx.beginPath();
          ctx.moveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
          ctx.lineTo(vp.x, vp.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    [horizonY, showGrid, checkRays, strokes, vps, perspMode],
  );

  // Render procedural 3D Light & Shadow study
  useEffect(() => {
    if (labTab !== 'light' || !lightCanvasRef.current) return;
    const c = lightCanvasRef.current;
    const w = 380;
    const h = 340;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * dpr;
    c.height = h * dpr;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Studio table backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0d1320');
    bgGrad.addColorStop(0.66, '#131b2c');
    bgGrad.addColorStop(0.67, '#1b2436');
    bgGrad.addColorStop(1, '#101622');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const az = (lightAzDeg * Math.PI) / 180;
    const elev = (lightElevDeg * Math.PI) / 180;
    const lx = Math.cos(az) * Math.cos(elev);
    const ly = Math.sin(az) * Math.cos(elev) - 0.35 * Math.sin(elev);
    const cx = 190;
    const cy = 185;

    // Cast shadow opposite horizontal light vector
    const shadowOffX = -Math.cos(az) * (110 - lightElevDeg * 0.85);
    const shadowOffY = 48;
    ctx.save();
    ctx.fillStyle = 'rgba(4,7,14,0.62)';
    ctx.beginPath();
    ctx.ellipse(cx + shadowOffX * 0.65, cy + shadowOffY + 14, 96, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (lightShape === 'sphere') {
      const r = 74;
      const hx = cx + Math.cos(az) * (r * 0.42);
      const hy = cy - 12 + Math.sin(az) * (r * 0.32) - Math.sin(elev) * 18;
      const g = ctx.createRadialGradient(hx, hy, 5, cx, cy, r * 1.12);
      g.addColorStop(0, '#f8fafc');
      g.addColorStop(0.28, '#cbd5e1');
      g.addColorStop(0.62, '#475569');
      g.addColorStop(0.84, '#1e293b');
      g.addColorStop(1, '#334155'); // Bounce reflected light rim
      ctx.beginPath();
      ctx.arc(cx, cy - 8, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      if (showZones) {
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Glanzlicht', hx - 16, hy - 12);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Kernschatten', cx - Math.cos(az) * 44 - 24, cy + 16);
        ctx.fillStyle = '#67e8f9';
        ctx.fillText('Reflexlicht', cx - Math.cos(az) * 32 - 20, cy + 56);
        ctx.fillText('Schlagschatten', cx + shadowOffX * 0.65 - 35, cy + shadowOffY + 40);
      }
    } else if (lightShape === 'cube') {
      const topBright = Math.round(140 + Math.sin(elev) * 95);
      const leftBright = Math.round(95 + (-lx + 0.5) * 85);
      const rightBright = Math.round(75 + (lx + 0.5) * 85);
      const clampB = (n: number) => Math.max(30, Math.min(240, n));
      // Top diamond
      ctx.beginPath();
      ctx.moveTo(cx, cy - 82);
      ctx.lineTo(cx + 76, cy - 42);
      ctx.lineTo(cx, cy - 2);
      ctx.lineTo(cx - 76, cy - 42);
      ctx.closePath();
      const tb = clampB(topBright);
      ctx.fillStyle = `rgb(${tb},${tb + 5},${tb + 12})`;
      ctx.fill();
      // Left face
      ctx.beginPath();
      ctx.moveTo(cx - 76, cy - 42);
      ctx.lineTo(cx, cy - 2);
      ctx.lineTo(cx, cy + 72);
      ctx.lineTo(cx - 76, cy + 32);
      ctx.closePath();
      const lb = clampB(leftBright);
      ctx.fillStyle = `rgb(${lb},${lb + 4},${lb + 10})`;
      ctx.fill();
      // Right face
      ctx.beginPath();
      ctx.moveTo(cx, cy - 2);
      ctx.lineTo(cx + 76, cy - 42);
      ctx.lineTo(cx + 76, cy + 32);
      ctx.lineTo(cx, cy + 72);
      ctx.closePath();
      const rb = clampB(rightBright);
      ctx.fillStyle = `rgb(${rb},${rb + 4},${rb + 10})`;
      ctx.fill();
    } else if (lightShape === 'cylinder') {
      const cg = ctx.createLinearGradient(cx - 58, cy, cx + 58, cy);
      const shift = Math.max(0.15, Math.min(0.85, 0.5 + lx * 0.45));
      cg.addColorStop(0, '#334155');
      cg.addColorStop(shift, '#f1f5f9');
      cg.addColorStop(Math.min(0.95, shift + 0.28), '#1e293b');
      cg.addColorStop(1, '#475569');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(cx - 56, cy - 70);
      ctx.lineTo(cx - 56, cy + 48);
      ctx.ellipse(cx, cy + 48, 56, 20, 0, Math.PI, 0, true);
      ctx.lineTo(cx + 56, cy - 70);
      ctx.closePath();
      ctx.fill();
      // Top cap
      ctx.beginPath();
      ctx.ellipse(cx, cy - 70, 56, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${Math.round(160 + Math.sin(elev) * 70)},${Math.round(168 + Math.sin(elev) * 70)},195)`;
      ctx.fill();
    } else {
      const cg = ctx.createLinearGradient(cx - 66, cy, cx + 66, cy);
      const shift = Math.max(0.15, Math.min(0.85, 0.5 + lx * 0.45));
      cg.addColorStop(0, '#334155');
      cg.addColorStop(shift, '#f1f5f9');
      cg.addColorStop(Math.min(0.95, shift + 0.28), '#1e293b');
      cg.addColorStop(1, '#475569');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 92);
      ctx.lineTo(cx - 66, cy + 48);
      ctx.ellipse(cx, cy + 48, 66, 20, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
    }

    // Light icon bulb marker
    const sunX = cx + Math.cos(az) * 145;
    const sunY = Math.max(24, 150 + Math.sin(az) * 90 - Math.sin(elev) * 75);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Licht', sunX + 12, sunY + 4);
    void ly;
    ctx.restore();
  }, [labTab, lightShape, lightAzDeg, lightElevDeg, showZones]);

  return (
    <div className="sc-lab-wrap">
      <div className="sc-side-head">
        <div className="sc-seg">
          <button type="button" className={labTab === 'persp' ? 'on' : ''} onClick={() => setLabTab('persp')}>
            Perspektiv-Labor (1/2/3-Punkt)
          </button>
          <button type="button" className={labTab === 'light' ? 'on' : ''} onClick={() => setLabTab('light')}>
            3D-Licht &amp; Schattenstudie
          </button>
        </div>

        {labTab === 'persp' ? (
          <div className="sc-row-gap">
            <div className="sc-seg">
              {(['1pt', '2pt', '3pt'] as const).map((m) => (
                <button key={m} type="button" className={perspMode === m ? 'on' : ''} onClick={() => switchPerspMode(m)}>
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
            <button type="button" className={`sc-chip${showGrid ? ' on' : ''}`} onClick={() => setShowGrid((g) => !g)}>
              Raster
            </button>
            <button type="button" className={`sc-chip${checkRays ? ' on' : ''}`} onClick={() => setCheckRays((r) => !r)}>
              Fluchtpunkt-Check
            </button>
            <button type="button" className="sc-btn ghost sm" onClick={() => setStrokes([])}>
              <IconRefresh size={13} /> Leeren
            </button>
          </div>
        ) : (
          <div className="sc-row-gap">
            <div className="sc-seg">
              {(
                [
                  ['sphere', 'Kugel'],
                  ['cube', 'Würfel'],
                  ['cylinder', 'Zylinder'],
                  ['cone', 'Kegel'],
                ] as const
              ).map(([id, lbl]) => (
                <button key={id} type="button" className={lightShape === id ? 'on' : ''} onClick={() => setLightShape(id)}>
                  {lbl}
                </button>
              ))}
            </div>
            <button type="button" className={`sc-chip${showZones ? ' on' : ''}`} onClick={() => setShowZones((z) => !z)}>
              Licht-Zonen
            </button>
            <button type="button" className="sc-btn ghost sm" onClick={() => setStudyStrokes([])}>
              <IconRefresh size={13} /> Skizze leeren
            </button>
          </div>
        )}
      </div>

      {labTab === 'persp' ? (
        <div className="sc-card">
          <div className="sc-row-gap" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="sc-muted">{rayFeedback}</span>
            <label className="sc-slider-lbl">
              <span>Horizont</span>
              <input
                type="range"
                min={60}
                max={420}
                value={horizonY}
                onChange={(e) => {
                  const ny = Number(e.target.value);
                  setHorizonY(ny);
                  setVps((prev) =>
                    prev.map((vp, i) => (perspMode === '3pt' && i === 2 ? vp : { ...vp, y: ny })),
                  );
                }}
              />
            </label>
          </div>

          <div ref={perspBoxRef} className="sc-canvas-frame sc-persp-frame">
            <SketchCanvas
              strokes={strokes}
              tool={settings.tool}
              color="#f8fafc"
              size={settings.size}
              opacity={0.92}
              stabilizer={settings.stabilizer}
              onStrokeComplete={handlePerspStroke}
              renderOverlay={renderPerspOverlay}
            />
            {vps.map((vp, idx) => (
              <button
                key={`vp-h-${idx}`}
                type="button"
                className="sc-vp-handle"
                style={{ left: `${(vp.x / 800) * 100}%`, top: `${(vp.y / 500) * 100}%` }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  draggingVpRef.current = idx;
                }}
                title={`Fluchtpunkt VP${idx + 1} verschieben`}
              >
                VP{idx + 1}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="sc-split-grid">
          <div className="sc-card sc-light-ref-card">
            <b>Live 3D-Lichtreferenz ({lightShape.toUpperCase()})</b>
            <canvas ref={lightCanvasRef} className="sc-ref-canvas" />
            <div className="sc-row-gap">
              <label className="sc-slider-lbl">
                <span>Licht-Winkel {lightAzDeg}°</span>
                <input type="range" min={0} max={359} value={lightAzDeg} onChange={(e) => setLightAzDeg(Number(e.target.value))} />
              </label>
              <label className="sc-slider-lbl">
                <span>Höhe {lightElevDeg}°</span>
                <input type="range" min={12} max={85} value={lightElevDeg} onChange={(e) => setLightElevDeg(Number(e.target.value))} />
              </label>
            </div>
          </div>

          <div className="sc-card">
            <div className="sc-side-head" style={{ marginBottom: 8 }}>
              <b>Deine Tonwert-Studie (daneben abzeichnen)</b>
              <small className="sc-muted">Tipp: Marker oder Kohle für weiche Übergänge nutzen</small>
            </div>
            <div className="sc-canvas-frame">
              <SketchCanvas
                strokes={studyStrokes}
                tool={settings.tool}
                color={settings.color}
                size={settings.size}
                opacity={settings.opacity}
                stabilizer={settings.stabilizer}
                grayscaleCheck={settings.grayscaleCheck}
                onStrokeComplete={(st) => setStudyStrokes((p) => [...p, st])}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
