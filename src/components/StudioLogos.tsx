import { useId } from 'react';

type LogoProps = {
  size?: number;
  className?: string;
};

/**
 * Clavea Studio brand mark:
 * Deep cyan-to-indigo studio squircle featuring a crisp piano keybed silhouette
 * crowned by an acoustic harmonic waveform arc & glowing studio pulse dot.
 */
export function ClaveaLogo({ size = 32, className = '' }: LogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `cl-bg-${uid}`;
  const glowId = `cl-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className || undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="52%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <radialGradient id={glowId} cx="35%" cy="28%" r="65%">
          <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${bgId})`} />
      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${glowId})`} />
      <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="11.4" stroke="rgba(255,255,255,0.26)" strokeWidth="1.2" />

      {/* Piano keybed silhouette along lower studio stage */}
      <g>
        <rect x="9" y="26.5" width="9" height="13.5" rx="2.6" fill="#f8fafc" fillOpacity="0.96" />
        <rect x="19.5" y="26.5" width="9" height="13.5" rx="2.6" fill="#e2e8f0" fillOpacity="0.96" />
        <rect x="30" y="26.5" width="9" height="13.5" rx="2.6" fill="#f8fafc" fillOpacity="0.96" />
        <rect x="15.8" y="26" width="5.4" height="8.5" rx="1.6" fill="#0f172a" />
        <rect x="26.8" y="26" width="5.4" height="8.5" rx="1.6" fill="#0f172a" />
      </g>

      {/* Luminous acoustic waveform & harmonic note crown */}
      <path
        d="M9.5 18.8C12.5 18.8 13.8 11.8 17.2 11.8C20.6 11.8 21.8 21.2 25.2 21.2C28.4 21.2 29.8 13.2 33.4 13.2C35.8 13.2 37.1 16.5 38.8 16.8"
        stroke="#ecfeff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="38.5" cy="11.5" r="2.7" fill="#67e8f9" stroke="#ffffff" strokeWidth="1" />
    </svg>
  );
}

/**
 * Sketchcraft Studio brand mark:
 * Warm amber-to-terracotta studio squircle with subtle perspective guides,
 * a diagonal precision artist stylus/nib, and an expressive gesture S-stroke.
 */
export function SketchcraftLogo({ size = 32, className = '' }: LogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `sc-bg-${uid}`;
  const nibId = `sc-nib-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className || undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="54%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#7c2d12" />
        </linearGradient>
        <linearGradient id={nibId} x1="20" y1="10" x2="38" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${bgId})`} />
      <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="11.4" stroke="rgba(255,255,255,0.26)" strokeWidth="1.2" />

      {/* Subtle perspective vanishing grid guides */}
      <path
        d="M8 38L23 23M16 40L24 24M8 29L22 23"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Expressive flowing gesture stroke */}
      <path
        d="M9.5 34.5C12.5 29.5 16.5 37 21.5 32.5C24.4 29.8 24 26.8 22.8 25.4"
        stroke="#fffbeb"
        strokeWidth="2.9"
        strokeLinecap="round"
      />

      {/* Precision artist stylus / nib angled top-right to canvas */}
      <g transform="rotate(42 27 20)">
        <rect x="23" y="6" width="8" height="19" rx="3.4" fill={`url(#${nibId})`} />
        <rect x="23" y="10.5" width="8" height="2.4" fill="#0f172a" fillOpacity="0.28" />
        <path d="M23.5 24.5L27 32.5L30.5 24.5Z" fill="#1e293b" />
        <circle cx="27" cy="21" r="1.2" fill="#ea580c" />
      </g>
    </svg>
  );
}

/**
 * Keyflow Studio brand mark:
 * Deep emerald-to-teal squircle featuring a sculpted mechanical keycap with homing bar
 * and clean luminous typing velocity trails.
 */
export function KeyflowLogo({ size = 32, className = '' }: LogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `kf-bg-${uid}`;
  const capId = `kf-cap-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className || undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="55%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id={capId} x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d1fae5" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${bgId})`} />
      <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="11.4" stroke="rgba(255,255,255,0.26)" strokeWidth="1.2" />

      {/* Velocity speed streaks */}
      <path
        d="M8.5 14H18M7 20H13M8.5 34.5H16"
        stroke="rgba(167, 243, 208, 0.55)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Sculpted center mechanical keycap */}
      <rect x="13" y="13" width="24" height="23" rx="6" fill="#022c22" fillOpacity="0.42" />
      <rect x="12" y="11" width="24" height="22" rx="5.5" fill={`url(#${capId})`} />
      <path
        d="M19 19.5V16.8C19 16.3 19.4 16 19.9 16H27.8M24 16V24.5"
        stroke="#065f46"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Tactile homing bar (like F / J keys) */}
      <rect x="19" y="27.2" width="10" height="2.2" rx="1.1" fill="#10b981" />
      <circle cx="38" cy="11.5" r="2.6" fill="#a7f3d0" />
    </svg>
  );
}

/**
 * ChessLab brand mark:
 * Royal violet-to-indigo squircle with subtle board squares and a crisp Staunton Knight silhouette.
 */
export function ChesslabLogo({ size = 32, className = '' }: LogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ch-bg-${uid}`;
  const knightId = `ch-kn-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className || undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="55%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id={knightId} x1="16" y1="10" x2="34" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${bgId})`} />
      <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="11.4" stroke="rgba(255,255,255,0.26)" strokeWidth="1.2" />

      {/* Subtle corner chess grid */}
      <rect x="7.5" y="7.5" width="7.5" height="7.5" rx="1.6" fill="rgba(255,255,255,0.14)" />
      <rect x="33" y="7.5" width="7.5" height="7.5" rx="1.6" fill="rgba(255,255,255,0.1)" />
      <rect x="7.5" y="33" width="7.5" height="7.5" rx="1.6" fill="rgba(255,255,255,0.1)" />

      {/* Staunton Knight */}
      <path
        d="M16 37.5H33.5V34.2L30.8 32.5C32.2 26.8 31.8 18.8 26.2 14.2L27.4 10.4L22.6 12.6L19.4 10.6L19.8 14.5C15.5 16.5 12.6 20.6 12.5 23.6C12.4 25.4 13.8 26.2 15.6 26.1C18.2 25.9 20.4 24.4 22 23.5C21.6 26.8 19.6 29.5 17.5 32.5L15 34.2V37.5Z"
        fill={`url(#${knightId})`}
        stroke="#312e81"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="20.4" cy="18.2" r="1.35" fill="#4f46e5" />
      <rect x="14.5" y="38.2" width="20.5" height="2.4" rx="1.2" fill="#fcd34d" />
    </svg>
  );
}
