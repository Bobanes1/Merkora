import { useEffect, useState } from 'react';
import {
  calcPlusPoints,
  calcWeightedAverage,
  effectiveModuleGrade,
  fmtGrade,
  fmtSigned,
  GRADE_SYSTEM_META,
  isPassing,
  neededGradeForTarget,
  neededSubGradeForTarget,
  systemOfMode,
  type GradeItem,
  type GradeMode,
  type SubGrade,
} from '../../lib/grades';
import { useStore } from '../../lib/store';
import { IconChevronDown, IconPlus, IconTrash } from '../Icons';

const STORE_KEY = 'merkora.grades.v2';
const LEGACY_KEY = 'merkora.grades.v1';

type StoredGrades = {
  mode: GradeMode;
  doublePenalty: boolean;
  items: GradeItem[];
};

function isOldDefaultDummy(items: GradeItem[]): boolean {
  return (
    items.length === 2 &&
    items[0]?.id === 'g1' &&
    items[0]?.name === 'Modul 1' &&
    items[1]?.id === 'g2' &&
    items[1]?.name === 'Modul 2'
  );
}

function loadGrades(): StoredGrades {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as StoredGrades | null;
    if (raw && (raw.mode === 'ch-gym' || raw.mode === 'ch-uni' || raw.mode === 'de') && Array.isArray(raw.items)) {
      return { mode: raw.mode, doublePenalty: raw.doublePenalty !== false, items: raw.items };
    }
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null') as { system?: 'ch' | 'de'; items?: GradeItem[] } | null;
    if (legacy && Array.isArray(legacy.items) && !isOldDefaultDummy(legacy.items)) {
      return {
        mode: legacy.system === 'de' ? 'de' : 'ch-uni',
        doublePenalty: true,
        items: legacy.items.map((it) => ({
          id: it.id,
          name: it.name,
          grade: typeof it.grade === 'number' && Number.isFinite(it.grade) ? it.grade : null,
          weight: Number.isFinite(it.weight) && it.weight > 0 ? it.weight : 5,
          ...(Array.isArray(it.parts) && it.parts.length ? { parts: it.parts } : {}),
        })),
      };
    }
  } catch {
    /* default below */
  }
  return { mode: 'ch-uni', doublePenalty: true, items: [] };
}

function parseGradeInput(raw: string): number | null {
  const s = raw.trim().replace(',', '.');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * CH Gymnasium (Pluspunkte), CH Studium (1–6 ECTS) & DE (1,0–5,0) Grade Calculator
 * with per-module Teilnoten (projects, midterms, finals), clean empty start & blank library import.
 */
export function GradeCalcTool() {
  const courses = useStore((s) => s.data.courses);
  const [state, setState] = useState<StoredGrades>(loadGrades);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [nextWeight, setNextWeight] = useState(() => (state.mode === 'ch-gym' ? 1 : 6));
  const [target, setTarget] = useState(() => GRADE_SYSTEM_META[systemOfMode(state.mode)].defaultTarget);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const sys = systemOfMode(state.mode);
  const meta = GRADE_SYSTEM_META[sys];
  const isGym = state.mode === 'ch-gym';
  const { average, totalWeight, gradedCount } = calcWeightedAverage(state.items);
  const plusSummary = isGym ? calcPlusPoints(state.items, state.doublePenalty) : null;
  const targetRes = neededGradeForTarget(state.items, nextWeight, target, sys);

  const switchMode = (nextMode: GradeMode) => {
    const nextSys = systemOfMode(nextMode);
    setState((cur) => ({ ...cur, mode: nextMode }));
    setTarget(GRADE_SYSTEM_META[nextSys].defaultTarget);
    setNextWeight(nextMode === 'ch-gym' ? 1 : 6);
  };

  const addRow = (name = '') => {
    const id = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    setState((cur) => ({
      ...cur,
      items: [
        ...cur.items,
        {
          id,
          name,
          grade: null,
          weight: cur.mode === 'ch-gym' ? 1 : 5,
        },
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

  const addSubGrade = (itemId: string) => {
    const pid = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    setExpanded((e) => ({ ...e, [itemId]: true }));
    setState((cur) => ({
      ...cur,
      items: cur.items.map((it) => {
        if (it.id !== itemId) return it;
        const existing = it.parts ?? [];
        const defaultName = existing.length === 0 ? 'Projekt / Teilnote 1' : existing.length === 1 ? 'Prüfung' : `Teilnote ${existing.length + 1}`;
        const defaultWeight = existing.length === 0 ? 30 : existing.length === 1 ? 70 : 25;
        return {
          ...it,
          parts: [...existing, { id: pid, name: defaultName, grade: null, weight: defaultWeight }],
        };
      }),
    }));
  };

  const updateSubGrade = (itemId: string, partId: string, patch: Partial<SubGrade>) => {
    setState((cur) => ({
      ...cur,
      items: cur.items.map((it) =>
        it.id !== itemId
          ? it
          : {
              ...it,
              parts: (it.parts ?? []).map((p) => (p.id === partId ? { ...p, ...patch } : p)),
            },
      ),
    }));
  };

  const removeSubGrade = (itemId: string, partId: string) => {
    setState((cur) => ({
      ...cur,
      items: cur.items.map((it) => {
        if (it.id !== itemId) return it;
        const nextParts = (it.parts ?? []).filter((p) => p.id !== partId);
        return { ...it, parts: nextParts.length ? nextParts : undefined };
      }),
    }));
  };

  const importCourses = () => {
    const existingNames = new Set(state.items.map((i) => i.name.trim().toLowerCase()));
    const fresh: GradeItem[] = courses
      .filter((c) => !existingNames.has(c.name.trim().toLowerCase()))
      .map((c, idx) => ({
        id: `gc_${c.id}_${Date.now().toString(36)}_${idx}`,
        name: c.name,
        grade: null,
        weight: isGym ? 1 : 5,
      }));
    if (!fresh.length) return;
    setState((cur) => ({ ...cur, items: [...cur.items, ...fresh] }));
  };

  const unitLabel = isGym ? 'Gewicht' : 'ECTS / Gewicht';

  return (
    <section className="panel grade-tool">
      <div className="panel-head">
        <div>
          <h2>Noten- &amp; ECTS-Rechner</h2>
          <p className="muted small">
            {isGym
              ? 'Schweizer Gymnasium & Matura mit Pluspunkten, Teilnoten pro Fach und Zielrechner.'
              : 'Gewichteter Schnitt nach ECTS oder Faktor – mit Teilnoten (z. B. Projekte) und Zielrechner.'}
          </p>
        </div>
        <div className="seg compact wrap" role="tablist" aria-label="Notensystem & Modus">
          <button
            type="button"
            role="tab"
            aria-selected={state.mode === 'ch-gym'}
            className={state.mode === 'ch-gym' ? 'on' : ''}
            onClick={() => switchMode('ch-gym')}
          >
            Gymnasium CH (Pluspunkte)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={state.mode === 'ch-uni'}
            className={state.mode === 'ch-uni' ? 'on' : ''}
            onClick={() => switchMode('ch-uni')}
          >
            Studium CH (1–6)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={state.mode === 'de'}
            className={state.mode === 'de' ? 'on' : ''}
            onClick={() => switchMode('de')}
          >
            Deutschland (1–5)
          </button>
        </div>
      </div>

      <div className="grade-studio">
        <div className="grade-list-col">
          {state.items.length === 0 ? (
            <div className="grade-empty">
              <b>Noch keine {isGym ? 'Fächer' : 'Module'} eingetragen</b>
              <p className="muted small">
                Trage deine eigenen {isGym ? 'Fächer' : 'Module'} ein oder übernimm deine Kurse aus der Bibliothek (ohne voreingetragene Noten).
              </p>
              <div className="row-gap" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn primary sm" onClick={() => addRow()}>
                  <IconPlus size={14} /> Erstes {isGym ? 'Fach' : 'Modul'} eintragen
                </button>
                {courses.length > 0 && (
                  <button type="button" className="btn outline sm" onClick={importCourses}>
                    Kurse aus Bibliothek übernehmen ({courses.length})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grade-list-head">
                <span>{isGym ? 'Fach' : 'Modul / Fach'}</span>
                <span>Note</span>
                <span>{unitLabel}</span>
                <span>Teilnoten</span>
                <span />
              </div>

              <div className="grade-rows">
                {state.items.map((it) => {
                  const hasParts = Boolean(it.parts && it.parts.length > 0);
                  const eff = effectiveModuleGrade(it);
                  const isOpen = !!expanded[it.id];
                  const gradedParts = (it.parts ?? []).filter((p) => p.grade !== null).length;
                  const subNeed = hasParts ? neededSubGradeForTarget(it.parts!, meta.pass, sys) : null;
                  const rowPlus =
                    isGym && eff !== null
                      ? eff >= 4
                        ? (eff - 4) * it.weight
                        : (eff - 4) * (state.doublePenalty ? 2 : 1) * it.weight
                      : null;

                  return (
                    <div key={it.id} className={`grade-item-card${isOpen ? ' open' : ''}`}>
                      <div className="grade-row">
                        <input
                          className="input sm"
                          value={it.name}
                          placeholder={isGym ? 'z. B. Mathematik …' : 'z. B. Algorithmen …'}
                          aria-label="Fach- oder Modulname"
                          onChange={(e) => updateRow(it.id, { name: e.target.value })}
                        />

                        {hasParts ? (
                          <div className="grade-computed" title="Automatisch aus Teilnoten berechnet">
                            <span className={`mono grade-comp-val${eff !== null ? (isPassing(eff, sys) ? ' ok' : ' bad') : ''}`}>
                              {eff !== null ? fmtGrade(eff) : '–'}
                            </span>
                            {rowPlus !== null && (
                              <small className={`grade-plus-chip ${rowPlus >= 0 ? 'ok' : 'bad'}`}>{fmtSigned(rowPlus)}</small>
                            )}
                          </div>
                        ) : (
                          <div className="grade-input-wrap">
                            <input
                              type="number"
                              className="input sm mono"
                              min={meta.min}
                              max={meta.max}
                              step={meta.step}
                              placeholder="–"
                              value={it.grade ?? ''}
                              aria-label={`Note für ${it.name || 'Fach'}`}
                              onChange={(e) => updateRow(it.id, { grade: parseGradeInput(e.target.value) })}
                            />
                            {rowPlus !== null && (
                              <small className={`grade-plus-chip ${rowPlus >= 0 ? 'ok' : 'bad'}`}>{fmtSigned(rowPlus)}</small>
                            )}
                          </div>
                        )}

                        <input
                          type="number"
                          className="input sm mono"
                          min={0.5}
                          max={60}
                          step={0.5}
                          value={it.weight}
                          aria-label={`Gewichtung für ${it.name || 'Fach'}`}
                          onChange={(e) => updateRow(it.id, { weight: Math.max(0.5, Number(e.target.value) || 1) })}
                        />

                        <button
                          type="button"
                          className={`btn ghost sm grade-parts-btn${hasParts ? ' has' : ''}`}
                          onClick={() => {
                            if (!hasParts) addSubGrade(it.id);
                            else setExpanded((ex) => ({ ...ex, [it.id]: !ex[it.id] }));
                          }}
                          title="Teilnoten (z. B. Projektarbeit, Zwischenprüfung, Schlussprüfung) verwalten"
                        >
                          <IconChevronDown size={13} className={isOpen ? 'rot180' : ''} />
                          {hasParts ? `${gradedParts}/${it.parts!.length}` : 'Teile'}
                        </button>

                        <button type="button" className="icon-btn sm" aria-label={`${it.name || 'Eintrag'} entfernen`} onClick={() => removeRow(it.id)}>
                          <IconTrash size={14} />
                        </button>
                      </div>

                      {isOpen && hasParts && (
                        <div className="grade-sublist">
                          <div className="grade-sub-head">
                            <span>Teilnote (z. B. Projekt, Klausur)</span>
                            <span>Note</span>
                            <span>Anteil (% / Faktor)</span>
                            <span />
                          </div>
                          {it.parts!.map((p) => (
                            <div key={p.id} className="grade-sub-row">
                              <input
                                className="input sm"
                                value={p.name}
                                placeholder="Teilnoten-Name …"
                                aria-label="Name der Teilnote"
                                onChange={(e) => updateSubGrade(it.id, p.id, { name: e.target.value })}
                              />
                              <input
                                type="number"
                                className="input sm mono"
                                min={meta.min}
                                max={meta.max}
                                step={meta.step}
                                placeholder="–"
                                value={p.grade ?? ''}
                                aria-label={`Note für ${p.name}`}
                                onChange={(e) => updateSubGrade(it.id, p.id, { grade: parseGradeInput(e.target.value) })}
                              />
                              <input
                                type="number"
                                className="input sm mono"
                                min={1}
                                max={100}
                                step={5}
                                value={p.weight}
                                aria-label={`Gewichtung für ${p.name}`}
                                onChange={(e) => updateSubGrade(it.id, p.id, { weight: Math.max(0.5, Number(e.target.value) || 1) })}
                              />
                              <button
                                type="button"
                                className="icon-btn sm"
                                aria-label={`${p.name} entfernen`}
                                onClick={() => removeSubGrade(it.id, p.id)}
                              >
                                <IconTrash size={13} />
                              </button>
                            </div>
                          ))}
                          <div className="grade-sub-foot">
                            <button type="button" className="btn ghost sm" onClick={() => addSubGrade(it.id)}>
                              <IconPlus size={13} /> Weitere Teilnote
                            </button>
                            {subNeed && (
                              <span className="muted small">
                                {subNeed.status === 'guaranteed'
                                  ? `Bestanden (${fmtGrade(meta.pass)}) bereits sicher!`
                                  : subNeed.status === 'reachable'
                                    ? `Für ${fmtGrade(meta.pass)} im offenen Teil nötig: ${fmtGrade(subNeed.needed)}`
                                    : `Für ${fmtGrade(meta.pass)} rechnerisch ${fmtGrade(subNeed.needed)} nötig`}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                <button type="button" className="btn primary sm" onClick={() => addRow()}>
                  <IconPlus size={14} /> {isGym ? 'Fach hinzufügen' : 'Modul hinzufügen'}
                </button>
                {courses.length > 0 && (
                  <button type="button" className="btn outline sm" onClick={importCourses}>
                    Kurse aus Bibliothek übernehmen
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <aside className="grade-side">
          {isGym && plusSummary ? (
            <div className="grade-hero-card">
              <small className="muted">Pluspunkte-Saldo (Schweizer Gymnasium)</small>
              <div className="grade-hero-num">
                <b className={plusSummary.gradedCount > 0 ? (plusSummary.net >= 0 ? 'ok-txt' : 'bad-txt') : ''}>
                  {plusSummary.gradedCount > 0 ? fmtSigned(plusSummary.net) : '–'}
                </b>
                {plusSummary.gradedCount > 0 && (
                  <span className={`badge ${plusSummary.promoted ? 'ok' : 'bad'}`}>
                    {plusSummary.promoted ? 'Promoviert' : 'Gefährdet'}
                  </span>
                )}
              </div>
              <div className="grade-plus-grid">
                <div>
                  <small className="muted">Pluspunkte</small>
                  <b className="mono ok-txt">+{fmtGrade(plusSummary.plus)}</b>
                </div>
                <div>
                  <small className="muted">Minuspunkte</small>
                  <b className="mono bad-txt">−{fmtGrade(plusSummary.minus)}</b>
                </div>
                <div>
                  <small className="muted">Schnitt</small>
                  <b className="mono">{average !== null ? fmtGrade(average) : '–'}</b>
                </div>
                <div>
                  <small className="muted">Noten &lt; 4,0</small>
                  <b className="mono">{plusSummary.insufficientCount}</b>
                </div>
              </div>
              <label className="grade-toggle-row">
                <input
                  type="checkbox"
                  checked={state.doublePenalty}
                  onChange={(e) => setState((cur) => ({ ...cur, doublePenalty: e.target.checked }))}
                />
                <span className="small muted">Doppelte Kompensation unter 4,0 (CH-Matura-Regel)</span>
              </label>
            </div>
          ) : (
            <div className="grade-hero-card">
              <small className="muted">Aktueller gewichteter Schnitt</small>
              <div className="grade-hero-num">
                <b>{average !== null ? fmtGrade(average) : '–'}</b>
                {average !== null && (
                  <span className={`badge ${isPassing(average, sys) ? 'ok' : 'bad'}`}>
                    {isPassing(average, sys) ? 'Bestanden' : 'Unter Grenze'}
                  </span>
                )}
              </div>
              <small className="muted">
                {gradedCount} von {state.items.length} {state.items.length === 1 ? 'Modul' : 'Modulen'} benotet · {totalWeight} ECTS / Gewicht
              </small>
            </div>
          )}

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
              <span className="muted small">{isGym ? 'Gewicht des nächsten Fachs' : 'ECTS / Gewicht der nächsten Prüfung'}</span>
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
