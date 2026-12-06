/**
 * Sketchcraft Studio – Timed Warmup & Gesture Trainer (30s / 60s / 120s):
 * - Anatomical ~7.5-head figure renderer with Mannequin (3D shaded), Silhouette & Skeleton modes
 * - Upgraded 3D-shaded Still-Life Solids & Organic Drapery/Botanical studies
 * - Accurate Line-of-Action, Contrapposto shoulder/hip axes & exact anatomical joints
 * - Auto-captures finished gesture thumbnails into a review strip & lets you save to Sketchbook
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPause, IconPlay, IconRefresh, IconSkip } from '../../components/Icons';
import {
  footWedgePath,
  HEAD_STUDIES,
  HUMAN_POSES,
  lightGradCoords,
  STILL_AND_ORGANIC_STUDIES,
  taperedLimbPath,
  torsoWaistPath,
  type HeadStudySpec,
  type HumanPoseSpec,
  type LegChain,
  type LimbChain,
  type StudyCategory,
  type StudyRenderMode,
} from './figureRenderer';
import { SketchCanvas } from './SketchCanvas';
import { saveGallerySketch, type SketchSettings } from './sketchStore';
import type { StrokeRecord } from './strokeMath';

type Props = {
  settings: SketchSettings;
};

type StudyItem =
  | (typeof HUMAN_POSES)[number]
  | (typeof HEAD_STUDIES)[number]
  | (typeof STILL_AND_ORGANIC_STUDIES)[number];

const ALL_STUDIES: StudyItem[] = [...HUMAN_POSES, ...HEAD_STUDIES, ...STILL_AND_ORGANIC_STUDIES];

function renderArm(arm: LimbChain, front: boolean, mode: StudyRenderMode) {
  const fill =
    mode === 'silhouette'
      ? 'url(#scSilGrad)'
      : front
        ? 'url(#scFrontGrad)'
        : 'url(#scBackGrad)';
  const stroke = mode === 'silhouette' ? 'rgba(241,245,249,0.5)' : front ? 'rgba(226,232,240,0.65)' : 'rgba(148,163,184,0.35)';
  if (mode === 'skeleton') {
    return (
      <g>
        <line x1={arm.shoulder[0]} y1={arm.shoulder[1]} x2={arm.elbow[0]} y2={arm.elbow[1]} stroke={front ? '#e2e8f0' : '#94a3b8'} strokeWidth="2.8" strokeLinecap="round" />
        <line x1={arm.elbow[0]} y1={arm.elbow[1]} x2={arm.wrist[0]} y2={arm.wrist[1]} stroke={front ? '#e2e8f0' : '#94a3b8'} strokeWidth="2.4" strokeLinecap="round" />
        <line x1={arm.wrist[0]} y1={arm.wrist[1]} x2={arm.hand[0]} y2={arm.hand[1]} stroke={front ? '#cbd5e1' : '#64748b'} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <path d={taperedLimbPath(arm.shoulder, arm.elbow, 7.6, 5.8)} fill={fill} stroke={stroke} strokeWidth="1.2" />
      <path d={taperedLimbPath(arm.elbow, arm.wrist, 5.8, 4.1)} fill={fill} stroke={stroke} strokeWidth="1.2" />
      <path d={taperedLimbPath(arm.wrist, arm.hand, 4.1, 2.8)} fill={fill} stroke={stroke} strokeWidth="1.1" />
    </g>
  );
}

function renderLeg(leg: LegChain, front: boolean, mode: StudyRenderMode) {
  const fill =
    mode === 'silhouette'
      ? 'url(#scSilGrad)'
      : front
        ? 'url(#scFrontGrad)'
        : 'url(#scBackGrad)';
  const stroke = mode === 'silhouette' ? 'rgba(241,245,249,0.5)' : front ? 'rgba(226,232,240,0.65)' : 'rgba(148,163,184,0.35)';
  if (mode === 'skeleton') {
    return (
      <g>
        <line x1={leg.hip[0]} y1={leg.hip[1]} x2={leg.knee[0]} y2={leg.knee[1]} stroke={front ? '#e2e8f0' : '#94a3b8'} strokeWidth="3.2" strokeLinecap="round" />
        <line x1={leg.knee[0]} y1={leg.knee[1]} x2={leg.ankle[0]} y2={leg.ankle[1]} stroke={front ? '#e2e8f0' : '#94a3b8'} strokeWidth="2.8" strokeLinecap="round" />
        <line x1={leg.ankle[0]} y1={leg.ankle[1]} x2={leg.toe[0]} y2={leg.toe[1]} stroke={front ? '#cbd5e1' : '#64748b'} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <path d={taperedLimbPath(leg.hip, leg.knee, 11.4, 7.8)} fill={fill} stroke={stroke} strokeWidth="1.2" />
      <path d={taperedLimbPath(leg.knee, leg.ankle, 7.8, 4.8)} fill={fill} stroke={stroke} strokeWidth="1.2" />
      <path d={footWedgePath(leg)} fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

function HumanFigureSvg({
  pose,
  mode,
  showOverlay,
}: {
  pose: HumanPoseSpec;
  mode: StudyRenderMode;
  showOverlay: boolean;
}) {
  const backArm = pose.frontSide === 'right' ? pose.armL : pose.armR;
  const frontArm = pose.frontSide === 'right' ? pose.armR : pose.armL;
  const backLeg = pose.frontSide === 'right' ? pose.legL : pose.legR;
  const frontLeg = pose.frontSide === 'right' ? pose.legR : pose.legL;

  const torsoFill = mode === 'silhouette' ? 'url(#scSilGrad)' : 'url(#scFrontGrad)';
  const torsoStroke = mode === 'silhouette' ? 'rgba(241,245,249,0.55)' : 'rgba(226,232,240,0.72)';

  const joints = [
    [pose.head.x, pose.head.y],
    pose.armL.shoulder,
    pose.armL.elbow,
    pose.armL.wrist,
    pose.armR.shoulder,
    pose.armR.elbow,
    pose.armR.wrist,
    pose.legL.hip,
    pose.legL.knee,
    pose.legL.ankle,
    pose.legR.hip,
    pose.legR.knee,
    pose.legR.ankle,
  ];

  return (
    <>
      {/* Subtle floor shadow */}
      <ellipse
        cx={(pose.legL.ankle[0] + pose.legR.ankle[0]) / 2}
        cy="312"
        rx="48"
        ry="7"
        fill="rgba(2,6,23,0.55)"
      />

      {/* Back limbs behind torso */}
      {renderLeg(backLeg, false, mode)}
      {renderArm(backArm, false, mode)}

      {/* Torso + Neck + Head */}
      {mode === 'skeleton' ? (
        <g>
          <ellipse
            cx={pose.pelvis.x}
            cy={pose.pelvis.y}
            rx={pose.pelvis.rx}
            ry={pose.pelvis.ry}
            transform={`rotate(${pose.pelvis.tiltDeg} ${pose.pelvis.x} ${pose.pelvis.y})`}
            fill="rgba(56,189,248,0.08)"
            stroke="#94a3b8"
            strokeWidth="1.8"
          />
          <ellipse
            cx={pose.ribcage.x}
            cy={pose.ribcage.y}
            rx={pose.ribcage.rx}
            ry={pose.ribcage.ry}
            transform={`rotate(${pose.ribcage.tiltDeg} ${pose.ribcage.x} ${pose.ribcage.y})`}
            fill="rgba(56,189,248,0.08)"
            stroke="#e2e8f0"
            strokeWidth="2"
          />
          <path
            d={`M ${pose.neckTop[0]} ${pose.neckTop[1]} Q ${pose.ribcage.x} ${pose.ribcage.y} ${pose.pelvis.x} ${pose.pelvis.y}`}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="2.8"
          />
          <ellipse
            cx={pose.head.x}
            cy={pose.head.y}
            rx={pose.head.rx}
            ry={pose.head.ry}
            transform={`rotate(${pose.head.tiltDeg} ${pose.head.x} ${pose.head.y})`}
            fill="rgba(241,245,249,0.12)"
            stroke="#f8fafc"
            strokeWidth="2"
          />
        </g>
      ) : (
        <g>
          <path d={taperedLimbPath(pose.neckTop, pose.neckBase, 5.2, 6.4)} fill={torsoFill} stroke={torsoStroke} strokeWidth="1.1" />
          <path d={torsoWaistPath(pose.ribcage, pose.pelvis)} fill={torsoFill} stroke={torsoStroke} strokeWidth="1.2" />
          <ellipse
            cx={pose.pelvis.x}
            cy={pose.pelvis.y}
            rx={pose.pelvis.rx}
            ry={pose.pelvis.ry}
            transform={`rotate(${pose.pelvis.tiltDeg} ${pose.pelvis.x} ${pose.pelvis.y})`}
            fill={torsoFill}
            stroke={torsoStroke}
            strokeWidth="1.2"
          />
          <ellipse
            cx={pose.ribcage.x}
            cy={pose.ribcage.y}
            rx={pose.ribcage.rx}
            ry={pose.ribcage.ry}
            transform={`rotate(${pose.ribcage.tiltDeg} ${pose.ribcage.x} ${pose.ribcage.y})`}
            fill={torsoFill}
            stroke={torsoStroke}
            strokeWidth="1.3"
          />
          {mode === 'mannequin' && (
            <path
              d={`M ${pose.ribcage.x} ${pose.ribcage.y - pose.ribcage.ry * 0.65} L ${pose.ribcage.x} ${pose.pelvis.y + 4}`}
              fill="none"
              stroke="rgba(248,250,252,0.22)"
              strokeWidth="1.3"
              transform={`rotate(${pose.ribcage.tiltDeg} ${pose.ribcage.x} ${pose.ribcage.y})`}
            />
          )}
          <ellipse
            cx={pose.head.x}
            cy={pose.head.y}
            rx={pose.head.rx}
            ry={pose.head.ry}
            transform={`rotate(${pose.head.tiltDeg} ${pose.head.x} ${pose.head.y})`}
            fill={torsoFill}
            stroke={torsoStroke}
            strokeWidth="1.4"
          />
          {mode === 'mannequin' && (
            <g transform={`rotate(${pose.head.tiltDeg} ${pose.head.x} ${pose.head.y})`} stroke="rgba(248,250,252,0.32)" strokeWidth="1">
              <line x1={pose.head.x - pose.head.rx * 0.8} y1={pose.head.y} x2={pose.head.x + pose.head.rx * 0.8} y2={pose.head.y} />
              <line x1={pose.head.x + 2} y1={pose.head.y - pose.head.ry * 0.75} x2={pose.head.x + 2} y2={pose.head.y + pose.head.ry * 0.82} />
            </g>
          )}
        </g>
      )}

      {/* Front limbs in front of torso */}
      {renderLeg(frontLeg, true, mode)}
      {renderArm(frontArm, true, mode)}

      {/* Action Line, Contrapposto Shoulder/Hip Axes & Exact Joints */}
      {showOverlay && (
        <g>
          <path d={pose.actionLine} fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeDasharray="6 4" strokeLinecap="round" />
          <line
            x1={pose.armL.shoulder[0]}
            y1={pose.armL.shoulder[1]}
            x2={pose.armR.shoulder[0]}
            y2={pose.armR.shoulder[1]}
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <line
            x1={pose.legL.hip[0]}
            y1={pose.legL.hip[1]}
            x2={pose.legR.hip[0]}
            y2={pose.legR.hip[1]}
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          {joints.map(([jx, jy], idx) => (
            <circle key={idx} cx={jx} cy={jy} r="3.4" fill="#22d3ee" stroke="#082f49" strokeWidth="1" />
          ))}
        </g>
      )}
    </>
  );
}

function StillOrOrganicSvg({ id, actionLine, showOverlay }: { id: string; actionLine: string; showOverlay: boolean }) {
  return (
    <>
      {id === 's1' && (
        <g>
          <ellipse cx="145" cy="272" rx="110" ry="14" fill="rgba(2,6,23,0.5)" />
          {/* Cube */}
          <polygon points="48,142 114,114 180,142 114,170" fill="#cbd5e1" stroke="rgba(241,245,249,0.5)" strokeWidth="1.2" />
          <polygon points="48,142 114,170 114,258 48,230" fill="#64748b" stroke="rgba(241,245,249,0.4)" strokeWidth="1.2" />
          <polygon points="114,170 180,142 180,230 114,258" fill="#334155" stroke="rgba(241,245,249,0.4)" strokeWidth="1.2" />
          {/* Cylinder */}
          <path d="M 118 118 L 118 258 A 34 11 0 0 0 186 258 L 186 118 Z" fill="url(#scBackGrad)" stroke="rgba(226,232,240,0.45)" strokeWidth="1.2" />
          <ellipse cx="152" cy="118" rx="34" ry="11" fill="#e2e8f0" stroke="rgba(241,245,249,0.6)" strokeWidth="1.2" />
          {/* Sphere */}
          <circle cx="228" cy="218" r="46" fill="url(#scSphereGrad)" stroke="rgba(226,232,240,0.55)" strokeWidth="1.4" />
        </g>
      )}
      {id === 's2' && (
        <g>
          <ellipse cx="170" cy="292" rx="112" ry="12" fill="rgba(2,6,23,0.5)" />
          {/* Carafe */}
          <path
            d="M 98 62 L 146 62 L 138 118 C 172 148 176 232 158 282 Q 122 296 86 282 C 68 232 72 148 106 118 Z"
            fill="url(#scFrontGrad)"
            stroke="rgba(241,245,249,0.6)"
            strokeWidth="1.4"
          />
          <ellipse cx="122" cy="62" rx="24" ry="7" fill="#334155" stroke="rgba(241,245,249,0.6)" strokeWidth="1.2" />
          {/* Bowl */}
          <path d="M 176 226 Q 228 308 280 226 Z" fill="url(#scBackGrad)" stroke="rgba(241,245,249,0.55)" strokeWidth="1.4" />
          <ellipse cx="228" cy="226" rx="52" ry="13" fill="#475569" stroke="rgba(241,245,249,0.65)" strokeWidth="1.4" />
        </g>
      )}
      {id === 'o1' && (
        <g>
          <path d="M 74 290 C 92 186 154 118 248 66 C 224 172 162 248 74 290 Z" fill="url(#scFrontGrad)" stroke="rgba(226,232,240,0.65)" strokeWidth="1.5" />
          <path d="M 134 196 C 102 156 80 132 68 102 C 110 116 134 146 134 196 Z" fill="url(#scBackGrad)" stroke="rgba(226,232,240,0.55)" strokeWidth="1.4" />
          <path d="M 116 238 L 166 224 M 148 200 L 200 184 M 182 154 L 222 138" stroke="rgba(148,163,184,0.4)" strokeWidth="1.2" fill="none" />
        </g>
      )}
      {id === 'o2' && (
        <g>
          <path d="M 96 56 L 224 56 L 266 286 C 228 268 198 304 162 286 C 128 306 98 268 62 288 Z" fill="url(#scFrontGrad)" stroke="rgba(226,232,240,0.6)" strokeWidth="1.5" />
          <path d="M 128 56 C 122 140 134 218 118 284 M 162 56 C 166 144 156 218 162 286 M 196 56 C 204 138 214 212 232 282" fill="none" stroke="rgba(15,23,42,0.55)" strokeWidth="2.2" />
          <circle cx="98" cy="56" r="4" fill="#f59e0b" />
          <circle cx="222" cy="56" r="4" fill="#f59e0b" />
        </g>
      )}
      {showOverlay && (
        <path d={actionLine} fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeDasharray="6 4" strokeLinecap="round" />
      )}
    </>
  );
}

function HeadFigureSvg({
  study,
  showOverlay,
}: {
  study: HeadStudySpec;
  showOverlay: boolean;
}) {
  const cx = 160;
  const cy = 132;
  const r = 64;
  const pitchShift = study.pitch * 26;
  const yawX = study.yaw * 54;
  const browY = cy + 6 + pitchShift;
  const chinX = cx + study.yaw * 36;
  const chinY = 248 + study.pitch * 18;
  const templeX = cx - study.yaw * 24;
  const templeRx = Math.max(18, 42 * (1 - Math.abs(study.yaw) * 0.45));
  const earX = study.yaw >= 0 ? cx - 44 - study.yaw * 10 : cx + 44 - study.yaw * 10;
  const earY = cy + 16 - study.pitch * 16;

  return (
    <g transform={`rotate(${study.tiltDeg} ${cx} ${cy})`}>
      {/* Neck cylinder */}
      <path
        d={`M ${cx - 24} 206 L ${cx - 28} 296 Q ${cx} 308 ${cx + 28} 296 L ${cx + 24} 206 Z`}
        fill="url(#scBackGrad)"
        stroke="rgba(226,232,240,0.55)"
        strokeWidth="1.3"
      />
      {/* Jaw + Cheekblock silhouette */}
      <path
        d={`M ${cx - r + 4} ${cy + 12} Q ${cx - 48} ${chinY - 26} ${chinX} ${chinY} Q ${cx + 48} ${chinY - 26} ${cx + r - 4} ${cy + 12} A ${r} ${r} 0 1 0 ${cx - r + 4} ${cy + 12} Z`}
        fill="url(#scFrontGrad)"
        stroke="rgba(226,232,240,0.75)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Cranial side-plane ellipse (Loomis cut) */}
      <ellipse
        cx={templeX}
        cy={cy + 2}
        rx={templeRx}
        ry={44}
        fill="rgba(15,23,42,0.16)"
        stroke={showOverlay ? 'rgba(56,189,248,0.65)' : 'rgba(148,163,184,0.35)'}
        strokeWidth="1.3"
        strokeDasharray={showOverlay ? '4 3' : undefined}
      />
      {/* Ear landmark */}
      <ellipse
        cx={earX}
        cy={earY}
        rx={7}
        ry={14}
        fill="url(#scFrontGrad)"
        stroke="rgba(226,232,240,0.72)"
        strokeWidth="1.2"
      />
      {/* Subtle nose wedge & brow shadow */}
      <path
        d={`M ${cx + yawX * 0.72} ${browY} L ${cx + yawX * 0.92} ${browY + 34} L ${cx + yawX * 0.68} ${browY + 38}`}
        fill="none"
        stroke="rgba(241,245,249,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {showOverlay && (
        <g>
          {/* Brow equator & third lines */}
          <path
            d={`M ${cx - r + 4} ${browY} Q ${cx + yawX * 0.45} ${browY + pitchShift * 0.6} ${cx + r - 4} ${browY}`}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
            strokeDasharray="5 3"
          />
          <line
            x1={cx - 18 + yawX * 0.55}
            y1={browY + 38}
            x2={cx + 18 + yawX * 0.55}
            y2={browY + 38}
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <line
            x1={cx - 14 + yawX * 0.45}
            y1={browY + 60}
            x2={cx + 14 + yawX * 0.45}
            y2={browY + 60}
            stroke="#38bdf8"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          {/* Action / Centerline */}
          <path
            d={study.actionLine}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.4"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          <circle cx={cx + yawX * 0.7} cy={browY} r="3.4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
          <circle cx={chinX} cy={chinY} r="3.4" fill="#f59e0b" stroke="#0f172a" strokeWidth="1" />
        </g>
      )}
    </g>
  );
}

export function GestureTrainerView({ settings }: Props) {
  const [category, setCategory] = useState<'all' | StudyCategory>('all');
  const [renderMode, setRenderMode] = useState<StudyRenderMode>('mannequin');
  const [lightDeg, setLightDeg] = useState<number>(45);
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
    () => (category === 'all' ? ALL_STUDIES : ALL_STUDIES.filter((p) => p.category === category)),
    [category],
  );
  const study = pool[poseIdx % pool.length] ?? ALL_STUDIES[0];

  const advancePose = () => {
    if (canvasRef.current && strokes.length > 0) {
      const url = canvasRef.current.toDataURL('image/png');
      setSessionThumbs((prev) => [{ title: study.title, url }, ...prev].slice(0, 8));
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
  }, [running, durationSec, pool.length, strokes.length, study.title]);

  const handleSaveFavorite = () => {
    if (!canvasRef.current) return;
    saveGallerySketch(`Gesture: ${study.title}`, canvasRef.current.toDataURL('image/png'));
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
              ['heads', 'Köpfe'],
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
            Hilfslinien
          </button>

          <button type="button" className="sc-btn outline sm" onClick={advancePose}>
            <IconSkip size={13} /> Nächste
          </button>
        </div>
      </div>

      <div className="sc-split-grid">
        <div className="sc-card sc-ref-card">
          <div className="sc-side-head" style={{ marginBottom: 4 }}>
            <b>{study.title}</b>
            <small className="sc-muted">{(poseIdx % pool.length) + 1} / {pool.length}</small>
          </div>
          <p className="sc-muted">{study.hint}</p>

          {study.category === 'poses' && (
            <div className="sc-seg" role="group" aria-label="Darstellungsart">
              {(
                [
                  ['mannequin', 'Gliederpuppe'],
                  ['silhouette', 'Silhouette'],
                  ['skeleton', 'Skelett'],
                ] as const
              ).map(([m, lbl]) => (
                <button key={m} type="button" className={renderMode === m ? 'on' : ''} onClick={() => setRenderMode(m)}>
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {(study.category !== 'poses' || renderMode === 'mannequin') && (
            <label className="sc-light-row">
              <small className="sc-muted">Lichtwinkel {lightDeg}°</small>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={lightDeg}
                onChange={(e) => setLightDeg(Number(e.target.value))}
                aria-label="Lichtwinkel drehen"
              />
            </label>
          )}

          {(() => {
            const lg = lightGradCoords(lightDeg);
            return (
              <svg viewBox="0 0 320 340" className="sc-gesture-svg" role="img" aria-label={study.title}>
                <defs>
                  <linearGradient id="scFrontGrad" x1={lg.x1} y1={lg.y1} x2={lg.x2} y2={lg.y2}>
                    <stop offset="0%" stopColor="#f1f5f9" stopOpacity="0.94" />
                    <stop offset="48%" stopColor="#94a3b8" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#334155" stopOpacity="0.94" />
                  </linearGradient>
                  <linearGradient id="scBackGrad" x1={lg.x1} y1={lg.y1} x2={lg.x2} y2={lg.y2}>
                    <stop offset="0%" stopColor="#64748b" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#1e293b" stopOpacity="0.92" />
                  </linearGradient>
                  <linearGradient id="scSilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#64748b" stopOpacity="0.28" />
                  </linearGradient>
                  <radialGradient id="scSphereGrad" cx={lg.cx} cy={lg.cy} r="65%">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="45%" stopColor="#94a3b8" />
                    <stop offset="88%" stopColor="#1e293b" />
                    <stop offset="100%" stopColor="#334155" />
                  </radialGradient>
                </defs>

                {/* Ground line */}
                <line x1="20" y1="312" x2="300" y2="312" stroke="rgba(148,163,184,0.22)" strokeWidth="1.5" />

                {study.category === 'poses' ? (
                  <HumanFigureSvg pose={study} mode={renderMode} showOverlay={showActionOverlay} />
                ) : study.category === 'heads' ? (
                  <HeadFigureSvg study={study} showOverlay={showActionOverlay} />
                ) : (
                  <StillOrOrganicSvg id={study.id} actionLine={study.actionLine} showOverlay={showActionOverlay} />
                )}
              </svg>
            );
          })()}
        </div>

        <div className="sc-card">
          <div className="sc-side-head" style={{ marginBottom: 8 }}>
            <b>Schnell-Skizze (Große Formen zuerst!)</b>
            <div className="sc-row-gap">
              {savedToast && <span className="sc-score-pill ok"><IconCheck size={12} /> {savedToast}</span>}
              <button type="button" className="sc-btn outline sm" disabled={!strokes.length} onClick={handleSaveFavorite}>
                Ins Skizzenbuch
              </button>
              <button
                type="button"
                className="sc-btn ghost sm"
                disabled={!strokes.length}
                onClick={() => setStrokes((p) => p.slice(0, -1))}
              >
                Rückgängig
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

          {sessionThumbs.length > 0 && (
            <div>
              <small className="sc-muted" style={{ display: 'block', marginBottom: 6 }}>
                Letzte Warmup-Skizzen ({sessionThumbs.length})
              </small>
              <div className="sc-thumb-strip">
                {sessionThumbs.map((th, idx) => (
                  <div key={idx} className="sc-thumb-card">
                    <img src={th.url} alt={th.title} />
                    <div className="sc-thumb-meta">
                      <small>{th.title}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
