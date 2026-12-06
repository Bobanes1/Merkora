/**
 * Sketchcraft Studio – Timed Warmup & Gesture Trainer (30s / 60s / 120s):
 * - Procedural vector reference generator for Dynamic Poses, Still-Life Solids & Organic Forms
 * - Toggleable Line-of-Action / Construction axis overlay
 * - Auto-captures finished gesture thumbnails into a review strip & lets you save to Sketchbook
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPause, IconPlay, IconRefresh, IconSkip } from '../../components/Icons';
import { SketchCanvas } from './SketchCanvas';
import { saveGallerySketch, type SketchSettings } from './sketchStore';
import type { StrokeRecord } from './strokeMath';

type Props = {
  settings: SketchSettings;
};

type Category = 'poses' | 'still' | 'organic';

type GesturePose = {
  id: string;
  title: string;
  category: Category;
  hint: string;
  actionLine: string;
  silhouette: string;
  joints?: Array<[number, number]>;
};

const POSES: GesturePose[] = [
  {
    id: 'p1',
    category: 'poses',
    title: 'Sprung & Streckung',
    hint: 'Lange C-Kurve von der erhobenen Hand bis zum abstoßenden Fuß.',
    actionLine: 'M 190 50 Q 130 140 165 235 T 215 320',
    silhouette: 'M 178 48 C 195 45 202 68 188 78 L 222 105 L 185 112 L 175 182 L 225 255 L 210 315 L 194 312 L 200 262 L 160 205 L 132 268 L 114 260 L 146 184 L 154 114 L 106 86 L 118 72 L 162 92 Z',
    joints: [[182, 62], [170, 108], [164, 185], [148, 260], [214, 258]],
  },
  {
    id: 'p2',
    category: 'poses',
    title: 'Contrapposto Stand',
    hint: 'Schulter- und Hüftachse neigen sich genau gegeneinander.',
    actionLine: 'M 155 48 Q 185 140 158 220 L 168 320',
    silhouette: 'M 152 44 A 18 22 0 1 1 151.9 44 M 116 96 L 196 108 L 182 190 L 196 318 L 176 318 L 164 205 L 144 314 L 126 312 L 134 185 L 112 104 Z',
    joints: [[154, 64], [122, 102], [188, 112], [138, 186], [176, 194]],
  },
  {
    id: 'p3',
    category: 'poses',
    title: 'Lauf & Dynamik',
    hint: 'Starke Diagonale nach vorn – der Schwerpunkt liegt vor dem Standbein.',
    actionLine: 'M 225 65 Q 165 150 95 295',
    silhouette: 'M 218 52 A 18 20 0 1 1 217.9 52 M 162 98 L 226 112 L 266 154 L 250 166 L 212 132 L 176 184 L 238 242 L 218 308 L 198 300 L 214 248 L 154 206 L 108 296 L 88 286 L 138 182 L 148 118 L 98 148 L 88 134 Z',
    joints: [[216, 70], [188, 116], [164, 190], [218, 245], [108, 286]],
  },
  {
    id: 'p4',
    category: 'poses',
    title: 'Denker / Sitzende Skizze',
    hint: 'Kompakte S-Kurve im Rücken und klares Negativ-Dreieck unter dem Arm.',
    actionLine: 'M 192 78 Q 120 135 145 215 Q 175 260 218 300',
    silhouette: 'M 192 66 A 18 20 0 1 1 191.9 66 M 136 116 C 110 155 112 205 146 226 L 212 222 L 226 306 L 206 306 L 194 242 L 136 244 L 112 296 L 95 290 L 122 214 C 98 182 104 128 136 116 Z',
    joints: [[188, 86], [142, 134], [146, 224], [205, 228]],
  },
  {
    id: 's1',
    category: 'still',
    title: 'Kugel, Zylinder & Kubus',
    hint: 'Achte zuerst auf die Größenverhältnisse und Überschneidungen am Boden.',
    actionLine: 'M 75 265 L 255 265 M 160 80 L 160 265',
    silhouette: 'M 65 255 L 65 150 L 135 120 L 205 150 L 205 255 L 135 285 Z M 235 255 A 45 45 0 1 1 234.9 255',
  },
  {
    id: 's2',
    category: 'still',
    title: 'Karaffe & Schale',
    hint: 'Konstruiere beide Objekte symmetrisch um jeweils eine senkrechte Mittelachse.',
    actionLine: 'M 135 45 L 135 290 M 230 190 L 230 290',
    silhouette: 'M 118 55 L 152 55 L 146 115 C 178 145 182 230 164 282 L 106 282 C 88 230 92 145 124 115 Z M 182 225 Q 230 295 278 225 Z',
  },
  {
    id: 'o1',
    category: 'organic',
    title: 'Botanisches Blatt & Zweig',
    hint: 'Zeichne zuerst den geschwungenen Mittelnerv und hänge die Blattformen daran auf.',
    actionLine: 'M 75 290 Q 160 185 245 75',
    silhouette: 'M 80 285 C 95 190 155 125 245 75 C 218 175 162 248 80 285 Z M 148 182 C 115 135 90 120 75 95 C 122 108 148 138 148 182 Z',
  },
  {
    id: 'o2',
    category: 'organic',
    title: 'Faltenwurf & Schwung',
    hint: 'Falten strahlen immer fächerförmig von den Spannungspunkten oben ab.',
    actionLine: 'M 115 55 L 95 295 M 160 55 L 165 295 M 205 55 L 235 295',
    silhouette: 'M 108 55 L 214 55 L 252 292 C 215 274 185 305 160 288 C 132 308 104 275 74 294 Z',
  },
];

export function GestureTrainerView({ settings }: Props) {
  const [category, setCategory] = useState<'all' | Category>('all');
  const [durationSec, setDurationSec] = useState<number>(60);
  const [showActionOverlay, setShowActionOverlay] = useState(true);
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [poseIdx, setPoseIdx] = useState(0);
  const [strokes, setStrokes] = useState<StrokeRecord[]>([]);
  const [sessionThumbs, setSessionThumbs] = useState<Array<{ title: string; url: string }>>([]);
  const [savedToast, setSavedToast] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pool = useMemo(
    () => (category === 'all' ? POSES : POSES.filter((p) => p.category === category)),
    [category],
  );
  const pose = pool[poseIdx % pool.length] ?? POSES[0];

  const advancePose = () => {
    if (canvasRef.current && strokes.length > 0) {
      const url = canvasRef.current.toDataURL('image/png');
      setSessionThumbs((prev) => [{ title: pose.title, url }, ...prev].slice(0, 8));
    }
    setStrokes([]);
    setPoseIdx((i) => (i + 1) % pool.length);
    setTimeLeft(durationSec);
  };

  useEffect(() => {
    if (!running || durationSec <= 0) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          advancePose();
          return durationSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, durationSec, pool.length, strokes.length, pose.title]);

  const handleSaveFavorite = () => {
    if (!canvasRef.current) return;
    saveGallerySketch(`Gesture: ${pose.title}`, canvasRef.current.toDataURL('image/png'));
    setSavedToast('Im Skizzenbuch gespeichert');
    window.setTimeout(() => setSavedToast(''), 1800);
  };

  return (
    <div className="sc-gesture-wrap">
      <div className="sc-side-head">
        <div className="sc-seg">
          {(
            [
              ['all', 'Gemischt'],
              ['poses', 'Posen'],
              ['still', 'Körper'],
              ['organic', 'Organisch'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={category === id ? 'on' : ''}
              onClick={() => {
                setCategory(id);
                setPoseIdx(0);
              }}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="sc-row-gap">
          <div className="sc-seg">
            {([30, 60, 120, 0] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                className={durationSec === sec ? 'on' : ''}
                onClick={() => {
                  setDurationSec(sec);
                  setTimeLeft(sec);
                }}
              >
                {sec === 0 ? 'Frei' : `${sec}s`}
              </button>
            ))}
          </div>

          <button type="button" className="sc-btn primary sm" onClick={() => setRunning((r) => !r)}>
            {running ? <IconPause size={13} /> : <IconPlay size={13} />} {running ? 'Pause' : 'Timer starten'}
          </button>

          {durationSec > 0 && (
            <span className={`sc-badge${running && timeLeft <= 10 ? ' urgent' : ''}`}>
              {timeLeft} s
            </span>
          )}

          <button type="button" className={`sc-chip${showActionOverlay ? ' on' : ''}`} onClick={() => setShowActionOverlay((v) => !v)}>
            Line of Action
          </button>

          <button type="button" className="sc-btn outline sm" onClick={advancePose}>
            <IconSkip size={13} /> Nächste
          </button>
        </div>
      </div>

      <div className="sc-split-grid">
        <div className="sc-card sc-ref-card">
          <div className="sc-side-head" style={{ marginBottom: 6 }}>
            <b>{pose.title}</b>
            <small className="sc-muted">{(poseIdx % pool.length) + 1} / {pool.length}</small>
          </div>
          <p className="sc-muted">{pose.hint}</p>

          <svg viewBox="0 0 320 340" className="sc-gesture-svg" role="img" aria-label={pose.title}>
            <line x1="20" y1="312" x2="300" y2="312" stroke="rgba(148,163,184,0.22)" strokeWidth="1.5" />
            <path d={pose.silhouette} fill="rgba(203,213,225,0.2)" stroke="rgba(226,232,240,0.65)" strokeWidth="2" strokeLinejoin="round" />
            {showActionOverlay && (
              <>
                <path d={pose.actionLine} fill="none" stroke="#f59e0b" strokeWidth="2.8" strokeDasharray="6 4" strokeLinecap="round" />
                {pose.joints?.map(([jx, jy], i) => (
                  <circle key={i} cx={jx} cy={jy} r="4.5" fill="#22d3ee" />
                ))}
              </>
            )}
          </svg>
        </div>

        <div className="sc-card">
          <div className="sc-side-head" style={{ marginBottom: 8 }}>
            <b>Schnell-Skizze (Große Formen zuerst!)</b>
            <div className="sc-row-gap">
              {savedToast && <span className="sc-score-pill ok"><IconCheck size={12} /> {savedToast}</span>}
              <button type="button" className="sc-btn outline sm" disabled={!strokes.length} onClick={handleSaveFavorite}>
                Ins Skizzenbuch
              </button>
              <button type="button" className="sc-btn ghost sm" onClick={() => setStrokes([])}>
                <IconRefresh size={13} /> Leeren
              </button>
            </div>
          </div>

          <div className="sc-canvas-frame">
            <SketchCanvas
              strokes={strokes}
              tool={settings.tool}
              color="#f8fafc"
              size={settings.size}
              opacity={0.9}
              stabilizer={settings.stabilizer}
              exportCanvasRef={canvasRef}
              onStrokeComplete={(st) => setStrokes((p) => [...p, st])}
            />
          </div>
        </div>
      </div>

      {sessionThumbs.length > 0 && (
        <div className="sc-card">
          <b className="sc-muted" style={{ display: 'block', marginBottom: 8 }}>
            Bisherige Warmup-Skizzen ({sessionThumbs.length})
          </b>
          <div className="sc-thumb-strip">
            {sessionThumbs.map((t, idx) => (
              <div key={idx} className="sc-thumb-card">
                <img src={t.url} alt={t.title} />
                <small>{t.title}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
