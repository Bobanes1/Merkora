import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  AQUA_FACTS,
  MAX_BANNER_CREATURES,
  REEF_PROPS,
  buildMemoryTideReef,
  resolveBannerCreatures,
  type MemoryTideZone,
} from '../lib/aquarium';
import { useT } from '../lib/i18n';
import { normalizeExperienceMode } from '../lib/learnerProfile';
import type { TimeOfDay } from '../lib/look';
import { playNote } from '../lib/musicAudio';
import { emitBurst } from '../lib/sparks';
import { useStore } from '../lib/store';
import { isCalmMode, playUi } from '../lib/uiSound';
import { AQUA_ART } from './Aquarium';
import { NIGHT_STARS, SURFACE_LOOK } from './PathDecor';

/** Underwater accent colours for seafloor weed per time of day. */
const REEF_LOOK: Record<TimeOfDay, { weed: string }> = {
  morning: { weed: '#2bb673' },
  day: { weed: '#2bb673' },
  evening: { weed: '#2f9e7a' },
  night: { weed: '#1f7a6a' },
};

/** Well-spaced full-banner swim lanes (800×160 viewBox) so creatures glide calmly without overlapping. */
const SWIM_LANES = [
  { y: 46, dir: 'ltr' as const, scale: 0.54, dur: '24s', delay: '-4s', bobDelay: '0s', opacity: 0.88, staticX: 520 },
  { y: 70, dir: 'rtl' as const, scale: 0.48, dur: '28s', delay: '-13s', bobDelay: '-1.2s', opacity: 0.86, staticX: 340 },
  { y: 92, dir: 'ltr' as const, scale: 0.5, dur: '22s', delay: '-8s', bobDelay: '-2.1s', opacity: 0.84, staticX: 610 },
  { y: 56, dir: 'rtl' as const, scale: 0.44, dur: '31s', delay: '-20s', bobDelay: '-0.7s', opacity: 0.82, staticX: 430 },
  { y: 106, dir: 'ltr' as const, scale: 0.46, dur: '26s', delay: '-16s', bobDelay: '-1.8s', opacity: 0.8, staticX: 250 },
] as const;

/** Mid-water drifting zones for floating creatures (jelly, seahorse). */
const FLOAT_LANES = [
  { x: 560, y: 54, scale: 0.52, dur: '15s', delay: '-2s', opacity: 0.86 },
  { x: 350, y: 68, scale: 0.46, dur: '17s', delay: '-7s', opacity: 0.82 },
  { x: 660, y: 84, scale: 0.48, dur: '14s', delay: '-11s', opacity: 0.84 },
  { x: 240, y: 60, scale: 0.44, dur: '18s', delay: '-4s', opacity: 0.8 },
  { x: 460, y: 88, scale: 0.46, dur: '16s', delay: '-9s', opacity: 0.78 },
] as const;

/** Calm sandy-bottom patrol zones for seafloor creatures (starfish, crab, octopus, snail). */
const GROUND_LANES = [
  { x: 540, y: 122, scale: 0.52, dur: '22s', delay: '-3s', opacity: 0.86 },
  { x: 360, y: 126, scale: 0.48, dur: '25s', delay: '-11s', opacity: 0.84 },
  { x: 660, y: 124, scale: 0.48, dur: '20s', delay: '-7s', opacity: 0.82 },
  { x: 240, y: 128, scale: 0.46, dur: '26s', delay: '-15s', opacity: 0.8 },
  { x: 455, y: 120, scale: 0.46, dur: '24s', delay: '-19s', opacity: 0.78 },
] as const;

/** Seafloor placement for the 5 restored reef props (shell, weed, coral, chest, anemone) in 800×160 viewBox. */
const REEF_PROP_SLOTS: Record<string, { x: number; y: number; scale: number }> = {
  shell: { x: 84, y: 138, scale: 0.46 },
  weed: { x: 34, y: 128, scale: 0.66 },
  coral: { x: 696, y: 130, scale: 0.64 },
  chest: { x: 626, y: 136, scale: 0.5 },
  anemone: { x: 742, y: 134, scale: 0.58 },
};

export type HeroSceneProps = {
  tod: TimeOfDay;
  /** Daily goal progress in [0, 1]; gently intensifies underwater light rays. */
  todayProgress?: number;
  /** Optional precomputed Memory Tide coral reef zones (auto-derived from store when omitted). */
  reefZones?: MemoryTideZone[];
  /** Launches a quick mist-clearing review burst for the selected course zone. */
  onClarifyZone?: (zone: MemoryTideZone) => void;
  /** Opens a deck directly when clicking a clear coral zone. */
  onOpenDeck?: (deckId: string) => void;
};

/** Renders a stage-1..3 bioluminescent coral cluster rooted at (0, 0) growing upward. */
function CoralClusterArt({ color, stage, clear }: { color: string; stage: 1 | 2 | 3; clear: boolean }) {
  const glowOpacity = clear ? 0.34 : 0.14;
  return (
    <g>
      <ellipse cx="0" cy="-6" rx={stage === 3 ? 26 : stage === 2 ? 21 : 15} ry={stage === 3 ? 11 : 8} fill={color} opacity={glowOpacity} />
      {/* Base mound */}
      <path d="M-12 2 Q0 -5 12 2 Z" fill={color} opacity="0.45" />
      {/* Stage 1: young bioluminescent twin sprout */}
      <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 0 V-14 M0 -9 L-7 -17 M0 -10 L7 -16" strokeWidth="3.2" />
        {stage >= 2 && (
          <>
            <path d="M-7 -17 L-11 -25 M-7 -17 L-3 -24" strokeWidth="2.4" opacity="0.92" />
            <path d="M7 -16 L12 -24 M7 -16 L3 -23" strokeWidth="2.4" opacity="0.92" />
            <path d="M-11 0 Q-14 -7 -16 -13" strokeWidth="2.2" opacity="0.82" />
          </>
        )}
        {stage >= 3 && (
          <>
            <path d="M0 -14 V-27 M0 -22 L-5 -30 M0 -22 L5 -29" strokeWidth="2.3" />
            <path d="M11 0 Q15 -8 17 -15 M15 -10 L21 -14" strokeWidth="2.1" opacity="0.86" />
          </>
        )}
      </g>
      {/* Glowing coral polyp tips */}
      <circle cx="-7" cy="-17" r="1.9" fill="#fff" opacity={clear ? 0.85 : 0.45} />
      <circle cx="7" cy="-16" r="1.9" fill="#fff" opacity={clear ? 0.85 : 0.45} />
      {stage >= 2 && (
        <>
          <circle cx="-11" cy="-25" r="1.6" fill="#fff" opacity={clear ? 0.9 : 0.45} />
          <circle cx="12" cy="-24" r="1.6" fill="#fff" opacity={clear ? 0.9 : 0.45} />
        </>
      )}
      {stage >= 3 && (
        <>
          <circle cx="0" cy="-28" r="2.1" fill="#fff" opacity={clear ? 0.95 : 0.5} />
          <circle cx="-5" cy="-30" r="1.3" fill={color} opacity="0.95" />
          <circle cx="5" cy="-29" r="1.3" fill={color} opacity="0.95" />
          <circle cx="17" cy="-15" r="1.5" fill="#fff" opacity={clear ? 0.82 : 0.4} />
        </>
      )}
    </g>
  );
}

/** Persists last observed mist levels across Dashboard unmounts so clearing mist on a Deck page still celebrates on return. */
let lastSeenMist: Map<string, number> | null = null;
let lastMistChimeAt = 0;

/** Records a mist-clearing chime from outside HeroScene (e.g., Dashboard StudySession onFinish) to prevent double chimes. */
export function markReefMistChime() {
  lastMistChimeAt = Date.now();
}

/**
 * Pip's living Memory Tide sea behind the start-page greeting:
 * sky gradient, sun/moon, dual rolling waves, progress-reactive light rays,
 * per-course bioluminescent FSRS coral reef zones with drifting forgetting-mist veils,
 * restored seafloor reef items, and clickable banner sea creatures with floating AQUA_FACTS bubbles.
 */
export function HeroScene({ tod, todayProgress = 0, reefZones, onClarifyZone, onOpenDeck }: HeroSceneProps) {
  const uid = useId().replace(/:/g, '');
  const { l } = useT();
  const data = useStore((st) => st.data);
  const aquarium = data.game.aquarium;
  const bannerCreatures = data.game.bannerCreatures;
  const experienceMode = normalizeExperienceMode(data.settings.experienceMode);
  const animations = data.settings.animations;
  const uiSounds = data.settings.uiSounds;

  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const showCreatures = experienceMode !== 'calm';
  const showReef = showCreatures && !data.settings.hideHomeReef;
  const motionOk = showCreatures && animations !== false && !reducedMotion;

  const activeCreatures = useMemo(() => {
    if (!showCreatures) return [];
    return resolveBannerCreatures(aquarium, bannerCreatures, MAX_BANNER_CREATURES).filter((item) => Boolean(AQUA_ART[item.id]));
  }, [showCreatures, aquarium, bannerCreatures]);

  const unlockedReefProps = useMemo(() => {
    if (!showReef || !aquarium) return [];
    return REEF_PROPS.filter((item) => Boolean(aquarium[item.id]) && Boolean(AQUA_ART[item.id]));
  }, [showReef, aquarium]);

  const zones = useMemo(() => {
    if (!showReef) return [];
    const list = reefZones ?? buildMemoryTideReef(data);
    return list.slice(0, 6);
  }, [showReef, reefZones, data]);

  // Water speech bubble when clicking any swimming creature or seafloor reef prop
  const [waterBubble, setWaterBubble] = useState<{ id: string; title: string; text: string } | null>(null);
  const bubbleTimer = useRef<number>();
  const showWaterBubble = (id: string, title: string, text: string) => {
    window.clearTimeout(bubbleTimer.current);
    setActiveZoneId(null);
    setWaterBubble({ id, title, text });
    bubbleTimer.current = window.setTimeout(() => setWaterBubble((cur) => (cur?.id === id ? null : cur)), 5500);
  };

  // Selected coral zone tooltip (for misty or clear courses)
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const activeZone = useMemo(() => zones.find((z) => z.courseId === activeZoneId) ?? null, [zones, activeZoneId]);

  useEffect(() => () => {
    window.clearTimeout(bubbleTimer.current);
  }, []);

  useEffect(() => {
    if (!waterBubble && !activeZoneId) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setWaterBubble(null);
        setActiveZoneId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [waterBubble, activeZoneId]);

  // Celebrate with bubbles + gentle piano/rhodes chime whenever reviewing clears a course's mist!
  useEffect(() => {
    const nextMap = new Map(zones.map((z) => [z.courseId, z.mistLevel]));
    const prev = lastSeenMist;
    lastSeenMist = nextMap;
    if (!prev || !showReef) return;
    let cleared = false;
    for (const z of zones) {
      const oldMist = prev.get(z.courseId);
      if (oldMist !== undefined && ((oldMist > 0.25 && z.mistLevel <= 0.25) || oldMist - z.mistLevel >= 0.15)) {
        cleared = true;
        break;
      }
    }
    if (cleared && Date.now() - lastMistChimeAt > 4000) {
      lastMistChimeAt = Date.now();
      emitBurst(undefined, 'bubbles');
      if (uiSounds !== false && !isCalmMode()) {
        playNote(76, 0, 0.9, 0.12, 'rhodes');
        playNote(83, 0.14, 1.1, 0.12, 'rhodes');
      }
    }
  }, [zones, showReef, uiSounds]);

  const handleCreatureClick = (e: MouseEvent, id: string, name: string, fallbackHow: string) => {
    e.stopPropagation();
    emitBurst(e, 'bubbles');
    playUi('tick');
    showWaterBubble(id, name, AQUA_FACTS[id] ?? fallbackHow);
  };

  const handleZoneClick = (e: MouseEvent, zone: MemoryTideZone) => {
    e.stopPropagation();
    emitBurst(e, 'bubbles');
    playUi('tick');
    setWaterBubble(null);
    setActiveZoneId((cur) => (cur === zone.courseId ? null : zone.courseId));
  };

  const clampedProgress = Math.max(0, Math.min(1, todayProgress));
  const rayBoost = 0.85 + clampedProgress * 1.15;
  const reefGrowth = 0.92 + Math.min(1, Object.keys(aquarium ?? {}).length / 10) * 0.18;

  const s = SURFACE_LOOK[tod];
  const r = REEF_LOOK[tod];
  const skyGrad = `hs-sky-${uid}`;
  const maskGrad = `hs-mask-${uid}`;
  const tintGrad = `hs-tint-${uid}`;
  const moonMask = `hs-moon-${uid}`;
  const mistBlur = `hs-mist-${uid}`;
  const backWave =
    'M-200 32 Q-175 27 -150 32 T-100 32 T-50 32 T0 32 T50 32 T100 32 T150 32 T200 32 T250 32 T300 32 T350 32 T400 32 T450 32 T500 32 T550 32 T600 32';
  const frontWave =
    'M-200 34 Q-175 29 -150 34 T-100 34 T-50 34 T0 34 T50 34 T100 34 T150 34 T200 34 T250 34 T300 34 T350 34 T400 34 T450 34 T500 34 T550 34 T600 34';

  const sunY = tod === 'day' ? 16 : tod === 'night' ? 17 : tod === 'morning' ? 25 : 28;
  const sunR = tod === 'day' ? 9.5 : tod === 'night' ? 9 : tod === 'morning' ? 10.5 : 11.5;

  let swimIdx = 0;
  let floatIdx = 0;
  let groundIdx = 0;

  return (
    <>
      <span className={`hero-scene ${tod}`} aria-hidden={!showCreatures}>
        {/* 1. Time-of-day sky gradient strip matching the learning path */}
        <svg className="hs-sky-svg" viewBox="0 0 400 42" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={skyGrad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.skyTop} />
              <stop offset="100%" stopColor={s.skyBottom} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="38" fill={`url(#${skyGrad})`} />
        </svg>

        {/* 2. Unstretched sun / sunset / crescent moon & stars (never clipped!) */}
        <svg className="hs-celestial" viewBox="0 0 240 38" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
          {tod === 'night' ? (
            <>
              <defs>
                <mask id={moonMask}>
                  <rect x="0" y="0" width="240" height="38" fill="#fff" />
                  <circle cx="195" cy={sunY - 3} r={sunR * 0.86} fill="#000" />
                </mask>
              </defs>
              {NIGHT_STARS.map(([x, y, rad], k) => (
                <circle
                  key={k}
                  cx={x}
                  cy={Math.min(26, y)}
                  r={rad}
                  fill="#dff6ff"
                  className="hs-glow"
                  style={{ animationDelay: `${(k % 4) * 0.65}s` }}
                />
              ))}
              <circle cx="190" cy={sunY} r={sunR * 1.9} fill={s.halo} className="hs-sun-halo" />
              <circle cx="190" cy={sunY} r={sunR} fill={s.sun} mask={`url(#${moonMask})`} />
            </>
          ) : (
            <>
              {(tod === 'day' || tod === 'morning') && (
                <g fill="#fff" opacity="0.32">
                  <path d="M26 20c0-3.5 3.5-6 7-6 2-2.5 6-3.5 9.5-1.5 2.5-1 6 1 6 4.5 2.5 0 4.5 1.5 4.5 3H26z" />
                  <path d="M108 15c0-2.5 2.5-4.5 5-4.5 1.5-2 4.5-2.5 7-1 2-.5 4.5.8 4.5 3 1.8 0 3.5 1 3.5 2.5H108z" opacity="0.7" />
                </g>
              )}
              <circle cx="190" cy={sunY} r={sunR * 2.0} fill={s.halo} className="hs-sun-halo" />
              <circle cx="190" cy={sunY} r={sunR} fill={s.sun} className="hs-sun" />
            </>
          )}
        </svg>

        {/* 3. Rolling waves, shimmering surface & progress-reactive underwater light rays */}
        <svg className="hs-water" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={maskGrad} x1="0" y1="29" x2="0" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--hs-water-top)" stopOpacity="1" />
              <stop offset="44%" stopColor="var(--hs-water-top)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--hs-water-top)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={tintGrad} x1="0" y1="31" x2="0" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={s.waterTint} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>

          <g className="sw-wave-back">
            <path d={`${backWave} V44 H-200 Z`} fill={s.shimmer} />
          </g>

          <g className="sw-wave-front">
            <path d={`${frontWave} V58 H-200 Z`} fill={`url(#${maskGrad})`} />
            <path d={`${frontWave} V96 H-200 Z`} fill={`url(#${tintGrad})`} />
            <path d={frontWave} fill="none" stroke={s.crest} strokeWidth="1.4" />
          </g>

          <g className="sw-glints" fill={s.crest}>
            <rect x="304" y="38" width="42" height="1.8" rx="0.9" opacity={Math.min(0.82, 0.52 * rayBoost)} />
            <rect x="318" y="43" width="24" height="1.4" rx="0.7" opacity={Math.min(0.6, 0.34 * rayBoost)} />
            <rect x="86" y="39" width="26" height="1.3" rx="0.65" opacity={Math.min(0.45, 0.22 * rayBoost)} />
          </g>

          <g className="hs-rays" fill={s.ray}>
            <path d="M148 34 L188 34 L148 160 L92 160z" opacity={Math.min(0.24, 0.1 * rayBoost)} />
            <path d="M234 34 L262 34 L250 160 L204 160z" opacity={Math.min(0.2, 0.08 * rayBoost)} />
            <path d="M300 34 L322 34 L338 160 L292 160z" opacity={Math.min(0.18, 0.07 * rayBoost)} />
            {clampedProgress >= 0.7 && (
              <path d="M62 34 L94 34 L62 160 L22 160z" opacity={Math.min(0.15, (clampedProgress - 0.5) * 0.26)} />
            )}
          </g>
        </svg>

        {/* 4. Living FSRS Coral Reef (Memory Tide) + restored 5 seafloor reef items + clickable sea creatures */}
        {(activeCreatures.length > 0 || unlockedReefProps.length > 0 || zones.length > 0) && (
          <svg
            className="hs-creatures"
            viewBox="0 0 800 160"
            preserveAspectRatio="xMidYMax slice"
            style={{ pointerEvents: 'none' }}
          >
            <defs>
              <filter id={mistBlur} x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="4.5" />
              </filter>
            </defs>

            {/* 4a. Subtle sandy ocean floor ridge */}
            {(zones.length > 0 || unlockedReefProps.length > 0) && (
              <path
                d="M0 160 Q140 148 300 154 T620 151 T800 155 V160 Z"
                fill="#f3e3b5"
                opacity="0.22"
              />
            )}

            {/* 4b. Restored 5 seafloor AQUA_ART reef elements (shell, weed, coral, chest, anemone) */}
            {unlockedReefProps.map((prop) => {
              const slot = REEF_PROP_SLOTS[prop.id];
              if (!slot) return null;
              const sc = slot.scale * reefGrowth;
              return (
                <g
                  key={`reef-prop-${prop.id}`}
                  className="reef-prop"
                  role="button"
                  tabIndex={0}
                  aria-label={prop.name}
                  transform={`translate(${slot.x} ${slot.y}) scale(${sc})`}
                  style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                  onClick={(e) => handleCreatureClick(e, prop.id, prop.name, prop.how)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playUi('tick');
                      showWaterBubble(prop.id, prop.name, AQUA_FACTS[prop.id] ?? prop.how);
                    }
                  }}
                >
                  <title>{prop.name}</title>
                  <rect x="0" y="0" width="60" height="40" fill="transparent" />
                  {AQUA_ART[prop.id]}
                </g>
              );
            })}

            {/* 4c. Per-course bioluminescent FSRS coral reef zones ("Memory Tide") */}
            {zones.map((zone, idx) => {
              const step = 460 / (zones.length + 1);
              const zx = Math.round(165 + step * (idx + 1));
              const zy = 158;
              const isMisty = zone.mistLevel > 0.25;
              const mistOpacity = Math.min(0.74, 0.24 + zone.mistLevel * 0.46);
              const selected = activeZoneId === zone.courseId;
              const mistLabel = isMisty
                ? l(
                    `Nebel über ${zone.name} – ${Math.max(1, zone.atRiskCount)} ${zone.atRiskCount === 1 ? 'Karte klärt' : 'Karten klären'} das Wasser`,
                    `Mist over ${zone.name} – ${Math.max(1, zone.atRiskCount)} ${zone.atRiskCount === 1 ? 'card clears' : 'cards clear'} the water`,
                    `Brume sur ${zone.name} – ${Math.max(1, zone.atRiskCount)} cartes éclaircissent l’eau`,
                  )
                : l(
                    `${zone.name}: klares Wasser (${Math.round(zone.avgRetention * 100)} %)`,
                    `${zone.name}: clear water (${Math.round(zone.avgRetention * 100)}%)`,
                    `${zone.name} : eau claire (${Math.round(zone.avgRetention * 100)} %)`,
                  );
              return (
                <g
                  key={zone.courseId}
                  className={`reef-zone${isMisty ? ' is-misty' : ' is-clear'}${selected ? ' is-selected' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={mistLabel}
                  transform={`translate(${zx} ${zy})`}
                  style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                  onClick={(e) => handleZoneClick(e, zone)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playUi('tick');
                      setWaterBubble(null);
                      setActiveZoneId((cur) => (cur === zone.courseId ? null : zone.courseId));
                    }
                  }}
                >
                  <title>{mistLabel}</title>
                  {/* Generous invisible hitbox for easy tapping */}
                  <rect x="-32" y="-42" width="64" height="44" rx="12" fill="transparent" />
                  <CoralClusterArt color={zone.color} stage={zone.coralStage} clear={!isMisty} />
                  {selected && (
                    <ellipse cx="0" cy="-14" rx="24" ry="18" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
                  )}
                  {/* Soft translucent drifting mist veil when forgetting risk rises */}
                  {isMisty && (
                    <g
                      className={motionOk ? 'reef-mist hs-float-drift' : 'reef-mist'}
                      style={
                        motionOk
                          ? ({
                              ['--dur' as string]: `${13 + (idx % 3) * 3}s`,
                              ['--delay' as string]: `${-idx * 2.4}s`,
                              animationDuration: `${13 + (idx % 3) * 3}s`,
                              animationDelay: `${-idx * 2.4}s`,
                            } as CSSProperties)
                          : undefined
                      }
                      filter={`url(#${mistBlur})`}
                      opacity={mistOpacity}
                    >
                      <ellipse cx="-6" cy="-16" rx="24" ry="10" fill="#dbeafe" />
                      <ellipse cx="10" cy="-22" rx="18" ry="8" fill="#e0f2fe" opacity="0.88" />
                      <ellipse cx="2" cy="-10" rx="22" ry="7" fill="#bae6fd" opacity="0.78" />
                    </g>
                  )}
                </g>
              );
            })}

            {/* 4d. Clickable active banner sea creatures */}
            {activeCreatures.map((item) => {
              if (item.kind === 'swim') {
                const lane = SWIM_LANES[swimIdx++ % SWIM_LANES.length];
                // In AQUA_ART all swimmers face left except turtle (which faces right).
                const facesRight = item.id === 'turtle';
                const flip = lane.dir === 'ltr' ? !facesRight : facesRight;
                const artTransform = flip
                  ? `translate(${60 * lane.scale} 0) scale(${-lane.scale} ${lane.scale})`
                  : `scale(${lane.scale})`;
                const swimStyle = {
                  ['--dur' as string]: lane.dur,
                  ['--delay' as string]: lane.delay,
                  animationDuration: lane.dur,
                  animationDelay: lane.delay,
                } as CSSProperties;
                return (
                  <g
                    key={item.id}
                    transform={motionOk ? `translate(0 ${lane.y})` : `translate(${lane.staticX} ${lane.y})`}
                    opacity={lane.opacity}
                  >
                    <g
                      className={motionOk ? (lane.dir === 'ltr' ? 'hs-swim-ltr' : 'hs-swim-rtl') : undefined}
                      style={motionOk ? swimStyle : undefined}
                    >
                      <g
                        className={motionOk ? 'hs-bob' : undefined}
                        style={
                          motionOk
                            ? ({ ['--bob-delay' as string]: lane.bobDelay, animationDelay: lane.bobDelay } as CSSProperties)
                            : undefined
                        }
                      >
                        <g
                          transform={artTransform}
                          role="button"
                          tabIndex={0}
                          aria-label={item.name}
                          style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                          onClick={(e) => handleCreatureClick(e, item.id, item.name, item.how)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              playUi('tick');
                              showWaterBubble(item.id, item.name, AQUA_FACTS[item.id] ?? item.how);
                            }
                          }}
                        >
                          <title>{item.name}</title>
                          <rect x="-4" y="-4" width="68" height="48" fill="transparent" />
                          {AQUA_ART[item.id]}
                        </g>
                      </g>
                    </g>
                  </g>
                );
              }

              if (item.kind === 'float') {
                const lane = FLOAT_LANES[floatIdx++ % FLOAT_LANES.length];
                const floatStyle = {
                  ['--dur' as string]: lane.dur,
                  ['--delay' as string]: lane.delay,
                  animationDuration: lane.dur,
                  animationDelay: lane.delay,
                } as CSSProperties;
                return (
                  <g key={item.id} transform={`translate(${lane.x} ${lane.y})`} opacity={lane.opacity}>
                    <g className={motionOk ? 'hs-float-drift' : undefined} style={motionOk ? floatStyle : undefined}>
                      <g
                        transform={`scale(${lane.scale})`}
                        role="button"
                        tabIndex={0}
                        aria-label={item.name}
                        style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                        onClick={(e) => handleCreatureClick(e, item.id, item.name, item.how)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            playUi('tick');
                            showWaterBubble(item.id, item.name, AQUA_FACTS[item.id] ?? item.how);
                          }
                        }}
                      >
                        <title>{item.name}</title>
                        <rect x="-4" y="-4" width="68" height="48" fill="transparent" />
                        {AQUA_ART[item.id]}
                      </g>
                    </g>
                  </g>
                );
              }

              const lane = GROUND_LANES[groundIdx++ % GROUND_LANES.length];
              const crawlStyle = {
                ['--dur' as string]: lane.dur,
                ['--delay' as string]: lane.delay,
                animationDuration: lane.dur,
                animationDelay: lane.delay,
              } as CSSProperties;
              return (
                <g key={item.id} transform={`translate(${lane.x} ${lane.y})`} opacity={lane.opacity}>
                  <g className={motionOk ? 'hs-crawl' : undefined} style={motionOk ? crawlStyle : undefined}>
                    <g
                      transform={`scale(${lane.scale})`}
                      role="button"
                      tabIndex={0}
                      aria-label={item.name}
                      style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                      onClick={(e) => handleCreatureClick(e, item.id, item.name, item.how)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          playUi('tick');
                          showWaterBubble(item.id, item.name, AQUA_FACTS[item.id] ?? item.how);
                        }
                      }}
                    >
                      <title>{item.name}</title>
                      <rect x="-4" y="-4" width="68" height="48" fill="transparent" />
                      {AQUA_ART[item.id]}
                    </g>
                  </g>
                </g>
              );
            })}
          </svg>
        )}

        {/* 5. Night glow, rooted seaweed & sand at bottom right */}
        <svg className="hs-deco" viewBox="0 0 200 160" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
          {tod === 'night' &&
            [
              [40, 72], [72, 108], [110, 66], [132, 122], [166, 86], [185, 114], [95, 136],
            ].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r={1.2} fill="#9ff3ff" className="hs-glow" style={{ animationDelay: `${(k % 4) * 0.7}s` }} />
            ))}
          <g fill="none" stroke={r.weed} strokeLinecap="round" className="hs-weed">
            <path d="M160 160c-8-14 8-22 0-36s6-20 0-30" strokeWidth="4" />
            <path d="M176 160c6-12-6-20 2-32" strokeWidth="3.5" opacity="0.85" />
            <path d="M146 160c-4-8 4-12 0-20" strokeWidth="3" opacity="0.7" />
          </g>
          <path d="M110 160c20-10 60-12 90-6v6z" fill="#f3e3b5" opacity="0.35" />
        </svg>

        {/* 6. Bubbles rising next to Pip */}
        <span className="hs-bubbles" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </span>

      {/* 7. Floating water speech bubble for clicked creatures/props OR selected Memory Tide coral zone */}
      {showCreatures && waterBubble && (
        <aside
          role="status"
          aria-live="polite"
          style={{
            position: 'absolute',
            right: 16,
            bottom: 12,
            zIndex: 6,
            maxWidth: 'min(360px, calc(100% - 32px))',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '9px 12px',
            borderRadius: 14,
            background: 'rgba(8, 30, 56, 0.88)',
            border: '1px solid rgba(125, 211, 252, 0.42)',
            color: '#f0f9ff',
            fontSize: '12.5px',
            lineHeight: 1.4,
            boxShadow: '0 8px 24px rgba(0, 14, 34, 0.35)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span style={{ flex: 1 }}>
            <b style={{ color: '#7dd3fc' }}>{waterBubble.title}:</b> {waterBubble.text}
          </span>
          <button
            type="button"
            aria-label={l('Hinweis schließen', 'Close note', 'Fermer')}
            onClick={() => setWaterBubble(null)}
            style={{
              background: 'none',
              border: 0,
              color: 'rgba(224, 242, 254, 0.8)',
              cursor: 'pointer',
              fontSize: 15,
              lineHeight: 1,
              padding: '0 2px',
            }}
          >
            ×
          </button>
        </aside>
      )}

      {showCreatures && activeZone && (
        <aside
          role="dialog"
          aria-label={activeZone.name}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 12,
            transform: 'translateX(-50%)',
            zIndex: 6,
            width: 'max-content',
            maxWidth: 'calc(100% - 28px)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 10,
            padding: '9px 13px',
            borderRadius: 14,
            background: 'rgba(8, 28, 52, 0.92)',
            border: `1px solid ${activeZone.color}`,
            color: '#f0f9ff',
            fontSize: '12.5px',
            lineHeight: 1.35,
            boxShadow: '0 10px 26px rgba(0, 12, 30, 0.42)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: activeZone.color,
              boxShadow: `0 0 8px ${activeZone.color}`,
              flex: 'none',
            }}
          />
          <span style={{ flex: '1 1 auto' }}>
            {activeZone.mistLevel > 0.25
              ? l(
                  `Nebel über ${activeZone.name} — ${Math.max(1, activeZone.atRiskCount)} ${activeZone.atRiskCount === 1 ? 'Karte klärt' : 'Karten klären'} das Wasser!`,
                  `Mist over ${activeZone.name} — ${Math.max(1, activeZone.atRiskCount)} ${activeZone.atRiskCount === 1 ? 'card clears' : 'cards clear'} the water!`,
                  `Brume sur ${activeZone.name} — ${Math.max(1, activeZone.atRiskCount)} cartes éclaircissent l’eau !`,
                )
              : l(
                  `Klares Wasser über ${activeZone.name} · ${Math.round(activeZone.avgRetention * 100)} % stabil`,
                  `Clear water over ${activeZone.name} · ${Math.round(activeZone.avgRetention * 100)}% stable`,
                  `Eau claire sur ${activeZone.name} · ${Math.round(activeZone.avgRetention * 100)} % stable`,
                )}
          </span>
          {activeZone.mistLevel > 0.25 && onClarifyZone ? (
            <button
              type="button"
              className="btn primary sm"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => {
                const z = activeZone;
                setActiveZoneId(null);
                onClarifyZone(z);
              }}
            >
              {l('Wasser klären', 'Clear water', 'Éclaircir l’eau')}
            </button>
          ) : activeZone.topDeckId && onOpenDeck ? (
            <button
              type="button"
              className="btn outline sm"
              style={{ padding: '4px 10px', fontSize: 12, color: '#e0f2fe', borderColor: 'rgba(186,230,253,0.45)' }}
              onClick={() => {
                const dkId = activeZone.topDeckId!;
                setActiveZoneId(null);
                onOpenDeck(dkId);
              }}
            >
              {l('Deck öffnen', 'Open deck', 'Ouvrir le paquet')}
            </button>
          ) : null}
          <button
            type="button"
            aria-label={l('Schließen', 'Close', 'Fermer')}
            onClick={() => setActiveZoneId(null)}
            style={{
              background: 'none',
              border: 0,
              color: 'rgba(224, 242, 254, 0.78)',
              cursor: 'pointer',
              fontSize: 15,
              lineHeight: 1,
              padding: '0 2px',
            }}
          >
            ×
          </button>
        </aside>
      )}
    </>
  );
}
