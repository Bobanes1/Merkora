/** Underwater decorations for the learning path (Pip the dolphin's world). Pure SVG, animated with CSS. */
import { useId, type CSSProperties, type ReactElement } from 'react';
import { timeOfDay, type TimeOfDay } from '../lib/look';

export type BiomeId = 'lagoon' | 'reef' | 'kelp' | 'abyss';

export type PathTheme = {
  id: BiomeId;
  name: string;
  top: string;
  bottom: string;
  darkTop: string;
  darkBottom: string;
  accent: string;
  deco: string[];
};

/** Each section of the path enters a deeper ocean biome with strictly open-water creatures beside nodes. */
export const PATH_THEMES: PathTheme[] = [
  {
    id: 'lagoon',
    name: 'Lagune',
    top: '#dff7f6',
    bottom: '#bfeeea',
    darkTop: '#102e52',
    darkBottom: '#081b36',
    accent: '#09817e',
    deco: ['', 'bubbles', '', 'bubbles'],
  },
  {
    id: 'reef',
    name: 'Korallenriff',
    top: '#ffeef0',
    bottom: '#ffd9dd',
    darkTop: '#162850',
    darkBottom: '#0b1634',
    accent: '#d9566a',
    deco: ['', 'bubbles', '', ''],
  },
  {
    id: 'kelp',
    name: 'Tangwald',
    top: '#e4f6ed',
    bottom: '#c2ead6',
    darkTop: '#0d2e40',
    darkBottom: '#071b29',
    accent: '#1b9972',
    deco: ['', 'bubbles', '', ''],
  },
  {
    id: 'abyss',
    name: 'Tiefsee',
    top: '#dfe9ff',
    bottom: '#c3d4fb',
    darkTop: '#0b1638',
    darkBottom: '#050b1f',
    accent: '#3d63c9',
    deco: ['', 'jelly', '', 'bubbles'],
  },
];
export const themeFor = (unitIndex: number) => PATH_THEMES[unitIndex % PATH_THEMES.length];
/** Sideways offsets (px) of the nodes, so the path winds left and right. */
export const PATH_OFFSETS = [0, 56, 84, 56, 0, -56, -84, -56];

const Fish = ({ c1 = '#ff9f43', c2 = '#ffd166' }: { c1?: string; c2?: string }) => (
  <svg viewBox="0 0 64 40" width="52" height="32">
    <path d="M44 20 L60 8 L58 20 L60 32z" fill={c1} />
    <ellipse cx="28" cy="20" rx="22" ry="14" fill={c1} />
    <path d="M22 7 Q30 2 36 8" stroke={c2} strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M24 10 Q30 20 24 30" stroke={c2} strokeWidth="3" fill="none" opacity=".8" />
    <circle cx="14" cy="17" r="4" fill="#fff" />
    <circle cx="13" cy="17" r="2.2" fill="#123" />
    <path d="M8 24 q3 2 6 0" stroke="#123" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </svg>
);

/** Graceful side-profile sea turtle facing LEFT natively so `swim-turn` flips it smoothly. */
const Turtle = () => (
  <svg viewBox="0 0 96 58" width="88" height="54" aria-hidden="true">
    {/* Rear/far front flipper behind shell */}
    <path
      className="turtle-fin-back"
      d="M36 32 Q26 42 35 50 Q42 46 43 34 Z"
      fill="#226e4b"
    />
    {/* Trailing hind flipper on the right */}
    <path
      d="M68 31 Q82 32 88 37 Q80 41 66 36 Z"
      fill="#44a876"
    />
    {/* Domed carapace + belly rim */}
    <path
      d="M28 31 C28 14, 72 14, 74 30 C72 37, 30 37, 28 31 Z"
      fill="#2d9a67"
    />
    <path
      d="M30 32 C38 36.5, 64 36.5, 72 31 C65 38.5, 37 38.5, 30 32 Z"
      fill="#d6ecc8"
      opacity="0.92"
    />
    {/* Curved carapace scutes */}
    <path
      d="M39 20 Q42 26 37 31 M52 17 Q53 24 50 31 M63 20 Q63 26 60 31 M34 25 Q52 21 69 26"
      stroke="#4bc288"
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
      opacity="0.82"
    />
    {/* Extended sea-turtle neck & head on the left */}
    <path
      d="M31 28 C25 27, 21 22, 16 20 C11 18, 6 21, 7 26 C8 30, 15 32, 22 31 C26 31, 29 31, 31 30 Z"
      fill="#5ac28d"
    />
    <circle cx="13.5" cy="23.5" r="2.6" fill="#fff" />
    <circle cx="12.9" cy="23.5" r="1.4" fill="#123" />
    <path d="M9.5 27.6 q3 1.4 6 0.2" stroke="#184d34" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    {/* Foreground sweeping wing-flipper */}
    <path
      className="turtle-fin-front"
      d="M44 33 Q33 46 47 54 Q55 48 53 33 Z"
      fill="#52bc86"
      stroke="#2a8258"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

const Puffer = () => (
  <svg viewBox="0 0 58 44" width="46" height="35" className="float">
    <path d="M40 22 l12 -7 v14 z" fill="#f2b84b" />
    <circle cx="26" cy="22" r="14" fill="#f9d56e" />
    <ellipse cx="26" cy="27" rx="10" ry="7" fill="#fff3c4" opacity="0.7" />
    <path d="M26 5 v4 M14 10 l3 3 M38 10 l-3 3 M9 22 h4 M14 34 l3 -3 M38 34 l-3 -3" stroke="#d9a020" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="19" cy="19" r="3" fill="#fff" />
    <circle cx="18.3" cy="19" r="1.6" fill="#123" />
  </svg>
);

const Starfish = () => (
  <svg viewBox="0 0 48 48" width="36" height="36">
    <path
      d="M24 3 L29 17 L44 18 L32 27 L36 42 L24 33 L12 42 L16 27 L4 18 L19 17z"
      fill="#ff8a65"
      stroke="#f4511e"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="22" r="1.8" fill="#123" />
    <circle cx="28" cy="22" r="1.8" fill="#123" />
    <path d="M21 27 q3 2.5 6 0" stroke="#123" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <circle cx="24" cy="11" r="1.3" fill="#ffe0b2" />
    <circle cx="36" cy="20" r="1.3" fill="#ffe0b2" />
    <circle cx="14" cy="34" r="1.3" fill="#ffe0b2" />
  </svg>
);

const Shell = ({ pearl = false }: { pearl?: boolean }) => (
  <svg viewBox="0 0 52 44" width="40" height="34">
    <path d="M26 6 C40 6 48 20 46 32 L6 32 C4 20 12 6 26 6z" fill="#ffc6d9" stroke="#f48fb1" strokeWidth="2" />
    <path d="M26 8 L26 32 M16 11 L20 32 M36 11 L32 32 M9 20 L14 32 M43 20 L38 32" stroke="#f48fb1" strokeWidth="1.8" />
    {pearl && <circle cx="26" cy="26" r="5" fill="#fffaf0" stroke="#fde68a" strokeWidth="1.6" className="pearl-glow" />}
    <rect x="20" y="32" width="12" height="6" rx="3" fill="#f48fb1" />
  </svg>
);

const Seaweed = ({ h = 64, c1 = '#2bb673', c2 = '#1e9e60' }: { h?: number; c1?: string; c2?: string }) => (
  <svg viewBox="0 0 40 80" width={Math.round(h * 0.48)} height={h} className="sway">
    <path d="M14 80 C4 64 22 56 12 40 C4 28 18 18 12 4" stroke={c1} strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M26 80 C34 66 20 58 28 44 C34 34 24 26 30 16" stroke={c2} strokeWidth="5" fill="none" strokeLinecap="round" />
  </svg>
);

const Coral = () => (
  <svg viewBox="0 0 60 56" width="50" height="46">
    <path
      d="M30 56 L30 34 M30 34 L18 20 M18 20 L14 6 M18 20 L26 10 M30 34 L42 22 M42 22 L40 8 M42 22 L52 14"
      stroke="#ff6f91"
      strokeWidth="6"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="14" cy="6" r="4" fill="#ff8fab" />
    <circle cx="26" cy="10" r="4" fill="#ff8fab" />
    <circle cx="40" cy="8" r="4" fill="#ff8fab" />
    <circle cx="52" cy="14" r="4" fill="#ff8fab" />
  </svg>
);

const Crab = () => (
  <svg viewBox="0 0 64 44" width="46" height="32" className="scuttle">
    <path d="M10 18 C2 14 2 4 10 4 C8 8 12 12 16 12 M54 18 C62 14 62 4 54 4 C56 8 52 12 48 12" stroke="#e53935" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M14 32 L4 40 M18 34 L12 42 M50 32 L60 40 M46 34 L52 42" stroke="#e53935" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="32" cy="28" rx="20" ry="13" fill="#ef5350" />
    <path d="M24 16 L24 10 M40 16 L40 10" stroke="#e53935" strokeWidth="2.5" />
    <circle cx="24" cy="9" r="3.5" fill="#fff" />
    <circle cx="40" cy="9" r="3.5" fill="#fff" />
    <circle cx="24" cy="9" r="1.7" fill="#123" />
    <circle cx="40" cy="9" r="1.7" fill="#123" />
    <path d="M27 31 q5 4 10 0" stroke="#7f1d1d" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </svg>
);

const Jelly = ({ glow = false }: { glow?: boolean }) => (
  <svg viewBox="0 0 44 60" width="36" height="50" className={`float${glow ? ' bio-glow' : ''}`}>
    <path d="M4 26 C4 10 40 10 40 26 Q34 30 28 26 Q22 30 16 26 Q10 30 4 26z" fill={glow ? '#7ee8fa' : '#c792ea'} opacity=".9" />
    <path d="M10 28 q-4 10 2 20 M18 29 q4 12 -2 24 M26 29 q-4 12 2 24 M34 28 q4 10 -2 20" stroke={glow ? '#5cd6ff' : '#b07fd8'} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <circle cx="17" cy="20" r="1.8" fill="#123" />
    <circle cx="27" cy="20" r="1.8" fill="#123" />
  </svg>
);

const Bubbles = () => (
  <svg viewBox="0 0 30 60" width="24" height="48" className="bubbles">
    <circle cx="15" cy="50" r="6" fill="none" stroke="#7fd0f2" strokeWidth="2" />
    <circle cx="8" cy="30" r="4" fill="none" stroke="#7fd0f2" strokeWidth="2" />
    <circle cx="20" cy="12" r="3" fill="none" stroke="#7fd0f2" strokeWidth="2" />
  </svg>
);

const TreasureChest = ({ open = false }: { open?: boolean }) => (
  <svg viewBox="0 0 110 88" width="94" height="75" className={`treasure-chest${open ? ' is-open' : ''}`}>
    {open && (
      <g className="chest-beacon">
        <path d="M22 44 L4 0 L106 0 L88 44 Z" fill="rgba(253, 224, 71, 0.24)" />
        <path d="M34 44 L24 0 L86 0 L76 44 Z" fill="rgba(254, 240, 138, 0.28)" />
      </g>
    )}
    {/* shadow on sand */}
    <ellipse cx="55" cy="81" rx="40" ry="5" fill="rgba(0, 0, 0, 0.22)" />
    {/* open lid tucked behind OR closed arched lid */}
    {open ? (
      <g>
        <path d="M17 42 C17 18 93 18 93 42 Z" fill="#7c4319" stroke="#f59e0b" strokeWidth="2.6" />
        <path d="M25 40 C25 24 85 24 85 40 Z" fill="#5c2f10" />
        {/* golden treasure pile */}
        <ellipse cx="55" cy="46" rx="30" ry="9" fill="#f59e0b" />
        <circle cx="38" cy="43" r="5" fill="#fde047" />
        <circle cx="48" cy="40" r="5.5" fill="#facc15" />
        <circle cx="59" cy="41" r="6" fill="#fef08a" />
        <circle cx="70" cy="43" r="5" fill="#facc15" />
        <circle cx="54" cy="36" r="4.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
        {/* floating sparkles */}
        <g className="chest-sparks" fill="#fef08a">
          <path d="M30 20 l1.8 4.2 4.2 1.8 -4.2 1.8 -1.8 4.2 -1.8 -4.2 -4.2 -1.8 4.2 -1.8 z" />
          <path d="M80 16 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4 z" />
          <circle cx="55" cy="14" r="2.2" />
        </g>
      </g>
    ) : (
      <g>
        <path d="M17 48 C17 24 93 24 93 48 Z" fill="#a85c24" stroke="#d98a1c" strokeWidth="2.6" />
        <path d="M34 30 V48 M76 30 V48" stroke="#f5b841" strokeWidth="3.2" />
      </g>
    )}
    {/* wooden chest body */}
    <rect x="17" y="46" width="76" height="33" rx="5" fill="#924e1e" stroke="#d98a1c" strokeWidth="2.6" />
    <path d="M19 57 H91 M19 68 H91" stroke="#6d3812" strokeWidth="1.6" opacity="0.65" />
    <rect x="31" y="46" width="5" height="33" fill="#f5b841" opacity="0.9" />
    <rect x="74" y="46" width="5" height="33" fill="#f5b841" opacity="0.9" />
    {/* gold clasp & keyhole */}
    <rect x="48" y="42" width="14" height="16" rx="3.5" fill="#fbbf24" stroke="#b45309" strokeWidth="1.6" />
    <circle cx="55" cy="49" r="2.2" fill="#451a03" />
    <path d="M55 50 L53.8 54.5 H56.2 Z" fill="#451a03" />
    {!open && <circle cx="55" cy="49" r="7" fill="rgba(253, 224, 71, 0.25)" className="chest-glint" />}
  </svg>
);

const DECOS: Record<string, () => ReactElement> = {
  fish: () => <Fish />,
  fish2: () => <Fish c1="#4fc3f7" c2="#b3e5fc" />,
  turtle: Turtle,
  puffer: Puffer,
  jelly: () => <Jelly />,
  glowjelly: () => <Jelly glow />,
  bubbles: Bubbles,
};

/** Subtle drifting underwater accents beside selected nodes (no stationary fish/turtles). */
export function NodeDecor({ theme, index, side }: { theme: PathTheme; index: number; side: 'left' | 'right' }) {
  const kind = theme.deco[index % theme.deco.length];
  if (!kind || !DECOS[kind]) return null;
  const Deco = DECOS[kind];
  return (
    <span className={`node-decor ${side} d-${kind}`} aria-hidden="true">
      <Deco />
    </span>
  );
}

/** Grounded biome-edge scenery for reef ledges and kelp forests (anchored firmly at the bottom/sides, never floating). */
export function BiomeEdge({ biome }: { biome: BiomeId }) {
  if (biome === 'reef') {
    return (
      <span className="biome-edge biome-reef" aria-hidden="true">
        <svg className="be-ledge left" viewBox="0 0 110 90" width="110" height="90">
          <path d="M0 90 V48 Q38 42 56 64 Q76 74 96 90 Z" fill="rgba(16, 26, 56, 0.55)" />
          <path d="M24 58 V40 M24 44 L14 32 M24 42 L34 30" stroke="#ff6f91" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="32" r="3.2" fill="#ff8fab" />
          <circle cx="34" cy="30" r="3.2" fill="#ff8fab" />
        </svg>
        <svg className="be-ledge right" viewBox="0 0 110 90" width="110" height="90">
          <path d="M110 90 V52 Q72 46 54 68 Q34 78 14 90 Z" fill="rgba(16, 26, 56, 0.55)" />
          <path d="M84 60 V42 M84 46 L74 34 M84 44 L95 33" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="74" cy="34" r="3" fill="#fcd34d" />
          <circle cx="95" cy="33" r="3" fill="#fcd34d" />
        </svg>
      </span>
    );
  }
  if (biome === 'kelp') {
    return (
      <span className="biome-edge biome-kelp" aria-hidden="true">
        <span className="be-kelp left"><Seaweed h={84} c1="#1ea874" c2="#158059" /></span>
        <span className="be-kelp right"><Seaweed h={76} c1="#2bb673" c2="#1e9e60" /></span>
      </span>
    );
  }
  if (biome === 'abyss') {
    return (
      <span className="biome-edge biome-abyss" aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </span>
    );
  }
  return null;
}

export const SURFACE_LOOK: Record<
  TimeOfDay,
  {
    skyTop: string;
    skyBottom: string;
    sun: string;
    halo: string;
    crest: string;
    shimmer: string;
    ray: string;
    waterTint: string;
    sunY: number;
    sunR: number;
  }
> = {
  morning: {
    skyTop: '#ff9a68',
    skyBottom: '#ffd6a5',
    sun: '#ffe08a',
    halo: 'rgba(255, 224, 138, 0.45)',
    crest: 'rgba(255, 244, 214, 0.78)',
    shimmer: 'rgba(255, 214, 140, 0.42)',
    ray: '#ffe2b8',
    waterTint: 'rgba(255, 184, 122, 0.24)',
    sunY: 31,
    sunR: 13,
  },
  day: {
    skyTop: '#6cc8f0',
    skyBottom: '#bfeafd',
    sun: '#fff3b0',
    halo: 'rgba(255, 243, 176, 0.46)',
    crest: 'rgba(255, 255, 255, 0.78)',
    shimmer: 'rgba(232, 251, 255, 0.36)',
    ray: '#e8fbff',
    waterTint: 'rgba(120, 206, 242, 0.22)',
    sunY: 17,
    sunR: 11,
  },
  evening: {
    skyTop: '#4e3578',
    skyBottom: '#f38a6b',
    sun: '#ffb673',
    halo: 'rgba(255, 168, 112, 0.55)',
    crest: 'rgba(255, 214, 176, 0.78)',
    shimmer: 'rgba(255, 152, 108, 0.46)',
    ray: '#ffc8a8',
    waterTint: 'rgba(176, 94, 148, 0.28)',
    sunY: 35,
    sunR: 14,
  },
  night: {
    skyTop: '#0b1230',
    skyBottom: '#1c2a5e',
    sun: '#fff6d8',
    halo: 'rgba(207, 227, 255, 0.36)',
    crest: 'rgba(186, 224, 255, 0.58)',
    shimmer: 'rgba(159, 243, 255, 0.26)',
    ray: '#cfe3ff',
    waterTint: 'rgba(20, 36, 84, 0.38)',
    sunY: 19,
    sunR: 10.5,
  },
};

export const NIGHT_STARS: [number, number, number][] = [
  [28, 11, 1.2],
  [66, 20, 0.95],
  [104, 9, 1.3],
  [136, 24, 1.0],
  [202, 13, 1.15],
  [154, 12, 0.85],
];

/**
 * Time-of-day ocean surface at the top of the first learning-path stage:
 * sky strip matching the Dashboard HeroScene (sunrise, day, sunset, night with moon & stars),
 * dual rolling wave layers, shimmering water crest, and descending underwater light rays.
 */
export function Waves({ tod, color: _color }: { tod?: TimeOfDay; color?: string }) {
  const uid = useId().replace(/:/g, '');
  const activeTod = tod ?? timeOfDay(new Date().getHours());
  const look = SURFACE_LOOK[activeTod];
  const skyGrad = `sw-sky-${uid}`;
  const maskGrad = `sw-mask-${uid}`;
  const tintGrad = `sw-tint-${uid}`;
  const moonMask = `sw-moon-${uid}`;
  const backWave =
    'M-200 39 Q-175 33 -150 39 T-100 39 T-50 39 T0 39 T50 39 T100 39 T150 39 T200 39 T250 39 T300 39 T350 39 T400 39 T450 39 T500 39 T550 39 T600 39';
  const frontWave =
    'M-200 41 Q-175 36 -150 41 T-100 41 T-50 41 T0 41 T50 41 T100 41 T150 41 T200 41 T250 41 T300 41 T350 41 T400 41 T450 41 T500 41 T550 41 T600 41';

  return (
    <div
      className={`scene-waves tod-${activeTod}`}
      style={{ '--sw-tint': look.waterTint } as CSSProperties}
      aria-hidden="true"
    >
      {/* 1. Sky backdrop strip */}
      <svg className="sw-sky" viewBox="0 0 400 54" preserveAspectRatio="none">
        <defs>
          <linearGradient id={skyGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={look.skyTop} />
            <stop offset="100%" stopColor={look.skyBottom} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="400" height="46" fill={`url(#${skyGrad})`} />
      </svg>

      {/* 2. Unstretched celestial layer (sun dips behind the waves at sunrise/sunset; crescent moon & stars at night) */}
      <svg className="sw-celestial" viewBox="0 0 220 46" preserveAspectRatio="xMaxYMin meet">
        {activeTod === 'night' ? (
          <>
            <defs>
              <mask id={moonMask}>
                <rect x="0" y="0" width="220" height="46" fill="#fff" />
                <circle cx="182" cy={look.sunY - 3.5} r={look.sunR * 0.86} fill="#000" />
              </mask>
            </defs>
            {NIGHT_STARS.map(([x, y, r], k) => (
              <circle
                key={k}
                cx={x}
                cy={y}
                r={r}
                fill="#dff6ff"
                className="sw-star"
                style={{ animationDelay: `${(k % 4) * 0.65}s` }}
              />
            ))}
            <circle cx="176" cy={look.sunY} r={look.sunR * 1.9} fill={look.halo} className="sw-sun-halo" />
            <circle cx="176" cy={look.sunY} r={look.sunR} fill={look.sun} mask={`url(#${moonMask})`} />
          </>
        ) : (
          <>
            {(activeTod === 'day' || activeTod === 'morning') && (
              <g className="sw-clouds" fill="#fff" opacity="0.32">
                <path d="M22 22c0-4 4-7 8-7 2-3 7-4 11-2 3-1 7 1 7 5 3 0 5 2 5 4H22z" />
                <path d="M98 16c0-3 3-5 6-5 2-2 5-3 8-1 2-1 5 1 5 3 2 0 4 1.5 4 3H98z" opacity="0.7" />
              </g>
            )}
            <circle cx="176" cy={look.sunY} r={look.sunR * 2.05} fill={look.halo} className="sw-sun-halo" />
            <circle cx="176" cy={look.sunY} r={look.sunR} fill={look.sun} className="sw-sun" />
          </>
        )}
      </svg>

      {/* 3. Rolling wave horizon, surface shimmer & descending underwater light rays */}
      <svg className="sw-water" viewBox="0 0 400 185" preserveAspectRatio="none">
        <defs>
          <linearGradient id={maskGrad} x1="0" y1="36" x2="0" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--scene-water-top)" stopOpacity="1" />
            <stop offset="42%" stopColor="var(--scene-water-top)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--scene-water-top)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={tintGrad} x1="0" y1="38" x2="0" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={look.waterTint} />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>

        {/* Back rolling translucent wave */}
        <g className="sw-wave-back">
          <path d={`${backWave} V52 H-200 Z`} fill={look.shimmer} />
        </g>

        {/* Foreground ocean body wave mask fading seamlessly into .path-unit.scene */}
        <g className="sw-wave-front">
          <path d={`${frontWave} V70 H-200 Z`} fill={`url(#${maskGrad})`} />
          <path d={`${frontWave} V112 H-200 Z`} fill={`url(#${tintGrad})`} />
          <path d={frontWave} fill="none" stroke={look.crest} strokeWidth="1.6" />
        </g>

        {/* Sun/moon glints dancing right under the crest */}
        <g className="sw-glints" fill={look.crest}>
          <rect x="298" y="45" width="44" height="2" rx="1" opacity="0.55" />
          <rect x="312" y="50" width="26" height="1.6" rx="0.8" opacity="0.38" />
          <rect x="78" y="46" width="28" height="1.5" rx="0.8" opacity="0.25" />
        </g>

        {/* Soft light shafts descending into the water */}
        <g className="sw-rays" fill={look.ray}>
          <path d="M120 40 L164 40 L122 185 L68 185 Z" opacity="0.11" />
          <path d="M225 40 L262 40 L248 185 L196 185 Z" opacity="0.09" />
          <path d="M312 40 L344 40 L368 185 L312 185 Z" opacity="0.08" />
        </g>
      </svg>
    </div>
  );
}

/** Layered golden sand dunes at the very bottom of the final stage. */
export function SandFloor({ completed = false }: { completed?: boolean }) {
  return (
    <svg className={`scene-sand${completed ? ' is-reward' : ''}`} viewBox="0 0 400 72" preserveAspectRatio="none" aria-hidden="true">
      {/* Back soft sand dune */}
      <path d="M0 30 Q80 14 175 28 T340 22 T400 26 V72 H0 Z" fill="var(--sand-back, #e6d19a)" opacity="0.72" />
      {/* Front rolling dune */}
      <path d="M0 40 Q65 24 140 36 T290 30 T400 38 V72 H0 Z" fill="var(--sand, #f3e3b5)" />
      {/* Warm sand highlight ripples */}
      <path d="M32 50 Q85 44 135 50 M220 46 Q275 40 330 48" stroke="rgba(255,255,255,0.22)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="58" cy="56" r="3.2" fill="var(--pebble, #e2cd8f)" />
      <circle cx="144" cy="60" r="2.4" fill="var(--pebble, #e2cd8f)" />
      <circle cx="268" cy="58" r="3.6" fill="var(--pebble, #e2cd8f)" />
      <circle cx="348" cy="54" r="2.8" fill="var(--pebble, #e2cd8f)" />
    </svg>
  );
}

/** Dotted curve from the previous node (dx pixels to the side) down to this node. */
export function PathLink({ dx, height = 58, done = false, fill = false }: { dx: number; height?: number; done?: boolean; fill?: boolean }) {
  const w = Math.abs(dx) + 20;
  const x0 = dx < 0 ? 10 : w - 10; // previous node
  const x1 = dx < 0 ? w - 10 : 10; // this node
  const cls = `path-link ${done ? 'done' : ''} ${fill ? 'filling' : ''}`;
  const d = dx === 0 ? `M10 0 V${height}` : `M${x0} 0 C${x0} ${height * 0.55} ${x1} ${height * 0.45} ${x1} ${height}`;
  if (dx === 0) {
    return (
      <svg className={cls} width="20" height={height} style={{ left: 'calc(50% - 10px)', top: -(height - 14) }} aria-hidden="true">
        <path d={d} />
        {fill && <path className="path-link-fill" pathLength={100} d={d} />}
      </svg>
    );
  }
  return (
    <svg
      className={cls}
      width={w}
      height={height}
      style={{ left: dx < 0 ? `calc(50% - ${w - 10}px)` : `calc(50% - 10px)`, top: -(height - 14) }}
      aria-hidden="true"
    >
      <path d={d} />
      {fill && <path className="path-link-fill" pathLength={100} d={d} />}
    </svg>
  );
}

/**
 * Rewarding seafloor sanctuary firmly rooted in the sand at the end of the path:
 * lush swaying seaweed, pink reef coral, starfish, crab, pearl shell, and a treasure chest
 * that opens with golden light & coins once the whole path is completed.
 */
export function FloorDecor({ completed = false }: { completed?: boolean }) {
  return (
    <span className={`floor-decor${completed ? ' is-reward' : ''}`} aria-hidden="true">
      <span className="fd fd-weed1">
        <Seaweed h={74} />
      </span>
      <span className="fd fd-star">
        <Starfish />
      </span>
      <span className="fd fd-shell">
        <Shell pearl={completed} />
      </span>
      <span className="fd fd-chest">
        <TreasureChest open={completed} />
      </span>
      <span className="fd fd-crab">
        <Crab />
      </span>
      <span className="fd fd-weed2">
        <Seaweed h={62} c1="#1ea874" c2="#158059" />
      </span>
      <span className="fd fd-coral">
        <Coral />
      </span>
    </span>
  );
}

/** Calm ocean swimmers (one gliding fish per stage, plus optional gentle sea turtle). */
const SWIMMERS: { kind: 'fish' | 'turtle'; top: string; dur: number; delay: number; size: number }[] = [
  { kind: 'fish', top: '24%', dur: 36, delay: -6, size: 0.88 },
  { kind: 'turtle', top: '62%', dur: 44, delay: -22, size: 1 },
];
export function SwimmingFish({ seed = 0, showTurtle = seed === 0 }: { seed?: number; showTurtle?: boolean }) {
  const warmFish = seed % 2 === 1;
  const swimmers = showTurtle ? SWIMMERS : SWIMMERS.filter((s) => s.kind !== 'turtle');
  return (
    <span className="swimmers" aria-hidden="true">
      {swimmers.map((f, i) => (
        <span
          key={i}
          className={`swimmer${f.kind === 'turtle' ? ' is-turtle' : ''}`}
          style={{
            top: f.top,
            animationDuration: `${f.dur + (seed % 3) * 4}s`,
            animationDelay: `${f.delay - seed * 5}s`,
          }}
        >
          <span className="swimmer-body" style={{ animationDuration: `${f.dur + (seed % 3) * 4}s`, animationDelay: `${f.delay - seed * 5}s` }}>
            <span className="swimmer-bob" style={{ transform: `scale(${f.size})` }}>
              {f.kind === 'turtle' ? (
                <Turtle />
              ) : (
                <Fish c1={warmFish ? '#ff9f43' : '#4fc3f7'} c2={warmFish ? '#ffd166' : '#b3e5fc'} />
              )}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}
