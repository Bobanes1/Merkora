import { useEffect, useMemo, useRef, useState } from 'react';
import {
  calcPlusPoints,
  calcWeightedAverage,
  DEFAULT_CUSTOM_SCALE,
  effectiveModuleGrade,
  fmtGrade,
  fmtSigned,
  formatWeightDisplay,
  GRADE_MODE_LIST,
  isPassing,
  neededGradeForTarget,
  neededSubGradeForTarget,
  parseWeightExpr,
  resolveGradeMeta,
  ROUNDING_OPTIONS,
  type CustomGradeScale,
  type GradeItem,
  type GradeMode,
  type GradeRounding,
  type SubGrade,
} from '../../lib/grades';
import { useStore } from '../../lib/store';
import { IconChevronDown, IconClose, IconPlus, IconSettings, IconTrash } from '../Icons';

const STORE_KEY = 'merkora.grades.v2';
const LEGACY_KEY = 'merkora.grades.v1';
const VALID_MODES: GradeMode[] = ['ch-gym', 'ch-uni', 'de', 'pts-15', 'custom'];
const VALID_ROUNDING: GradeRounding[] = ['exact', '0.5', '0.25', '0.1'];

type StoredGrades = {
  mode: GradeMode;
  rounding: GradeRounding;
  doublePenalty: boolean;
  maxInsufficient: number;
  customScale: CustomGradeScale;
  useSemesters: boolean;
  semesters: string[];
  activeSemester: string; // '__all__' or semester name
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
  const base: StoredGrades = {
    mode: 'ch-uni',
    rounding: 'exact',
    doublePenalty: true,
    maxInsufficient: 4,
    customScale: { ...DEFAULT_CUSTOM_SCALE },
    useSemesters: false,
    semesters: ['Semester 1', 'Semester 2'],
    activeSemester: '__all__',
    items: [],
  };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as Partial<StoredGrades> | null;
    if (raw && raw.mode && VALID_MODES.includes(raw.mode) && Array.isArray(raw.items)) {
      return {
        ...base,
        mode: raw.mode,
        rounding: raw.rounding && VALID_ROUNDING.includes(raw.rounding) ? raw.rounding : 'exact',
        doublePenalty: raw.doublePenalty !== false,
        maxInsufficient: typeof raw.maxInsufficient === 'number' && raw.maxInsufficient >= 0 ? raw.maxInsufficient : 4,
        customScale: raw.customScale
          ? {
              min: Number.isFinite(raw.customScale.min) ? raw.customScale.min : DEFAULT_CUSTOM_SCALE.min,
              max: Number.isFinite(raw.customScale.max) ? raw.customScale.max : DEFAULT_CUSTOM_SCALE.max,
              pass: Number.isFinite(raw.customScale.pass) ? raw.customScale.pass : DEFAULT_CUSTOM_SCALE.pass,
              higherIsBetter: raw.customScale.higherIsBetter !== false,
              step: Number.isFinite(raw.customScale.step) && raw.customScale.step > 0 ? raw.customScale.step : 0.5,
            }
          : base.customScale,
        useSemesters: Boolean(raw.useSemesters),
        semesters: Array.isArray(raw.semesters) && raw.semesters.length ? raw.semesters : base.semesters,
        activeSemester: typeof raw.activeSemester === 'string' ? raw.activeSemester : '__all__',
        items: raw.items,
      };
    }
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? 'null') as { system?: 'ch' | 'de'; items?: GradeItem[] } | null;
    if (legacy && Array.isArray(legacy.items) && !isOldDefaultDummy(legacy.items)) {
      return {
        ...base,
        mode: legacy.system === 'de' ? 'de' : 'ch-uni',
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
  return base;
}

function parseGradeInput(raw: string): number | null {
  const s = raw.trim().replace(',', '.');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * Free-typing weight input that supports decimals ("0,5"), percentages ("30%"),
 * and fractions ("1/3", "2/5") without ever forcing a stuck "1" while editing.
 */
function WeightInput({
  weight,
  weightExpr,
  placeholder = '1',
  ariaLabel,
  className = 'input sm mono',
  onCommit,
}: {
  weight: number;
  weightExpr?: string;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  onCommit: (weight: number, expr: string) => void;
}) {
  const external = formatWeightDisplay(weight, weightExpr);
  const [draft, setDraft] = useState(external);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(external);
  }, [external, focused]);

  const invalid = focused && draft.trim().length > 0 && parseWeightExpr(draft) === null;

  return (
    <input
      type="text"
      inputMode="text"
      className={`${className}${invalid ? ' invalid' : ''}`}
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={draft}
      onFocus={(e) => {
        setFocused(true);
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        const parsed = parseWeightExpr(next);
        if (parsed !== null) {
          onCommit(parsed, next.trim());
        }
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = parseWeightExpr(draft);
        if (parsed !== null) {
          const clean = draft.trim();
          setDraft(clean);
          onCommit(parsed, clean);
        } else {
          setDraft(external);
        }
      }}
    />
  );
}

/**
 * Clean, versatile Grade Calculator:
 * - Gear-icon settings panel (CH Gymnasium Pluspunkte, CH Studium, DE 1–5, Punkte 0–15, Custom scale, Rounding, Compensation, Semesters)
 * - Fraction ("1/3"), percentage ("30%"), and decimal weights with zero stuck-"1" glitches
 * - Per-module Teilnoten (projects, midterms, finals) with live share display & target calculator
 */
export function GradeCalcTool() {
  const courses = useStore((s) => s.data.courses);
  const [state, setState] = useState<StoredGrades>(loadGrades);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newSemName, setNewSemName] = useState('');
  const [nextWeight, setNextWeight] = useState(() => (state.mode === 'ch-gym' ? 1 : 6));
  const [nextWeightExpr, setNextWeightExpr] = useState(() => (state.mode === 'ch-gym' ? '1' : '6'));
  const [target, setTarget] = useState(() => resolveGradeMeta(state.mode, state.customScale).defaultTarget);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  // Close settings popover on Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsOpen]);

  const meta = useMemo(() => resolveGradeMeta(state.mode, state.customScale), [state.mode, state.customScale]);
  const isGym = state.mode === 'ch-gym';
  const isUni = state.mode === 'ch-uni' || state.mode === 'de';

  const visibleItems = useMemo(() => {
    if (!state.useSemesters || state.activeSemester === '__all__') return state.items;
    return state.items.filter((it) => (it.semester || state.semesters[0]) === state.activeSemester);
  }, [state.items, state.useSemesters, state.activeSemester, state.semesters]);

  const { average, totalWeight, gradedCount } = calcWeightedAverage(visibleItems, state.rounding);
  const overallAvg = state.useSemesters && state.activeSemester !== '__all__' ? calcWeightedAverage(state.items, state.rounding) : null;
  const plusSummary = isGym ? calcPlusPoints(visibleItems, state.doublePenalty, state.maxInsufficient, state.rounding) : null;
  const targetRes = neededGradeForTarget(visibleItems, nextWeight, target, meta, state.rounding);

  const switchMode = (nextMode: GradeMode) => {
    const nextMeta = resolveGradeMeta(nextMode, state.customScale);
    setState((cur) => ({ ...cur, mode: nextMode }));
    setTarget(nextMeta.defaultTarget);
    const nw = nextMode === 'ch-gym' || nextMode === 'pts-15' ? 1 : 6;
    setNextWeight(nw);
    setNextWeightExpr(String(nw));
  };

  const addRow = (name = '') => {
    const id = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const defW = isUni ? 5 : 1;
    const sem = state.useSemesters
      ? state.activeSemester !== '__all__'
        ? state.activeSemester
        : state.semesters[0]
      : undefined;
    setState((cur) => ({
      ...cur,
      items: [
        ...cur.items,
        {
          id,
          name,
          grade: null,
          weight: defW,
          weightExpr: String(defW),
          ...(sem ? { semester: sem } : {}),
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
          parts: [...existing, { id: pid, name: defaultName, grade: null, weight: defaultWeight, weightExpr: `${defaultWeight}%` }],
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
    const defW = isUni ? 5 : 1;
    const sem = state.useSemesters
      ? state.activeSemester !== '__all__'
        ? state.activeSemester
        : state.semesters[0]
      : undefined;
    const fresh: GradeItem[] = courses
      .filter((c) => !existingNames.has(c.name.trim().toLowerCase()))
      .map((c, idx) => ({
        id: `gc_${c.id}_${Date.now().toString(36)}_${idx}`,
        name: c.name,
        grade: null,
        weight: defW,
        weightExpr: String(defW),
        ...(sem ? { semester: sem } : {}),
      }));
    if (!fresh.length) return;
    setState((cur) => ({ ...cur, items: [...cur.items, ...fresh] }));
  };

  const addSemester = () => {
    const clean = newSemName.trim();
    if (!clean || state.semesters.includes(clean)) return;
    setState((cur) => ({
      ...cur,
      semesters: [...cur.semesters, clean],
      activeSemester: clean,
    }));
    setNewSemName('');
  };

  const removeSemester = (sem: string) => {
    if (state.semesters.length <= 1) return;
    const fallback = state.semesters.find((s) => s !== sem) ?? 'Semester 1';
    setState((cur) => ({
      ...cur,
      semesters: cur.semesters.filter((s) => s !== sem),
      activeSemester: cur.activeSemester === sem ? '__all__' : cur.activeSemester,
      items: cur.items.map((it) => (it.semester === sem ? { ...it, semester: fallback } : it)),
    }));
  };

  const updateCustom = (patch: Partial<CustomGradeScale>) => {
    setState((cur) => {
      const nextCustom = { ...cur.customScale, ...patch };
      const nextMeta = resolveGradeMeta('custom', nextCustom);
      setTarget((t) => Math.min(nextMeta.max, Math.max(nextMeta.min, t)));
      return { ...cur, customScale: nextCustom };
    });
  };

  const unitLabel = isUni ? 'ECTS / Gew.' : 'Gewicht';
  const itemLabel = isGym || state.mode === 'pts-15' ? 'Fach' : 'Modul / Fach';
  const roundingMeta = ROUNDING_OPTIONS.find((r) => r.id === state.rounding);

  return (
    <section className="panel grade-tool">
      <div className="panel-head grade-head">
        <div className="grade-head-title">
          <div className="grade-title-row">
            <h2>Notenrechner</h2>
            <button
              type="button"
              className="grade-mode-pill"
              onClick={() => setSettingsOpen((v) => !v)}
              title="Notensystem & Einstellungen ändern"
            >
              {meta.shortLabel}
              {state.rounding !== 'exact' && ` · Rundung ${roundingMeta?.short}`}
            </button>
          </div>
          <p className="muted small">
            Gewichte als Zahl, Prozent (<code>30%</code>) oder Bruch (<code>1/3</code>) eingeben – mit Teilnoten &amp; Zielrechner.
          </p>
        </div>

        <div className="grade-head-actions">
          <button
            type="button"
            className={`btn sm ${settingsOpen ? 'soft' : 'outline'}`}
            aria-expanded={settingsOpen}
            aria-label="Notenrechner-Einstellungen"
            onClick={() => setSettingsOpen((v) => !v)}
          >
            <IconSettings size={15} /> Einstellungen
          </button>
        </div>
      </div>

      {settingsOpen && (
        <div ref={settingsRef} className="grade-settings-panel" role="region" aria-label="Notenrechner-Einstellungen">
          <div className="grade-settings-head">
            <b>Einstellungen</b>
            <button type="button" className="icon-btn sm" aria-label="Einstellungen schließen" onClick={() => setSettingsOpen(false)}>
              <IconClose size={14} />
            </button>
          </div>

          <div className="grade-settings-grid">
            <div className="grade-set-group">
              <span className="grade-set-label">Notensystem</span>
              <div className="grade-mode-chips" role="radiogroup" aria-label="Notensystem">
                {GRADE_MODE_LIST.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={state.mode === m.id}
                    className={`grade-chip-btn${state.mode === m.id ? ' on' : ''}`}
                    title={m.desc}
                    onClick={() => switchMode(m.id)}
                  >
                    {m.short}
                  </button>
                ))}
              </div>
              <small className="muted">{GRADE_MODE_LIST.find((m) => m.id === state.mode)?.desc}</small>
            </div>

            <div className="grade-set-group">
              <span className="grade-set-label">Rundung (Schnitt &amp; Modulnoten)</span>
              <div className="grade-mode-chips" role="radiogroup" aria-label="Rundung">
                {ROUNDING_OPTIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={state.rounding === r.id}
                    className={`grade-chip-btn${state.rounding === r.id ? ' on' : ''}`}
                    onClick={() => setState((cur) => ({ ...cur, rounding: r.id }))}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {state.mode === 'custom' && (
              <div className="grade-set-group grade-set-wide">
                <span className="grade-set-label">Eigene Skala konfigurieren</span>
                <div className="grade-custom-row">
                  <label>
                    <small className="muted">Min</small>
                    <input
                      type="number"
                      className="input sm mono"
                      value={state.customScale.min}
                      onChange={(e) => updateCustom({ min: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <small className="muted">Max</small>
                    <input
                      type="number"
                      className="input sm mono"
                      value={state.customScale.max}
                      onChange={(e) => updateCustom({ max: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <small className="muted">Bestanden ab</small>
                    <input
                      type="number"
                      className="input sm mono"
                      value={state.customScale.pass}
                      onChange={(e) => updateCustom({ pass: Number(e.target.value) })}
                    />
                  </label>
                  <label>
                    <small className="muted">Richtung</small>
                    <select
                      className="input sm"
                      value={state.customScale.higherIsBetter ? 'up' : 'down'}
                      onChange={(e) => updateCustom({ higherIsBetter: e.target.value === 'up' })}
                    >
                      <option value="up">Höher = besser</option>
                      <option value="down">Niedriger = besser</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {isGym && (
              <div className="grade-set-group">
                <span className="grade-set-label">CH-Gymnasium-Regeln</span>
                <label className="grade-toggle-row">
                  <input
                    type="checkbox"
                    checked={state.doublePenalty}
                    onChange={(e) => setState((cur) => ({ ...cur, doublePenalty: e.target.checked }))}
                  />
                  <span className="small">Doppelte Kompensation unter 4,0</span>
                </label>
                <label className="grade-inline-num">
                  <span className="small muted">Max. ungenügende Noten (&lt; 4,0):</span>
                  <input
                    type="number"
                    className="input sm mono"
                    min={0}
                    max={10}
                    value={state.maxInsufficient}
                    onChange={(e) => setState((cur) => ({ ...cur, maxInsufficient: Math.max(0, Number(e.target.value) || 0) }))}
                  />
                </label>
              </div>
            )}

            <div className="grade-set-group">
              <span className="grade-set-label">Organisation</span>
              <label className="grade-toggle-row">
                <input
                  type="checkbox"
                  checked={state.useSemesters}
                  onChange={(e) => setState((cur) => ({ ...cur, useSemesters: e.target.checked }))}
                />
                <span className="small">Nach Semestern gruppieren</span>
              </label>
              {state.useSemesters && (
                <div className="grade-sem-manage">
                  <div className="grade-sem-pills">
                    {state.semesters.map((s) => (
                      <span key={s} className="grade-sem-chip">
                        {s}
                        {state.semesters.length > 1 && (
                          <button type="button" aria-label={`${s} entfernen`} onClick={() => removeSemester(s)}>
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="row-gap">
                    <input
                      className="input sm"
                      placeholder="z. B. HS 26 …"
                      value={newSemName}
                      onChange={(e) => setNewSemName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addSemester()}
                    />
                    <button type="button" className="btn outline sm" onClick={addSemester} disabled={!newSemName.trim()}>
                      <IconPlus size={13} /> Hinzufügen
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {state.useSemesters && (
        <div className="grade-sem-bar" role="tablist" aria-label="Semester wählen">
          <button
            type="button"
            role="tab"
            aria-selected={state.activeSemester === '__all__'}
            className={`tag${state.activeSemester === '__all__' ? ' on' : ''}`}
            onClick={() => setState((cur) => ({ ...cur, activeSemester: '__all__' }))}
          >
            Alle ({state.items.length})
          </button>
          {state.semesters.map((s) => {
            const count = state.items.filter((it) => (it.semester || state.semesters[0]) === s).length;
            return (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={state.activeSemester === s}
                className={`tag${state.activeSemester === s ? ' on' : ''}`}
                onClick={() => setState((cur) => ({ ...cur, activeSemester: s }))}
              >
                {s} ({count})
              </button>
            );
          })}
        </div>
      )}

      <div className="grade-studio">
        <div className="grade-list-col">
          {visibleItems.length === 0 ? (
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
                <span>{itemLabel}</span>
                <span>Note</span>
                <span>{unitLabel}</span>
                <span>Teilnoten</span>
                <span />
              </div>

              <div className="grade-rows">
                {visibleItems.map((it) => {
                  const hasParts = Boolean(it.parts && it.parts.length > 0);
                  const eff = effectiveModuleGrade(it, state.rounding);
                  const isOpen = !!expanded[it.id];
                  const gradedParts = (it.parts ?? []).filter((p) => p.grade !== null).length;
                  const subTotalW = (it.parts ?? []).reduce((a, p) => a + (Number.isFinite(p.weight) && p.weight > 0 ? p.weight : 0), 0);
                  const subNeed = hasParts ? neededSubGradeForTarget(it.parts!, meta.pass, meta) : null;
                  const rowPlus =
                    isGym && eff !== null
                      ? eff >= 4
                        ? (eff - 4) * it.weight
                        : (eff - 4) * (state.doublePenalty ? 2 : 1) * it.weight
                      : null;

                  return (
                    <div key={it.id} className={`grade-item-card${isOpen ? ' open' : ''}`}>
                      <div className="grade-row">
                        <div className="grade-name-cell">
                          <input
                            className="input sm"
                            value={it.name}
                            placeholder={isGym ? 'z. B. Mathematik …' : 'z. B. Algorithmen …'}
                            aria-label="Fach- oder Modulname"
                            onChange={(e) => updateRow(it.id, { name: e.target.value })}
                          />
                          {state.useSemesters && state.activeSemester === '__all__' && (
                            <select
                              className="grade-sem-mini"
                              aria-label="Semester"
                              value={it.semester || state.semesters[0]}
                              onChange={(e) => updateRow(it.id, { semester: e.target.value })}
                            >
                              {state.semesters.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        {hasParts ? (
                          <div className="grade-computed" title="Automatisch aus Teilnoten berechnet">
                            <span className={`mono grade-comp-val${eff !== null ? (isPassing(eff, meta) ? ' ok' : ' bad') : ''}`}>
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

                        <WeightInput
                          weight={it.weight}
                          weightExpr={it.weightExpr}
                          placeholder={isUni ? '5' : '1'}
                          ariaLabel={`Gewichtung für ${it.name || 'Fach'} (Zahl, % oder Bruch z. B. 1/2)`}
                          onCommit={(w, expr) => updateRow(it.id, { weight: w, weightExpr: expr })}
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
                            <span>Anteil (% / Bruch)</span>
                            <span />
                          </div>
                          {it.parts!.map((p) => {
                            const sharePct = subTotalW > 0 ? Math.round((p.weight / subTotalW) * 100) : 0;
                            return (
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
                                <div className="grade-sub-weight-wrap">
                                  <WeightInput
                                    weight={p.weight}
                                    weightExpr={p.weightExpr}
                                    placeholder="30% / 1/3"
                                    ariaLabel={`Anteil für ${p.name} (z. B. 30%, 1/3 oder 2)`}
                                    onCommit={(w, expr) => updateSubGrade(it.id, p.id, { weight: w, weightExpr: expr })}
                                  />
                                  {it.parts!.length > 1 && <small className="grade-share-pct">{sharePct}%</small>}
                                </div>
                                <button
                                  type="button"
                                  className="icon-btn sm"
                                  aria-label={`${p.name} entfernen`}
                                  onClick={() => removeSubGrade(it.id, p.id)}
                                >
                                  <IconTrash size={13} />
                                </button>
                              </div>
                            );
                          })}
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
              <small className="muted">
                Pluspunkte-Saldo {state.useSemesters && state.activeSemester !== '__all__' ? `· ${state.activeSemester}` : '· Gymnasium CH'}
              </small>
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
                  <b className="mono">
                    {plusSummary.insufficientCount}/{state.maxInsufficient}
                  </b>
                </div>
              </div>
              {overallAvg && overallAvg.average !== null && (
                <small className="muted">Gesamtschnitt über alle Semester: {fmtGrade(overallAvg.average)}</small>
              )}
            </div>
          ) : (
            <div className="grade-hero-card">
              <small className="muted">
                {state.useSemesters && state.activeSemester !== '__all__'
                  ? `Schnitt · ${state.activeSemester}`
                  : 'Aktueller gewichteter Schnitt'}
              </small>
              <div className="grade-hero-num">
                <b>{average !== null ? fmtGrade(average) : '–'}</b>
                {average !== null && (
                  <span className={`badge ${isPassing(average, meta) ? 'ok' : 'bad'}`}>
                    {isPassing(average, meta) ? 'Bestanden' : 'Unter Grenze'}
                  </span>
                )}
              </div>
              <small className="muted">
                {gradedCount} von {visibleItems.length} benotet · Gesamtgewicht {String(totalWeight).replace('.', ',')}
              </small>
              {overallAvg && overallAvg.average !== null && (
                <small className="muted">Gesamtschnitt (alle Semester): {fmtGrade(overallAvg.average)}</small>
              )}
            </div>
          )}

          <div className="grade-target-card">
            <div className="pomo-card-kicker">Was brauche ich in der nächsten Prüfung?</div>
            <label className="grade-slider-row">
              <span>
                Wunsch-Schnitt: <b>{fmtGrade(target)}</b>
              </span>
              <input
                type="range"
                min={meta.min}
                max={meta.max}
                step={meta.step}
                value={Math.min(meta.max, Math.max(meta.min, target))}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </label>
            <label className="grade-weight-row">
              <span className="muted small">{isUni ? 'ECTS / Gewicht' : 'Gewicht (Zahl / Bruch)'}</span>
              <WeightInput
                weight={nextWeight}
                weightExpr={nextWeightExpr}
                placeholder={isUni ? '6' : '1'}
                ariaLabel="Gewicht der nächsten Prüfung"
                onCommit={(w, expr) => {
                  setNextWeight(w);
                  setNextWeightExpr(expr);
                }}
              />
            </label>

            {targetRes && (
              <div className={`grade-target-out ${targetRes.status}`}>
                {targetRes.status === 'guaranteed' && (
                  <>
                    <b>Schon sicher erreicht!</b>
                    <small>
                      Selbst mit der Minimalnote ({fmtGrade(meta.higherIsBetter ? meta.min : meta.max)}) bleibt dein Schnitt im Ziel.
                    </small>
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
                    <small>
                      Liegt außerhalb der Skala ({meta.min}–{meta.max}) – passe Ziel oder Gewicht an.
                    </small>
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
