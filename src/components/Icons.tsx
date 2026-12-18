import type { ReactNode, SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 18): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});
const mk = (d: ReactNode) => ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} aria-hidden="true">
    {d}
  </svg>
);

export const IconHome = mk(
  <>
    <path className="ico-home-walls" d="M3 11v8a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-8" />
    <path className="ico-home-roof" d="M3 11 12 4l9 7" />
    <path className="ico-home-door" d="M9 20v-6h6v6" />
  </>,
);
export const IconLibrary = mk(
  <>
    <rect className="ico-lib-b1" x="3" y="4" width="5" height="16" rx="1" />
    <rect className="ico-lib-b2" x="10" y="4" width="5" height="16" rx="1" />
    <path className="ico-lib-tilt" d="m17 5 3.5 14.5" />
    <g className="ico-lib-open">
      <path className="ico-lib-left" d="M12 6.5c-1.8-1.3-4.8-1.7-8.2-1.3v13c3.4-.4 6.4 0 8.2 1.3" />
      <path className="ico-lib-right" d="M12 6.5c1.8-1.3 4.8-1.7 8.2-1.3v13c-3.4-.4-6.4 0-8.2 1.3" />
      <path className="ico-lib-spine" d="M12 6.5v13" />
    </g>
  </>,
);
export const IconSettings = mk(
  <g className="ico-gear">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </g>,
);
export const IconCards = mk(
  <>
    <path className="ico-cards-back" d="M7 3h11a3 3 0 0 1 3 3v11" />
    <rect className="ico-cards-front" x="3" y="6" width="14" height="14" rx="2" />
  </>,
);
export const IconPlanner = mk(
  <>
    <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
    <path className="ico-plan-top" d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    <rect className="ico-plan-b1" x="6.5" y="12" width="4.5" height="3" rx="0.8" />
    <rect className="ico-plan-b2" x="13" y="14.5" width="4.5" height="3.5" rx="0.8" />
  </>,
);
/** Practice tasks: a pencil over lines. */
export const IconPractice = mk(
  <>
    <path className="ico-pen-line" d="M4 20h6" />
    <path className="ico-pen-body" d="M14.5 4.5l5 5L9 20H4v-5z" />
  </>,
);
export const IconPlay = mk(<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none" />);
export const IconPause = mk(
  <>
    <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
    <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
  </>,
);
export const IconChart = mk(
  <>
    <path className="ico-chart-axis" d="M22 20H2" />
    <path className="ico-chart-b1" d="M4 20V10" />
    <path className="ico-chart-b2" d="M10 20V4" />
    <path className="ico-chart-b3" d="M16 20v-7" />
  </>,
);
export const IconDoc = mk(
  <>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path className="ico-doc-l1" d="M9 13h6" />
    <path className="ico-doc-l2" d="M9 17h6" />
  </>,
);
export const IconQuiz = mk(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" />
  </>,
);
export const IconHeadphones = mk(
  <>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4" height="6" rx="1.5" />
    <rect x="17" y="14" width="4" height="6" rx="1.5" />
  </>,
);
export const IconNote = mk(
  <>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z" />
  </>,
);
export const IconSparkle = mk(
  <>
    <path className="ico-sparkle-main" d="M12 3 13.8 9.2 20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z" />
    <path className="ico-sparkle-mini" d="M19 3v4M21 5h-4" />
  </>,
);
export const IconChat = mk(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />);
export const IconPlus = mk(<path d="M12 5v14M5 12h14" />);
export const IconSearch = mk(
  <g className="ico-search">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </g>,
);
export const IconTrash = mk(<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />);
export const IconEdit = mk(
  <>
    <path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6" />
    <path d="M18.5 2.5a2.1 2.1 0 1 1 3 3L12 15l-4 1 1-4z" />
  </>,
);
export const IconMindmap = mk(
  <>
    <rect x="8.5" y="9.5" width="7" height="5" rx="1.5" />
    <path d="M8.5 12H6M15.5 12H18M6 6.5h-2M6 17.5H4M18 6.5h2M18 17.5h2M6 6.5v11M18 6.5v11" />
  </>,
);
export const IconSpeaker = mk(
  <>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </>,
);
export const IconSpeakerOff = mk(
  <>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </>,
);
export const IconChevron = mk(<path d="m9 6 6 6-6 6" />);
export const IconChevronDown = mk(<path d="m6 9 6 6 6-6" />);
export const IconClose = mk(<path d="M6 6l12 12M18 6 6 18" />);
export const IconMenu = mk(<path d="M4 6h16M4 12h16M4 18h16" />);
export const IconUpload = mk(<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />);
export const IconKey = mk(
  <>
    <circle cx="8" cy="15" r="4" />
    <path d="m11 12 9-9M17 6l3 3M14 9l2 2" />
  </>,
);
export const IconEye = mk(
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);
export const IconEyeOff = mk(
  <>
    <path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
    <path d="M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </>,
);
export const IconFlame = mk(<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4-10-2.5 2-3 4-3 6-1-1-2-2-2-4-2.5 2-5 5-5 8a7 7 0 0 0 7 7z" />);
export const IconCheck = mk(<path d="m5 12 5 5 9-10" />);
export const IconFolder = mk(<path className="ico-folder" d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />);
export const IconRefresh = mk(<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />);
export const IconShuffle = mk(<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />);
export const IconDownload = mk(<path d="M12 4v12M7 11l5 5 5-5M4 20h16" />);
export const IconStop = mk(<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" />);
export const IconSend = mk(<path d="M4 12 20 4l-6 16-3-7z" />);
export const IconBell = mk(<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4" />);
export const IconHeart = mk(
  <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8 3.3 4 7 4c2.2 0 3.8 1.2 5 3 1.2-1.8 2.8-3 5-3 3.7 0 6.1 4 4.6 7.8C19.5 16.4 12 21 12 21z" fill="currentColor" stroke="none" />,
);
export const IconStarLine = mk(<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />);
export const IconStar =mk(<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor" stroke="none" />);
export const IconLock = mk(
  <>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </>,
);
export const IconTrophy = mk(<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6v4H9z" />);
export const IconGift = mk(
  <>
    <rect x="3" y="9" width="18" height="12" rx="2" />
    <path d="M3 13h18M12 9v12M12 9c-1.5-3-5-4-5-1.5S10 9 12 9zm0 0c1.5-3 5-4 5-1.5S14 9 12 9z" />
  </>,
);
export const IconPath = mk(<path d="M6 20c0-4 12-4 12-8s-12-4-12-8M6 4h.01M18 12h.01M6 20h.01" />);
export const IconTarget = mk(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </>,
);
export const IconAnki = mk(
  <>
    <rect x="4" y="3" width="13" height="17" rx="2" />
    <path d="M8 21h10a2 2 0 0 0 2-2V7M8 8h5M8 12h5" />
  </>,
);

export const IconOpenAI = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="#404040" strokeWidth="1.7">
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <rect key={r} x="9.2" y="3.2" width="5.6" height="10" rx="2.8" transform={`rotate(${r} 12 12)`} />
      ))}
    </g>
  </svg>
);
export const IconClaude = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <g stroke="#d97757" strokeWidth="2.2" strokeLinecap="round">
      {[0, 30, 60, 90, 120, 150].map((r) => (
        <line key={r} x1="12" y1="3" x2="12" y2="21" transform={`rotate(${r} 12 12)`} />
      ))}
    </g>
  </svg>
);

export const IconCalendar = mk(
  <>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </>,
);
export const IconTag = mk(
  <>
    <path d="M3 12V4h8l9 9-8 8z" />
    <circle cx="7.5" cy="8.5" r="1.3" />
  </>,
);
export const IconMoon = mk(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />);
export const IconSun = mk(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </>,
);
export const IconImage = mk(
  <>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m4 18 5.5-5.5 4 4 2.5-2.5 4.5 4.5" />
  </>,
);
/** Two tiles joined: the matching game. */
export const IconMatch = mk(
  <>
    <rect x="3" y="4" width="7" height="7" rx="1.5" />
    <rect x="14" y="13" width="7" height="7" rx="1.5" />
    <path d="M10 7.5h2.5a1.5 1.5 0 0 1 1.5 1.5v4" />
  </>,
);
export const IconGrid = mk(
  <>
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </>,
);
export const IconList = mk(<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />);
export const IconCopy = mk(
  <>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </>,
);
export const IconTools = mk(
  <>
    <path className="ico-wrench" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </>,
);
export const IconTimer = mk(
  <>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 1.5M9.5 3h5M12 3v2" />
  </>,
);
export const IconChecklist = mk(
  <>
    <path d="M10 6h10M10 12h10M10 18h10" />
    <path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17" />
  </>,
);
export const IconPopout = mk(
  <>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
  </>,
);
export const IconMinus = mk(<path d="M5 12h14" />);

/* small line icons for the to-do list (same style as the rest, no emoji) */
export const IconClock = mk(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </>,
);
export const IconRepeat = mk(<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" />);
export const IconFlag = mk(<path d="M5 21V4M5 4h11l-2 4 2 4H5" />);
export const IconHash = mk(<path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16" />);
export const IconArrowUp = mk(<path d="M12 19V5M6 11l6-6 6 6" />);
export const IconArrowDown = mk(<path d="M12 5v14M6 13l6 6 6-6" />);
export const IconGrip = mk(
  <>
    <circle cx="9" cy="6" r="1.2" />
    <circle cx="15" cy="6" r="1.2" />
    <circle cx="9" cy="12" r="1.2" />
    <circle cx="15" cy="12" r="1.2" />
    <circle cx="9" cy="18" r="1.2" />
    <circle cx="15" cy="18" r="1.2" />
  </>,
);
export const IconMusic = mk(
  <>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="17.5" cy="16" r="2.5" />
  </>,
);
export const IconCode = mk(<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />);
export const IconMore = mk(
  <>
    <circle cx="5" cy="12" r="1.6" />
    <circle cx="12" cy="12" r="1.6" />
    <circle cx="19" cy="12" r="1.6" />
  </>,
);
export const IconSkip = mk(<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z" />);
export const IconSidebar = mk(
  <>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path className="ico-sb-divider" d="M9 4v16" />
  </>,
);
export const IconBulb = mk(<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3z" />);
export const IconHelp = mk(
  <>
    <circle cx="12" cy="12" r="9" />
    <g className="ico-help-mark">
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6V14" />
      <path d="M12 17h.01" />
    </g>
  </>,
);
export const IconTrend = mk(
  <>
    <polyline points="3 17 9 11 13 15 21 7" />
    <polyline points="15 7 21 7 21 13" />
  </>,
);
export const IconMic = mk(
  <>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
  </>,
);
export const IconPalette = mk(
  <>
    <path className="ico-pal-plate" d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-2 3-5A9 9 0 0 0 12 3z" />
    <circle className="ico-pal-d1" cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
    <circle className="ico-pal-d2" cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
    <circle className="ico-pal-d3" cx="15" cy="8" r="1" fill="currentColor" stroke="none" />
  </>,
);
export const IconGlobe = mk(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </>,
);
export function IconShield({ size = 16, ...p }: P) {
  return (
    <svg {...base(size)} {...p} aria-hidden="true">
      <path d="M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3z" />
    </svg>
  );
}
