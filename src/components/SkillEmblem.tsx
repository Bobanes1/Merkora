import type { CSSProperties } from 'react';
import { SKILL_EMBLEM_LIST, type SkillEmblemId, type SkillEmblemMeta } from '../lib/skillIcons';

function EmblemGlyph({ id }: { id: SkillEmblemId }) {
  switch (id) {
    case 'python':
      return (
        <>
          <path d="m8 9-3.5 3L8 15" />
          <path d="m16 9 3.5 3L16 15" />
          <path d="m13.5 7-3 10" />
        </>
      );
    case 'java':
      return (
        <>
          <path d="M5.5 11.5h10v4a4.5 4.5 0 0 1-4.5 4.5h-1a4.5 4.5 0 0 1-4.5-4.5z" />
          <path d="M15.5 12.5h1.8a2 2 0 0 1 0 4h-1.8" />
          <path d="M8.5 5c0 1.4 1.5 1.8 1.5 3.3M12 4.5c0 1.4 1.5 1.8 1.5 3.3" />
        </>
      );
    case 'javascript':
      return (
        <>
          <rect x="4" y="4.5" width="16" height="15" rx="2.5" />
          <text
            x="12.5"
            y="15.8"
            textAnchor="middle"
            fontSize="8.8"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            fontFamily="system-ui, sans-serif"
          >
            JS
          </text>
        </>
      );
    case 'database':
      return (
        <>
          <rect x="4" y="4.5" width="7.2" height="6.2" rx="1.2" />
          <path d="M4 7.3h7.2" />
          <rect x="12.8" y="13.3" width="7.2" height="6.2" rx="1.2" />
          <path d="M12.8 16.1H20" />
          <path d="M11.2 7.6h3.2a1.8 1.8 0 0 1 1.8 1.8v3.9" />
          <circle cx="16.2" cy="11.2" r="1.2" fill="currentColor" stroke="none" />
        </>
      );
    case 'linux':
      return (
        <>
          <rect x="3.8" y="5" width="16.4" height="14" rx="2.4" />
          <path d="m7.5 10 3 2.5-3 2.5" />
          <path d="M12.5 15h4" />
        </>
      );
    case 'algorithms':
      return (
        <>
          <circle cx="12" cy="5.8" r="2" />
          <circle cx="6.2" cy="12" r="2" />
          <circle cx="17.8" cy="12" r="2" />
          <circle cx="9.2" cy="18.2" r="1.8" />
          <circle cx="14.8" cy="18.2" r="1.8" />
          <path d="m10.5 7.2-2.9 3.2M13.5 7.2l2.9 3.2M7.2 13.8l1.2 2.7M16.8 13.8l-1.2 2.7M8.2 12h7.6" />
        </>
      );
    case 'calculus':
      return (
        <>
          <path d="M10.8 5.2c-1.8 0-2.5 1.3-2.9 3.6l-1.1 6.4c-.4 2.3-1.1 3.6-2.9 3.6" />
          <path d="M12.2 17.8c1.4-4.2 3.1-8.5 7.3-9.3" />
          <path d="M12.2 17.8h7.5" />
          <path d="M15.8 12.2v5.6" strokeDasharray="2 2" />
        </>
      );
    case 'excel':
      return (
        <>
          <rect x="4" y="4.8" width="16" height="14.4" rx="2" />
          <path d="M4 9.5h16M9.5 4.8v14.4M14.8 9.5v9.7M4 14.3h16" />
        </>
      );
    case 'astronomy':
      return (
        <>
          <circle cx="12" cy="12" r="4.6" />
          <ellipse cx="12" cy="12" rx="9" ry="3" transform="rotate(-24 12 12)" />
          <circle cx="6" cy="6.2" r="1" fill="currentColor" stroke="none" />
          <circle cx="18.6" cy="17.4" r="0.9" fill="currentColor" stroke="none" />
        </>
      );
    case 'logic':
      return (
        <>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="M9 4v3M15 4v3M9 17v3M15 17v3M4 9h3M4 15h3M17 9h3M17 15h3" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </>
      );
    case 'stats':
      return (
        <>
          <path d="M3.5 18.5h17" />
          <path d="M4.5 16.5c2.2 0 3.2-10 7.5-10s5.3 10 7.5 10" />
          <path d="M12 6.5v12" strokeDasharray="2 2" />
        </>
      );
    case 'finance':
      return (
        <>
          <path d="M4 17.5h16" />
          <path d="m5 14 4.5-4.5 3.5 3 6-6.5" />
          <path d="M15 6h4v4" />
        </>
      );
    case 'physics':
      return (
        <>
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(30 12 12)" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(-30 12 12)" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </>
      );
    case 'chemistry':
      return (
        <>
          <path d="M9.5 4.5h5" />
          <path d="M10.5 4.5v5L5.8 17.2A1.8 1.8 0 0 0 7.4 19.5h9.2a1.8 1.8 0 0 0 1.6-2.3L13.5 9.5v-5" />
          <path d="M8 15h8" />
        </>
      );
    case 'biology':
      return (
        <>
          <path d="M7 4.5c0 4 10 3.5 10 7.5s-10 3.5-10 7.5" />
          <path d="M17 4.5c0 4-10 3.5-10 7.5s10 3.5 10 7.5" />
          <path d="M8.5 7.5h7M8.5 16.5h7" />
        </>
      );
    case 'sql':
      return (
        <>
          <ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" />
          <path d="M5.5 6.5v5.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6.5" />
          <path d="M5.5 12v5.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V12" />
        </>
      );
    case 'learning':
      return (
        <>
          <path d="M9 17.5h6M10 20h4" />
          <path d="M12 4.5a5.5 5.5 0 0 0-3.3 9.9c.7.5 1.1 1.2 1.2 2.1h4.2c.1-.9.5-1.6 1.2-2.1A5.5 5.5 0 0 0 12 4.5z" />
        </>
      );
    case 'network':
      return (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <ellipse cx="12" cy="12" rx="3.2" ry="7.5" />
          <path d="M4.8 12h14.4" />
        </>
      );
    case 'history':
      return (
        <>
          <path d="m4.5 8 7.5-3.5L19.5 8z" />
          <path d="M6.5 10.5v6.5M10.2 10.5v6.5M13.8 10.5v6.5M17.5 10.5v6.5" />
          <path d="M4.5 19h15" />
        </>
      );
    case 'ww1':
      return (
        <>
          <path d="M12 4.2 18.5 6.8v5.2c0 4.2-2.8 6.8-6.5 8-3.7-1.2-6.5-3.8-6.5-8V6.8z" />
          <path d="M8.5 11.5h7M12 8v7" />
        </>
      );
    case 'ww2':
      return (
        <>
          <path d="M12 4.2c1.8 2 2.8 3.6 2.8 5.2a2.8 2.8 0 0 1-5.6 0c0-1.6 1-3.2 2.8-5.2z" />
          <path d="M8.5 12.8h7l-1.1 3.2h-4.8z" />
          <path d="M10.4 16v3.8h3.2V16M8.5 19.8h7" />
        </>
      );
    case 'coldwar':
      return (
        <>
          <path d="M12 4.2v15.6" />
          <path d="M4.5 8.5h5M4.5 15.5h5M14.5 8.5h5M14.5 15.5h5" />
          <path d="M6.5 12h3M14.5 12h3" />
          <circle cx="6.2" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17.8" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      );
    case 'antiquity':
      return (
        <>
          <path d="M6.5 6.5h11M7.5 9h9" />
          <path d="M6.5 6.5a1.5 1.5 0 0 0 0 3M17.5 6.5a1.5 1.5 0 0 1 0 3" />
          <path d="M9.2 9v8.5M12 9v8.5M14.8 9v8.5" />
          <path d="M6.5 17.5h11M5.5 19.5h13" />
        </>
      );
    case 'frenchrev':
      return (
        <>
          <circle cx="12" cy="11.5" r="3.4" />
          <path d="M12 4.5v2M12 16.5v2M5 11.5h2M17 11.5h2M7.1 6.6l1.4 1.4M15.5 15l1.4 1.4M16.9 6.6l-1.4 1.4M8.5 15l-1.4 1.4" />
          <path d="M9.8 18.2 8.5 20.5M14.2 18.2l1.3 2.3" />
        </>
      );
    case 'music':
      return (
        <>
          <path d="M9.5 16.5V6.8l8.5-1.8v9.5" />
          <circle cx="7.5" cy="16.5" r="2.3" />
          <circle cx="16" cy="14.7" r="2.3" />
        </>
      );
    case 'law':
      return (
        <>
          <path d="M12 4.5v15M8 19.5h8M6 8h12" />
          <path d="m6 8-2.2 4.8a2.5 2.5 0 0 0 4.4 0z" />
          <path d="m18 8-2.2 4.8a2.5 2.5 0 0 0 4.4 0z" />
        </>
      );
    case 'medicine':
      return (
        <>
          <path d="M12 19.2s-6.8-4.2-6.8-9.1a4 4 0 0 1 6.8-2.6 4 4 0 0 1 6.8 2.6c0 4.9-6.8 9.1-6.8 9.1z" />
          <path d="M12 9.5v4.4M9.8 11.7h4.4" />
        </>
      );
    case 'ai':
      return (
        <>
          <circle cx="6.5" cy="8" r="1.8" />
          <circle cx="6.5" cy="16" r="1.8" />
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="17.5" cy="7.5" r="1.8" />
          <circle cx="17.5" cy="16.5" r="1.8" />
          <path d="M8.1 9 10.2 10.8M8.1 15l2.1-1.8M13.8 10.6l2.1-2M13.8 13.4l2.1 2" />
        </>
      );
    case 'electronics':
      return (
        <>
          <path d="M3.5 12h3.2l1.4-3.5 2.4 7 2.4-7 2.4 7 1.5-3.5h3.7" />
          <circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
          <path d="M12 4.5v2.2M12 17.3v2.2" />
        </>
      );
    case 'math':
      return <path d="M17.5 6H7.2l5.3 6-5.3 6h10.3" />;
    case 'language':
      return (
        <>
          <path d="M5 6.5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" />
          <path d="M17 10.5h2a2 2 0 0 1 2 2v4.5l-3-2h-1" />
        </>
      );
    case 'spanish':
    case 'french':
    case 'english':
    case 'italian': {
      const code = id === 'spanish' ? 'ES' : id === 'french' ? 'FR' : id === 'english' ? 'EN' : 'IT';
      return (
        <>
          <path d="M4.5 6.5h15a2 2 0 0 1 2 2v6.5a2 2 0 0 1-2 2H10l-4.5 3V17H4.5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2z" />
          <text
            x="12"
            y="13.8"
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            fontFamily="system-ui, sans-serif"
          >
            {code}
          </text>
        </>
      );
    }
    case 'piano':
      return (
        <>
          <rect x="4" y="6" width="16" height="12" rx="1.8" />
          <path d="M9.33 12.5V18M14.67 12.5V18" />
          <rect x="8.03" y="6" width="2.6" height="6.8" rx="0.5" fill="currentColor" stroke="none" />
          <rect x="13.37" y="6" width="2.6" height="6.8" rx="0.5" fill="currentColor" stroke="none" />
        </>
      );
    case 'geo':
      return (
        <>
          <circle cx="12" cy="10" r="5.5" />
          <path d="M9.2 6.8c.8 1.2.4 2.4-.6 3.1.9.6 1.5 1.8.8 3.2" />
          <path d="M14.8 6.4c-.6 1-.3 2.1.7 2.6.6.3 1 .9.8 1.8" />
          <path d="M7.2 14.6a7 7 0 0 0 9.6 0" />
          <path d="M12 16.8V20M8.5 20h7" />
        </>
      );
    case 'psychology':
      return (
        <>
          <path d="M12 5.5v13" />
          <path d="M12 6.2a3 3 0 0 0-5.4 1.6 2.8 2.8 0 0 0-1.6 4.4 2.9 2.9 0 0 0 2 4.8 2.7 2.7 0 0 0 5 .8" />
          <path d="M12 6.2a3 3 0 0 1 5.4 1.6 2.8 2.8 0 0 1 1.6 4.4 2.9 2.9 0 0 1-2 4.8 2.7 2.7 0 0 1-5 .8" />
          <path d="M8.5 10.5c1 .4 1.8 0 2.2-.8M15.5 10.5c-1 .4-1.8 0-2.2-.8" />
        </>
      );
    case 'clinical':
      return (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M5.8 12.2h3.1l1.6-3.4 2.4 6.4 1.7-3h3.6" />
        </>
      );
    case 'positive':
      return (
        <>
          <path d="M4.5 16.5h15" />
          <path d="M7.5 16.5a4.5 4.5 0 0 1 9 0" />
          <path d="M12 5.2v2.6M6.8 8.3l1.8 1.8M17.2 8.3l-1.8 1.8M4.5 13h2M17.5 13h2" />
        </>
      );
    case 'cognitive':
      return (
        <>
          <path d="M12 4.5 5 17.5h14z" />
          <path d="M3.5 12.2 8.5 11" />
          <path d="M15.5 11l5-1.6M16.2 12.6l4.3.6M17 14.3l3.5 2" />
        </>
      );
    case 'social':
      return (
        <>
          <circle cx="8.2" cy="9.2" r="2.4" />
          <circle cx="15.8" cy="9.2" r="2.4" />
          <path d="M4.2 17.8a4 4 0 0 1 8 0" />
          <path d="M11.8 17.8a4 4 0 0 1 8 0" />
        </>
      );
    case 'micro':
      return (
        <>
          <path d="M4.5 5.5v13.5h15" />
          <path d="M7 7.5 17.5 16.5" />
          <path d="M7 16.5 17.5 7.5" />
          <circle cx="12.25" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </>
      );
    case 'accounting':
      return (
        <>
          <rect x="4.5" y="5" width="15" height="14" rx="2" />
          <path d="M4.5 9.2h15M12 9.2V19" />
          <path d="M7 12.5h2.5M7 15.5h2.5M14.5 12.5H17M14.5 15.5H17" />
        </>
      );
    case 'design':
      return (
        <>
          <path d="m12 4.5 5.5 7.5L14 19.5h-4L6.5 12z" />
          <path d="M12 4.5V12" />
          <circle cx="12" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
        </>
      );
    case 'business':
      return (
        <>
          <rect x="4.5" y="8" width="15" height="10.5" rx="2" />
          <path d="M9 8V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2" />
          <path d="M4.5 12.5h15" />
        </>
      );
    case 'philosophy':
      return (
        <>
          <path d="M4.5 6.5h5.8a2.2 2.2 0 0 1 1.7.8 2.2 2.2 0 0 1 1.7-.8h5.8v11.5h-5.8a2.2 2.2 0 0 0-1.7.9 2.2 2.2 0 0 0-1.7-.9H4.5z" />
          <path d="M12 7.3v11.6" />
        </>
      );
    case 'engineering':
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.7 6.7l1.4 1.4M15.9 15.9l1.4 1.4M17.3 6.7l-1.4 1.4M8.1 15.9l-1.4 1.4" />
        </>
      );
    case 'compass':
    default:
      return (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <polygon points="15.2 8.8 13.4 13.4 8.8 15.2 10.6 10.6" fill="currentColor" stroke="none" />
        </>
      );
  }
}

/** Rounded-squircle vector emblem giving every Skill a unique color & icon identity. */
export function SkillEmblem({
  emblem,
  size = 44,
  className = '',
}: {
  emblem: SkillEmblemMeta;
  size?: number;
  className?: string;
}) {
  const iconPx = Math.round(size * 0.56);
  const style = {
    width: size,
    height: size,
    borderRadius: Math.round(size * 0.28),
    background: `linear-gradient(145deg, ${emblem.bgFrom}, ${emblem.bgTo})`,
    ['--emblem-color' as string]: emblem.color,
  } as CSSProperties;

  return (
    <span className={`sk-emblem ${className}`.trim()} style={style} aria-hidden="true">
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <EmblemGlyph id={emblem.id} />
      </svg>
    </span>
  );
}

/** Compact circular progress indicator showing % inside SkillTile. */
export function SkillProgressRing({
  pct,
  color,
  size = 38,
}: {
  pct: number;
  color: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const r = 15;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  return (
    <span className="sk-ring" style={{ width: size, height: size }} aria-label={`${clamped} Prozent abgeschlossen`}>
      <svg width={size} height={size} viewBox="0 0 38 38" aria-hidden="true">
        <circle className="sk-ring-track" cx="19" cy="19" r={r} />
        <circle
          className="sk-ring-fill"
          cx="19"
          cy="19"
          r={r}
          stroke={color}
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="sk-ring-pct">{clamped}%</span>
    </span>
  );
}

/** Clean picker grid to let learners customize a Skill's emblem on demand. */
export function SkillEmblemPicker({
  value,
  onSelect,
}: {
  value: SkillEmblemId;
  onSelect: (id: SkillEmblemId) => void;
}) {
  return (
    <div className="sk-emblem-picker-grid" role="radiogroup" aria-label="Skill-Symbol wählen">
      {SKILL_EMBLEM_LIST.map((em) => {
        const active = em.id === value;
        return (
          <button
            key={em.id}
            type="button"
            role="radio"
            aria-checked={active}
            className={`sk-emblem-pick-btn${active ? ' on' : ''}`}
            onClick={() => onSelect(em.id)}
          >
            <SkillEmblem emblem={em} size={36} />
            <span>{em.label}</span>
          </button>
        );
      })}
    </div>
  );
}
