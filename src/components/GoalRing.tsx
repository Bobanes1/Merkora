import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n';
import { normalizeExperienceMode } from '../lib/learnerProfile';
import { useStore } from '../lib/store';
import { useCountUp } from '../lib/useCountUp';
import { dayKey } from '../lib/util';
import { Confetti } from './Mascot';

/**
 * The daily goal as a concentric 2- or 3-ring chart: outer = cards, middle = minutes, inner = skills (only when user has skills).
 * It fills up animated, shines per completed ring, glows when all active goals are reached, and celebrates once a day.
 */
export function GoalRing({
  cards,
  cardGoal,
  minutes,
  minuteGoal,
  skills = 0,
  skillGoal = 6,
  compact = false,
  hero = false,
}: {
  cards: number;
  cardGoal: number;
  minutes: number;
  minuteGoal: number;
  skills?: number;
  skillGoal?: number;
  compact?: boolean;
  hero?: boolean;
}) {
  const { l } = useT();
  const hasSkills = useStore((s) => (s.data.skills?.length ?? 0) > 0);
  const experienceMode = useStore((s) => normalizeExperienceMode(s.data.settings.experienceMode));
  const animations = useStore((s) => s.data.settings.animations);
  const showSkills = hasSkills || skills > 0;
  const pc = Math.min(1, cards / Math.max(1, cardGoal));
  const pm = Math.min(1, minutes / Math.max(1, minuteGoal));
  const ps = Math.min(1, skills / Math.max(1, skillGoal));
  const totalPct = showSkills ? Math.round(((pc + pm + ps) / 3) * 100) : Math.round(((pc + pm) / 2) * 100);
  const shownPct = useCountUp(totalPct, 420);
  const anyFull = showSkills ? pc >= 1 || pm >= 1 || ps >= 1 : pc >= 1 || pm >= 1;
  const minText = minutes > 0 && minutes < 1 ? '< 1' : String(Math.round(minutes));
  const done = showSkills ? pc >= 1 && pm >= 1 && ps >= 1 : pc >= 1 && pm >= 1;
  // start empty, then fill (the transition makes it grow)
  const [shown, setShown] = useState({ c: 0, m: 0, s: 0 });
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown({ c: pc, m: pm, s: ps }));
    return () => cancelAnimationFrame(t);
  }, [pc, pm, ps]);
  // confetti once a day when all active goals are reached
  const [party, setParty] = useState(false);
  useEffect(() => {
    if (!done || experienceMode === 'calm' || animations === false) return;
    const key = 'merkora.goalParty';
    try {
      if (localStorage.getItem(key) === dayKey(Date.now())) return;
      localStorage.setItem(key, dayKey(Date.now()));
    } catch {
      return;
    }
    setParty(true);
  }, [done, experienceMode, animations]);
  const size = hero ? 112 : compact ? 124 : 168;
  const R1 = 80;
  const R2 = 66;
  const R3 = 52;
  const c1 = 2 * Math.PI * R1;
  const c2 = 2 * Math.PI * R2;
  const c3 = 2 * Math.PI * R3;
  const ariaSummary = showSkills
    ? `Tagesziel: ${cards} von ${cardGoal} Karten, ${minText} von ${minuteGoal} Minuten, ${skills} von ${skillGoal} Skill-Aufgaben`
    : `Tagesziel: ${cards} von ${cardGoal} Karten, ${minText} von ${minuteGoal} Minuten`;
  return (
    <div className={`goal-ring ${done ? 'done' : ''} ${anyFull ? 'has-full' : ''} ${compact ? 'compact' : ''} ${hero ? 'in-hero' : ''}`}>
      {party && experienceMode === 'playful' && animations !== false && <Confetti count={60} />}
      <svg
        viewBox="0 0 180 180"
        width={size}
        height={size}
        role="img"
        aria-label={ariaSummary}
      >
        <defs>
          <linearGradient id="gr-cards" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--chart-6)" />
            <stop offset="1" stopColor="var(--chart-1)" />
          </linearGradient>
          <linearGradient id="gr-min" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f2b84b" />
            <stop offset="1" stopColor="var(--chart-4)" />
          </linearGradient>
          <linearGradient id="gr-skills" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a78bfa" />
            <stop offset="1" stopColor="var(--chart-3)" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" r={R1} className="gr-track" strokeWidth="10" />
        <circle cx="90" cy="90" r={R2} className="gr-track" strokeWidth="10" />
        {showSkills && <circle cx="90" cy="90" r={R3} className="gr-track" strokeWidth="10" />}
        <circle
          cx="90"
          cy="90"
          r={R1}
          fill="none"
          stroke="url(#gr-cards)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${c1 * shown.c} ${c1}`}
          transform="rotate(-90 90 90)"
          className={`gr-arc${pc >= 1 ? ' is-full' : ''}`}
          style={pc >= 1 ? undefined : { animation: 'none' }}
          opacity={shown.c > 0 ? 1 : 0}
        />
        <circle
          cx="90"
          cy="90"
          r={R2}
          fill="none"
          stroke="url(#gr-min)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${c2 * shown.m} ${c2}`}
          transform="rotate(-90 90 90)"
          className={`gr-arc${pm >= 1 ? ' is-full' : ''}`}
          style={pm >= 1 ? undefined : { animation: 'none' }}
          opacity={shown.m > 0 ? 1 : 0}
        />
        {showSkills && (
          <circle
            cx="90"
            cy="90"
            r={R3}
            fill="none"
            stroke="url(#gr-skills)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${c3 * shown.s} ${c3}`}
            transform="rotate(-90 90 90)"
            className={`gr-arc${ps >= 1 ? ' is-full' : ''}`}
            style={ps >= 1 ? undefined : { animation: 'none' }}
            opacity={shown.s > 0 ? 1 : 0}
          />
        )}
        <text x="90" y="86" textAnchor="middle" className="gr-big">
          {shownPct}%
        </text>
        <text x="90" y="106" textAnchor="middle" className="gr-small">
          {done ? l('geschafft!', 'done!', 'fait !') : l('Tagesziel', 'Daily goal', 'Objectif')}
        </text>
      </svg>
      <div className="gr-legend">
        <span>
          <i className="gr-dot cards" /> <b>{cards}</b>/{cardGoal} {l('Karten', 'cards', 'cartes')}
        </span>
        <span>
          <i className="gr-dot min" /> <b>{minText}</b>/{minuteGoal} {l('Min.', 'min', 'min')}
        </span>
        {showSkills && (
          <span>
            <i className="gr-dot skills" /> <b>{skills}</b>/{skillGoal} {l('Skills', 'skills', 'skills')}
          </span>
        )}
      </div>
    </div>
  );
}
