import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getExtraMissions } from '../../lib/contentPacks';
import {
  LAB_MISSIONS,
  loadSolvedMissionIds,
  MISSION_KIND_META,
  type MissionDifficulty,
  type MissionKind,
} from '../../lib/labMissions';
import { useInstalledPacks } from '../../lib/packHooks';
import { LabMissionRunner } from '../LabMissionRunner';
import { IconCheck, IconSparkle } from '../Icons';

const DIFF_LABELS: Record<'all' | MissionDifficulty, string> = {
  all: 'Alle Stufen',
  basis: 'Basis',
  mittel: 'Mittel',
  profi: 'Profi',
};

export function MissionsTool() {
  const [params, setParams] = useSearchParams();
  const installedPacks = useInstalledPacks();
  const allMissions = useMemo(() => [...LAB_MISSIONS, ...getExtraMissions(installedPacks)], [installedPacks]);
  const [kindFilter, setKindFilter] = useState<'all' | MissionKind>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | MissionDifficulty>('all');
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set(loadSolvedMissionIds()));

  const initialMissionId = params.get('m');
  const [activeId, setActiveId] = useState<string | null>(() =>
    initialMissionId && allMissions.some((m) => m.id === initialMissionId) ? initialMissionId : null,
  );

  useEffect(() => {
    const m = params.get('m');
    if (m && allMissions.some((x) => x.id === m)) {
      setActiveId(m);
    } else {
      setActiveId(null);
    }
  }, [params, allMissions]);

  const activeSpec = useMemo(() => (activeId ? allMissions.find((m) => m.id === activeId) : undefined), [activeId, allMissions]);

  const filtered = useMemo(() => {
    return allMissions.filter((m) => {
      if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
      if (diffFilter !== 'all' && m.difficulty !== diffFilter) return false;
      return true;
    });
  }, [allMissions, kindFilter, diffFilter]);

  const openMission = (id: string) => {
    setActiveId(id);
    const next = new URLSearchParams(params);
    next.set('m', id);
    if (next.toString() === params.toString()) return;
    setParams(next);
  };

  const closeMission = () => {
    setActiveId(null);
    const next = new URLSearchParams(params);
    next.delete('m');
    if (next.toString() === params.toString()) return;
    setParams(next);
  };

  const handleSolved = () => {
    setSolvedIds(new Set(loadSolvedMissionIds()));
  };

  const solvedCount = solvedIds.size;
  const pct = Math.round((solvedCount / allMissions.length) * 100);

  if (activeSpec) {
    const idx = allMissions.findIndex((m) => m.id === activeSpec.id);
    const nextMission = allMissions[(idx + 1) % allMissions.length];
    return (
      <div className="missions-wrap">
        <div className="missions-top-bar">
          <button type="button" className="btn outline sm" onClick={closeMission}>
            ← Alle {allMissions.length} Missionen
          </button>
          <span className="small muted">
            Fortschritt: <b>{solvedCount} / {allMissions.length}</b> gelöst
          </span>
          {nextMission && (
            <button type="button" className="btn outline sm" onClick={() => openMission(nextMission.id)}>
              Nächste Mission →
            </button>
          )}
        </div>
        <LabMissionRunner spec={activeSpec} onSolved={handleSolved} />
      </div>
    );
  }

  return (
    <div className="missions-wrap">
      <section className="missions-hero">
        <div className="min0">
          <div className="missions-kicker">
            <IconSparkle size={14} /> Praxis-Labore · 100 % Offline
          </div>
          <h2>Handeln statt nur auswendig lernen</h2>
          <p className="muted">
            Repariere Netzwerke, triff physikalische Zielwerte, titriere Lösungen, prüfe Logik-Gatter,
            erkunde 3D-Strukturen und spiele Akkorde – direkt mit Live-Auswertung und XP.
          </p>
        </div>
        <div className="missions-progress-box">
          <div className="missions-prog-num">
            <b>{solvedCount}</b><span>/ {allMissions.length}</span>
          </div>
          <small className="muted">Missionen gelöst ({pct} %)</small>
          <div className="missions-prog-track" aria-hidden="true">
            <div className="missions-prog-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </section>

      <div className="missions-filters">
        <div className="missions-filter-pills" role="tablist" aria-label="Labor-Bereich">
          <button
            type="button"
            className={`mr-filter-pill ${kindFilter === 'all' ? 'on' : ''}`}
            onClick={() => setKindFilter('all')}
          >
            Alle ({allMissions.length})
          </button>
          {(Object.keys(MISSION_KIND_META) as MissionKind[]).map((k) => (
            <button
              key={k}
              type="button"
              className={`mr-filter-pill ${kindFilter === k ? 'on' : ''}`}
              style={{ '--mf-c': MISSION_KIND_META[k].colorVar } as CSSProperties}
              onClick={() => setKindFilter(k)}
            >
              {MISSION_KIND_META[k].label}
            </button>
          ))}
        </div>

        <div className="seg compact" role="group" aria-label="Schwierigkeit">
          {(['all', 'basis', 'mittel', 'profi'] as const).map((d) => (
            <button key={d} type="button" className={diffFilter === d ? 'on' : ''} onClick={() => setDiffFilter(d)}>
              {DIFF_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      <div className="missions-grid">
        {filtered.map((m) => {
          const meta = MISSION_KIND_META[m.kind];
          const done = solvedIds.has(m.id);
          return (
            <button
              key={m.id}
              type="button"
              className={`mission-card ${done ? 'done' : ''}`}
              style={{ '--mc-c': meta.colorVar } as CSSProperties}
              onClick={() => openMission(m.id)}
            >
              <div className="mission-card-top">
                <span className="mission-card-kind">{meta.label}</span>
                <span className="mission-card-diff">{m.difficulty}</span>
                {done && (
                  <span className="mission-card-done" aria-label="Gelöst">
                    <IconCheck size={12} /> Gelöst
                  </span>
                )}
              </div>
              <b>{m.title}</b>
              <small className="muted">{m.brief}</small>
              <div className="mission-card-foot">
                <span>+25 XP</span>
                <span className="mission-card-go">Starten →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default MissionsTool;
