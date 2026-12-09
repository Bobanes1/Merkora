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
    case 'english': {
      const code = id === 'spanish' ? 'ES' : id === 'french' ? 'FR' : 'EN';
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
