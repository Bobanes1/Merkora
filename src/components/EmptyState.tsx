import type { ReactNode } from 'react';
import { useStore } from '../lib/store';
import { Mascot } from './Mascot';

/**
 * Calm, unified empty-state card used across Library, Planner, Tools & Decks.
 * Shows Pip in playful mode when `pip` is enabled, otherwise a subtle icon.
 */
export function EmptyState({
  icon,
  title,
  text,
  action,
  pip,
}: {
  icon?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
  pip?: boolean;
}) {
  const playful = useStore((s) => s.data.settings.experienceMode !== 'calm' && s.data.settings.animations !== false);

  return (
    <div className="mk-empty-state">
      {pip && playful ? (
        <div className="mk-empty-icon mk-empty-pip" aria-hidden="true">
          <Mascot who="pip" mood="wave" size={64} />
        </div>
      ) : icon ? (
        <div className="mk-empty-icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h3 className="mk-empty-title">{title}</h3>
      {text && <p className="mk-empty-text muted">{text}</p>}
      {action && <div className="mk-empty-action">{action}</div>}
    </div>
  );
}

const LINE_WIDTHS = ['68%', '100%', '84%', '92%', '60%', '88%', '76%', '95%'];

/** Quiet shimmer loading placeholder replacing plain text loading lines. */
export function PanelSkeleton({
  lines = 3,
  label = 'Wird geladen',
}: {
  lines?: number;
  label?: string;
}) {
  const count = Math.max(1, Math.min(8, Math.round(lines)));
  return (
    <div className="mk-panel-skel" role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`mk-skel-line${i === 0 ? ' is-head' : ''}`}
          style={{ width: LINE_WIDTHS[i % LINE_WIDTHS.length] }}
          aria-hidden="true"
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
