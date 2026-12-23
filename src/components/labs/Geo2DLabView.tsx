import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  GEO2D_DEFAULTS,
  checkGeo2DGoal,
  computeNetForce,
  computeTriangleMetrics,
  isOrthogonal,
  snapToGrid,
  unitCirclePoint,
  vecAdd,
  vecAngleDeg,
  vecCross2D,
  vecDot,
  vecLength,
  type Geo2DGoal,
  type Geo2DMode,
  type Vec2,
} from '../../lib/csLabs';
import { IconCheck, IconPause, IconPlay, IconRefresh } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type Geo2DLabViewProps = {
  compact?: boolean;
  initialMode?: Geo2DMode;
  goal?: Geo2DGoal;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

type DragHandle =
  | { kind: 'vecA' }
  | { kind: 'vecB' }
  | { kind: 'tri'; idx: 0 | 1 | 2 }
  | { kind: 'unitCircle' }
  | { kind: 'force'; idx: number };

const FORCE_COLORS = ['#2563eb', '#7c3aed', '#d97706'];
const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '–';
  if (Math.abs(n) < 1e-6) return '0';
  return n.toFixed(digits).replace(/\.?0+$/, '');
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function describeArcPath(cx: number, cy: number, r: number, startRad: number, endRad: number): string {
  // SVG y goes downward, math y goes upward -> negate sin
  let diff = endRad - startRad;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy - r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(startRad + diff);
  const y2 = cy - r * Math.sin(startDir(startRad, diff));
  const largeArc = Math.abs(diff) > Math.PI ? 1 : 0;
  const sweep = diff >= 0 ? 0 : 1;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function startDir(startRad: number, diff: number): number {
  return startRad + diff;
}

export function Geo2DLabView({
  compact = false,
  initialMode = 'vectors',
  goal,
  ask,
  onSolved,
  defaultCourseId,
}: Geo2DLabViewProps) {
  const [mode, setMode] = useState<Geo2DMode>(initialMode);
  const [snapEnabled, setSnapEnabled] = useState(true);

  // Mode 1: Vectors
  const [vecA, setVecA] = useState<Vec2>({ ...GEO2D_DEFAULTS.vectors.a });
  const [vecB, setVecB] = useState<Vec2>({ ...GEO2D_DEFAULTS.vectors.b });
  const [showParallelogram, setShowParallelogram] = useState(true);

  // Mode 2: Triangle
  const [tri, setTri] = useState<[Vec2, Vec2, Vec2]>([
    { ...GEO2D_DEFAULTS.triangle[0] },
    { ...GEO2D_DEFAULTS.triangle[1] },
    { ...GEO2D_DEFAULTS.triangle[2] },
  ]);

  // Mode 3: Unit Circle
  const [angleDeg, setAngleDeg] = useState<number>(GEO2D_DEFAULTS.unitCircleAngleDeg);
  const [playingAngle, setPlayingAngle] = useState(false);

  // Mode 4: Forces
  const [forces, setForces] = useState<Vec2[]>(GEO2D_DEFAULTS.forces.map((f) => ({ ...f })));
  const [showForcePolygon, setShowForcePolygon] = useState(true);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<DragHandle | null>(null);
  const solvedFiredRef = useRef(false);

  /* ---------- Unit circle play animation ---------- */
  useEffect(() => {
    if (!playingAngle || mode !== 'unitCircle') return;
    const id = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 2) % 360);
    }, 36);
    return () => window.clearInterval(id);
  }, [playingAngle, mode]);

  /* ---------- Derived Metrics ---------- */
  const vecMetrics = useMemo(() => {
    const sum = vecAdd(vecA, vecB);
    const lenA = vecLength(vecA);
    const lenB = vecLength(vecB);
    const lenSum = vecLength(sum);
    const dot = vecDot(vecA, vecB);
    const cross = vecCross2D(vecA, vecB);
    const angle = vecAngleDeg(vecA, vecB);
    const ortho = isOrthogonal(vecA, vecB);
    return { sum, lenA, lenB, lenSum, dot, cross, angle, ortho };
  }, [vecA, vecB]);

  const triMetrics = useMemo(
    () => computeTriangleMetrics(tri[0], tri[1], tri[2]),
    [tri],
  );

  const ucMetrics = useMemo(() => unitCirclePoint(angleDeg), [angleDeg]);
  const netForce = useMemo(() => computeNetForce(forces), [forces]);

  /* ---------- Goal Evaluation ---------- */
  const goalCheck = useMemo(() => {
    if (!goal) return null;
    if (mode === 'vectors') return checkGeo2DGoal(goal, { a: vecA, b: vecB });
    if (mode === 'triangle') return checkGeo2DGoal(goal, { triangle: tri });
    if (mode === 'unitCircle') return checkGeo2DGoal(goal, { angleDeg });
    return checkGeo2DGoal(goal, { forces });
  }, [goal, mode, vecA, vecB, tri, angleDeg, forces]);

  useEffect(() => {
    if (goalCheck?.met && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  }, [goalCheck?.met, onSolved]);

  /* ---------- Coordinate System Geometry ---------- */
  const W = 560;
  const H = compact ? 310 : 360;
  const X_RANGE = 6; // -6 .. +6
  const Y_RANGE = 4.5; // -4.5 .. +4.5
  const cx = W / 2;
  const cy = H / 2;
  const scale = Math.min((W - 44) / (2 * X_RANGE), (H - 36) / (2 * Y_RANGE));

  const toSvg = (p: Vec2): { x: number; y: number } => ({
    x: cx + p.x * scale,
    y: cy - p.y * scale,
  });

  // Unit circle + sine wave geometry
  const ucW = 600;
  const ucH = compact ? 250 : 275;
  const ucCx = 132;
  const ucCy = ucH / 2;
  const ucR = compact ? 84 : 94;
  const waveLeft = 278;
  const waveRight = ucW - 22;
  const waveSpan = waveRight - waveLeft;

  const clientToSvgCoords = (e: ReactPointerEvent<SVGSVGElement>, vbW: number, vbH: number) => {
    const svg = svgRef.current;
    if (!svg) return { sx: 0, sy: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * vbW;
    const sy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * vbH;
    return { sx, sy };
  };

  const handlePointerDown = (handle: DragHandle) => (e: ReactPointerEvent<SVGElement>) => {
    e.stopPropagation();
    dragRef.current = handle;
    if (svgRef.current) {
      svgRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const h = dragRef.current;
    if (!h) return;

    if (h.kind === 'unitCircle') {
      const { sx, sy } = clientToSvgCoords(e, ucW, ucH);
      let deg = (Math.atan2(ucCy - sy, sx - ucCx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      if (snapEnabled) {
        const nearestSpecial = SPECIAL_ANGLES.find((a) => Math.abs(a - deg) <= 3.5);
        deg = nearestSpecial !== undefined ? nearestSpecial % 360 : Math.round(deg / 5) * 5;
      } else {
        deg = Math.round(deg);
      }
      setPlayingAngle(false);
      setAngleDeg(((deg % 360) + 360) % 360);
      return;
    }

    const { sx, sy } = clientToSvgCoords(e, W, H);
    let wx = clamp((sx - cx) / scale, -X_RANGE, X_RANGE);
    let wy = clamp((cy - sy) / scale, -Y_RANGE, Y_RANGE);
    if (snapEnabled) {
      wx = snapToGrid(wx, 0.5);
      wy = snapToGrid(wy, 0.5);
    } else {
      wx = Math.round(wx * 20) / 20;
      wy = Math.round(wy * 20) / 20;
    }

    if (h.kind === 'vecA') {
      setVecA({ x: wx, y: wy });
    } else if (h.kind === 'vecB') {
      setVecB({ x: wx, y: wy });
    } else if (h.kind === 'tri') {
      setTri((prev) => {
        const next: [Vec2, Vec2, Vec2] = [{ ...prev[0] }, { ...prev[1] }, { ...prev[2] }];
        next[h.idx] = { x: wx, y: wy };
        return next;
      });
    } else if (h.kind === 'force') {
      setForces((prev) => prev.map((f, i) => (i === h.idx ? { x: wx, y: wy } : f)));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (svgRef.current && svgRef.current.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const resetCurrent = () => {
    if (mode === 'vectors') {
      setVecA({ ...GEO2D_DEFAULTS.vectors.a });
      setVecB({ ...GEO2D_DEFAULTS.vectors.b });
    } else if (mode === 'triangle') {
      setTri([
        { ...GEO2D_DEFAULTS.triangle[0] },
        { ...GEO2D_DEFAULTS.triangle[1] },
        { ...GEO2D_DEFAULTS.triangle[2] },
      ]);
    } else if (mode === 'unitCircle') {
      setPlayingAngle(false);
      setAngleDeg(GEO2D_DEFAULTS.unitCircleAngleDeg);
    } else {
      setForces(GEO2D_DEFAULTS.forces.map((f) => ({ ...f })));
    }
  };

  const toggleForceCount = () => {
    setForces((prev) =>
      prev.length >= 3
        ? prev.slice(0, 2)
        : [...prev, { x: -1, y: -2.5 }],
    );
  };

  /* ---------- Sine & Cosine Wave Paths ---------- */
  const { sinPath, cosPath } = useMemo(() => {
    const sinPts: string[] = [];
    const cosPts: string[] = [];
    for (let d = 0; d <= 360; d += 4) {
      const x = waveLeft + (d / 360) * waveSpan;
      const r = (d * Math.PI) / 180;
      const ys = ucCy - Math.sin(r) * ucR;
      const yc = ucCy - Math.cos(r) * ucR;
      sinPts.push(`${d === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${ys.toFixed(1)}`);
      cosPts.push(`${d === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yc.toFixed(1)}`);
    }
    return { sinPath: sinPts.join(' '), cosPath: cosPts.join(' ') };
  }, [waveLeft, waveSpan, ucCy, ucR]);

  /* ---------- SaveCardButton Payload ---------- */
  const cardPayload = useMemo(() => {
    if (mode === 'vectors') {
      return {
        front: 'Wann stehen zwei 2D-Vektoren a und b orthogonal (90°) aufeinander?',
        back: `Genau dann, wenn ihr Skalarprodukt Null ist: a · b = a_x·b_x + a_y·b_y = 0 (für |a|,|b| > 0).\n\nAktuelles Beispiel:\na = (${fmt(vecA.x)}, ${fmt(vecA.y)}), b = (${fmt(vecB.x)}, ${fmt(vecB.y)})\na · b = ${fmt(vecMetrics.dot)} · Winkel = ${fmt(vecMetrics.angle, 1)}° · Fläche |a×b| = ${fmt(Math.abs(vecMetrics.cross))}`,
        hint: 'Skalarprodukt = 0 ⇔ cos(90°) = 0 ⇔ rechter Winkel.',
      };
    }
    if (mode === 'triangle') {
      return {
        front: 'Wie berechnet man den Flächeninhalt eines Dreiecks aus 2D-Koordinaten A, B, C?',
        back: `Über das halbe 2D-Kreuzprodukt (Determinante): A = ½ · |(B−A) × (C−A)|.\nInnenwinkelsumme: α + β + γ = 180°.\n\nAktuelles Dreieck: α=${fmt(triMetrics.angleA, 1)}°, β=${fmt(triMetrics.angleB, 1)}°, γ=${fmt(triMetrics.angleC, 1)}° · Fläche = ${fmt(triMetrics.area)}`,
        hint: 'Das Kreuzprodukt liefert die Parallelogramm-Fläche; das Dreieck ist genau die Hälfte.',
      };
    }
    if (mode === 'unitCircle') {
      return {
        front: 'Welche geometrische Bedeutung haben cos(α) und sin(α) am Einheitskreis (r = 1)?',
        back: `Jeder Punkt P auf dem Einheitskreis im Winkel α hat die Koordinaten P = (cos α, sin α).\n• cos(α) = x-Koordinate (waagerecht)\n• sin(α) = y-Koordinate (senkrecht)\n• Satz des Pythagoras: cos²(α) + sin²(α) = 1\n\nBei α = ${fmt(ucMetrics.angleDeg, 0)}°: cos = ${fmt(ucMetrics.cos, 3)}, sin = ${fmt(ucMetrics.sin, 3)}`,
        hint: 'x = cos (waagerecht), y = sin (Höhe auf der Sinuswelle).',
      };
    }
    return {
      front: 'Wann herrscht Kräftegleichgewicht an einem Körper?',
      back: `Wenn die Vektorsumme (Resultierende) aller wirkenden Kräfte Null ist: F_res = Σ F_i = (0, 0) ⇒ |F_res| = 0 N.\n\nAktuelle Resultierende: F_res = (${fmt(netForce.resultant.x)}, ${fmt(netForce.resultant.y)}) N · |F_res| = ${fmt(netForce.magnitude)} N`,
      hint: 'Im Gleichgewicht schließt sich das Kräftepolygon wieder am Ursprung.',
    };
  }, [mode, vecA, vecB, vecMetrics, triMetrics, ucMetrics, netForce]);

  const cardStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: compact ? 12 : 16,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 10 : 12,
  };

  const metricBoxStyle: CSSProperties = {
    padding: '7px 10px',
    borderRadius: 9,
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  };

  // Precomputed grid lines for Cartesian canvas
  const xTicks = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
  const yTicks = [-4, -3, -2, -1, 1, 2, 3, 4];

  // Right-angle marker coordinates for vectors mode
  const orthoSquarePath = useMemo(() => {
    if (!vecMetrics.ortho) return null;
    const la = vecMetrics.lenA;
    const lb = vecMetrics.lenB;
    if (la < 1e-4 || lb < 1e-4) return null;
    const s = 0.55;
    const ua = { x: (vecA.x / la) * s, y: (vecA.y / la) * s };
    const ub = { x: (vecB.x / lb) * s, y: (vecB.y / lb) * s };
    const p1 = toSvg(ua);
    const p2 = toSvg(vecAdd(ua, ub));
    const p3 = toSvg(ub);
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
  }, [vecMetrics.ortho, vecMetrics.lenA, vecMetrics.lenB, vecA, vecB, scale]);

  const svgA = toSvg(vecA);
  const svgB = toSvg(vecB);
  const svgSum = toSvg(vecMetrics.sum);

  const svgTri = tri.map(toSvg);

  // Unit circle point coordinates
  const ucPx = ucCx + ucMetrics.cos * ucR;
  const ucPy = ucCy - ucMetrics.sin * ucR;
  const waveX = waveLeft + (ucMetrics.angleDeg / 360) * waveSpan;

  return (
    <div style={cardStyle}>
      {/* Top Mode Bar + Grid Snap + Reset + SaveCardButton */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(
            [
              ['vectors', 'Vektoren'],
              ['triangle', 'Dreieck'],
              ['unitCircle', 'Einheitskreis'],
              ['forces', 'Kräfte'],
            ] as [Geo2DMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`btn sm ${mode === id ? 'primary' : 'outline'}`}
              onClick={() => setMode(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={snapEnabled}
              onChange={(e) => setSnapEnabled(e.target.checked)}
            />
            <span>{mode === 'unitCircle' ? 'Winkel-Raster' : '0,5-Raster'}</span>
          </label>
          <button type="button" className="btn ghost sm" onClick={resetCurrent} title="Zurücksetzen">
            <IconRefresh size={14} />
            <span>Reset</span>
          </button>
          <SaveCardButton
            front={cardPayload.front}
            back={cardPayload.back}
            hint={cardPayload.hint}
            defaultCourseId={defaultCourseId}
            compact
          />
        </div>
      </div>

      {/* Mission / Goal Banner */}
      {(ask || goalCheck) && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: `1px solid ${goalCheck?.met ? 'var(--ok)' : 'var(--border)'}`,
            background: goalCheck?.met ? 'var(--ok-soft)' : 'var(--surface-2)',
            color: goalCheck?.met ? 'var(--ok-ink)' : 'var(--text)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 12.5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
            {goalCheck?.met && <IconCheck size={16} />}
            <span>{ask ?? goal?.description ?? 'Interaktive 2D-Geometrie-Mission'}</span>
          </div>
          {goalCheck && (
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '2px 9px',
                borderRadius: 999,
                background: goalCheck.met ? 'var(--ok)' : 'var(--surface)',
                color: goalCheck.met ? '#fff' : 'var(--muted)',
                border: goalCheck.met ? 'none' : '1px solid var(--border)',
              }}
            >
              {goalCheck.summary}
            </span>
          )}
        </div>
      )}

      {/* Mode-specific secondary controls */}
      {mode === 'vectors' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showParallelogram}
              onChange={(e) => setShowParallelogram(e.target.checked)}
            />
            Summenparallelogramm (a + b) anzeigen
          </label>
          {vecMetrics.ortho ? (
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                background: 'var(--ok-soft)',
                color: 'var(--ok-ink)',
                border: '1px solid var(--ok)',
                fontWeight: 800,
              }}
            >
              ⦜ 90° Orthogonal! (a · b = 0)
            </span>
          ) : (
            <span className="muted" style={{ fontSize: 11.5 }}>
              Pfeilspitzen ziehen, um Winkel & Skalarprodukt live zu verändern
            </span>
          )}
        </div>
      )}

      {mode === 'triangle' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12 }}>
          <span style={{ fontWeight: 600 }}>
            α + β + γ = {fmt(triMetrics.angleA, 1)}° + {fmt(triMetrics.angleB, 1)}° + {fmt(triMetrics.angleC, 1)}° ={' '}
            <strong style={{ color: 'var(--primary)' }}>
              {fmt(triMetrics.angleA + triMetrics.angleB + triMetrics.angleC, 0)}°
            </strong>
          </span>
          {triMetrics.isRightAngle ? (
            <span
              style={{
                padding: '2px 9px',
                borderRadius: 999,
                background: 'var(--ok-soft)',
                color: 'var(--ok-ink)',
                border: '1px solid var(--ok)',
                fontWeight: 700,
              }}
            >
              ⦜ Rechtwinkliges Dreieck!
            </span>
          ) : (
            <span className="muted" style={{ fontSize: 11.5 }}>
              Ziehe die Eckpunkte A, B, C frei im Koordinatensystem
            </span>
          )}
        </div>
      )}

      {mode === 'unitCircle' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, fontSize: 12 }}>
          <button
            type="button"
            className={`btn sm ${playingAngle ? 'primary' : 'outline'}`}
            onClick={() => setPlayingAngle((p) => !p)}
          >
            {playingAngle ? <IconPause size={13} /> : <IconPlay size={13} />}
            <span>{playingAngle ? 'Stop' : 'Drehen'}</span>
          </button>
          {[0, 30, 45, 60, 90, 180, 270].map((a) => (
            <button
              key={a}
              type="button"
              className={`btn sm ${Math.round(angleDeg) === a ? 'primary' : 'ghost'}`}
              style={{ padding: '2px 7px', fontSize: 11.5 }}
              onClick={() => {
                setPlayingAngle(false);
                setAngleDeg(a);
              }}
            >
              {a}°
            </button>
          ))}
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={Math.round(angleDeg)}
            onChange={(e) => {
              setPlayingAngle(false);
              setAngleDeg(Number(e.target.value));
            }}
            style={{ flex: '1 1 110px', maxWidth: 180 }}
            aria-label="Winkel in Grad"
          />
          <span style={{ fontFamily: 'var(--mono, monospace)', fontWeight: 700, fontSize: 12 }}>
            α = {fmt(ucMetrics.angleDeg, 0)}°
          </span>
        </div>
      )}

      {mode === 'forces' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn outline sm" onClick={toggleForceCount}>
              {forces.length >= 3 ? 'Auf 2 Kräfte wechseln' : '+ 3. Kraft hinzufügen'}
            </button>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={showForcePolygon}
                onChange={(e) => setShowForcePolygon(e.target.checked)}
              />
              Kräftepolygon zeigen
            </label>
          </div>
          {netForce.isEquilibrium ? (
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                background: 'var(--ok-soft)',
                color: 'var(--ok-ink)',
                border: '1px solid var(--ok)',
                fontWeight: 800,
              }}
            >
              ✓ Kräftegleichgewicht (|F_res| ≈ 0 N)
            </span>
          ) : (
            <span className="muted" style={{ fontSize: 11.5 }}>
              Kraftpfeile ziehen · Gleichgewicht bei |F_res| ≈ 0 N
            </span>
          )}
        </div>
      )}

      {/* ====================================================================
          SVG WORKBENCH: CARTESIAN MODES (vectors / triangle / forces)
          ==================================================================== */}
      {mode !== 'unitCircle' ? (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Interaktives 2D-Koordinatensystem"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            borderRadius: 11,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          <defs>
            <marker id="geo-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#2563eb" />
            </marker>
            <marker id="geo-arr-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#7c3aed" />
            </marker>
            <marker id="geo-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#d97706" />
            </marker>
            <marker id="geo-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#16a34a" />
            </marker>
          </defs>

          {/* 0.5 Minor Grid */}
          {Array.from({ length: X_RANGE * 4 + 1 }, (_, i) => -X_RANGE + i * 0.5).map((gx) => {
            const sx = cx + gx * scale;
            const isMajor = Math.abs(gx - Math.round(gx)) < 1e-6;
            return (
              <line
                key={`gx-${gx}`}
                x1={sx}
                y1={12}
                x2={sx}
                y2={H - 12}
                stroke="var(--border)"
                strokeOpacity={isMajor ? 0.85 : 0.35}
                strokeWidth={isMajor ? 1 : 0.7}
              />
            );
          })}
          {Array.from({ length: Math.round(Y_RANGE * 4) + 1 }, (_, i) => -Y_RANGE + i * 0.5).map((gy) => {
            const sy = cy - gy * scale;
            const isMajor = Math.abs(gy - Math.round(gy)) < 1e-6;
            return (
              <line
                key={`gy-${gy}`}
                x1={14}
                y1={sy}
                x2={W - 14}
                y2={sy}
                stroke="var(--border)"
                strokeOpacity={isMajor ? 0.85 : 0.35}
                strokeWidth={isMajor ? 1 : 0.7}
              />
            );
          })}

          {/* Axes */}
          <line x1={14} y1={cy} x2={W - 14} y2={cy} stroke="var(--muted)" strokeWidth={1.6} />
          <line x1={cx} y1={12} x2={cx} y2={H - 12} stroke="var(--muted)" strokeWidth={1.6} />
          <text x={W - 16} y={cy - 6} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--muted)">x</text>
          <text x={cx + 8} y={22} fontSize={11} fontWeight={700} fill="var(--muted)">y</text>

          {/* Axis Tick Labels */}
          {xTicks.map((t) => (
            <text key={`xt-${t}`} x={cx + t * scale} y={cy + 14} textAnchor="middle" fontSize={9.5} fill="var(--muted)">
              {t}
            </text>
          ))}
          {yTicks.map((t) => (
            <text key={`yt-${t}`} x={cx - 8} y={cy - t * scale + 3.5} textAnchor="end" fontSize={9.5} fill="var(--muted)">
              {t}
            </text>
          ))}

          {/* ---- MODE: VECTORS ---- */}
          {mode === 'vectors' && (
            <g>
              {/* Sum Parallelogram */}
              {showParallelogram && (
                <g>
                  <polygon
                    points={`${cx},${cy} ${svgA.x},${svgA.y} ${svgSum.x},${svgSum.y} ${svgB.x},${svgB.y}`}
                    fill="rgba(22, 163, 74, 0.11)"
                    stroke="none"
                  />
                  <line x1={svgA.x} y1={svgA.y} x2={svgSum.x} y2={svgSum.y} stroke="#7c3aed" strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="5 4" />
                  <line x1={svgB.x} y1={svgB.y} x2={svgSum.x} y2={svgSum.y} stroke="#2563eb" strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="5 4" />
                  {vecMetrics.lenSum > 0.05 && (
                    <line
                      x1={cx}
                      y1={cy}
                      x2={svgSum.x}
                      y2={svgSum.y}
                      stroke="#16a34a"
                      strokeWidth={2.5}
                      strokeDasharray="6 3"
                      markerEnd="url(#geo-arr-green)"
                    />
                  )}
                  <text
                    x={svgSum.x + 8}
                    y={svgSum.y - 6}
                    fontSize={11.5}
                    fontWeight={700}
                    fill="#16a34a"
                  >
                    a+b ({fmt(vecMetrics.sum.x)}, {fmt(vecMetrics.sum.y)})
                  </text>
                </g>
              )}

              {/* Angle arc or 90° glowing right-angle square */}
              {vecMetrics.lenA > 0.1 && vecMetrics.lenB > 0.1 && (
                vecMetrics.ortho && orthoSquarePath ? (
                  <path
                    d={orthoSquarePath}
                    fill="rgba(22, 163, 74, 0.22)"
                    stroke="#16a34a"
                    strokeWidth={2.6}
                  />
                ) : (
                  <path
                    d={describeArcPath(
                      cx,
                      cy,
                      28,
                      Math.atan2(vecA.y, vecA.x),
                      Math.atan2(vecB.y, vecB.x),
                    )}
                    fill="none"
                    stroke="var(--warn, #d97706)"
                    strokeWidth={2}
                  />
                )
              )}

              {/* Vector a */}
              <line
                x1={cx}
                y1={cy}
                x2={svgA.x}
                y2={svgA.y}
                stroke="#2563eb"
                strokeWidth={3.2}
                markerEnd="url(#geo-arr-blue)"
              />
              <circle
                cx={svgA.x}
                cy={svgA.y}
                r={9.5}
                fill="#2563eb"
                stroke="var(--surface)"
                strokeWidth={2.2}
                style={{ cursor: 'grab' }}
                onPointerDown={handlePointerDown({ kind: 'vecA' })}
              >
                <title>Vektor a ziehen</title>
              </circle>
              <text x={svgA.x + 12} y={svgA.y + 4} fontSize={12} fontWeight={800} fill="#2563eb">
                a ({fmt(vecA.x)}, {fmt(vecA.y)})
              </text>

              {/* Vector b */}
              <line
                x1={cx}
                y1={cy}
                x2={svgB.x}
                y2={svgB.y}
                stroke="#7c3aed"
                strokeWidth={3.2}
                markerEnd="url(#geo-arr-violet)"
              />
              <circle
                cx={svgB.x}
                cy={svgB.y}
                r={9.5}
                fill="#7c3aed"
                stroke="var(--surface)"
                strokeWidth={2.2}
                style={{ cursor: 'grab' }}
                onPointerDown={handlePointerDown({ kind: 'vecB' })}
              >
                <title>Vektor b ziehen</title>
              </circle>
              <text x={svgB.x + 12} y={svgB.y + 4} fontSize={12} fontWeight={800} fill="#7c3aed">
                b ({fmt(vecB.x)}, {fmt(vecB.y)})
              </text>

              {/* Origin */}
              <circle cx={cx} cy={cy} r={3.5} fill="var(--ink)" />
            </g>
          )}

          {/* ---- MODE: TRIANGLE ---- */}
          {mode === 'triangle' && (
            <g>
              <polygon
                points={svgTri.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="rgba(37, 99, 235, 0.13)"
                stroke="#2563eb"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />

              {/* Angle arcs at A, B, C */}
              {([0, 1, 2] as const).map((i) => {
                const p = tri[i];
                const q1 = tri[(i + 1) % 3];
                const q2 = tri[(i + 2) % 3];
                const sp = svgTri[i];
                const ang = i === 0 ? triMetrics.angleA : i === 1 ? triMetrics.angleB : triMetrics.angleC;
                const is90 = Math.abs(ang - 90) <= 0.6;
                const a1 = Math.atan2(q1.y - p.y, q1.x - p.x);
                const a2 = Math.atan2(q2.y - p.y, q2.x - p.x);
                return (
                  <path
                    key={`arc-${i}`}
                    d={describeArcPath(sp.x, sp.y, 22, a1, a2)}
                    fill="none"
                    stroke={is90 ? '#16a34a' : '#d97706'}
                    strokeWidth={is90 ? 3 : 2}
                  />
                );
              })}

              {/* Side length badges */}
              {(
                [
                  { p1: svgTri[1], p2: svgTri[2], label: `a = ${fmt(triMetrics.sideA)}` },
                  { p1: svgTri[0], p2: svgTri[2], label: `b = ${fmt(triMetrics.sideB)}` },
                  { p1: svgTri[0], p2: svgTri[1], label: `c = ${fmt(triMetrics.sideC)}` },
                ] as const
              ).map((side, si) => {
                const mx = (side.p1.x + side.p2.x) / 2;
                const my = (side.p1.y + side.p2.y) / 2;
                return (
                  <g key={`side-${si}`}>
                    <rect x={mx - 26} y={my - 9} width={52} height={18} rx={5} fill="var(--surface)" stroke="var(--border)" />
                    <text x={mx} y={my + 3.5} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ink)">
                      {side.label}
                    </text>
                  </g>
                );
              })}

              {/* Area label at centroid */}
              {(() => {
                const sc = toSvg(triMetrics.centroid);
                return (
                  <text x={sc.x} y={sc.y + 4} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="var(--primary-ink)">
                    A = {fmt(triMetrics.area)}
                  </text>
                );
              })()}

              {/* Draggable vertices A, B, C */}
              {([0, 1, 2] as const).map((idx) => {
                const sp = svgTri[idx];
                const names = ['A', 'B', 'C'] as const;
                const greek = ['α', 'β', 'γ'] as const;
                const ang = idx === 0 ? triMetrics.angleA : idx === 1 ? triMetrics.angleB : triMetrics.angleC;
                const colors = ['#2563eb', '#0d9488', '#7c3aed'];
                return (
                  <g key={names[idx]}>
                    <circle
                      cx={sp.x}
                      cy={sp.y}
                      r={9.5}
                      fill={colors[idx]}
                      stroke="var(--surface)"
                      strokeWidth={2.2}
                      style={{ cursor: 'grab' }}
                      onPointerDown={handlePointerDown({ kind: 'tri', idx })}
                    >
                      <title>Eckpunkt {names[idx]} ziehen</title>
                    </circle>
                    <text x={sp.x + 12} y={sp.y - 8} fontSize={12} fontWeight={800} fill={colors[idx]}>
                      {names[idx]} ({greek[idx]}={fmt(ang, 1)}°)
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* ---- MODE: FORCES ---- */}
          {mode === 'forces' && (
            <g>
              {/* Tip-to-tail force polygon */}
              {showForcePolygon && forces.length > 0 && (() => {
                let acc: Vec2 = { x: 0, y: 0 };
                return forces.map((f, i) => {
                  const p1 = toSvg(acc);
                  acc = vecAdd(acc, f);
                  const p2 = toSvg(acc);
                  return (
                    <line
                      key={`poly-${i}`}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={FORCE_COLORS[i % FORCE_COLORS.length]}
                      strokeOpacity={0.42}
                      strokeWidth={1.6}
                      strokeDasharray="5 4"
                    />
                  );
                });
              })()}

              {/* Equilibrium glowing aura */}
              {netForce.isEquilibrium && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={28}
                  fill="rgba(22, 163, 74, 0.16)"
                  stroke="#16a34a"
                  strokeWidth={2.4}
                />
              )}

              {/* Central body (mass) */}
              <rect
                x={cx - 14}
                y={cy - 14}
                width={28}
                height={28}
                rx={6}
                fill={netForce.isEquilibrium ? 'var(--ok-soft)' : 'var(--surface)'}
                stroke={netForce.isEquilibrium ? '#16a34a' : 'var(--ink)'}
                strokeWidth={2.2}
              />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--ink)">
                m
              </text>

              {/* Resultant Force (green) */}
              {netForce.magnitude > 0.08 && (() => {
                const resSvg = toSvg(netForce.resultant);
                return (
                  <g>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={resSvg.x}
                      y2={resSvg.y}
                      stroke="#16a34a"
                      strokeWidth={4}
                      markerEnd="url(#geo-arr-green)"
                    />
                    <text x={resSvg.x + 10} y={resSvg.y - 6} fontSize={12} fontWeight={800} fill="#16a34a">
                      F_res ({fmt(netForce.magnitude)} N)
                    </text>
                  </g>
                );
              })()}

              {/* Individual draggable force arrows */}
              {forces.map((f, idx) => {
                const sp = toSvg(f);
                const col = FORCE_COLORS[idx % FORCE_COLORS.length];
                const marker =
                  idx === 0 ? 'url(#geo-arr-blue)' : idx === 1 ? 'url(#geo-arr-violet)' : 'url(#geo-arr-amber)';
                return (
                  <g key={`f-${idx}`}>
                    <line x1={cx} y1={cy} x2={sp.x} y2={sp.y} stroke={col} strokeWidth={3} markerEnd={marker} />
                    <circle
                      cx={sp.x}
                      cy={sp.y}
                      r={9.5}
                      fill={col}
                      stroke="var(--surface)"
                      strokeWidth={2.2}
                      style={{ cursor: 'grab' }}
                      onPointerDown={handlePointerDown({ kind: 'force', idx })}
                    >
                      <title>Kraftpfeil F{idx + 1} ziehen</title>
                    </circle>
                    <text x={sp.x + 11} y={sp.y + 4} fontSize={11.5} fontWeight={800} fill={col}>
                      F{idx + 1} ({fmt(vecLength(f))} N)
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      ) : (
        /* ==================================================================
           SVG WORKBENCH: UNIT CIRCLE + COUPLED LIVE SINE/COSINE WAVE
           ================================================================== */
        <svg
          ref={svgRef}
          viewBox={`0 0 ${ucW} ${ucH}`}
          role="img"
          aria-label="Einheitskreis gekoppelt mit Sinus- und Kosinuswelle"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            borderRadius: 11,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          {/* Left: Unit Circle */}
          <line x1={ucCx - ucR - 18} y1={ucCy} x2={ucCx + ucR + 18} y2={ucCy} stroke="var(--muted)" strokeWidth={1.3} />
          <line x1={ucCx} y1={ucCy - ucR - 18} x2={ucCx} y2={ucCy + ucR + 18} stroke="var(--muted)" strokeWidth={1.3} />
          <circle cx={ucCx} cy={ucCy} r={ucR} fill="var(--surface)" fillOpacity={0.6} stroke="var(--border)" strokeWidth={2} />

          {/* Axis labels on circle */}
          <text x={ucCx + ucR + 6} y={ucCy + 13} fontSize={10} fill="var(--muted)">1</text>
          <text x={ucCx - ucR - 14} y={ucCy + 13} fontSize={10} fill="var(--muted)">−1</text>
          <text x={ucCx + 5} y={ucCy - ucR - 6} fontSize={10} fill="var(--muted)">1</text>
          <text x={ucCx + 5} y={ucCy + ucR + 13} fontSize={10} fill="var(--muted)">−1</text>

          {/* Angle sector */}
          {ucMetrics.angleDeg > 0 && (
            <path
              d={describeArcPath(ucCx, ucCy, 24, 0, ucMetrics.rad)}
              fill="none"
              stroke="var(--warn, #d97706)"
              strokeWidth={2.2}
            />
          )}

          {/* cos(α) blue horizontal segment */}
          <line x1={ucCx} y1={ucCy} x2={ucPx} y2={ucCy} stroke="#2563eb" strokeWidth={3.5} />
          {/* sin(α) green vertical segment */}
          <line x1={ucPx} y1={ucCy} x2={ucPx} y2={ucPy} stroke="#16a34a" strokeWidth={3.5} />
          {/* Radius */}
          <line x1={ucCx} y1={ucCy} x2={ucPx} y2={ucPy} stroke="var(--ink)" strokeWidth={2} />

          {/* Dashed coupling line from circle point straight across to sine wave */}
          <line
            x1={ucPx}
            y1={ucPy}
            x2={waveX}
            y2={ucPy}
            stroke="#16a34a"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            strokeOpacity={0.78}
          />

          {/* Draggable point P on circle */}
          <circle
            cx={ucPx}
            cy={ucPy}
            r={9.5}
            fill="var(--primary)"
            stroke="var(--surface)"
            strokeWidth={2.4}
            style={{ cursor: 'grab' }}
            onPointerDown={handlePointerDown({ kind: 'unitCircle' })}
          >
            <title>Punkt auf dem Einheitskreis ziehen</title>
          </circle>

          {/* Right: Coupled Sine & Cosine Wave */}
          <line x1={waveLeft} y1={ucCy} x2={waveRight} y2={ucCy} stroke="var(--muted)" strokeWidth={1.3} />
          <line x1={waveLeft} y1={ucCy - ucR - 14} x2={waveLeft} y2={ucCy + ucR + 14} stroke="var(--muted)" strokeWidth={1.3} />

          {/* Degree grid lines on wave */}
          {[90, 180, 270, 360].map((d) => {
            const x = waveLeft + (d / 360) * waveSpan;
            return (
              <g key={d}>
                <line x1={x} y1={ucCy - ucR} x2={x} y2={ucCy + ucR} stroke="var(--border)" strokeDasharray="3 3" />
                <text x={x} y={ucCy + ucR + 15} textAnchor="middle" fontSize={10} fill="var(--muted)">
                  {d}°
                </text>
              </g>
            );
          })}

          {/* Subtle cosine wave (blue dashed) */}
          <path d={cosPath} fill="none" stroke="#2563eb" strokeWidth={1.6} strokeOpacity={0.45} strokeDasharray="5 4" />
          {/* Prominent sine wave (green solid) */}
          <path d={sinPath} fill="none" stroke="#16a34a" strokeWidth={2.8} />

          {/* Active vertical guide & points on waves */}
          <line x1={waveX} y1={ucCy - ucR} x2={waveX} y2={ucCy + ucR} stroke="var(--primary)" strokeOpacity={0.35} strokeWidth={1.2} />
          <circle cx={waveX} cy={ucCy - ucMetrics.cos * ucR} r={4.5} fill="#2563eb" stroke="var(--surface)" strokeWidth={1.5} />
          <circle cx={waveX} cy={ucPy} r={6.5} fill="#16a34a" stroke="var(--surface)" strokeWidth={2} />

          {/* Wave legend */}
          <text x={waveRight} y={20} textAnchor="end" fontSize={11} fontWeight={700} fill="#16a34a">
            — sin(α) = {fmt(ucMetrics.sin, 3)}
          </text>
          <text x={waveRight} y={35} textAnchor="end" fontSize={10.5} fontWeight={700} fill="#2563eb">
            --- cos(α) = {fmt(ucMetrics.cos, 3)}
          </text>
        </svg>
      )}

      {/* ====================================================================
          LIVE METRICS STRIP
          ==================================================================== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fit, minmax(${compact ? 115 : 132}px, 1fr))`,
          gap: 8,
        }}
      >
        {mode === 'vectors' && (
          <>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>|a| · |b|</span>
              <strong style={{ fontSize: 13.5, fontFamily: 'var(--mono, monospace)' }}>
                {fmt(vecMetrics.lenA)} · {fmt(vecMetrics.lenB)}
              </strong>
            </div>
            <div
              style={{
                ...metricBoxStyle,
                borderColor: vecMetrics.ortho ? 'var(--ok)' : 'var(--border)',
                background: vecMetrics.ortho ? 'var(--ok-soft)' : 'var(--surface-2)',
              }}
            >
              <span className="muted" style={{ fontSize: 11 }}>Skalarprodukt a · b</span>
              <strong style={{ fontSize: 14, fontFamily: 'var(--mono, monospace)', color: vecMetrics.ortho ? 'var(--ok-ink)' : 'var(--ink)' }}>
                {fmt(vecMetrics.dot)}
              </strong>
            </div>
            <div
              style={{
                ...metricBoxStyle,
                borderColor: vecMetrics.ortho ? 'var(--ok)' : 'var(--border)',
                background: vecMetrics.ortho ? 'var(--ok-soft)' : 'var(--surface-2)',
              }}
            >
              <span className="muted" style={{ fontSize: 11 }}>Winkel ∠(a, b)</span>
              <strong style={{ fontSize: 14, fontFamily: 'var(--mono, monospace)', color: vecMetrics.ortho ? 'var(--ok-ink)' : 'var(--ink)' }}>
                {fmt(vecMetrics.angle, 1)}°
              </strong>
            </div>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>Fläche |a × b|</span>
              <strong style={{ fontSize: 13.5, fontFamily: 'var(--mono, monospace)' }}>
                {fmt(Math.abs(vecMetrics.cross))} FE
              </strong>
            </div>
          </>
        )}

        {mode === 'triangle' && (
          <>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>Winkel α / β / γ</span>
              <strong style={{ fontSize: 12.5, fontFamily: 'var(--mono, monospace)' }}>
                {fmt(triMetrics.angleA, 1)}° / {fmt(triMetrics.angleB, 1)}° / {fmt(triMetrics.angleC, 1)}°
              </strong>
            </div>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>Seiten a / b / c</span>
              <strong style={{ fontSize: 12.5, fontFamily: 'var(--mono, monospace)' }}>
                {fmt(triMetrics.sideA)} / {fmt(triMetrics.sideB)} / {fmt(triMetrics.sideC)}
              </strong>
            </div>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>Umfang U</span>
              <strong style={{ fontSize: 13.5, fontFamily: 'var(--mono, monospace)' }}>
                {fmt(triMetrics.perimeter)} LE
              </strong>
            </div>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>Flächeninhalt A</span>
              <strong style={{ fontSize: 14, fontFamily: 'var(--mono, monospace)', color: 'var(--primary)' }}>
                {fmt(triMetrics.area)} FE
              </strong>
            </div>
          </>
        )}

        {mode === 'unitCircle' && (
          <>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>Winkel α (Grad / rad)</span>
              <strong style={{ fontSize: 13, fontFamily: 'var(--mono, monospace)' }}>
                {fmt(ucMetrics.angleDeg, 0)}° ({fmt(ucMetrics.rad / Math.PI, 2)}π)
              </strong>
            </div>
            <div style={{ ...metricBoxStyle, borderLeft: '3px solid #2563eb' }}>
              <span className="muted" style={{ fontSize: 11 }}>cos(α) (x-Wert)</span>
              <strong style={{ fontSize: 14, fontFamily: 'var(--mono, monospace)', color: '#2563eb' }}>
                {fmt(ucMetrics.cos, 3)}
              </strong>
            </div>
            <div style={{ ...metricBoxStyle, borderLeft: '3px solid #16a34a' }}>
              <span className="muted" style={{ fontSize: 11 }}>sin(α) (y-Wert)</span>
              <strong style={{ fontSize: 14, fontFamily: 'var(--mono, monospace)', color: '#16a34a' }}>
                {fmt(ucMetrics.sin, 3)}
              </strong>
            </div>
            <div style={metricBoxStyle}>
              <span className="muted" style={{ fontSize: 11 }}>tan(α) · Quadrant</span>
              <strong style={{ fontSize: 13, fontFamily: 'var(--mono, monospace)' }}>
                {ucMetrics.tan === null ? '∞' : fmt(ucMetrics.tan, 2)} · Q{ucMetrics.quadrant}
              </strong>
            </div>
          </>
        )}

        {mode === 'forces' && (
          <>
            {forces.map((f, i) => (
              <div key={i} style={{ ...metricBoxStyle, borderLeft: `3px solid ${FORCE_COLORS[i % FORCE_COLORS.length]}` }}>
                <span className="muted" style={{ fontSize: 11 }}>Kraft F{i + 1}</span>
                <strong style={{ fontSize: 12.5, fontFamily: 'var(--mono, monospace)' }}>
                  ({fmt(f.x)}, {fmt(f.y)}) · {fmt(vecLength(f))} N
                </strong>
              </div>
            ))}
            <div
              style={{
                ...metricBoxStyle,
                borderColor: netForce.isEquilibrium ? 'var(--ok)' : '#16a34a',
                background: netForce.isEquilibrium ? 'var(--ok-soft)' : 'var(--surface-2)',
              }}
            >
              <span className="muted" style={{ fontSize: 11 }}>Resultierende |F_res|</span>
              <strong style={{ fontSize: 14, fontFamily: 'var(--mono, monospace)', color: '#16a34a' }}>
                {fmt(netForce.magnitude)} N ({fmt(netForce.angleDeg, 0)}°)
              </strong>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
