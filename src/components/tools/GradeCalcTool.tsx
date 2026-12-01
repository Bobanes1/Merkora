import { useEffect, useState } from 'react';
import {
  calcWeightedAverage,
  fmtGrade,
  GRADE_SYSTEM_META,
  isPassing,
  neededGradeForTarget,
  type GradeItem,
  type GradeSystem,
} from '../../lib/grades';
import { useStore } from '../../lib/store';
import { IconPlus, IconTrash } from '../Icons';

const STORE_KEY = 'merkora.grades.v1';

type StoredGrades = { system: GradeSystem; items: GradeItem[] };

function loadGrades(): StoredGrades {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as StoredGrades | null;
    if (raw && (raw.system === 'ch' || raw.system === 'de') && Array.isArray(raw.items)) return raw;
  } catch {
    /* default below */
  }
  return {
    system: 'ch',
    items: [
      { id: 'g1', name: 'Modul 1', grade: 5.0, weight: 6 },
      { id: 'g2', name: 'Modul 2', grade: 4.5, weight: 4 },
    ],
  };
}

/** CH (1–6) & DE (1.0–5.0) Weighted Grade & ECTS Target Calculator – 100% offline. */
export function GradeCalcTool() {
  const courses = useStore((s) => s.data.courses);
  const [state, setState] = useState<StoredGrades>(loadGrades);
  const [nextWeight, setNextWeight] = useState(6);
  const [target, setTarget] = useState(() => GRADE_SYSTEM_META[state.system].defaultTarget);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const meta = GRADE_SYSTEM_META[state.system];
  const { average, totalWeight } = calcWeightedAverage(state.items);
  const targetRes = neededGradeForTarget(state.items, nextWeight, target, state.system);

  const switchSystem = (sys: GradeSystem) => {
    setState((cur) => ({ ...cur, system: sys }));
    setTarget(GRADE_SYSTEM_META[sys].defaultTarget);
  };

  const addRow = (name = '') => {
    const defGrade = state.system === 'ch' ? 5.0 : 2.0;
    setState((cur) => ({
      ...cur,
      items: [
        ...cur.items,
        { id: `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, name: name || `Prüfung ${cur.items.length + 1}`, grade: defGrade, weight: 5 },
      ],
    }));
  };

  const updateRow = (id: string, patch: Partial<GradeItem>) => {
    setState((cur) => ({
      ...cur,
      items: cur.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };

  const removeRow = (id: string) => {
    setState((cur) => ({ ...cur, items: cur.items.filter((it) => it.id !== id) }));
  };

  const importCourses = () => {
    const existingNames = new Set(state.items.map((i) => i.name.toLowerCase()));
    const fresh = courses
      .filter((c) => !existingNames.has(c.name.toLowerCase()))
      .slice(0, 8)
      .map((c, idx) => ({
        id: `gc_${c.id}_${idx}`,
        name: c.name,
        grade: state.system === 'ch' ? 5.0 : 2.0,
        weight: 5,
      }));
    if (!fresh.length) return;
    setState((cur) => ({ ...cur, items: [...cur.items, ...fresh] }));
  };

  return (
    <section className="panel grade-tool">
      <div className="panel-head">
        <div>
          <h2>Noten- &amp; ECTS-Rechner</h2>
          <p className="muted small">
            Gewichteter Schnitt nach ECTS oder Faktor – inklusive „Was brauche ich in der nächsten Prüfung?“-Zielrechner.
          </p>
        </div>
        <div className="seg compact" role="tablist" aria-label="Notensystem">
          <button type="button" role="tab" aria-selected={state.system === 'ch'} className={state.system === 'ch' ? 'on' : ''} onClick={() => switchSystem('ch')}>
            Schweiz (1–6)
          </button>
          <button type="button" role="tab" aria-selected={state.system === 'de'} className={state.system === 'de' ? 'on' : ''} onClick={() => switchSystem('de')}>
            Deutschland (1–5)
          </button>
        </div>
      </div>

      <div className="grade-studio">
        <div className="grade-list-col">
          <div className="grade-list-head">
            <span>Modul / Fach</span>
            <span>Note</span>
            <span>ECTS / Gewicht</span>
            <span />
          </div>

          <div className="grade-rows">
            {state.items.map((it) => (
              <div key={it.id} className="grade-row">
                <input
                  className="input sm"
                  value={it.name}
                  placeholder="Modulname …"
                  aria-label="Modulname"
                  onChange={(e) => updateRow(it.id, { name: e.target.value })}
                />
                <input
                  type="number"
                  className="input sm mono"
                  min={meta.min}
                  max={meta.max}
                  step={meta.step}
                  value={it.grade}
                  aria-label={`Note für ${it.name}`}
                  onChange={(e) => updateRow(it.id, { grade: Number(e.target.value) })}
                />
                <input
                  type="number"
                  className="input sm mono"
                  min={0.5}
                  max={60}
                  step={0.5}
                  value={it.weight}
                  aria-label={`Gewichtung für ${it.name}`}
                  onChange={(e) => updateRow(it.id, { weight: Math.max(0.5, Number(e.target.value) || 1) })}
                />
                <button type="button" className="icon-btn sm" aria-label={`${it.name} entfernen`} onClick={() => removeRow(it.id)}>
                  <IconTrash size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="btn primary sm" onClick={() => addRow()}>
              <IconPlus size={14} /> Modul hinzufügen
            </button>
            {courses.length > 0 && (
              <button type="button" className="btn outline sm" onClick={importCourses}>
                Kurse aus Bibliothek übernehmen
              </button>
            )}
          </div>
        </div>

        <aside className="grade-side">
          <div className="grade-hero-card">
            <small className="muted">Aktueller gewichteter Schnitt</small>
            <div className="grade-hero-num">
              <b>{average !== null ? fmtGrade(average) : '–'}</b>
              {average !== null && (
                <span className={`badge ${isPassing(average, state.system) ? 'ok' : 'bad'}`}>
                  {isPassing(average, state.system) ? 'Bestanden' : 'Unter Grenze'}
                </span>
              )}
            </div>
            <small className="muted">
              {state.items.length} {state.items.length === 1 ? 'Modul' : 'Module'} · {totalWeight} ECTS / Gewicht
            </small>
          </div>

          <div className="grade-target-card">
            <div className="pomo-card-kicker">Was brauche ich in der nächsten Prüfung?</div>
            <label className="grade-slider-row">
              <span>Wunsch-Schnitt: <b>{fmtGrade(target)}</b></span>
              <input
                type="range"
                min={meta.min}
                max={meta.max}
                step={meta.step}
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </label>
            <label className="grade-weight-row">
              <span className="muted small">ECTS / Gewicht der nächsten Prüfung</span>
              <input
                type="number"
                className="input sm mono"
                min={0.5}
                max={60}
                step={0.5}
                value={nextWeight}
                onChange={(e) => setNextWeight(Math.max(0.5, Number(e.target.value) || 1))}
              />
            </label>

            {targetRes && (
              <div className={`grade-target-out ${targetRes.status}`}>
                {targetRes.status === 'guaranteed' && (
                  <>
                    <b>Schon sicher erreicht!</b>
                    <small>Selbst mit der Minimalnote ({fmtGrade(meta.higherIsBetter ? meta.min : meta.max)}) bleibt dein Schnitt im Ziel.</small>
                  </>
                )}
                {targetRes.status === 'reachable' && (
                  <>
                    <b>Benötigte Note: {fmtGrade(targetRes.needed)}</b>
                    <small>Damit erreichst du genau deinen Wunsch-Schnitt von {fmtGrade(target)}.</small>
                  </>
                )}
                {targetRes.status === 'impossible' && (
                  <>
                    <b>Rechnerisch {fmtGrade(targetRes.needed)} nötig</b>
                    <small>Liegt außerhalb der Skala ({meta.min}–{meta.max}) – passe Ziel oder Gewicht an.</small>
                  </>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
