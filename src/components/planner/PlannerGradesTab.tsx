import { useMemo, useState } from 'react';
import { DEFAULT_STORED_GRADES, effectiveModuleGrade, fmtGrade, resolveGradeMeta } from '../../lib/grades';
import { simulateWhatIfAverage, syncCoursesToGradeItems } from '../../lib/planner';
import { setGrades, useData } from '../../lib/store';
import { notify } from '../../lib/undo';
import { IconRefresh, IconTarget } from '../Icons';
import { GradeCalcTool } from '../tools/GradeCalcTool';

export function PlannerGradesTab() {
  const data = useData();
  const stored = data.grades ?? DEFAULT_STORED_GRADES;
  const meta = useMemo(() => resolveGradeMeta(stored.mode, stored.customScale), [stored.mode, stored.customScale]);
  const rounding = stored.rounding ?? 'exact';

  const [overrides, setOverrides] = useState<Record<string, number>>({});

  const pendingItems = useMemo(
    () => stored.items.filter((it) => effectiveModuleGrade(it, rounding) === null && it.weight > 0),
    [stored.items, rounding],
  );

  const sim = useMemo(
    () => simulateWhatIfAverage(stored.items, overrides, meta, rounding),
    [stored.items, overrides, meta, rounding],
  );

  const syncableCount = useMemo(
    () =>
      data.courses.filter(
        (c) =>
          !c.archived &&
          ((typeof c.ects === 'number' && c.ects > 0) ||
            data.exams.some((e) => e.courseIds?.includes(c.id) && typeof e.grade === 'number')),
      ).length,
    [data.courses, data.exams],
  );

  const handleSyncCourses = () => {
    const merged = syncCoursesToGradeItems(data.courses, data.exams, stored.items);
    const diff = merged.length - stored.items.length;
    setGrades({ ...stored, items: merged });
    notify(diff > 0 ? `${diff} Kurs(e) in Notenrechner übernommen` : 'Module & ECTS abgeglichen');
  };

  const deltaPositive =
    sim.delta !== null && (meta.higherIsBetter ? sim.delta >= 0 : sim.delta <= 0);

  return (
    <div className="pl-grades">
      <section className="panel pl-sim-panel">
        <div className="panel-head">
          <div>
            <h2>
              <IconTarget size={16} /> Was-wäre-wenn-Notensimulator &amp; Kurs-Abgleich
            </h2>
            <p className="muted small">
              Teste Hypothesen für noch offene Prüfungen und Module, ohne deine echten Noten zu verändern.
            </p>
          </div>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            {Object.keys(overrides).length > 0 && (
              <button type="button" className="btn ghost sm" onClick={() => setOverrides({})}>
                Simulation zurücksetzen
              </button>
            )}
            <button
              type="button"
              className="btn outline sm"
              disabled={syncableCount === 0}
              onClick={handleSyncCourses}
              title="Aktive Kurse mit ECTS oder Prüfungsnoten in den Notenrechner übernehmen"
            >
              <IconRefresh size={13} /> Kurse &amp; ECTS übernehmen ({syncableCount})
            </button>
          </div>
        </div>

        <div className="pl-sim-summary">
          <div className="pl-sim-stat">
            <span className="small muted">Aktueller Schnitt</span>
            <b>{sim.currentAvg !== null ? fmtGrade(sim.currentAvg) : '—'}</b>
          </div>
          <div className="pl-sim-stat">
            <span className="small muted">Simulierter Schnitt</span>
            <b>{sim.simulatedAvg !== null ? fmtGrade(sim.simulatedAvg) : '—'}</b>
            {sim.delta !== null && sim.countSimulated > 0 && (
              <span className={`pl-delta ${deltaPositive ? 'good' : 'warn'}`}>
                {sim.delta >= 0 ? `+${sim.delta.toFixed(2)}` : sim.delta.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {pendingItems.length > 0 ? (
          <div className="pl-sim-list">
            {pendingItems.map((it) => {
              const val = overrides[it.id] ?? meta.defaultTarget;
              const active = typeof overrides[it.id] === 'number';
              return (
                <div key={it.id} className="pl-sim-row">
                  <div className="pl-sim-name">
                    <b>{it.name}</b>
                    <small className="muted">{it.weight} Gewichtung{it.semester ? ` · ${it.semester}` : ''}</small>
                  </div>
                  <input
                    type="range"
                    min={meta.min}
                    max={meta.max}
                    step={meta.step}
                    value={val}
                    aria-label={`Hypothetische Note für ${it.name}`}
                    onChange={(e) => setOverrides((prev) => ({ ...prev, [it.id]: Number(e.target.value) }))}
                  />
                  <span className={`pill mono${active ? ' on' : ''}`}>
                    {active ? fmtGrade(val) : 'Offen'}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            Füge unten oder über „Kurse &amp; ECTS übernehmen“ noch unbenotete Module hinzu, um ihren Einfluss auf deinen Schnitt zu simulieren.
          </p>
        )}
      </section>

      <GradeCalcTool />
    </div>
  );
}
