import { useId, useMemo } from 'react';
import { AQUA_ITEMS } from '../lib/aquarium';
import { normalizeExperienceMode } from '../lib/learnerProfile';
import type { TimeOfDay } from '../lib/look';
import { useStore } from '../lib/store';
import { AQUA_ART } from './Aquarium';
import { NIGHT_STARS, SURFACE_LOOK } from './PathDecor';

/** Underwater accent colours for seafloor weed per time of day. */
const REEF_LOOK: Record<TimeOfDay, { weed: string }> = {
  morning: { weed: '#2bb673' },
  day: { weed: '#2bb673' },
  evening: { weed: '#2f9e7a' },
  night: { weed: '#1f7a6a' },
};

/** Calm depth slots in the 200×160 underwater overlay for up to 4 unlocked swimming/floating creatures. */
const SWIM_SLOTS = [
  { x: 26, y: 54, scale: 0.56, dur: '13s', delay: '0s', opacity: 0.92 },
  { x: 96, y: 72, scale: 0.48, dur: '16s', delay: '-4s', opacity: 0.86 },
  { x: 46, y: 100, scale: 0.45, dur: '14s', delay: '-8s', opacity: 0.82 },
  { x: 120, y: 104, scale: 0.42, dur: '18s', delay: '-2s', opacity: 0.78 },
] as const;

/**
 * Pip's sea behind the start-page greeting, harmonized with the learning-path ocean surface:
 * full unclipped sun/moon with halo, time-of-day sky gradient, clouds/stars, dual rolling wave
 * layers, shimmering crest, descending light rays, rising bubbles, seaweed and your own unlocked aquarium swimmers.
 */
export function HeroScene({ tod }: { tod: TimeOfDay }) {
  const uid = useId().replace(/:/g, '');
  const aquarium = useStore((st) => st.data.game.aquarium);
  const experienceMode = useStore((st) => normalizeExperienceMode(st.data.settings.experienceMode));
  const animations = useStore((st) => st.data.settings.animations);
  const playful = experienceMode === 'playful';
  const motionOk = playful && animations !== false;

  const swimmers = useMemo(() => {
    if (!playful || !aquarium) return [];
    return AQUA_ITEMS.filter((item) => (item.kind === 'swim' || item.kind === 'float') && Boolean(aquarium[item.id]) && Boolean(AQUA_ART[item.id]))
      .sort((a, b) => (aquarium[b.id] ?? 0) - (aquarium[a.id] ?? 0))
      .slice(0, 4);
  }, [playful, aquarium]);

  const s = SURFACE_LOOK[tod];
  const r = REEF_LOOK[tod];
  const skyGrad = `hs-sky-${uid}`;
  const maskGrad = `hs-mask-${uid}`;
  const tintGrad = `hs-tint-${uid}`;
  const moonMask = `hs-moon-${uid}`;
  const backWave =
    'M-200 32 Q-175 27 -150 32 T-100 32 T-50 32 T0 32 T50 32 T100 32 T150 32 T200 32 T250 32 T300 32 T350 32 T400 32 T450 32 T500 32 T550 32 T600 32';
  const frontWave =
    'M-200 34 Q-175 29 -150 34 T-100 34 T-50 34 T0 34 T50 34 T100 34 T150 34 T200 34 T250 34 T300 34 T350 34 T400 34 T450 34 T500 34 T550 34 T600 34';

  const sunY = tod === 'day' ? 16 : tod === 'night' ? 17 : tod === 'morning' ? 25 : 28;
  const sunR = tod === 'day' ? 9.5 : tod === 'night' ? 9 : tod === 'morning' ? 10.5 : 11.5;

  return (
    <span className={`hero-scene ${tod}`} aria-hidden="true">
      {/* 1. Time-of-day sky gradient strip matching the learning path */}
      <svg className="hs-sky-svg" viewBox="0 0 400 42" preserveAspectRatio="none">
        <defs>
          <linearGradient id={skyGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s.skyTop} />
            <stop offset="100%" stopColor={s.skyBottom} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="400" height="38" fill={`url(#${skyGrad})`} />
      </svg>

      {/* 2. Unstretched sun / sunset / crescent moon & stars (never clipped!) */}
      <svg className="hs-celestial" viewBox="0 0 240 38" preserveAspectRatio="xMaxYMin meet">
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

      {/* 3. Rolling waves, shimmering surface & descending underwater light rays */}
      <svg className="hs-water" viewBox="0 0 400 160" preserveAspectRatio="none">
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
          <rect x="304" y="38" width="42" height="1.8" rx="0.9" opacity="0.52" />
          <rect x="318" y="43" width="24" height="1.4" rx="0.7" opacity="0.34" />
          <rect x="86" y="39" width="26" height="1.3" rx="0.65" opacity="0.22" />
        </g>

        <g className="hs-rays" fill={s.ray}>
          <path d="M148 34 L188 34 L148 160 L92 160z" opacity="0.10" />
          <path d="M234 34 L262 34 L250 160 L204 160z" opacity="0.08" />
          <path d="M300 34 L322 34 L338 160 L292 160z" opacity="0.07" />
        </g>
      </svg>

      {/* 4. Underwater fish, rooted seaweed & sand at bottom right */}
      <svg className="hs-deco" viewBox="0 0 200 160" preserveAspectRatio="xMaxYMax meet">
        {tod === 'night' &&
          [
            [40, 72], [72, 108], [110, 66], [132, 122], [166, 86], [185, 114], [95, 136],
          ].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={1.2} fill="#9ff3ff" className="hs-glow" style={{ animationDelay: `${(k % 4) * 0.7}s` }} />
          ))}
        {swimmers.map((item, idx) => {
          const slot = SWIM_SLOTS[idx];
          if (!slot) return null;
          return (
            <g
              key={item.id}
              className={motionOk ? 'hs-fish' : undefined}
              opacity={slot.opacity}
              style={motionOk ? { animationDuration: slot.dur, animationDelay: slot.delay } : undefined}
            >
              <g transform={`translate(${slot.x} ${slot.y}) scale(${slot.scale})`}>{AQUA_ART[item.id]}</g>
            </g>
          );
        })}
        <g fill="none" stroke={r.weed} strokeLinecap="round" className="hs-weed">
          <path d="M160 160c-8-14 8-22 0-36s6-20 0-30" strokeWidth="4" />
          <path d="M176 160c6-12-6-20 2-32" strokeWidth="3.5" opacity="0.85" />
          <path d="M146 160c-4-8 4-12 0-20" strokeWidth="3" opacity="0.7" />
        </g>
        <path d="M110 160c20-10 60-12 90-6v6z" fill="#f3e3b5" opacity="0.35" />
      </svg>

      {/* 5. Bubbles rising next to Pip */}
      <span className="hs-bubbles">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}
