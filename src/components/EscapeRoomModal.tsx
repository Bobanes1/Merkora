import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { audioContext } from '../lib/ambient';
import {
  DIFFICULTY_CONFIGS,
  applyStepResult,
  buildEscapeMission,
  calculateEscapeXp,
  chamberStepCount,
  createEscapeRun,
  evaluateLogicCircuit,
  startEscapeRun,
  tickEscapeRun,
  type AirlockChamber,
  type ChamberStatus,
  type DomeChamber,
  type EngineChamber,
  type EscapeDifficulty,
  type EscapeMission,
  type EscapeRunState,
  type SonarChamber,
} from '../lib/escapeRoom';
import { emitBurst } from '../lib/sparks';
import { addXp, boostCardsForRetest, useStore } from '../lib/store';
import { noteStudyActivity, useTrackStudyTime } from '../lib/studyTime';
import { playUi } from '../lib/uiSound';
import { IconCheck, IconClose, IconFlame, IconPlay, IconRefresh, IconSpeaker, IconSpeakerOff } from './Icons';
import { Confetti, Mascot, type Mood } from './Mascot';
import { useFocusTrap } from './useFocusTrap';
import '../styles/escape-room.css';

// ---------------- WebAudio Underwater Sound Effects & Tension Hum ----------------

function playSonarPing(muted: boolean) {
  if (muted) return;
  const c = audioContext();
  if (!c) return;
  const run = () => {
    try {
      const t = c.currentTime + 0.01;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1240, t);
      osc.frequency.exponentialRampToValueAtTime(1180, t + 0.65);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    } catch {
      /* ignore audio errors */
    }
  };
  if (c.state === 'suspended') void c.resume().then(run).catch(() => undefined);
  else if (c.state === 'running') run();
}

function playBubbleLeak(muted: boolean) {
  if (muted) return;
  playUi('wrong');
  const c = audioContext();
  if (!c) return;
  const run = () => {
    try {
      const t = c.currentTime + 0.01;
      [0, 0.09, 0.17].forEach((offset, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        const base = 340 - idx * 45;
        osc.frequency.setValueAtTime(base, t + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + offset + 0.075);
        gain.gain.setValueAtTime(0.0001, t + offset);
        gain.gain.linearRampToValueAtTime(0.045, t + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.085);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.09);
      });
    } catch {
      /* ignore audio errors */
    }
  };
  if (c.state === 'suspended') void c.resume().then(run).catch(() => undefined);
  else if (c.state === 'running') run();
}

function startUnderwaterHum(): () => void {
  const c = audioContext();
  if (!c) return () => undefined;
  let stopped = false;
  let osc1: OscillatorNode | null = null;
  let osc2: OscillatorNode | null = null;
  let gain: GainNode | null = null;

  const boot = () => {
    if (stopped || c.state !== 'running') return;
    try {
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 180;

      gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.024, c.currentTime + 0.9);

      osc1 = c.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 68;

      osc2 = c.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 102.5;

      osc1.connect(lp);
      osc2.connect(lp);
      lp.connect(gain);
      gain.connect(c.destination);
      osc1.start();
      osc2.start();
    } catch {
      /* ignore audio errors */
    }
  };

  if (c.state === 'suspended') void c.resume().then(boot).catch(() => undefined);
  else boot();

  return () => {
    stopped = true;
    try {
      if (gain && c.state === 'running') {
        gain.gain.cancelScheduledValues(c.currentTime);
        gain.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.18);
      }
      setTimeout(() => {
        try {
          osc1?.stop();
          osc2?.stop();
          osc1?.disconnect();
          osc2?.disconnect();
          gain?.disconnect();
        } catch {
          /* ignore */
        }
      }, 220);
    } catch {
      /* ignore */
    }
  };
}

// ---------------- Static Decorative Particles ----------------

const BUBBLES = [
  { left: '6%', size: 8, dur: '7.6s', delay: '0s' },
  { left: '15%', size: 12, dur: '9.4s', delay: '2.1s' },
  { left: '26%', size: 7, dur: '6.8s', delay: '1.1s' },
  { left: '39%', size: 10, dur: '8.8s', delay: '3.4s' },
  { left: '53%', size: 6, dur: '7.1s', delay: '0.5s' },
  { left: '67%', size: 13, dur: '10.2s', delay: '2.8s' },
  { left: '78%', size: 9, dur: '8.1s', delay: '1.5s' },
  { left: '89%', size: 11, dur: '9.0s', delay: '0.9s' },
  { left: '94%', size: 7, dur: '6.4s', delay: '3.9s' },
];

const PLANKTON = [
  { left: '12%', top: '24%', size: 6, delay: '0s' },
  { left: '28%', top: '62%', size: 5, delay: '1.7s' },
  { left: '44%', top: '18%', size: 7, delay: '2.6s' },
  { left: '62%', top: '74%', size: 5, delay: '0.9s' },
  { left: '76%', top: '28%', size: 8, delay: '3.1s' },
  { left: '88%', top: '56%', size: 6, delay: '1.2s' },
];

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

// ---------------- Reusable Launcher Card for Tools.tsx & Skills.tsx ----------------

export function EscapeRoomLauncherCard({
  onLaunch,
  compact = false,
}: {
  onLaunch: () => void;
  compact?: boolean;
}) {
  return (
    <section
      className="er-launcher-card"
      aria-label="Prüfungs-Ausbruch Escape Room"
      style={compact ? { padding: '13px 16px', marginBottom: 14 } : undefined}
    >
      <div className="er-launcher-bubbles" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="er-launcher-left">
        <div className="er-launcher-porthole" aria-hidden="true">
          <Mascot who="pip" mood="wave" size={44} />
        </div>
        <div className="er-launcher-copy">
          <span className="er-launcher-eyebrow">
            Unterwasser-Spiel · 4 Kammern
            <span className="er-launcher-pill">100 % offline</span>
          </span>
          <h3>🤿 Prüfungs-Ausbruch (Escape Room)</h3>
          <p>
            Steige mit Pip im Merkora-U-Boot aus 240 m Tiefe auf: knacke Verwechsler-Schlösser, repariere Schaltkreise &amp; patche das Sonar mit deinen eigenen Karten!
          </p>
        </div>
      </div>
      <button type="button" className="er-launcher-cta" onClick={onLaunch}>
        <IconPlay size={15} /> Jetzt abtauchen
      </button>
    </section>
  );
}

// ---------------- Pip in Diving Helmet ----------------

function PipDivingHelmet({ mood, pulse, size = 50 }: { mood: Mood; pulse?: string | number; size?: number }) {
  return (
    <div className="er-helmet-wrap">
      <div className="er-helmet-pip">
        <Mascot who="pip" mood={mood} pulse={pulse} size={size} />
      </div>
      <svg className="er-helmet-svg" viewBox="0 0 80 80" aria-hidden="true">
        {/* Glass bubble dome */}
        <circle cx="40" cy="40" r="34" fill="rgba(165, 243, 252, 0.1)" stroke="#d4a44c" strokeWidth="4.2" />
        <circle cx="40" cy="40" r="30.5" fill="none" stroke="rgba(186, 247, 255, 0.45)" strokeWidth="1.2" />
        {/* Brass collar */}
        <path d="M18 66 Q40 74 62 66" fill="none" stroke="#b98733" strokeWidth="5.5" strokeLinecap="round" />
        {/* Rivets */}
        <circle cx="10" cy="40" r="2.2" fill="#fde68a" />
        <circle cx="70" cy="40" r="2.2" fill="#fde68a" />
        <circle cx="40" cy="7" r="2.2" fill="#fde68a" />
        {/* Glass specular glare */}
        <path d="M22 22 A24 24 0 0 1 38 15" fill="none" stroke="rgba(255, 255, 255, 0.65)" strokeWidth="2.8" strokeLinecap="round" />
        {/* Tiny oxygen bubbles */}
        <circle cx="66" cy="14" r="3" fill="rgba(186, 247, 255, 0.72)" />
        <circle cx="72" cy="7" r="2" fill="rgba(186, 247, 255, 0.52)" />
      </svg>
    </div>
  );
}

// ---------------- 4-Chamber Submarine Schematic SVG ----------------

function SubmarineSchematic({
  states,
  titles,
}: {
  states: [ChamberStatus, ChamberStatus, ChamberStatus, ChamberStatus];
  titles: [string, string, string, string];
}) {
  const colorOf = (s: ChamberStatus) =>
    s === 'cleared'
      ? { fill: 'rgba(16, 185, 129, 0.28)', stroke: '#34d399', dot: '#34d399', text: '#a7f3d0' }
      : s === 'active'
        ? { fill: 'rgba(245, 158, 11, 0.28)', stroke: '#fbbf24', dot: '#fbbf24', text: '#fde68a' }
        : { fill: 'rgba(15, 23, 42, 0.72)', stroke: '#f87171', dot: '#ef4444', text: '#fca5a5' };

  const boxes = [
    { x: 58, w: 126, idx: 0 },
    { x: 196, w: 126, idx: 1 },
    { x: 334, w: 126, idx: 2 },
    { x: 472, w: 126, idx: 3 },
  ];

  return (
    <div className="er-schematic-wrap">
      <svg className="er-schematic-svg" viewBox="0 0 680 86" role="img" aria-label="4-Kammern U-Boot-Plan">
        <defs>
          <linearGradient id="erHullGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#164e63" />
            <stop offset="100%" stopColor="#082436" />
          </linearGradient>
          <linearGradient id="erHeadlight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(125, 249, 255, 0.45)" />
            <stop offset="100%" stopColor="rgba(125, 249, 255, 0)" />
          </linearGradient>
        </defs>

        {/* Headlight cone */}
        <polygon points="622,42 678,18 678,68" fill="url(#erHeadlight)" />

        {/* Rear propeller */}
        <rect x="20" y="39" width="16" height="8" rx="3" fill="#94a3b8" />
        <ellipse cx="18" cy="31" rx="4" ry="11" fill="#38bdf8" opacity="0.7" />
        <ellipse cx="18" cy="55" rx="4" ry="11" fill="#38bdf8" opacity="0.7" />

        {/* Conning tower & periscope */}
        <path d="M474 18 L484 5 L538 5 L548 18 Z" fill="#0e4a62" stroke="#38d9e8" strokeWidth="1.5" />
        <path d="M510 5 L510 1 L522 1" stroke="#67e8f9" strokeWidth="2.4" fill="none" strokeLinecap="round" />

        {/* Submarine outer hull */}
        <rect x="36" y="16" width="588" height="58" rx="28" fill="url(#erHullGrad)" stroke="#38d9e8" strokeWidth="2" />

        {/* Front porthole dome */}
        <path d="M604 24 A20 20 0 0 1 604 66" fill="rgba(103, 232, 249, 0.28)" stroke="#a5f3fc" strokeWidth="2" />

        {/* 4 Pressurized Chambers */}
        {boxes.map((b) => {
          const st = states[b.idx];
          const col = colorOf(st);
          return (
            <g key={b.idx} className={st === 'active' ? 'er-chamber-active-glow' : undefined}>
              <rect x={b.x} y={24} width={b.w} height={42} rx={10} fill={col.fill} stroke={col.stroke} strokeWidth={st === 'active' ? 2.2 : 1.5} />
              <circle
                cx={b.x + 14}
                cy={37}
                r={4.2}
                fill={col.dot}
                className={st === 'locked' ? 'er-bulkhead-blink' : undefined}
              />
              <text x={b.x + 24} y={40} fill={col.text} fontSize="10.5" fontWeight="800">
                {`K${b.idx + 1} · ${st === 'cleared' ? 'FREI' : st === 'active' ? 'AKTIV' : 'ZU'}`}
              </text>
              <text x={b.x + 10} y={56} fill="#e0f7ff" fontSize="10.5" fontWeight="700">
                {titles[b.idx]}
              </text>
            </g>
          );
        })}

        {/* Bulkhead divider bars between chambers */}
        {[188, 326, 464].map((x, idx) => {
          const open = states[idx] === 'cleared';
          return (
            <line
              key={x}
              x1={x}
              y1={24}
              x2={x}
              y2={66}
              stroke={open ? '#34d399' : '#f87171'}
              strokeWidth="3"
              strokeDasharray={open ? '4 4' : undefined}
              className={open ? undefined : 'er-bulkhead-blink'}
            />
          );
        })}
      </svg>
    </div>
  );
}

// ---------------- Main Modal Component ----------------

export function EscapeRoomModal({
  onClose,
  initialCourseId,
  initialDeckId,
}: {
  onClose: () => void;
  initialCourseId?: string;
  initialDeckId?: string;
}) {
  const navigate = useNavigate();
  const data = useStore((s) => s.data);
  const calmMode = data.settings.experienceMode === 'calm';
  const uiSoundsEnabled = data.settings.uiSounds !== false;

  const [difficulty, setDifficulty] = useState<EscapeDifficulty>('tiefsee');
  const [sourceChoice, setSourceChoice] = useState<string>(() =>
    initialDeckId ? `deck:${initialDeckId}` : initialCourseId ? `course:${initialCourseId}` : 'all',
  );
  const [audioOn, setAudioOn] = useState<boolean>(uiSoundsEnabled);
  const [missionSeed, setMissionSeed] = useState<number>(() => Date.now());

  const parsedSource = useMemo(() => {
    if (sourceChoice.startsWith('deck:')) return { deckId: sourceChoice.slice(5) };
    if (sourceChoice.startsWith('course:')) return { courseId: sourceChoice.slice(7) };
    return {};
  }, [sourceChoice]);

  const mission: EscapeMission = useMemo(
    () => buildEscapeMission(data, { ...parsedSource, difficulty, seed: missionSeed }),
    [data, parsedSource, difficulty, missionSeed],
  );

  const [run, setRun] = useState<EscapeRunState>(() => createEscapeRun(mission));
  const [hullShake, setHullShake] = useState(false);
  const [sealFlash, setSealFlash] = useState(false);
  const [leakBurstKey, setLeakBurstKey] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [wrongFlashId, setWrongFlashId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const xpAwardedRef = useRef(false);
  const retestedRef = useRef(false);

  // Reset run state whenever mission parameters change while on briefing screen
  useEffect(() => {
    if (run.phase === 'briefing') {
      setRun(createEscapeRun(mission));
    }
  }, [mission, run.phase]);

  // Body scroll lock while overlay is open
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const count = Number(root.dataset.overlayLock || '0') + 1;
    root.dataset.overlayLock = String(count);
    if (count === 1) {
      root.dataset.prevBodyOverflow = body.style.overflow;
      body.style.overflow = 'hidden';
    }
    return () => {
      const next = Math.max(0, Number(root.dataset.overlayLock || '1') - 1);
      if (next === 0) {
        body.style.overflow = root.dataset.prevBodyOverflow ?? '';
        delete root.dataset.overlayLock;
        delete root.dataset.prevBodyOverflow;
      } else {
        root.dataset.overlayLock = String(next);
      }
    };
  }, []);

  useFocusTrap(dialogRef, true, onClose);
  useTrackStudyTime(run.phase === 'playing');

  // Underwater tension hum while playing
  useEffect(() => {
    if (run.phase !== 'playing' || !audioOn || !uiSoundsEnabled) return;
    const stopHum = startUnderwaterHum();
    return () => stopHum();
  }, [run.phase, audioOn, uiSoundsEnabled]);

  // Live Oxygen & Timer Tick (250ms smooth updates)
  useEffect(() => {
    if (run.phase !== 'playing') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setRun((prev) => tickEscapeRun(prev, mission, dt));
    }, 250);
    return () => window.clearInterval(id);
  }, [run.phase, mission]);

  // Award XP & queue FSRS retest boosts on mission end
  useEffect(() => {
    if (run.phase !== 'won' && run.phase !== 'lost') return;
    if (!xpAwardedRef.current) {
      xpAwardedRef.current = true;
      const xp = calculateEscapeXp(run, mission);
      setEarnedXp(xp);
      if (xp > 0) addXp(xp);
      if (run.phase === 'won') {
        if (audioOn) playUi('level');
        emitBurst(dialogRef.current, 'combo');
      } else if (audioOn) {
        playUi('wrong');
      }
    }
    if (!retestedRef.current && run.mistakes.length > 0) {
      retestedRef.current = true;
      const byDeck = new Map<string, string[]>();
      for (const m of run.mistakes) {
        if (m.deckId && m.cardId) {
          const list = byDeck.get(m.deckId) ?? [];
          if (!list.includes(m.cardId)) list.push(m.cardId);
          byDeck.set(m.deckId, list);
        }
      }
      for (const [deckId, cardIds] of byDeck.entries()) {
        boostCardsForRetest(deckId, cardIds);
      }
    }
  }, [run, mission, audioOn]);

  const handleStartDive = () => {
    xpAwardedRef.current = false;
    retestedRef.current = false;
    setEarnedXp(0);
    setRun((prev) => startEscapeRun(prev));
    playSonarPing(!audioOn || !uiSoundsEnabled);
  };

  const handleRestart = () => {
    xpAwardedRef.current = false;
    retestedRef.current = false;
    setEarnedXp(0);
    const nextSeed = Date.now() ^ Math.floor(Math.random() * 1e6);
    setMissionSeed(nextSeed);
    const freshMission = buildEscapeMission(data, { ...parsedSource, difficulty, seed: nextSeed });
    setRun(startEscapeRun(createEscapeRun(freshMission)));
    playSonarPing(!audioOn || !uiSoundsEnabled);
  };

  const submitStep = useCallback(
    (payload: { correct: boolean; feedback: string; flashId?: string; mistake?: EscapeRunState['mistakes'][number] }) => {
      noteStudyActivity();
      setRun((prev) => {
        const prevChamber = prev.chamberIndex;
        const next = applyStepResult(prev, mission, {
          correct: payload.correct,
          feedback: payload.feedback,
          mistake: payload.mistake,
        });

        if (!payload.correct) {
          playBubbleLeak(!audioOn || !uiSoundsEnabled);
          setHullShake(true);
          setLeakBurstKey((k) => k + 1);
          window.setTimeout(() => setHullShake(false), 450);
          if (payload.flashId) {
            setWrongFlashId(payload.flashId);
            window.setTimeout(() => setWrongFlashId(null), 500);
          }
        } else if (next.chamberIndex !== prevChamber || next.phase === 'won') {
          if (audioOn && uiSoundsEnabled) {
            playUi('unlock');
            playSonarPing(false);
          }
          setSealFlash(true);
          window.setTimeout(() => setSealFlash(false), 720);
        } else if (audioOn && uiSoundsEnabled) {
          playUi(next.combo >= 3 ? 'combo' : 'right', { streak: next.combo });
        }
        return next;
      });
    },
    [mission, audioOn, uiSoundsEnabled],
  );

  const depthRatio = Math.max(0, Math.min(1, run.depthMeters / Math.max(1, mission.config.startDepth)));
  const o2State = run.oxygen <= 30 ? 'crit' : run.oxygen <= 50 ? 'warn' : 'ok';
  const activeChamber = mission.chambers[run.chamberIndex];

  const pipMood: Mood =
    run.phase === 'won'
      ? 'cheer'
      : run.phase === 'lost'
        ? 'sad'
        : run.phase === 'briefing'
          ? 'wave'
          : run.lastFeedback?.kind === 'err' || run.oxygen <= 28
            ? 'sad'
            : run.lastFeedback?.kind === 'seal' || run.combo >= 3
              ? 'cheer'
              : 'happy';

  const pipMessage =
    run.lastFeedback?.text ??
    (run.phase === 'playing' ? activeChamber.pipIntro : 'Bereit zum Abtauchen? Alle 4 Kammern warten!');

  const activeDecks = useMemo(() => (data.decks ?? []).filter((d) => !d.archived && d.cards.length > 0), [data.decks]);
  const activeCourses = useMemo(
    () => (data.courses ?? []).filter((c) => !c.archived && activeDecks.some((d) => d.courseId === c.id)),
    [data.courses, activeDecks],
  );

  const firstMistakeDeckId = useMemo(
    () => run.mistakes.find((m) => m.deckId)?.deckId ?? mission.deckIds[0],
    [run.mistakes, mission.deckIds],
  );

  return createPortal(
    <div
      className="er-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Prüfungs-Ausbruch Unterwasser-Escape-Room"
        className={`er-shell${run.phase === 'won' ? ' er-won' : ''}${hullShake ? ' er-shake' : ''}${sealFlash ? ' er-seal-flash' : ''}`}
        style={{ '--er-depth': run.phase === 'won' ? 0 : depthRatio } as CSSProperties}
      >
        {run.phase === 'won' && !calmMode && <Confetti count={75} />}
        {run.phase === 'playing' && run.oxygen <= 30 && <div className="er-alarm-vignette" aria-hidden="true" />}

        {/* Layered Animated Underwater World Backdrop */}
        <div className="er-ocean-bg" aria-hidden="true">
          <div className="er-sunbeams" />

          {/* Deep Canyon Walls, Coral & Seaweed Silhouettes */}
          <svg className="er-canyon-svg" viewBox="0 0 1120 820" preserveAspectRatio="none">
            <path d="M0 820 L0 490 Q70 540 120 620 Q180 710 260 760 L260 820 Z" fill="rgba(2, 16, 28, 0.55)" />
            <path d="M1120 820 L1120 460 Q1030 530 980 630 Q910 725 830 770 L830 820 Z" fill="rgba(2, 16, 28, 0.58)" />
            {/* Glowing sea-floor reef ridge */}
            <path d="M0 820 Q280 748 560 778 T1120 760 L1120 820 Z" fill="rgba(3, 22, 36, 0.72)" />
            {/* Coral silhouettes */}
            <g fill="none" stroke="rgba(45, 212, 191, 0.28)" strokeWidth="5" strokeLinecap="round">
              <path d="M88 805 V755 M88 768 L68 742 M88 760 L110 738" />
              <path d="M1018 800 V742 M1018 762 L995 734 M1018 756 L1042 732" />
            </g>
            {/* Seaweed fronds */}
            <g fill="none" stroke="rgba(52, 211, 153, 0.24)" strokeWidth="4.5" strokeLinecap="round">
              <path d="M168 815 Q150 775 170 735 Q186 700 166 668" />
              <path d="M945 815 Q962 770 944 728 Q928 690 950 660" />
            </g>
          </svg>

          {/* Swimming Manta Ray Silhouette */}
          <svg className="er-creature c-ray" viewBox="0 0 60 40">
            <path d="M30 10c10 2 22 8 26 12-8 2-18 4-26 8-8-4-18-6-26-8 4-4 16-10 26-12z" fill="#38bdf8" />
            <path d="M30 30q2 6 8 10" stroke="#38bdf8" strokeWidth="2" fill="none" />
          </svg>

          {/* Drifting Bioluminescent Jellyfish */}
          <svg className="er-creature c-jelly" viewBox="0 0 60 44">
            <path d="M14 18c0-12 32-12 32 0-5 3-10 0-16 3-6-3-11 0-16-3z" fill="#a78bfa" />
            <path d="M19 20q-3 8 1 18M27 21q3 9-1 19M35 21q-3 9 1 19M41 20q3 8-1 18" stroke="#c4b5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>

          {/* Glowing Minnow */}
          <svg className="er-creature c-fish" viewBox="0 0 60 40">
            <path d="M39 20l12-7-3 7 3 7z" fill="#67e8f9" />
            <ellipse cx="26" cy="20" rx="14.5" ry="8" fill="#22d3ee" />
          </svg>

          {/* Bioluminescent Plankton */}
          <div className="er-plankton-layer">
            {PLANKTON.map((p, idx) => (
              <span
                key={idx}
                className="er-plankton"
                style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay }}
              />
            ))}
          </div>

          {/* Rising Underwater Bubbles */}
          <div className="er-bubble-layer">
            {BUBBLES.map((b, idx) => (
              <span
                key={idx}
                className="er-bubble"
                style={{ left: b.left, width: b.size, height: b.size, '--dur': b.dur, '--delay': b.delay } as CSSProperties}
              />
            ))}
          </div>
        </div>

        {/* Leak Bubble Burst on Mistakes */}
        {leakBurstKey > 0 && (
          <div key={leakBurstKey} className="er-leak-bubbles" aria-hidden="true">
            <span style={{ left: '24%' }} />
            <span style={{ left: '42%', animationDelay: '0.07s' }} />
            <span style={{ left: '58%', animationDelay: '0.13s' }} />
            <span style={{ left: '72%', animationDelay: '0.04s' }} />
          </div>
        )}

        {/* Top Submarine HUD */}
        <header className="er-hud">
          <div className="er-hud-brand">
            <span className="er-hud-badge">🤿 U-Boot Merkora</span>
            <span className="er-hud-title">Prüfungs-Ausbruch</span>
          </div>

          <div className="er-hud-gauges">
            <div className={`er-o2-box ${o2State}`} aria-label={`Sauerstoff ${Math.round(run.oxygen)} Prozent`}>
              <span className="er-o2-label">O₂</span>
              <div className="er-o2-track">
                <div className="er-o2-fill" style={{ width: `${Math.round(run.oxygen)}%` }} />
              </div>
              <span className="er-o2-val">{Math.round(run.oxygen)}%</span>
            </div>

            <div className="er-stat-pill" title="Aktuelle Tauchtiefe">
              <small>Tiefe</small>
              <span>{run.depthMeters} m</span>
            </div>

            <div className="er-stat-pill" title="Tauchzeit">
              <small>Zeit</small>
              <span>{fmtTime(run.elapsedSec)}</span>
            </div>

            <div className="er-stat-pill" title="Punktestand">
              <small>Score</small>
              <span>{run.score}</span>
            </div>

            {run.combo >= 2 && (
              <div className="er-stat-pill combo">
                <IconFlame size={13} /> {run.combo}× Kombo
              </div>
            )}
          </div>

          <div className="er-hud-actions">
            <button
              type="button"
              className={`er-icon-btn${audioOn ? ' active' : ''}`}
              onClick={() => setAudioOn((v) => !v)}
              title={audioOn ? 'Unterwasser-Audio stummschalten' : 'Unterwasser-Audio einschalten'}
              aria-label={audioOn ? 'Audio stummschalten' : 'Audio einschalten'}
            >
              {audioOn ? <IconSpeaker size={15} /> : <IconSpeakerOff size={15} />}
              <span>{audioOn ? 'Sonar an' : 'Stumm'}</span>
            </button>
            <button type="button" className="er-icon-btn" onClick={onClose} aria-label="Escape Room schließen">
              <IconClose size={16} />
            </button>
          </div>
        </header>

        {/* Submarine Schematic & Pip Diver Strip (during gameplay) */}
        {run.phase === 'playing' && (
          <div className="er-sub-strip">
            <div className="er-pip-diver">
              <PipDivingHelmet mood={pipMood} pulse={run.lastFeedback?.at ?? run.chamberIndex} />
              <div className={`er-pip-bubble ${run.lastFeedback?.kind ?? ''}`} role="status" aria-live="polite">
                {pipMessage}
              </div>
            </div>
            <SubmarineSchematic
              states={run.chamberStates}
              titles={[
                mission.chambers[0].title,
                mission.chambers[1].title,
                mission.chambers[2].title,
                mission.chambers[3].title,
              ]}
            />
          </div>
        )}

        {/* Main Stage Content */}
        <main className="er-main">
          {run.phase === 'briefing' && (
            <div className="er-briefing">
              <div className="er-brief-hero">
                <PipDivingHelmet mood="wave" size={56} />
                <div>
                  <h2>Notfall auf Station Merkora!</h2>
                  <p>
                    Unser Forschungs-U-Boot steckt in <b>{mission.config.startDepth} m Tiefe</b> fest! Öffne alle <b>4 Druckkammern</b> mit deinem Wissen, bevor der Sauerstoff ausgeht – jede gelöste Kammer versiegelt ein Leck (+{mission.config.sealBonus}% O₂) und bringt uns näher ans Sonnenlicht.
                  </p>
                </div>
              </div>

              <div className="er-brief-grid">
                <div className="er-brief-chamber">
                  <span>Kammer 1</span>
                  <b>🔐 Druckschleuse</b>
                  <small>4-stelliges Verwechsler-Zahlenschloss knacken</small>
                </div>
                <div className="er-brief-chamber">
                  <span>Kammer 2</span>
                  <b>⚡ Maschinenraum</b>
                  <small>Logikgatter &amp; Wissens-Relais unter Strom setzen</small>
                </div>
                <div className="er-brief-chamber">
                  <span>Kammer 3</span>
                  <b>📡 Sonar-Terminal</b>
                  <small>Gestörte Telemetrie-Zeile im CRT-Log patchen</small>
                </div>
                <div className="er-brief-chamber">
                  <span>Kammer 4</span>
                  <b>🚀 Auftauch-Kuppel</b>
                  <small>3 Ballast-Tanks per Notfall-Sprint sprengen</small>
                </div>
              </div>

              <div className="er-setup-panel">
                <div className="er-field">
                  <label htmlFor="er-source-select">Wissensquelle für die Rätsel</label>
                  <select
                    id="er-source-select"
                    className="er-select"
                    value={sourceChoice}
                    onChange={(e) => setSourceChoice(e.target.value)}
                  >
                    <option value="all">Alle meine Stapel &amp; Skills (Mix)</option>
                    {activeCourses.map((c) => (
                      <option key={c.id} value={`course:${c.id}`}>
                        Modul: {c.name}
                      </option>
                    ))}
                    {activeDecks.map((d) => (
                      <option key={d.id} value={`deck:${d.id}`}>
                        Stapel: {d.name} ({d.cards.length} Karten)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="er-field">
                  <label>Tauchtiefe &amp; Schwierigkeit</label>
                  <div className="er-diff-row" role="group" aria-label="Schwierigkeit wählen">
                    {(['taucher', 'tiefsee', 'abyss'] as EscapeDifficulty[]).map((d) => {
                      const cfg = DIFFICULTY_CONFIGS[d];
                      return (
                        <button
                          key={d}
                          type="button"
                          className={`er-diff-btn${difficulty === d ? ' on' : ''}`}
                          onClick={() => setDifficulty(d)}
                        >
                          <b>{d === 'taucher' ? '🤿 ' : d === 'tiefsee' ? '🌊 ' : '🦑 '}{cfg.label}</b>
                          <small>{cfg.startDepth} m</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="er-dive-foot">
                <div className="er-source-chip">
                  <span>🧭 {mission.sourceLabel}</span>
                  <span>·</span>
                  <span>
                    {mission.usedUserCards > 0
                      ? `${mission.usedUserCards} eigene Karten eingebunden`
                      : 'Tiefsee-Spezialrätsel sofort spielbereit'}
                  </span>
                </div>
                <button type="button" className="er-primary-btn" onClick={handleStartDive}>
                  <IconPlay size={16} /> Abtauchen &amp; Mission starten
                </button>
              </div>
            </div>
          )}

          {run.phase === 'playing' && activeChamber.id === 'airlock' && (
            <AirlockChamberView
              chamber={activeChamber}
              stepIndex={run.stepIndex}
              wrongFlashId={wrongFlashId}
              onAnswer={submitStep}
            />
          )}

          {run.phase === 'playing' && activeChamber.id === 'engine' && (
            <EngineChamberView
              key={`eng-${run.stepIndex}`}
              chamber={activeChamber}
              stepIndex={run.stepIndex}
              onAnswer={submitStep}
            />
          )}

          {run.phase === 'playing' && activeChamber.id === 'sonar' && (
            <SonarChamberView
              chamber={activeChamber}
              stepIndex={run.stepIndex}
              wrongFlashId={wrongFlashId}
              onAnswer={submitStep}
            />
          )}

          {run.phase === 'playing' && activeChamber.id === 'dome' && (
            <DomeChamberView
              chamber={activeChamber}
              stepIndex={run.stepIndex}
              wrongFlashId={wrongFlashId}
              onAnswer={submitStep}
            />
          )}

          {(run.phase === 'won' || run.phase === 'lost') && (
            <div className="er-end-wrap">
              <div className={`er-surface-scene${run.phase === 'lost' ? ' lost' : ''}`}>
                <div className="er-surface-pip">
                  <Mascot who="pip" mood={run.phase === 'won' ? 'cheer' : 'think'} size={86} />
                </div>
                <svg className="er-surface-svg" viewBox="0 0 760 184" preserveAspectRatio="none" aria-hidden="true">
                  {run.phase === 'won' && (
                    <>
                      <circle cx="640" cy="42" r="28" fill="#fef08a" opacity="0.92" />
                      <circle cx="640" cy="42" r="46" fill="#fde047" opacity="0.22" />
                    </>
                  )}
                  {/* Surfaced Submarine Hull */}
                  <rect x="260" y="96" width="240" height="44" rx="22" fill="#0e4a62" stroke="#67e8f9" strokeWidth="2.5" />
                  <path d="M352 96 L360 76 L402 76 L410 96 Z" fill="#164e63" stroke="#67e8f9" strokeWidth="2" />
                  <circle cx="315" cy="118" r="9" fill="#a5f3fc" stroke="#d4a44c" strokeWidth="2.5" />
                  <circle cx="380" cy="118" r="9" fill="#a5f3fc" stroke="#d4a44c" strokeWidth="2.5" />
                  <circle cx="445" cy="118" r="9" fill="#a5f3fc" stroke="#d4a44c" strokeWidth="2.5" />
                  {/* Sparkling Ocean Waves */}
                  <path d="M0 128 Q60 112 120 128 T240 128 T360 128 T480 128 T600 128 T760 128 L760 184 L0 184 Z" fill="rgba(14, 165, 233, 0.78)" />
                  <path d="M0 144 Q75 130 150 144 T300 144 T450 144 T600 144 T760 144 L760 184 L0 184 Z" fill="rgba(3, 105, 161, 0.85)" />
                </svg>
              </div>

              <h2 className="er-end-title">
                {run.phase === 'won'
                  ? 'Aufgetaucht! Mission erfolgreich!'
                  : 'Notkapsel aktiviert – knapp daneben!'}
              </h2>
              <p className="er-end-sub">
                {run.phase === 'won'
                  ? `Du und Pip habt alle 4 Kammern gemeistert und seid aus ${mission.config.startDepth} m Tiefe sicher ans Sonnenlicht zurückgekehrt.`
                  : 'Der Sauerstoff war diesmal aufgebraucht, aber jede geknackte Frage stärkt dein Gedächtnis – beim nächsten Tauchgang schaffst du es!'}
              </p>

              <div className="er-stats-grid">
                <div className="er-end-stat">
                  <small>End-Tiefe</small>
                  <b>{run.depthMeters} m</b>
                </div>
                <div className="er-end-stat">
                  <small>Rest-O₂</small>
                  <b>{Math.round(run.oxygen)}%</b>
                </div>
                <div className="er-end-stat">
                  <small>Tauchzeit</small>
                  <b>{fmtTime(run.elapsedSec)}</b>
                </div>
                <div className="er-end-stat xp">
                  <small>Belohnung</small>
                  <b>+{earnedXp} XP</b>
                </div>
              </div>

              {run.mistakes.length > 0 && (
                <div className="er-mistakes-box">
                  <h4>
                    Schwache Stellen ({run.mistakes.length})
                    {run.mistakes.some((m) => m.cardId) ? ' · automatisch für FSRS-Wiederholung vorgemerkt' : ''}
                  </h4>
                  <ul>
                    {run.mistakes.slice(0, 4).map((m, idx) => (
                      <li key={idx}>
                        <b>{m.chamberTitle}:</b> {m.expected}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="er-end-actions">
                <button type="button" className="er-primary-btn" onClick={handleRestart}>
                  <IconRefresh size={15} /> Nochmal tauchen
                </button>
                {firstMistakeDeckId && run.mistakes.length > 0 && (
                  <button
                    type="button"
                    className="er-outline-btn"
                    onClick={() => {
                      onClose();
                      navigate(`/decks/${firstMistakeDeckId}`);
                    }}
                  >
                    <IconPlay size={14} /> Schwache Karten üben
                  </button>
                )}
                <button type="button" className="er-outline-btn" onClick={onClose}>
                  Schließen
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>,
    document.body,
  );
}

// ---------------- CHAMBER 1: Bulkhead Combination Dial/Keypad ----------------

function AirlockChamberView({
  chamber,
  stepIndex,
  wrongFlashId,
  onAnswer,
}: {
  chamber: AirlockChamber;
  stepIndex: number;
  wrongFlashId: string | null;
  onAnswer: (p: { correct: boolean; feedback: string; flashId?: string; mistake?: EscapeRunState['mistakes'][number] }) => void;
}) {
  const slot = chamber.slots[Math.min(stepIndex, chamber.slots.length - 1)];
  const total = chamberStepCount(chamber);

  return (
    <section className="er-chamber-card" aria-label={`Kammer 1: ${chamber.title}`}>
      <div className="er-chamber-head">
        <div>
          <div className="er-chamber-kicker">Kammer 1 / 4 · {chamber.subtitle}</div>
          <h3>🔐 {chamber.title}</h3>
        </div>
        <div className="er-step-dots" aria-label={`Ziffer ${stepIndex + 1} von ${total}`}>
          {chamber.slots.map((s, idx) => (
            <span key={s.slotIndex} className={`er-step-dot${idx < stepIndex ? ' done' : idx === stepIndex ? ' cur' : ''}`} />
          ))}
        </div>
      </div>

      {/* 4 Mechanical Combination Tumblers */}
      <div className="er-lock-display" aria-label="4-stelliges Zahlenschloss">
        {chamber.slots.map((s, idx) => {
          const unlocked = idx < stepIndex;
          const active = idx === stepIndex;
          return (
            <div key={s.slotIndex} className={`er-tumbler${unlocked ? ' unlocked' : active ? ' active' : ''}`}>
              <span className="er-tumbler-digit">{unlocked ? s.digit : active ? '?' : '•'}</span>
              <small>Code {idx + 1}</small>
            </div>
          );
        })}
      </div>

      {/* Clue Plate */}
      <div className="er-clue-plate">
        <span className="er-clue-tag">{slot.contextTag}</span>
        <p className="er-clue-text">{slot.clue}</p>
      </div>

      {/* Tactile Bulkhead Keypad */}
      <div className="er-keypad-grid">
        {slot.options.map((opt, idx) => {
          const keyId = `airlock-${stepIndex}-${idx}`;
          return (
            <button
              key={keyId}
              type="button"
              className={`er-key-btn${wrongFlashId === keyId ? ' wrong-flash' : ''}`}
              onClick={() => {
                if (opt.correct) {
                  onAnswer({
                    correct: true,
                    feedback: `Riegel ${stepIndex + 1} eingerastet (Ziffer ${slot.digit})! ${slot.explanation}`,
                  });
                } else {
                  onAnswer({
                    correct: false,
                    flashId: keyId,
                    feedback: `Verwechsler! „${opt.label}“ klemmt das Schloss – Sauerstoff-Leck!`,
                    mistake: {
                      chamberId: 'airlock',
                      chamberTitle: chamber.title,
                      prompt: slot.clue,
                      expected: slot.explanation,
                      cardId: slot.cardId,
                      deckId: slot.deckId,
                    },
                  });
                }
              }}
            >
              <span className="er-key-digit">{opt.digit}</span>
              <span className="er-key-label">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ---------------- CHAMBER 2: Interactive Power-Panel & Live Circuit ----------------

function EngineChamberView({
  chamber,
  stepIndex,
  onAnswer,
}: {
  chamber: EngineChamber;
  stepIndex: number;
  onAnswer: (p: { correct: boolean; feedback: string; mistake?: EscapeRunState['mistakes'][number] }) => void;
}) {
  const round = chamber.rounds[Math.min(stepIndex, chamber.rounds.length - 1)];
  const total = chamberStepCount(chamber);

  const [switchVals, setSwitchVals] = useState<boolean[]>(() =>
    round.kind === 'logic' ? round.switches.map((s) => s.initial) : [],
  );
  const [selectedConduits, setSelectedConduits] = useState<string[]>([]);

  if (round.kind === 'logic') {
    const evalRes = evaluateLogicCircuit(round, switchVals);
    const wireColor = (on: boolean) => (on ? '#22d3ee' : '#334155');

    const toggleSwitch = (idx: number) => {
      if (round.switches[idx]?.locked) return;
      playUi('tick');
      setSwitchVals((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    };

    const testCircuit = () => {
      if (evalRes.solved) {
        onAnswer({ correct: true, feedback: `Schaltkreis stabil! ${round.explanation}` });
      } else {
        onAnswer({
          correct: false,
          feedback: 'Kurzschluss im Hauptbus – der Ausgang steht noch auf 0! Prüfe die Logikgatter.',
          mistake: {
            chamberId: 'engine',
            chamberTitle: chamber.title,
            prompt: round.title,
            expected: round.explanation,
          },
        });
      }
    };

    return (
      <section className="er-chamber-card" aria-label={`Kammer 2: ${chamber.title}`}>
        <div className="er-chamber-head">
          <div>
            <div className="er-chamber-kicker">Kammer 2 / 4 · {round.title}</div>
            <h3>⚡ {chamber.title}</h3>
          </div>
          <div className="er-step-dots">
            {chamber.rounds.map((_, idx) => (
              <span key={idx} className={`er-step-dot${idx < stepIndex ? ' done' : idx === stepIndex ? ' cur' : ''}`} />
            ))}
          </div>
        </div>

        <div className="er-engine-board">
          <div className="er-clue-plate" style={{ marginBottom: 0 }}>
            <p className="er-clue-text">{round.brief}</p>
          </div>

          {/* Live Animated SVG Logic Circuit Diagram */}
          <div className="er-circuit-svg-box">
            <svg className="er-circuit-svg" viewBox="0 0 640 190" role="img" aria-label="Interaktiver U-Boot-Schaltkreis">
              {/* Wires from switches to Gate A & Gate B */}
              <path
                d="M110 38 H220 V56 H245"
                fill="none"
                stroke={wireColor(switchVals[0])}
                strokeWidth="4"
                className={switchVals[0] ? 'er-wire-live' : undefined}
              />
              <path
                d="M110 95 H195 V76 H245"
                fill="none"
                stroke={wireColor(switchVals[1])}
                strokeWidth="4"
                className={switchVals[1] ? 'er-wire-live' : undefined}
              />
              <path
                d="M195 95 V122 H245"
                fill="none"
                stroke={wireColor(switchVals[round.gateB.inputs[0]])}
                strokeWidth="4"
                className={switchVals[round.gateB.inputs[0]] ? 'er-wire-live' : undefined}
              />
              <path
                d="M110 152 H220 V142 H245"
                fill="none"
                stroke={wireColor(switchVals[2])}
                strokeWidth="4"
                className={switchVals[2] ? 'er-wire-live' : undefined}
              />

              {/* Wires from Gate A & B to Final Gate */}
              <path
                d="M335 66 H395 V85 H420"
                fill="none"
                stroke={wireColor(evalRes.gateAOut)}
                strokeWidth="4.5"
                className={evalRes.gateAOut ? 'er-wire-live' : undefined}
              />
              <path
                d="M335 132 H395 V105 H420"
                fill="none"
                stroke={wireColor(evalRes.gateBOut)}
                strokeWidth="4.5"
                className={evalRes.gateBOut ? 'er-wire-live' : undefined}
              />

              {/* Output wire to Main Turbine */}
              <path
                d="M510 95 H556"
                fill="none"
                stroke={evalRes.finalOut ? '#34d399' : '#475569'}
                strokeWidth="5.5"
                className={evalRes.finalOut ? 'er-wire-live' : undefined}
              />

              {/* Input Nodes */}
              {round.switches.map((sw, idx) => {
                const cy = idx === 0 ? 38 : idx === 1 ? 95 : 152;
                const on = switchVals[idx];
                return (
                  <g key={sw.id} onClick={() => toggleSwitch(idx)} style={{ cursor: sw.locked ? 'not-allowed' : 'pointer' }}>
                    <rect
                      x="18"
                      y={cy - 18}
                      width="94"
                      height="36"
                      rx="10"
                      fill={on ? 'rgba(8, 145, 178, 0.45)' : 'rgba(15, 23, 42, 0.9)'}
                      stroke={on ? '#22d3ee' : '#475569'}
                      strokeWidth="2"
                    />
                    <text x="65" y={cy + 5} textAnchor="middle" fill="#f0fdff" fontSize="13" fontWeight="800">
                      {`${sw.id}: ${on ? '1' : '0'}${sw.locked ? ' 🔒' : ''}`}
                    </text>
                  </g>
                );
              })}

              {/* Gate A */}
              <g>
                <rect x="245" y="42" width="90" height="48" rx="12" fill="#082436" stroke={evalRes.gateAOut ? '#22d3ee' : '#64748b'} strokeWidth="2.2" />
                <text x="290" y="64" textAnchor="middle" fill="#67e8f9" fontSize="13" fontWeight="850">{round.gateA.op}</text>
                <text x="290" y="80" textAnchor="middle" fill={evalRes.gateAOut ? '#a7f3d0' : '#94a3b8'} fontSize="11" fontWeight="700">
                  {`OUT = ${evalRes.gateAOut ? '1' : '0'}`}
                </text>
              </g>

              {/* Gate B */}
              <g>
                <rect x="245" y="108" width="90" height="48" rx="12" fill="#082436" stroke={evalRes.gateBOut ? '#22d3ee' : '#64748b'} strokeWidth="2.2" />
                <text x="290" y="130" textAnchor="middle" fill="#67e8f9" fontSize="13" fontWeight="850">{round.gateB.op}</text>
                <text x="290" y="146" textAnchor="middle" fill={evalRes.gateBOut ? '#a7f3d0' : '#94a3b8'} fontSize="11" fontWeight="700">
                  {`OUT = ${evalRes.gateBOut ? '1' : '0'}`}
                </text>
              </g>

              {/* Final Gate */}
              <g>
                <rect x="420" y="70" width="90" height="50" rx="12" fill="#0a2d42" stroke={evalRes.finalOut ? '#34d399' : '#fbbf24'} strokeWidth="2.4" />
                <text x="465" y="93" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="850">{round.finalGate}</text>
                <text x="465" y="109" textAnchor="middle" fill={evalRes.finalOut ? '#a7f3d0' : '#fca5a5'} fontSize="11" fontWeight="800">
                  {`BUS = ${evalRes.finalOut ? '1' : '0'}`}
                </text>
              </g>

              {/* Turbine Power Core */}
              <g>
                <circle cx="590" cy="95" r="32" fill={evalRes.finalOut ? 'rgba(16, 185, 129, 0.3)' : 'rgba(15, 23, 42, 0.9)'} stroke={evalRes.finalOut ? '#34d399' : '#475569'} strokeWidth="3" />
                <text x="590" y="92" textAnchor="middle" fill="#f0fdff" fontSize="11" fontWeight="800">STROM</text>
                <text x="590" y="109" textAnchor="middle" fill={evalRes.finalOut ? '#6ee7b7' : '#94a3b8'} fontSize="13" fontWeight="900">
                  {evalRes.finalOut ? 'AKTIV' : 'AUS'}
                </text>
              </g>
            </svg>
          </div>

          {/* Tactile Conduit Toggle Switches */}
          <div className="er-switch-row">
            {round.switches.map((sw, idx) => {
              const on = switchVals[idx];
              return (
                <button
                  key={sw.id}
                  type="button"
                  className={`er-switch-btn${on ? ' on' : ''}${sw.locked ? ' locked' : ''}`}
                  disabled={sw.locked}
                  onClick={() => toggleSwitch(idx)}
                >
                  <span>
                    <b>{sw.label}</b>
                    <br />
                    <small>{sw.locked ? 'Fest verdrahtet' : on ? 'Eingeschaltet (1)' : 'Ausgeschaltet (0)'}</small>
                  </span>
                  <span className="er-toggle-pill" aria-hidden="true">
                    <span className="er-toggle-knob" />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="er-engine-actions">
            <span className="er-hint-text">💡 {round.hint}</span>
            <button type="button" className="er-primary-btn" onClick={testCircuit}>
              <IconCheck size={15} /> Strom zuschalten
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Round 2.2: Wissens-Verteiler (Conduit Relay Board)
  const toggleConduit = (id: string) => {
    playUi('tick');
    setSelectedConduits((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const checkRelays = () => {
    const validIds = round.conduits.filter((c) => c.valid).map((c) => c.id);
    const exactMatch =
      selectedConduits.length === validIds.length && validIds.every((id) => selectedConduits.includes(id));

    if (exactMatch) {
      onAnswer({ correct: true, feedback: `Turbine läuft! ${round.explanation}` });
    } else {
      onAnswer({
        correct: false,
        feedback: `Fehlspannung! Aktiviere genau die ${validIds.length} korrekten Leitungen (derzeit ${selectedConduits.length} aktiv).`,
        mistake: {
          chamberId: 'engine',
          chamberTitle: chamber.title,
          prompt: round.title,
          expected: round.explanation,
          cardId: round.cardId,
          deckId: round.deckId,
        },
      });
    }
  };

  return (
    <section className="er-chamber-card" aria-label={`Kammer 2: ${chamber.title}`}>
      <div className="er-chamber-head">
        <div>
          <div className="er-chamber-kicker">Kammer 2 / 4 · {round.title} ({stepIndex + 1}/{total})</div>
          <h3>⚡ {chamber.title}</h3>
        </div>
        <div className="er-step-dots">
          {chamber.rounds.map((_, idx) => (
            <span key={idx} className={`er-step-dot${idx < stepIndex ? ' done' : idx === stepIndex ? ' cur' : ''}`} />
          ))}
        </div>
      </div>

      <div className="er-engine-board">
        <div className="er-clue-plate" style={{ marginBottom: 0 }}>
          <span className="er-clue-tag">{round.targetTopic}</span>
          <p className="er-clue-text">{round.brief}</p>
        </div>

        <div className="er-relay-grid">
          {round.conduits.map((c) => {
            const on = selectedConduits.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                className={`er-conduit-btn${on ? ' on' : ''}`}
                aria-pressed={on}
                onClick={() => toggleConduit(c.id)}
              >
                <span className="er-conduit-led" aria-hidden="true" />
                <span className="er-conduit-copy">
                  <b>{c.label}</b>
                  <small>{c.sub}</small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="er-engine-actions">
          <span className="er-hint-text">Aktive Leitungen: <b>{selectedConduits.length}</b> (genau 2 benötigt)</span>
          <button type="button" className="er-primary-btn" onClick={checkRelays} disabled={selectedConduits.length === 0}>
            <IconCheck size={15} /> Turbine starten
          </button>
        </div>
      </div>
    </section>
  );
}

// ---------------- CHAMBER 3: Retro-Teal CRT Sonar Console ----------------

function SonarChamberView({
  chamber,
  stepIndex,
  wrongFlashId,
  onAnswer,
}: {
  chamber: SonarChamber;
  stepIndex: number;
  wrongFlashId: string | null;
  onAnswer: (p: { correct: boolean; feedback: string; flashId?: string; mistake?: EscapeRunState['mistakes'][number] }) => void;
}) {
  const log = chamber.logs[Math.min(stepIndex, chamber.logs.length - 1)];

  return (
    <section className="er-chamber-card" aria-label={`Kammer 3: ${chamber.title}`}>
      <div className="er-chamber-head">
        <div>
          <div className="er-chamber-kicker">Kammer 3 / 4 · {chamber.subtitle}</div>
          <h3>📡 {chamber.title}</h3>
        </div>
        <div className="er-step-dots">
          {chamber.logs.map((l, idx) => (
            <span key={l.id} className={`er-step-dot${idx < stepIndex ? ' done' : idx === stepIndex ? ' cur' : ''}`} />
          ))}
        </div>
      </div>

      <div className="er-crt">
        <div className="er-crt-top">
          <div className="er-crt-title">
            <small>{log.protocol} · KLICKE DIE FEHLERHAFTE ZEILE ZUM PATCHEN</small>
            <b>{log.header}</b>
          </div>
          <svg className="er-radar-svg" viewBox="0 0 56 56" aria-hidden="true">
            <circle cx="28" cy="28" r="24" fill="rgba(13, 148, 136, 0.14)" stroke="#2dd4bf" strokeWidth="1.4" />
            <circle cx="28" cy="28" r="15" fill="none" stroke="rgba(45, 212, 191, 0.4)" strokeWidth="1" />
            <circle cx="28" cy="28" r="6" fill="none" stroke="rgba(45, 212, 191, 0.4)" strokeWidth="1" />
            <line x1="28" y1="4" x2="28" y2="52" stroke="rgba(45, 212, 191, 0.25)" />
            <line x1="4" y1="28" x2="52" y2="28" stroke="rgba(45, 212, 191, 0.25)" />
            <g className="er-radar-sweep">
              <path d="M28 28 L28 5 A23 23 0 0 1 48 18 Z" fill="rgba(45, 212, 191, 0.36)" />
              <line x1="28" y1="28" x2="28" y2="5" stroke="#5eead4" strokeWidth="1.8" />
            </g>
            <circle cx="38" cy="19" r="2.2" fill="#fbbf24" />
          </svg>
        </div>

        <div className="er-crt-lines">
          {log.lines.map((line) => {
            const lineId = `${log.id}-${line.lineNo}`;
            return (
              <button
                key={lineId}
                type="button"
                className={`er-crt-line${wrongFlashId === lineId ? ' err-flash' : ''}`}
                onClick={() => {
                  if (line.corrupted) {
                    onAnswer({
                      correct: true,
                      feedback: `Telemetry gepatcht! ${log.fixSummary}`,
                    });
                  } else {
                    onAnswer({
                      correct: false,
                      flashId: lineId,
                      feedback: `Zeile ${line.lineNo} ist sauber! Suche die gestörte Aussage im Log.`,
                      mistake: {
                        chamberId: 'sonar',
                        chamberTitle: chamber.title,
                        prompt: log.header,
                        expected: log.fixSummary,
                        cardId: log.cardId,
                        deckId: log.deckId,
                      },
                    });
                  }
                }}
              >
                <span className="er-crt-no">{line.lineNo}</span>
                <span>{line.text}</span>
                <span className="er-crt-patch-tag">PATCH</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------------- CHAMBER 4: Airlock Dome Surfacing Sprint ----------------

function DomeChamberView({
  chamber,
  stepIndex,
  wrongFlashId,
  onAnswer,
}: {
  chamber: DomeChamber;
  stepIndex: number;
  wrongFlashId: string | null;
  onAnswer: (p: { correct: boolean; feedback: string; flashId?: string; mistake?: EscapeRunState['mistakes'][number] }) => void;
}) {
  const q = chamber.questions[Math.min(stepIndex, chamber.questions.length - 1)];

  return (
    <section className="er-chamber-card" aria-label={`Kammer 4: ${chamber.title}`}>
      <div className="er-chamber-head">
        <div>
          <div className="er-chamber-kicker">Kammer 4 / 4 · {chamber.subtitle}</div>
          <h3>🚀 {chamber.title}</h3>
        </div>
        <div className="er-step-dots">
          {chamber.questions.map((item, idx) => (
            <span key={item.tankLabel} className={`er-step-dot${idx < stepIndex ? ' done' : idx === stepIndex ? ' cur' : ''}`} />
          ))}
        </div>
      </div>

      {/* 3 Animated Ballast Tank Cylinders */}
      <div className="er-ballast-row">
        {chamber.questions.map((item, idx) => {
          const vented = idx < stepIndex;
          const active = idx === stepIndex;
          return (
            <div key={item.tankLabel} className={`er-tank${vented ? ' vented' : active ? ' active' : ''}`}>
              <div className="er-tank-tube" aria-hidden="true">
                <div className="er-tank-water" />
              </div>
              <div className="er-tank-meta">
                <b>{item.tankLabel}</b>
                <small>{vented ? 'Ausgeblasen ✓' : active ? 'Bereit zum Ausstoß' : 'Geflutet'}</small>
              </div>
            </div>
          );
        })}
      </div>

      <div className="er-clue-plate">
        <span className="er-clue-tag">{q.tankLabel} · Schnell-Entriegelung</span>
        <p className="er-clue-text">{q.prompt}</p>
      </div>

      <div className="er-dome-opts">
        {q.options.map((opt, idx) => {
          const optId = `dome-${stepIndex}-${idx}`;
          return (
            <button
              key={optId}
              type="button"
              className={`er-dome-opt${wrongFlashId === optId ? ' wrong-flash' : ''}`}
              onClick={() => {
                if (idx === q.correctIndex) {
                  onAnswer({
                    correct: true,
                    feedback: `${q.tankLabel} ausgeblasen! ${q.explanation}`,
                  });
                } else {
                  onAnswer({
                    correct: false,
                    flashId: optId,
                    feedback: 'Ventil blockiert! Druckabfall im Ballasttank – versuch es direkt nochmal.',
                    mistake: {
                      chamberId: 'dome',
                      chamberTitle: chamber.title,
                      prompt: q.prompt,
                      expected: q.explanation,
                      cardId: q.cardId,
                      deckId: q.deckId,
                    },
                  });
                }
              }}
            >
              <span className="er-dome-key">{String.fromCharCode(65 + idx)}</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
