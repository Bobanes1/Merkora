import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { MAX_BANNER_CREATURES, resolveBannerCreatures } from '../lib/aquarium';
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

/** Well-spaced full-banner swim lanes (800×160 viewBox) so creatures glide calmly without overlapping. */
const SWIM_LANES = [
  { y: 50, dir: 'ltr' as const, scale: 0.54, dur: '24s', delay: '-4s', bobDelay: '0s', opacity: 0.86, staticX: 520 },
  { y: 74, dir: 'rtl' as const, scale: 0.48, dur: '28s', delay: '-13s', bobDelay: '-1.2s', opacity: 0.84, staticX: 340 },
  { y: 98, dir: 'ltr' as const, scale: 0.5, dur: '22s', delay: '-8s', bobDelay: '-2.1s', opacity: 0.82, staticX: 610 },
  { y: 60, dir: 'rtl' as const, scale: 0.44, dur: '31s', delay: '-20s', bobDelay: '-0.7s', opacity: 0.8, staticX: 430 },
  { y: 112, dir: 'ltr' as const, scale: 0.46, dur: '26s', delay: '-16s', bobDelay: '-1.8s', opacity: 0.78, staticX: 250 },
] as const;

/** Mid-water drifting zones for floating creatures (jelly, seahorse). */
const FLOAT_LANES = [
  { x: 560, y: 58, scale: 0.52, dur: '15s', delay: '-2s', opacity: 0.86 },
  { x: 350, y: 72, scale: 0.46, dur: '17s', delay: '-7s', opacity: 0.82 },
  { x: 660, y: 88, scale: 0.48, dur: '14s', delay: '-11s', opacity: 0.84 },
  { x: 240, y: 64, scale: 0.44, dur: '18s', delay: '-4s', opacity: 0.8 },
  { x: 460, y: 92, scale: 0.46, dur: '16s', delay: '-9s', opacity: 0.78 },
] as const;

/** Calm sandy-bottom patrol zones for seafloor creatures (starfish, crab, octopus, snail). */
const GROUND_LANES = [
  { x: 540, y: 126, scale: 0.52, dur: '22s', delay: '-3s', opacity: 0.86 },
  { x: 360, y: 130, scale: 0.48, dur: '25s', delay: '-11s', opacity: 0.84 },
  { x: 660, y: 128, scale: 0.48, dur: '20s', delay: '-7s', opacity: 0.82 },
  { x: 240, y: 132, scale: 0.46, dur: '26s', delay: '-15s', opacity: 0.8 },
  { x: 455, y: 124, scale: 0.46, dur: '24s', delay: '-19s', opacity: 0.78 },
] as const;

/**
 * Pip's sea behind the start-page greeting, harmonized with the learning-path ocean surface:
 * full unclipped sun/moon with halo, time-of-day sky gradient, clouds/stars, dual rolling wave
 * layers, shimmering crest, descending light rays, rising bubbles, seaweed and your active banner sea creatures.
 */
export function HeroScene({ tod }: { tod: TimeOfDay }) {
  const uid = useId().replace(/:/g, '');
  const aquarium = useStore((st) => st.data.game.aquarium);
  const bannerCreatures = useStore((st) => st.data.game.bannerCreatures);
  const experienceMode = useStore((st) => normalizeExperienceMode(st.data.settings.experienceMode));
  const animations = useStore((st) => st.data.settings.animations);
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
  const motionOk = showCreatures && animations !== false && !reducedMotion;

  const activeCreatures = useMemo(() => {
    if (!showCreatures) return [];
    return resolveBannerCreatures(aquarium, bannerCreatures, MAX_BANNER_CREATURES).filter((item) => Boolean(AQUA_ART[item.id]));
  }, [showCreatures, aquarium, bannerCreatures]);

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

  let swimIdx = 0;
  let floatIdx = 0;
  let groundIdx = 0;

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

      {/* 4. Full-width active sea creatures layer */}
      {activeCreatures.length > 0 && (
        <svg className="hs-creatures" viewBox="0 0 800 160" preserveAspectRatio="xMidYMax slice">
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
                      <g transform={artTransform}>{AQUA_ART[item.id]}</g>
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
                    <g transform={`scale(${lane.scale})`}>{AQUA_ART[item.id]}</g>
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
                  <g transform={`scale(${lane.scale})`}>{AQUA_ART[item.id]}</g>
                </g>
              </g>
            );
          })}
        </svg>
      )}

      {/* 5. Night glow, rooted seaweed & sand at bottom right */}
      <svg className="hs-deco" viewBox="0 0 200 160" preserveAspectRatio="xMaxYMax meet">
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
