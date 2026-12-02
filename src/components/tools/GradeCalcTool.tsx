import { useEffect, useMemo, useRef, useState } from 'react';
import {
  calcPlusPoints,
  calcWeightedAverage,
  DEFAULT_CUSTOM_SCALE,
  DEFAULT_STORED_GRADES,
  effectiveModuleGrade,
  fmtGrade,
  fmtSigned,
  formatWeightDisplay,
  GRADE_MODE_LIST,
  gradeQuality,
  gradeScoreRatio,
  isPassing,
  loadLegacyGradesFromLocalStorage,
  neededGradeForTarget,
  neededSubGradeForTarget,
  parseWeightExpr,
  resolveGradeMeta,
  ROUNDING_OPTIONS,
  upsertExamGrade,
  type CustomGradeScale,
  type GradeItem,
  type GradeMode,
  type StoredGrades,
  type SubGrade,
} from '../../lib/grades';
import { getState, setGrades, useStore } from '../../lib/store';
import { undoable } from '../../lib/undo';
import { accentFor } from '../../lib/util';
import {
  IconChart,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconEdit,
  IconGrid,
  IconLibrary,
  IconMore,
  IconPlus,
  IconSettings,
  IconTarget,
  IconTrash,
} from '../Icons';

let gradesMigrated = false;

function parseGradeInput(raw: string): number | null {
  const s = raw.trim().replace(',', '.');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * Free-typing weight input supporting decimals ("0,5"), percentages ("30%"),
 * and fractions ("1/3", "2/5") without forcing a stuck value while editing.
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

type ViewTab = 'subjects' | 'target';
type SortMode = 'order' | 'best' | 'worst' | 'open';

/**
 * Visual Grade Calculator Dashboard:
 * - Hero with animated radial score gauge (or CH Pluspunkte balance), KPI summary & interactive bar chart
 * - Quiet, color-coded expandable subject cards with library subject accents
 * - Triple-safe deletion: `⋯` menu -> inline confirmation prompt -> 8s Merkora Undo toast
 * - Dedicated Zielrechner simulator tab
 */
export function GradeCalcTool() {
  const courses = useStore((s) => s.data.courses);
  const exams = useStore((s) => s.data.exams);
  const storedGrades = useStore((s) => s.data.grades);
  const state = storedGrades ?? DEFAULT_STORED_GRADES;
  const setState = (updater: StoredGrades | ((cur: StoredGrades) => StoredGrades)) => {
    setGrades((prev) => {
      const cur = prev ?? DEFAULT_STORED_GRADES;
      return typeof updater === 'function' ? updater(cur) : updater;
    });
  };

  const [tab, setTab] = useState<ViewTab>('subjects');
  const [sortBy, setSortBy] = useState<SortMode>('order');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [menuId, setMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmSubDeleteKey, setConfirmSubDeleteKey] = useState<string | null>(null);
  const [confirmSemDelete, setConfirmSemDelete] = useState<string | null>(null);

  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftGrade, setDraftGrade] = useState('');
  const [draftWeight, setDraftWeight] = useState<number>(() => (state.mode === 'ch-gym' ? 1 : 5));
  const [draftWeightExpr, setDraftWeightExpr] = useState<string>(() => (state.mode === 'ch-gym' ? '1' : '5'));
  const [draftSem, setDraftSem] = useState<string>(() => state.semesters[0] ?? 'Semester 1');

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newSemName, setNewSemName] = useState('');
  const [nextWeight, setNextWeight] = useState(() => (state.mode === 'ch-gym' || state.mode === 'pts-15' ? 1 : 6));
  const [nextWeightExpr, setNextWeightExpr] = useState(() => (state.mode === 'ch-gym' || state.mode === 'pts-15' ? '1' : '6'));
  const [target, setTarget] = useState(() => resolveGradeMeta(state.mode, state.customScale).defaultTarget);

  const settingsRef = useRef<HTMLDivElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // One-time migration from legacy localStorage keys
  useEffect(() => {
    if (gradesMigrated) return;
    gradesMigrated = true;
    if (getState().data.grades) return;
    const legacy = loadLegacyGradesFromLocalStorage();
    if (legacy && (legacy.items.length > 0 || legacy.mode !== DEFAULT_STORED_GRADES.mode || legacy.useSemesters)) {
      setGrades(legacy);
      const isSingle = legacy.mode === 'ch-gym' || legacy.mode === 'pts-15';
      setNextWeight(isSingle ? 1 : 6);
      setNextWeightExpr(isSingle ? '1' : '6');
      setDraftWeight(isSingle ? 1 : 5);
      setDraftWeightExpr(isSingle ? '1' : '5');
      setTarget(resolveGradeMeta(legacy.mode, legacy.customScale).defaultTarget);
    }
    try {
      localStorage.removeItem('merkora.grades.v2');
      localStorage.removeItem('merkora.grades.v1');
    } catch {
      /* ignore */
    }
  }, []);

  // Close menus, confirmations, or settings on Escape / outside click
  useEffect(() => {
    if (!menuId && !settingsOpen && !confirmDeleteId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuId(null);
        setSettingsOpen(false);
        setConfirmDeleteId(null);
        setConfirmSubDeleteKey(null);
      }
    };
    const onPointer = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (menuId && !targetEl?.closest('.gc-menu-wrap')) {
        setMenuId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [menuId, settingsOpen, confirmDeleteId]);

  useEffect(() => {
    if (adding) {
      requestAnimationFrame(() => addInputRef.current?.focus());
    }
  }, [adding]);

  const meta = useMemo(() => resolveGradeMeta(state.mode, state.customScale), [state.mode, state.customScale]);
  const isGym = state.mode === 'ch-gym';
  const isUni = state.mode === 'ch-uni' || state.mode === 'de';

  const visibleItems = useMemo(() => {
    if (!state.useSemesters || state.activeSemester === '__all__') return state.items;
    return state.items.filter((it) => (it.semester || state.semesters[0]) === state.activeSemester);
  }, [state.items, state.useSemesters, state.activeSemester, state.semesters]);

  const enrichedItems = useMemo(() => {
    return visibleItems.map((it) => {
      const eff = effectiveModuleGrade(it, state.rounding);
      const matchedCourse =
        courses.find((c) => c.id === it.courseId) ||
        courses.find((c) => it.id.startsWith(`gc_${c.id}_`)) ||
        courses.find((c) => c.name.trim().toLowerCase() === it.name.trim().toLowerCase());
      const accentVar = `var(--c${accentFor(matchedCourse ? matchedCourse.id : it.id)})`;
      const quality = gradeQuality(eff, meta);
      const ratio = eff !== null ? gradeScoreRatio(eff, meta) : 0;
      return { it, eff, accentVar, quality, ratio };
    });
  }, [visibleItems, state.rounding, courses, meta]);

  const displayItems = useMemo(() => {
    if (sortBy === 'open') return enrichedItems.filter((x) => x.eff === null);
    if (sortBy === 'order') return enrichedItems;
    return [...enrichedItems].sort((a, b) => {
      if (a.eff === null && b.eff === null) return 0;
      if (a.eff === null) return 1;
      if (b.eff === null) return -1;
      const diff = a.ratio - b.ratio;
      return sortBy === 'best' ? -diff : diff;
    });
  }, [enrichedItems, sortBy]);

  const gradedEntries = useMemo(() => enrichedItems.filter((x) => x.eff !== null), [enrichedItems]);
  const openEntries = useMemo(() => enrichedItems.filter((x) => x.eff === null), [enrichedItems]);

  const { bestEntry, worstEntry } = useMemo(() => {
    if (!gradedEntries.length) return { bestEntry: null, worstEntry: null };
    let best = gradedEntries[0];
    let worst = gradedEntries[0];
    for (const x of gradedEntries) {
      if (x.ratio > best.ratio) best = x;
      if (x.ratio < worst.ratio) worst = x;
    }
    return { bestEntry: best, worstEntry: worst };
  }, [gradedEntries]);

  const unimportedCourses = useMemo(() => {
    const existingNames = new Set(state.items.map((i) => i.name.trim().toLowerCase()));
    return courses.filter((c) => !existingNames.has(c.name.trim().toLowerCase()));
  }, [courses, state.items]);

  const unimportedExams = useMemo(() => {
    const linkedIds = new Set(state.items.map((i) => i.examId).filter(Boolean));
    const names = new Set(state.items.map((i) => i.name.trim().toLowerCase()));
    return exams.filter((e) => !linkedIds.has(e.id) && !names.has(e.title.trim().toLowerCase()));
  }, [exams, state.items]);

  const importExams = () => {
    if (!unimportedExams.length) return;
    setState((cur) => {
      let next = cur;
      for (const ex of unimportedExams) {
        next = upsertExamGrade(
          next,
          { id: ex.id, title: ex.title, courseId: ex.courseIds?.[0] },
          ex.grade ?? null,
          ex.gradeWeight,
        );
      }
      return next;
    });
  };

  const { average, totalWeight, gradedCount } = calcWeightedAverage(visibleItems, state.rounding);
  const overallAvg = state.useSemesters && state.activeSemester !== '__all__' ? calcWeightedAverage(state.items, state.rounding) : null;
  const plusSummary = isGym ? calcPlusPoints(visibleItems, state.doublePenalty, state.maxInsufficient, state.rounding) : null;
  const targetRes = neededGradeForTarget(visibleItems, nextWeight, target, meta, state.rounding);

  const passRatio = gradeScoreRatio(meta.pass, meta);
  const heroRatio = average !== null ? gradeScoreRatio(average, meta) : 0;
  const heroQuality = isGym && plusSummary
    ? plusSummary.gradedCount === 0
      ? 'empty'
      : plusSummary.promoted
        ? plusSummary.net >= 2
          ? 'great'
          : 'good'
        : 'bad'
    : gradeQuality(average, meta);

  const switchMode = (nextMode: GradeMode) => {
    const nextMeta = resolveGradeMeta(nextMode, state.customScale);
    setState((cur) => ({ ...cur, mode: nextMode }));
    setTarget(nextMeta.defaultTarget);
    const isSingle = nextMode === 'ch-gym' || nextMode === 'pts-15';
    const nw = isSingle ? 1 : 6;
    setNextWeight(nw);
    setNextWeightExpr(String(nw));
    const dw = isSingle ? 1 : 5;
    setDraftWeight(dw);
    setDraftWeightExpr(String(dw));
  };

  const openQuickAdd = () => {
    const defW = isUni ? 5 : 1;
    setDraftName('');
    setDraftGrade('');
    setDraftWeight(defW);
    setDraftWeightExpr(String(defW));
    setDraftSem(state.activeSemester !== '__all__' ? state.activeSemester : state.semesters[0] ?? 'Semester 1');
    setTab('subjects');
    setAdding(true);
  };

  const commitNewRow = () => {
    const cleanName = draftName.trim();
    if (!cleanName) {
      addInputRef.current?.focus();
      return;
    }
    const id = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const parsedG = parseGradeInput(draftGrade);
    const sem = state.useSemesters ? draftSem || state.semesters[0] : undefined;
    const matchedCourse = courses.find((c) => c.name.trim().toLowerCase() === cleanName.toLowerCase());

    setState((cur) => ({
      ...cur,
      items: [
        ...cur.items,
        {
          id,
          name: cleanName,
          grade: parsedG,
          weight: draftWeight > 0 ? draftWeight : isUni ? 5 : 1,
          weightExpr: draftWeightExpr || String(draftWeight),
          ...(sem ? { semester: sem } : {}),
          ...(matchedCourse ? { courseId: matchedCourse.id } : {}),
        },
      ],
    }));
    setDraftName('');
    setDraftGrade('');
    setAdding(false);
    if (sortBy === 'open' && parsedG !== null) setSortBy('order');
  };

  const updateRow = (id: string, patch: Partial<GradeItem>) => {
    setState((cur) => ({
      ...cur,
      items: cur.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };

  const removeRowConfirmed = (item: GradeItem) => {
    const label = item.name.trim() || 'Unbenanntes Fach';
    setConfirmDeleteId(null);
    setMenuId(null);
    undoable(`Fach „${label}“ gelöscht`, () => {
      setState((cur) => ({ ...cur, items: cur.items.filter((it) => it.id !== item.id) }));
    });
  };

  const addSubGrade = (itemId: string) => {
    const pid = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    setExpanded((e) => ({ ...e, [itemId]: true }));
    setMenuId(null);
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

  const removeSubGradeConfirmed = (itemId: string, part: SubGrade) => {
    const label = part.name.trim() || 'Teilnote';
    setConfirmSubDeleteKey(null);
    undoable(`Teilnote „${label}“ gelöscht`, () => {
      setState((cur) => ({
        ...cur,
        items: cur.items.map((it) => {
          if (it.id !== itemId) return it;
          const nextParts = (it.parts ?? []).filter((p) => p.id !== part.id);
          return { ...it, parts: nextParts.length ? nextParts : undefined };
        }),
      }));
    });
  };

  const importCourses = () => {
    if (!unimportedCourses.length) return;
    const defW = isUni ? 5 : 1;
    const sem = state.useSemesters
      ? state.activeSemester !== '__all__'
        ? state.activeSemester
        : state.semesters[0]
      : undefined;
    const fresh: GradeItem[] = unimportedCourses.map((c, idx) => ({
      id: `gc_${c.id}_${Date.now().toString(36)}_${idx}`,
      courseId: c.id,
      name: c.name,
      grade: null,
      weight: defW,
      weightExpr: String(defW),
      ...(sem ? { semester: sem } : {}),
    }));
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

  const removeSemesterConfirmed = (sem: string) => {
    if (state.semesters.length <= 1) return;
    const fallback = state.semesters.find((s) => s !== sem) ?? 'Semester 1';
    setConfirmSemDelete(null);
    undoable(`Semester „${sem}“ entfernt`, () => {
      setState((cur) => ({
        ...cur,
        semesters: cur.semesters.filter((s) => s !== sem),
        activeSemester: cur.activeSemester === sem ? '__all__' : cur.activeSemester,
        items: cur.items.map((it) => (it.semester === sem ? { ...it, semester: fallback } : it)),
      }));
    });
  };

  const updateCustom = (patch: Partial<CustomGradeScale>) => {
    setState((cur) => {
      const nextCustom = { ...cur.customScale, ...patch };
      const nextMeta = resolveGradeMeta('custom', nextCustom);
      setTarget((t) => Math.min(nextMeta.max, Math.max(nextMeta.min, t)));
      return { ...cur, customScale: nextCustom };
    });
  };

  const focusSubjectFromChart = (id: string) => {
    setTab('subjects');
    setSortBy('order');
    setExpanded((e) => ({ ...e, [id]: true }));
    requestAnimationFrame(() => {
      cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const unitLabel = isUni ? 'ECTS / Gew.' : 'Gewicht';
  const itemLabel = isGym || state.mode === 'pts-15' ? 'Fach' : 'Modul / Fach';
  const roundingMeta = ROUNDING_OPTIONS.find((r) => r.id === state.rounding);

  // SVG gauge geometry (r = 52 around center 64,64)
  const R = 52;
  const CIRC = 2 * Math.PI * R;
  const dash = Math.max(0, Math.min(CIRC, heroRatio * CIRC));
  const passAngleRad = (-90 + passRatio * 360) * (Math.PI / 180);
  const tickX1 = 64 + (R - 6) * Math.cos(passAngleRad);
  const tickY1 = 64 + (R - 6) * Math.sin(passAngleRad);
  const tickX2 = 64 + (R + 6) * Math.cos(passAngleRad);
  const tickY2 = 64 + (R + 6) * Math.sin(passAngleRad);

  // Presets for Zielrechner slider
  const targetPresets = useMemo(() => {
    const roundStep = (v: number) => Math.round(Math.round(v / meta.step) * meta.step * 100) / 100;
    const bestVal = meta.higherIsBetter ? meta.max : meta.min;
    const goodVal = roundStep(meta.pass + (bestVal - meta.pass) * 0.45);
    const topVal = roundStep(meta.pass + (bestVal - meta.pass) * 0.78);
    return [
      { label: 'Bestanden', val: meta.pass },
      { label: 'Gut', val: goodVal },
      { label: 'Top', val: topVal },
    ];
  }, [meta]);

  return (
    <section className="panel grade-tool">
      {/* Header */}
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
            Notenübersicht, gewichtete Teilnoten &amp; Prüfungs-Zielrechner — geschützt mit Lösch-Bestätigung und Rückgängig.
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

      {/* Collapsible Gear Settings */}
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
                          confirmSemDelete === s ? (
                            <span className="gc-sem-confirm">
                              <button type="button" className="gc-sem-yes" onClick={() => removeSemesterConfirmed(s)}>
                                Entfernen?
                              </button>
                              <button type="button" onClick={() => setConfirmSemDelete(null)} aria-label="Abbrechen">
                                ✕
                              </button>
                            </span>
                          ) : (
                            <button type="button" aria-label={`${s} entfernen`} onClick={() => setConfirmSemDelete(s)}>
                              ×
                            </button>
                          )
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

      {/* Semester Tabs */}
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

      {/* Top Visual Hero Dashboard */}
      <div className="gc-hero">
        {/* Radial Gauge */}
        <div className={`gc-gauge-card gc-q-${heroQuality}`}>
          <div className="gc-gauge-wrap">
            <svg viewBox="0 0 128 128" className="gc-gauge-svg" aria-hidden="true">
              <circle cx="64" cy="64" r={R} className="gc-gauge-track" />
              {average !== null && (
                <circle
                  cx="64"
                  cy="64"
                  r={R}
                  className="gc-gauge-arc"
                  strokeDasharray={`${dash} ${CIRC}`}
                  transform="rotate(-90 64 64)"
                />
              )}
              <line x1={tickX1} y1={tickY1} x2={tickX2} y2={tickY2} className="gc-gauge-pass-tick" />
            </svg>
            <div className="gc-gauge-center">
              <strong className="mono">
                {isGym && plusSummary
                  ? plusSummary.gradedCount > 0
                    ? fmtSigned(plusSummary.net)
                    : '–'
                  : average !== null
                    ? fmtGrade(average)
                    : '–'}
              </strong>
              <span>
                {isGym && plusSummary
                  ? average !== null
                    ? `Ø ${fmtGrade(average)}`
                    : 'Pluspunkte'
                  : state.useSemesters && state.activeSemester !== '__all__'
                    ? state.activeSemester
                    : 'Schnitt'}
              </span>
            </div>
          </div>

          <div className="gc-gauge-status">
            {isGym && plusSummary ? (
              plusSummary.gradedCount > 0 ? (
                <span className={`gc-status-pill ${plusSummary.promoted ? 'ok' : 'bad'}`}>
                  {plusSummary.promoted ? 'Promoviert' : 'Gefährdet'}
                </span>
              ) : (
                <span className="gc-status-pill empty">Noch keine Note</span>
              )
            ) : average !== null ? (
              <span className={`gc-status-pill ${isPassing(average, meta) ? 'ok' : 'bad'}`}>
                {isPassing(average, meta) ? 'Bestanden' : 'Unter Grenze'}
              </span>
            ) : (
              <span className="gc-status-pill empty">Noch keine Note</span>
            )}
          </div>
        </div>

        {/* KPI Grid */}
        <div className="gc-kpi-card">
          {isGym && plusSummary ? (
            <>
              <div className="gc-kpis">
                <div className="gc-kpi">
                  <small>Pluspunkte</small>
                  <b className="mono ok-txt">+{fmtGrade(plusSummary.plus)}</b>
                </div>
                <div className="gc-kpi">
                  <small>Minuspunkte</small>
                  <b className="mono bad-txt">−{fmtGrade(plusSummary.minus)}</b>
                </div>
                <div className="gc-kpi">
                  <small>Schnitt</small>
                  <b className="mono">{average !== null ? fmtGrade(average) : '–'}</b>
                </div>
                <div className="gc-kpi">
                  <small>Noten &lt; 4,0</small>
                  <b className={`mono ${plusSummary.insufficientCount > state.maxInsufficient ? 'bad-txt' : ''}`}>
                    {plusSummary.insufficientCount}/{state.maxInsufficient}
                  </b>
                </div>
              </div>
              {plusSummary.plus + plusSummary.minus > 0 && (
                <div className="gc-balance-bar" title={`Plus ${fmtGrade(plusSummary.plus)} vs. Minus ${fmtGrade(plusSummary.minus)}`}>
                  <span
                    className="gc-balance-plus"
                    style={{ width: `${(plusSummary.plus / (plusSummary.plus + plusSummary.minus)) * 100}%` }}
                  />
                  <span
                    className="gc-balance-minus"
                    style={{ width: `${(plusSummary.minus / (plusSummary.plus + plusSummary.minus)) * 100}%` }}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="gc-kpis">
              <div className="gc-kpi">
                <small>Benotet</small>
                <b className="mono">
                  {gradedCount} / {visibleItems.length}
                </b>
              </div>
              <div className="gc-kpi">
                <small>{unitLabel}</small>
                <b className="mono">{String(Math.round(totalWeight * 100) / 100).replace('.', ',')}</b>
              </div>
              <div className="gc-kpi">
                <small>Bestes Fach</small>
                <b className="gc-kpi-subj" title={bestEntry?.it.name || ''}>
                  {bestEntry ? `${fmtGrade(bestEntry.eff!)} · ${bestEntry.it.name || 'Fach'}` : '–'}
                </b>
              </div>
              <div className="gc-kpi">
                <small>Schwächstes Fach</small>
                <b className="gc-kpi-subj" title={worstEntry?.it.name || ''}>
                  {worstEntry && worstEntry.eff !== null ? `${fmtGrade(worstEntry.eff)} · ${worstEntry.it.name || 'Fach'}` : '–'}
                </b>
              </div>
            </div>
          )}
          {overallAvg && overallAvg.average !== null && (
            <div className="gc-overall-hint">
              Gesamtschnitt (alle Semester): <strong className="mono">{fmtGrade(overallAvg.average)}</strong>
            </div>
          )}
        </div>

        {/* Visual Bar Chart of Graded Subjects */}
        <div className="gc-chart-card">
          <div className="gc-chart-head">
            <span>Fächer-Verlauf</span>
            <span className="gc-pass-legend">Grenze {fmtGrade(meta.pass)}</span>
          </div>
          {gradedEntries.length === 0 ? (
            <div className="gc-chart-empty">
              <IconChart size={22} />
              <span>Sobald Noten eingetragen sind, siehst du hier alle {isGym ? 'Fächer' : 'Module'} im direkten Vergleich.</span>
            </div>
          ) : (
            <div className="gc-chart-plot">
              <div className="gc-chart-pass-line" style={{ bottom: `${passRatio * 100}%` }}>
                <span>{fmtGrade(meta.pass)}</span>
              </div>
              <div className="gc-chart-bars">
                {gradedEntries.map(({ it, eff, accentVar, quality, ratio }) => {
                  const pct = Math.max(8, Math.round(ratio * 100));
                  const label = it.name.trim() || 'Fach';
                  return (
                    <button
                      key={it.id}
                      type="button"
                      className="gc-bar-col"
                      title={`${label}: ${fmtGrade(eff!)} (klicken zum Bearbeiten)`}
                      onClick={() => focusSubjectFromChart(it.id)}
                    >
                      <span className="gc-bar-val mono">{fmtGrade(eff!)}</span>
                      <span className="gc-bar-track">
                        <span className={`gc-bar-fill gc-q-${quality}`} style={{ height: `${pct}%` }} />
                      </span>
                      <span className="gc-bar-label">
                        <i style={{ background: accentVar }} />
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Switcher & Actions Toolbar */}
      <div className="gc-toolbar">
        <div className="gc-seg-tabs" role="tablist" aria-label="Notenrechner Bereiche">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'subjects'}
            className={`gc-seg-btn nav-c2${tab === 'subjects' ? ' on' : ''}`}
            onClick={() => setTab('subjects')}
          >
            <IconGrid size={14} /> {isGym ? 'Fächer' : 'Fächer & Module'}
            <span className="gc-count-pill">{visibleItems.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'target'}
            className={`gc-seg-btn nav-c5${tab === 'target' ? ' on' : ''}`}
            onClick={() => setTab('target')}
          >
            <IconTarget size={14} /> Zielrechner
          </button>
        </div>

        {tab === 'subjects' && (
          <div className="gc-toolbar-right">
            {visibleItems.length > 1 && (
              <select
                className="input sm gc-sort-select"
                aria-label="Fächer sortieren oder filtern"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
              >
                <option value="order">Standard</option>
                <option value="best">Beste zuerst</option>
                <option value="worst">Schwächste zuerst</option>
                <option value="open">Nur offene ({openEntries.length})</option>
              </select>
            )}
            {unimportedCourses.length > 0 && (
              <button
                type="button"
                className="btn outline sm"
                onClick={importCourses}
                title="Noch fehlende Fächer aus deiner Bibliothek übernehmen"
              >
                <IconLibrary size={14} /> Aus Bibliothek ({unimportedCourses.length})
              </button>
            )}
            {unimportedExams.length > 0 && (
              <button
                type="button"
                className="btn outline sm"
                onClick={importExams}
                title="Prüfungstermine aus dem Kalender übernehmen"
              >
                <IconTarget size={14} /> Aus Prüfungen ({unimportedExams.length})
              </button>
            )}
            <button type="button" className="btn primary sm" onClick={openQuickAdd}>
              <IconPlus size={14} /> {isGym ? 'Fach hinzufügen' : 'Modul hinzufügen'}
            </button>
          </div>
        )}
      </div>

      {/* Tab 1: Quiet Subject Cards */}
      {tab === 'subjects' ? (
        <div className="gc-list-section">
          {/* Quick-Add Card */}
          {adding && (
            <form
              className="gc-add-card"
              onSubmit={(e) => {
                e.preventDefault();
                commitNewRow();
              }}
            >
              <div className="gc-add-head">
                <b>Neues {itemLabel} eintragen</b>
                <button type="button" className="icon-btn sm" aria-label="Abbrechen" onClick={() => setAdding(false)}>
                  <IconClose size={14} />
                </button>
              </div>
              <div className="gc-add-grid">
                <label className="gc-field">
                  <small>{itemLabel}</small>
                  <input
                    ref={addInputRef}
                    className="input sm"
                    value={draftName}
                    placeholder={isGym ? 'z. B. Mathematik …' : 'z. B. Algorithmen …'}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Escape' && setAdding(false)}
                  />
                </label>
                <label className="gc-field">
                  <small>Note (optional)</small>
                  <input
                    type="number"
                    className="input sm mono"
                    min={meta.min}
                    max={meta.max}
                    step={meta.step}
                    placeholder="offen"
                    value={draftGrade}
                    onChange={(e) => setDraftGrade(e.target.value)}
                  />
                </label>
                <label className="gc-field">
                  <small>{unitLabel}</small>
                  <WeightInput
                    weight={draftWeight}
                    weightExpr={draftWeightExpr}
                    placeholder={isUni ? '5' : '1'}
                    ariaLabel={`Gewicht für neues ${itemLabel}`}
                    onCommit={(w, expr) => {
                      setDraftWeight(w);
                      setDraftWeightExpr(expr);
                    }}
                  />
                </label>
                {state.useSemesters && (
                  <label className="gc-field">
                    <small>Semester</small>
                    <select className="input sm" value={draftSem} onChange={(e) => setDraftSem(e.target.value)}>
                      {state.semesters.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div className="gc-add-foot">
                <button type="button" className="btn outline sm" onClick={() => setAdding(false)}>
                  Abbrechen
                </button>
                <button type="submit" className="btn primary sm" disabled={!draftName.trim()}>
                  <IconCheck size={14} /> Speichern
                </button>
              </div>
            </form>
          )}

          {visibleItems.length === 0 ? (
            <div className="grade-empty">
              <b>Noch keine {isGym ? 'Fächer' : 'Module'} eingetragen</b>
              <p className="muted small">
                Trage deine {isGym ? 'Fächer' : 'Module'} Schritt für Schritt ein oder übernimm deine Kurse aus der Bibliothek.
              </p>
              <div className="row-gap" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn primary sm" onClick={openQuickAdd}>
                  <IconPlus size={14} /> Erstes {isGym ? 'Fach' : 'Modul'} eintragen
                </button>
                {unimportedCourses.length > 0 && (
                  <button type="button" className="btn outline sm" onClick={importCourses}>
                    <IconLibrary size={14} /> Kurse aus Bibliothek übernehmen ({unimportedCourses.length})
                  </button>
                )}
              </div>
            </div>
          ) : displayItems.length === 0 ? (
            <div className="grade-empty">
              <b>Alle {visibleItems.length} Einträge haben bereits eine Note</b>
              <p className="muted small">Es sind aktuell keine offenen Fächer ohne Note vorhanden.</p>
              <button type="button" className="btn outline sm" onClick={() => setSortBy('order')}>
                Alle anzeigen
              </button>
            </div>
          ) : (
            <div className="gc-cards">
              {displayItems.map(({ it, eff, accentVar, quality, ratio }) => {
                const hasParts = Boolean(it.parts && it.parts.length > 0);
                const isOpen = !!expanded[it.id];
                const isMenuOpen = menuId === it.id;
                const isConfirmDelete = confirmDeleteId === it.id;
                const gradedParts = (it.parts ?? []).filter((p) => p.grade !== null).length;
                const subTotalW = (it.parts ?? []).reduce((a, p) => a + (Number.isFinite(p.weight) && p.weight > 0 ? p.weight : 0), 0);
                const subNeed = hasParts ? neededSubGradeForTarget(it.parts!, meta.pass, meta) : null;
                const rowPlus =
                  isGym && eff !== null
                    ? eff >= 4
                      ? (eff - 4) * it.weight
                      : (eff - 4) * (state.doublePenalty ? 2 : 1) * it.weight
                    : null;
                const displayTitle = it.name.trim() || `Unbenanntes ${itemLabel}`;
                const partsCount = it.parts?.length ?? 0;

                return (
                  <div
                    key={it.id}
                    ref={(el) => {
                      cardRefs.current[it.id] = el;
                    }}
                    style={{ ['--gc-acc' as string]: accentVar }}
                    className={`gc-card${isOpen ? ' open' : ''}${isConfirmDelete ? ' confirming' : ''}`}
                  >
                    {/* Quiet Read Header */}
                    <div
                      className="gc-card-main"
                      role="button"
                      tabIndex={0}
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('button, a, input, select')) return;
                        setExpanded((ex) => ({ ...ex, [it.id]: !ex[it.id] }));
                      }}
                      onKeyDown={(e) => {
                        if ((e.target as HTMLElement).closest('button, a, input, select')) return;
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setExpanded((ex) => ({ ...ex, [it.id]: !ex[it.id] }));
                        }
                      }}
                    >
                      <span className="gc-card-accent" aria-hidden="true" />

                      <div className="gc-card-info">
                        <div className="gc-card-title-row">
                          <span className={`gc-card-title${!it.name.trim() ? ' muted' : ''}`}>{displayTitle}</span>
                          {state.useSemesters && state.activeSemester === '__all__' && (
                            <span className="gc-meta-chip">{it.semester || state.semesters[0]}</span>
                          )}
                        </div>
                        <div className="gc-card-meta">
                          <span className="gc-meta-chip mono">
                            {isUni ? `${formatWeightDisplay(it.weight, it.weightExpr)} ECTS` : `Gewicht ${formatWeightDisplay(it.weight, it.weightExpr)}`}
                          </span>
                          {hasParts && (
                            <span className="gc-meta-chip">
                              Teilnoten {gradedParts}/{partsCount}
                            </span>
                          )}
                          {rowPlus !== null && (
                            <span className={`gc-meta-chip mono ${rowPlus >= 0 ? 'ok' : 'bad'}`}>{fmtSigned(rowPlus)} Pkt</span>
                          )}
                        </div>
                      </div>

                      <div className="gc-card-meter" aria-hidden="true">
                        <div className="gc-card-bar-track">
                          <div className={`gc-card-bar-fill gc-q-${quality}`} style={{ width: `${eff !== null ? Math.max(4, ratio * 100) : 0}%` }} />
                          <span className="gc-card-bar-pass" style={{ left: `${passRatio * 100}%` }} />
                        </div>
                      </div>

                      <div className="gc-card-right">
                        <span className={`gc-grade-pill mono gc-q-${quality}`} title={hasParts ? 'Aus Teilnoten berechnet' : 'Direktnote'}>
                          {eff !== null ? fmtGrade(eff) : 'Offen'}
                        </span>

                        <button
                          type="button"
                          className="icon-btn sm"
                          aria-label={isOpen ? 'Einklappen' : 'Bearbeiten & Teilnoten'}
                          onClick={() => setExpanded((ex) => ({ ...ex, [it.id]: !ex[it.id] }))}
                        >
                          <IconChevronDown size={15} className={isOpen ? 'rot180' : ''} />
                        </button>

                        <div className="gc-menu-wrap">
                          <button
                            type="button"
                            className="icon-btn sm"
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            aria-label={`Aktionen für ${displayTitle}`}
                            onClick={() => setMenuId((cur) => (cur === it.id ? null : it.id))}
                          >
                            <IconMore size={15} />
                          </button>

                          {isMenuOpen && (
                            <div className="add-menu gc-card-menu" role="menu">
                              <button
                                type="button"
                                role="menuitem"
                                className="nav-c2"
                                onClick={() => {
                                  setMenuId(null);
                                  setExpanded((ex) => ({ ...ex, [it.id]: true }));
                                }}
                              >
                                <IconEdit size={14} /> Bearbeiten
                              </button>
                              <button type="button" role="menuitem" className="nav-c5" onClick={() => addSubGrade(it.id)}>
                                <IconPlus size={14} /> Teilnote hinzufügen
                              </button>
                              <hr />
                              <button
                                type="button"
                                role="menuitem"
                                className="danger nav-danger"
                                onClick={() => {
                                  setMenuId(null);
                                  setConfirmDeleteId(it.id);
                                }}
                              >
                                <IconTrash size={14} /> Löschen …
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Triple-Safe Delete Confirmation Banner */}
                    {isConfirmDelete && (
                      <div className="gc-confirm-bar" role="alert">
                        <span>
                          Fach <b>„{displayTitle}“</b>
                          {partsCount > 0 && ` (inkl. ${partsCount} Teilnote${partsCount === 1 ? '' : 'n'})`} wirklich löschen?
                        </span>
                        <div className="gc-confirm-acts">
                          <button type="button" className="btn outline sm" onClick={() => setConfirmDeleteId(null)}>
                            Abbrechen
                          </button>
                          <button type="button" className="btn danger sm" onClick={() => removeRowConfirmed(it)}>
                            <IconTrash size={13} /> Endgültig löschen
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expanded Edit & Teilnoten Area */}
                    {isOpen && (
                      <div className="gc-card-edit">
                        <div className="gc-edit-grid">
                          <label className="gc-field">
                            <small>{itemLabel}</small>
                            <input
                              className="input sm"
                              value={it.name}
                              placeholder={isGym ? 'z. B. Mathematik …' : 'z. B. Algorithmen …'}
                              aria-label="Fach- oder Modulname"
                              onChange={(e) => updateRow(it.id, { name: e.target.value })}
                            />
                          </label>

                          <label className="gc-field">
                            <small>{hasParts ? 'Note (aus Teilnoten)' : 'Note'}</small>
                            {hasParts ? (
                              <div className={`gc-computed-box mono gc-q-${quality}`} title="Wird automatisch aus den Teilnoten berechnet">
                                {eff !== null ? fmtGrade(eff) : '–'}
                              </div>
                            ) : (
                              <input
                                type="number"
                                className="input sm mono"
                                min={meta.min}
                                max={meta.max}
                                step={meta.step}
                                placeholder="–"
                                value={it.grade ?? ''}
                                aria-label={`Note für ${displayTitle}`}
                                onChange={(e) => updateRow(it.id, { grade: parseGradeInput(e.target.value) })}
                              />
                            )}
                          </label>

                          <label className="gc-field">
                            <small>{unitLabel}</small>
                            <WeightInput
                              weight={it.weight}
                              weightExpr={it.weightExpr}
                              placeholder={isUni ? '5' : '1'}
                              ariaLabel={`Gewichtung für ${displayTitle}`}
                              onCommit={(w, expr) => updateRow(it.id, { weight: w, weightExpr: expr })}
                            />
                          </label>

                          {state.useSemesters && (
                            <label className="gc-field">
                              <small>Semester</small>
                              <select
                                className="input sm"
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
                            </label>
                          )}
                        </div>

                        {/* Teilnoten Section */}
                        <div className="gc-sub-wrap">
                          <div className="gc-sub-header">
                            <b>Teilnoten</b>
                            <span className="muted small">
                              {hasParts
                                ? 'Anteil z. B. als Prozent (30%) oder Bruch (1/3)'
                                : 'Optional: setzt sich die Note aus Prüfungen/Projekten zusammen?'}
                            </span>
                          </div>

                          {hasParts && (
                            <div className="grade-sublist">
                              <div className="grade-sub-head">
                                <span>Teilnote</span>
                                <span>Note</span>
                                <span>Anteil</span>
                                <span />
                              </div>
                              {it.parts!.map((p) => {
                                const sharePct = subTotalW > 0 ? Math.round((p.weight / subTotalW) * 100) : 0;
                                const subKey = `${it.id}:${p.id}`;
                                const isSubConfirm = confirmSubDeleteKey === subKey;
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
                                        ariaLabel={`Anteil für ${p.name}`}
                                        onCommit={(w, expr) => updateSubGrade(it.id, p.id, { weight: w, weightExpr: expr })}
                                      />
                                      {it.parts!.length > 1 && <small className="grade-share-pct">{sharePct}%</small>}
                                    </div>
                                    <div className="gc-sub-del-cell">
                                      {isSubConfirm ? (
                                        <div className="gc-sub-confirm">
                                          <button
                                            type="button"
                                            className="btn danger sm"
                                            onClick={() => removeSubGradeConfirmed(it.id, p)}
                                          >
                                            Löschen?
                                          </button>
                                          <button
                                            type="button"
                                            className="icon-btn sm"
                                            aria-label="Abbrechen"
                                            onClick={() => setConfirmSubDeleteKey(null)}
                                          >
                                            <IconClose size={12} />
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          className="icon-btn sm"
                                          aria-label={`${p.name || 'Teilnote'} entfernen`}
                                          onClick={() => setConfirmSubDeleteKey(subKey)}
                                        >
                                          <IconTrash size={13} />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <div className="gc-edit-foot">
                            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                              <button type="button" className="btn outline sm" onClick={() => addSubGrade(it.id)}>
                                <IconPlus size={13} /> {hasParts ? 'Weitere Teilnote' : 'Teilnoten anlegen'}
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

                            <button
                              type="button"
                              className="btn soft sm"
                              onClick={() => setExpanded((ex) => ({ ...ex, [it.id]: false }))}
                            >
                              <IconCheck size={13} /> Fertig
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Tab 2: Dedicated Zielrechner Simulator */
        <div className="gc-target-view">
          <div className="gc-target-controls">
            <div className="gc-target-head">
              <div>
                <div className="pomo-card-kicker">Was brauche ich in der nächsten Prüfung?</div>
                <p className="muted small">
                  Berechne auf Basis deiner bisherigen Noten, welche Note du für deinen Wunschschnitt brauchst.
                </p>
              </div>
              <span className="gc-target-big-val mono">{fmtGrade(target)}</span>
            </div>

            <label className="grade-slider-row">
              <span>Wunsch-Schnitt festlegen</span>
              <input
                type="range"
                min={meta.min}
                max={meta.max}
                step={meta.step}
                value={Math.min(meta.max, Math.max(meta.min, target))}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </label>

            <div className="gc-preset-row">
              {targetPresets.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  className={`grade-chip-btn${Math.abs(target - pr.val) < 1e-6 ? ' on' : ''}`}
                  onClick={() => setTarget(pr.val)}
                >
                  {pr.label} ({fmtGrade(pr.val)})
                </button>
              ))}
            </div>

            <label className="grade-weight-row">
              <span className="muted small">{isUni ? 'ECTS / Gewicht der nächsten Prüfung' : 'Gewicht (Zahl / Bruch)'}</span>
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

            {openEntries.length > 0 && (
              <div className="gc-open-picks">
                <small className="muted">Gewicht von offenem Fach übernehmen:</small>
                <div className="gc-preset-row">
                  {openEntries.slice(0, 6).map(({ it }) => (
                    <button
                      key={it.id}
                      type="button"
                      className="grade-chip-btn"
                      onClick={() => {
                        setNextWeight(it.weight);
                        setNextWeightExpr(formatWeightDisplay(it.weight, it.weightExpr));
                      }}
                    >
                      {it.name || 'Fach'} ({formatWeightDisplay(it.weight, it.weightExpr)})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="gc-target-result-panel">
            {targetRes ? (
              <>
                <div className={`grade-target-out ${targetRes.status}`}>
                  {targetRes.status === 'guaranteed' && (
                    <>
                      <span className="gc-status-pill ok">Schon sicher erreicht</span>
                      <b className="gc-need-big mono">{fmtGrade(meta.higherIsBetter ? meta.min : meta.max)}</b>
                      <small>
                        Selbst mit der Minimalnote ({fmtGrade(meta.higherIsBetter ? meta.min : meta.max)}) bleibt dein Schnitt bei{' '}
                        {fmtGrade(target)} oder besser.
                      </small>
                    </>
                  )}
                  {targetRes.status === 'reachable' && (
                    <>
                      <span className="gc-status-pill good">Machbar</span>
                      <b className="gc-need-big mono">{fmtGrade(targetRes.needed)}</b>
                      <small>Mit dieser Note erreichst du exakt deinen Wunschschnitt von {fmtGrade(target)}.</small>
                    </>
                  )}
                  {targetRes.status === 'impossible' && (
                    <>
                      <span className="gc-status-pill bad">Außerhalb der Skala</span>
                      <b className="gc-need-big mono">{fmtGrade(targetRes.needed)}</b>
                      <small>
                        Liegt rechnerisch außerhalb ({meta.min}–{meta.max}). Passe dein Ziel oder das Prüfungsgewicht an.
                      </small>
                    </>
                  )}
                </div>

                {/* Visual Scale Comparison Bar */}
                <div className="gc-scale-vis">
                  <div className="gc-scale-track">
                    <span className="gc-scale-pass" style={{ left: `${passRatio * 100}%` }} title={`Grenze ${fmtGrade(meta.pass)}`} />
                    <span
                      className="gc-scale-dot goal"
                      style={{ left: `${gradeScoreRatio(target, meta) * 100}%` }}
                      title={`Ziel ${fmtGrade(target)}`}
                    />
                    {average !== null && (
                      <span
                        className="gc-scale-dot current"
                        style={{ left: `${gradeScoreRatio(average, meta) * 100}%` }}
                        title={`Aktuell ${fmtGrade(average)}`}
                      />
                    )}
                    {targetRes.status === 'reachable' && (
                      <span
                        className="gc-scale-dot need"
                        style={{ left: `${gradeScoreRatio(targetRes.needed, meta) * 100}%` }}
                        title={`Benötigt ${fmtGrade(targetRes.needed)}`}
                      />
                    )}
                  </div>
                  <div className="gc-scale-legend">
                    <span>
                      <i className="dot-cur" /> Aktuell: {average !== null ? fmtGrade(average) : '–'}
                    </span>
                    <span>
                      <i className="dot-goal" /> Ziel: {fmtGrade(target)}
                    </span>
                    <span>
                      <i className="dot-need" /> Nötig: {fmtGrade(targetRes.needed)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="grade-target-out">
                <b>Gewicht größer 0 eingeben</b>
                <small className="muted">Gib ein positives Prüfungsgewicht ein, um die benötigte Note zu berechnen.</small>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
