import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { CASE_DOMAIN_META, getCaseById } from '../lib/caseSim';
import { getMissionById, MISSION_KIND_META } from '../lib/labMissions';
import type { Rating } from '../lib/srs';
import type { CardAction } from '../lib/store';

const LazyRunner = lazy(() => import('./LabMissionRunner').then((m) => ({ default: m.LabMissionRunner })));

type Props = {
  action?: CardAction;
  onRecommendRating: (r: Rating) => void;
};

export function ActionCardEmbed({ action, onRecommendRating }: Props) {
  if (!action) return null;

  if (action.type === 'mission') {
    const spec = getMissionById(action.missionId);
    if (!spec) return null;
    const meta = MISSION_KIND_META[spec.kind];
    return (
      <div className="action-card-shell" onClick={(e) => e.stopPropagation()}>
        <div className="action-card-banner">
          <span className="action-card-tag">Action-Card · {meta.label}</span>
          <small className="muted">Löse die Praxis-Aufgabe direkt hier für FSRS-Bewertung</small>
        </div>
        <Suspense fallback={<div className="small muted">Lade Praxis-Labor…</div>}>
          <LazyRunner
            spec={spec}
            compact
            onSolved={(attempts, usedHint) => {
              const rec: Rating = attempts <= 1 && !usedHint ? 4 : attempts <= 2 ? 3 : 2;
              onRecommendRating(rec);
            }}
          />
        </Suspense>
      </div>
    );
  }

  const cSpec = getCaseById(action.caseId);
  if (!cSpec) return null;
  const cMeta = CASE_DOMAIN_META[cSpec.domain];
  return (
    <div className="action-card-shell case-link" onClick={(e) => e.stopPropagation()}>
      <div className="action-card-banner">
        <span className="action-card-tag">{cMeta.label} · Fall-Action-Card</span>
        <Link to={`/tools?tab=cases&c=${cSpec.id}`} className="btn outline sm">
          Fall im Studio lösen →
        </Link>
      </div>
      <div className="small">
        <b>{cSpec.title}</b>
      </div>
    </div>
  );
}
