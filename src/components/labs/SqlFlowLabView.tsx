import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  SQL_DATASET_PRESETS,
  runSqlPipeline,
  type SqlAggregateOp,
  type SqlCell,
  type SqlJoinPair,
  type SqlJoinType,
  type SqlOperator,
  type SqlPipelineStage,
  type SqlStep,
  type SqlTable,
} from '../../lib/csLabs';
import { IconCheck, IconChevron, IconCopy, IconPause, IconPlay, IconRefresh } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type SqlFlowLabViewProps = {
  compact?: boolean;
  tables?: SqlTable[];
  initialSteps?: SqlStep[];
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

const ROW_PALETTE = ['#2563eb', '#0d9488', '#7c3aed', '#d97706', '#e11d48', '#0284c7'];
const SQL_OPERATORS: SqlOperator[] = ['=', '!=', '>', '<', '>=', '<='];
const SQL_AGGREGATES: SqlAggregateOp[] = ['COUNT', 'SUM', 'AVG'];

const HEADER_H = 32;
const ROW_H = 34;

function cloneSteps(steps: SqlStep[]): SqlStep[] {
  return steps.map((s) => ({ ...s }));
}

function buildDefaultStepsForCustomTables(tables: SqlTable[]): SqlStep[] {
  const left = tables[0];
  const right = tables[1];
  const out: SqlStep[] = [];
  if (left && right) {
    const shared = left.columns.find((c) => right.columns.includes(c)) ?? left.columns[0] ?? 'id';
    const rKey = right.columns.includes(shared) ? shared : (right.columns[0] ?? 'id');
    out.push({
      id: 'custom-join',
      enabled: true,
      kind: 'join',
      joinType: 'LEFT',
      rightTable: right.name,
      leftKey: shared,
      rightKey: rKey,
    });
  }
  const sampleCol = right?.columns[2] ?? left?.columns[1] ?? left?.columns[0] ?? 'id';
  const sampleVal = right?.rows[0]?.[sampleCol] ?? left?.rows[0]?.[sampleCol] ?? 0;
  out.push({
    id: 'custom-where',
    enabled: false,
    kind: 'where',
    column: sampleCol,
    op: typeof sampleVal === 'number' ? '>=' : '=',
    value: typeof sampleVal === 'number' || typeof sampleVal === 'string' ? sampleVal : 0,
  });
  return out;
}

function renderCell(val: SqlCell) {
  if (val === null || val === undefined) {
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '1px 6px',
          borderRadius: 5,
          fontSize: 10.5,
          fontWeight: 700,
          fontFamily: 'var(--mono, monospace)',
          background: 'var(--warn-soft)',
          color: 'var(--warn-ink)',
          border: '1px solid var(--warn, var(--warn-ink))',
        }}
      >
        NULL
      </span>
    );
  }
  return <span>{String(val)}</span>;
}

function highlightSqlQuery(sql: string) {
  const keywords = new Set([
    'SELECT',
    'FROM',
    'INNER',
    'LEFT',
    'JOIN',
    'ON',
    'WHERE',
    'GROUP',
    'BY',
    'HAVING',
    'ORDER',
    'AS',
    'ASC',
    'DESC',
    'COUNT',
    'SUM',
    'AVG',
  ]);
  return sql.split('\n').map((line, li) => (
    <div key={li} style={{ whiteSpace: 'pre-wrap' }}>
      {line.split(/(\s+|\(|\)|,)/).map((tok, ti) => {
        if (keywords.has(tok.toUpperCase())) {
          return (
            <span key={ti} style={{ color: 'var(--primary)', fontWeight: 700 }}>
              {tok}
            </span>
          );
        }
        return <span key={ti}>{tok}</span>;
      })}
    </div>
  ));
}

export function SqlFlowLabView({
  compact = false,
  tables,
  initialSteps,
  ask,
  onSolved,
  defaultCourseId,
}: SqlFlowLabViewProps) {
  const hasCustomTables = Boolean(tables && tables.length > 0);
  const [presetId, setPresetId] = useState<string>(SQL_DATASET_PRESETS[0].id);

  const activePreset = useMemo(
    () => SQL_DATASET_PRESETS.find((p) => p.id === presetId) ?? SQL_DATASET_PRESETS[0],
    [presetId],
  );

  const activeTables = useMemo(
    () => (hasCustomTables && tables ? tables : activePreset.tables),
    [hasCustomTables, tables, activePreset],
  );

  const [steps, setSteps] = useState<SqlStep[]>(() => {
    if (initialSteps && initialSteps.length > 0) return cloneSteps(initialSteps);
    if (hasCustomTables && tables) return buildDefaultStepsForCustomTables(tables);
    return cloneSteps(SQL_DATASET_PRESETS[0].defaultSteps);
  });

  const [activeStageIdx, setActiveStageIdx] = useState<number>(1);
  const [playing, setPlaying] = useState(false);
  const [hoveredLeftIdx, setHoveredLeftIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [solved, setSolved] = useState(false);
  const solvedRef = useRef(false);

  const pipeline = useMemo(() => runSqlPipeline(activeTables, steps), [activeTables, steps]);

  // Clamp active stage index whenever enabled steps change
  const clampedStageIdx = Math.min(activeStageIdx, Math.max(0, pipeline.stages.length - 1));
  const activeStage: SqlPipelineStage = pipeline.stages[clampedStageIdx] ?? pipeline.stages[0];
  const prevStage: SqlPipelineStage | null =
    clampedStageIdx > 0 ? pipeline.stages[clampedStageIdx - 1] : null;

  // Step-by-step playback timer
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveStageIdx((prev) => {
        if (prev + 1 >= pipeline.stages.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1350);
    return () => window.clearInterval(id);
  }, [playing, pipeline.stages.length]);

  const switchPreset = (nextId: string) => {
    const found = SQL_DATASET_PRESETS.find((p) => p.id === nextId);
    if (!found) return;
    setPresetId(nextId);
    setSteps(cloneSteps(found.defaultSteps));
    setActiveStageIdx(1);
    setPlaying(false);
    setHoveredLeftIdx(null);
  };

  const resetCurrent = () => {
    if (initialSteps && initialSteps.length > 0) {
      setSteps(cloneSteps(initialSteps));
    } else if (hasCustomTables && tables) {
      setSteps(buildDefaultStepsForCustomTables(tables));
    } else {
      setSteps(cloneSteps(activePreset.defaultSteps));
    }
    setActiveStageIdx(1);
    setPlaying(false);
    setHoveredLeftIdx(null);
  };

  const updateStep = (index: number, patch: Partial<SqlStep>) => {
    setSteps((prev) =>
      prev.map((s, i) => (i === index ? ({ ...s, ...patch } as SqlStep) : s)),
    );
  };

  const addQuickStep = (kind: 'where' | 'groupBy' | 'orderBy') => {
    const cols = pipeline.finalColumns.length > 0 ? pipeline.finalColumns : activeTables[0]?.columns ?? ['id'];
    const numCol =
      cols.find((c) => pipeline.finalRows.some((r) => typeof r[c] === 'number')) ?? cols[cols.length - 1] ?? 'id';
    const grpCol = cols.find((c) => pipeline.finalRows.some((r) => typeof r[c] === 'string')) ?? cols[0] ?? 'id';

    setSteps((prev) => {
      const next: SqlStep[] = [...prev];
      if (kind === 'where') {
        next.push({
          id: `where-${Date.now()}`,
          enabled: true,
          kind: 'where',
          column: numCol,
          op: '>=',
          value: 50,
        });
      } else if (kind === 'groupBy') {
        next.push({
          id: `group-${Date.now()}`,
          enabled: true,
          kind: 'groupBy',
          groupColumn: grpCol,
          aggregate: 'COUNT',
          aggColumn: '*',
          alias: 'anzahl',
        });
      } else {
        next.push({
          id: `order-${Date.now()}`,
          enabled: true,
          kind: 'orderBy',
          column: numCol,
          direction: 'DESC',
        });
      }
      return next;
    });
  };

  // Columns available before each step index (for dropdowns)
  const columnsBeforeStep = useMemo(() => {
    const map = new Map<number, string[]>();
    let cols = [...(activeTables[0]?.columns ?? [])];
    steps.forEach((step, idx) => {
      map.set(idx, [...cols]);
      const stageForStep = pipeline.stages.find((st) => st.stepIndex === idx);
      if (stageForStep) {
        cols = [...stageForStep.columns];
      }
    });
    return map;
  }, [activeTables, steps, pipeline.stages]);

  const joinStage = useMemo(
    () => pipeline.stages.find((st) => st.step?.kind === 'join') ?? null,
    [pipeline.stages],
  );

  const handleCopySql = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(pipeline.sqlQuery).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleConfirmMission = () => {
    if (!solvedRef.current) {
      solvedRef.current = true;
      setSolved(true);
      onSolved?.();
    }
  };

  // Flashcard payload for SaveCardButton
  const cardPayload = useMemo(() => {
    const joinStep = steps.find((s) => s.kind === 'join' && s.enabled !== false);
    const joinKind = joinStep && joinStep.kind === 'join' ? joinStep.joinType : 'INNER';
    const front =
      joinKind === 'LEFT'
        ? 'Was unterscheidet einen LEFT JOIN von einem INNER JOIN in SQL?'
        : 'Wie verknüpft und filtert SQL Daten in einer Pipeline (JOIN → WHERE → GROUP BY)?';
    const back =
      joinKind === 'LEFT'
        ? `Ein LEFT JOIN behält ALLE Zeilen der linken Tabelle (${pipeline.baseTable.name}) bei. Gibt es in ${pipeline.rightTable?.name ?? 'der rechten Tabelle'} keinen Treffer, werden die rechten Spalten mit NULL aufgefüllt.\n\nBeispiel-Abfrage:\n${pipeline.sqlQuery}`
        : `Ausführungsreihenfolge: FROM → JOIN (Zeilenpaare bilden) → WHERE (Zeilen filtern) → GROUP BY (Gruppen falten & aggregieren) → HAVING → ORDER BY.\n\nAktuelle Abfrage (${pipeline.finalRows.length} Ergebniszeilen):\n${pipeline.sqlQuery}`;
    return {
      front,
      back,
      hint: 'LEFT JOIN = links bleibt komplett, fehlende Treffer rechts werden NULL.',
    };
  }, [steps, pipeline]);

  const cardStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: compact ? 12 : 16,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 10 : 12,
  };

  const leftTable = pipeline.baseTable;
  const rightTable = pipeline.rightTable ?? activeTables[1];
  const showJoinRibbons =
    Boolean(rightTable) &&
    (activeStage.step?.kind === 'join' || (activeStage.stepIndex === -1 && Boolean(joinStage)));
  const ribbonSourceStage = activeStage.step?.kind === 'join' ? activeStage : joinStage;
  const joinPairs: SqlJoinPair[] = ribbonSourceStage?.joinPairs ?? [];
  const unmatchedLeftSet = new Set(ribbonSourceStage?.unmatchedLeftIndices ?? []);
  const unmatchedRightSet = new Set(ribbonSourceStage?.unmatchedRightIndices ?? []);

  const maxJoinRows = Math.max(leftTable.rows.length, rightTable?.rows.length ?? 0, 1);
  const svgHeight = HEADER_H + maxJoinRows * ROW_H + 12;

  const hasWhere = steps.some((s) => s.kind === 'where');
  const hasGroup = steps.some((s) => s.kind === 'groupBy');
  const hasOrder = steps.some((s) => s.kind === 'orderBy');

  return (
    <div style={cardStyle}>
      {/* Top Bar: Datasets + Reset + SaveCardButton */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          {!hasCustomTables ? (
            SQL_DATASET_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`btn sm ${presetId === p.id ? 'primary' : 'outline'}`}
                onClick={() => switchPreset(p.id)}
              >
                {p.title}
              </button>
            ))
          ) : (
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
              SQL-Flow: {activeTables.map((t) => t.name).join(' ⋈ ')}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn ghost sm" onClick={resetCurrent} title="Zurücksetzen">
            <IconRefresh size={14} />
            <span>Reset</span>
          </button>
          <SaveCardButton
            front={cardPayload.front}
            back={cardPayload.back}
            hint={cardPayload.hint}
            defaultCourseId={defaultCourseId}
            compact
          />
        </div>
      </div>

      {/* Mission Banner */}
      {(ask || !hasCustomTables) && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: `1px solid ${solved ? 'var(--ok)' : 'var(--border)'}`,
            background: solved ? 'var(--ok-soft)' : 'var(--surface-2)',
            color: solved ? 'var(--ok-ink)' : 'var(--text)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 12.5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
            {solved && <IconCheck size={16} />}
            <span>{ask ?? activePreset.missionHint}</span>
          </div>
          {ask && onSolved && (
            <button
              type="button"
              className={`btn sm ${solved ? 'ghost' : 'primary'}`}
              onClick={handleConfirmMission}
              disabled={solved}
            >
              <IconCheck size={14} />
              <span>{solved ? 'Abgeschlossen' : 'Pipeline prüfen'}</span>
            </button>
          )}
        </div>
      )}

      {/* Interactive Pipeline Step Editor */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
          padding: 10,
          borderRadius: 10,
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.4 }}>
            SQL-Pipeline-Bausteine (live berechnet)
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {!hasWhere && (
              <button type="button" className="btn ghost sm" onClick={() => addQuickStep('where')}>
                + WHERE
              </button>
            )}
            {!hasGroup && (
              <button type="button" className="btn ghost sm" onClick={() => addQuickStep('groupBy')}>
                + GROUP BY
              </button>
            )}
            {!hasOrder && (
              <button type="button" className="btn ghost sm" onClick={() => addQuickStep('orderBy')}>
                + ORDER BY
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {steps.map((step, idx) => {
            const enabled = step.enabled !== false;
            const availCols = columnsBeforeStep.get(idx) ?? leftTable.columns;
            const stageIdx = pipeline.stages.findIndex((st) => st.stepIndex === idx);
            const isCurrent = stageIdx >= 0 && stageIdx === clampedStageIdx;

            return (
              <div
                key={step.id ?? `${step.kind}-${idx}`}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 7,
                  padding: '6px 9px',
                  borderRadius: 8,
                  background: isCurrent ? 'var(--primary-soft)' : 'var(--surface)',
                  border: `1px solid ${isCurrent ? 'var(--primary)' : 'var(--border)'}`,
                  opacity: enabled ? 1 : 0.62,
                  fontSize: 12,
                }}
              >
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => {
                    updateStep(idx, { enabled: e.target.checked });
                    if (e.target.checked && stageIdx < 0) {
                      setActiveStageIdx(pipeline.stages.length);
                    }
                  }}
                  title="Baustein aktivieren / deaktivieren"
                />

                {step.kind === 'join' && rightTable && (
                  <>
                    <div style={{ display: 'inline-flex', borderRadius: 6, overflow: 'hidden', border: '1px solid var(--border)' }}>
                      {(['INNER', 'LEFT'] as SqlJoinType[]).map((jt) => (
                        <button
                          key={jt}
                          type="button"
                          onClick={() => {
                            updateStep(idx, { joinType: jt, enabled: true });
                            if (stageIdx >= 0) setActiveStageIdx(stageIdx);
                          }}
                          style={{
                            padding: '2px 8px',
                            fontSize: 11.5,
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer',
                            background: step.joinType === jt ? 'var(--primary)' : 'var(--surface-2)',
                            color: step.joinType === jt ? '#fff' : 'var(--text)',
                          }}
                        >
                          {jt} JOIN
                        </button>
                      ))}
                    </div>
                    <span style={{ fontWeight: 700, fontFamily: 'var(--mono, monospace)' }}>{rightTable.name}</span>
                    <span className="muted">ON</span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={step.leftKey}
                      onChange={(e) => updateStep(idx, { leftKey: e.target.value })}
                    >
                      {leftTable.columns.map((c) => (
                        <option key={c} value={c}>
                          {leftTable.name}.{c}
                        </option>
                      ))}
                    </select>
                    <span>=</span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={step.rightKey}
                      onChange={(e) => updateStep(idx, { rightKey: e.target.value })}
                    >
                      {rightTable.columns.map((c) => (
                        <option key={c} value={c}>
                          {rightTable.name}.{c}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {step.kind === 'where' && (
                  <>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono, monospace)' }}>
                      WHERE
                    </span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={availCols.includes(step.column) ? step.column : (availCols[0] ?? step.column)}
                      onChange={(e) => updateStep(idx, { column: e.target.value, enabled: true })}
                    >
                      {availCols.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5, fontFamily: 'var(--mono, monospace)' }}
                      value={step.op}
                      onChange={(e) => updateStep(idx, { op: e.target.value as SqlOperator, enabled: true })}
                    >
                      {SQL_OPERATORS.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                    <input
                      className="input"
                      style={{ width: 94, padding: '2px 7px', fontSize: 11.5 }}
                      value={String(step.value)}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const asNum = Number(raw);
                        updateStep(idx, {
                          value: raw.trim() !== '' && Number.isFinite(asNum) ? asNum : raw,
                          enabled: true,
                        });
                      }}
                    />
                  </>
                )}

                {step.kind === 'groupBy' && (
                  <>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono, monospace)' }}>
                      GROUP BY
                    </span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={availCols.includes(step.groupColumn) ? step.groupColumn : (availCols[0] ?? step.groupColumn)}
                      onChange={(e) => updateStep(idx, { groupColumn: e.target.value, enabled: true })}
                    >
                      {availCols.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <span className="muted">→</span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5, fontWeight: 700 }}
                      value={step.aggregate}
                      onChange={(e) => updateStep(idx, { aggregate: e.target.value as SqlAggregateOp, enabled: true })}
                    >
                      {SQL_AGGREGATES.map((agg) => (
                        <option key={agg} value={agg}>
                          {agg}
                        </option>
                      ))}
                    </select>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={step.aggColumn}
                      onChange={(e) => updateStep(idx, { aggColumn: e.target.value, enabled: true })}
                    >
                      <option value="*">* (alle Zeilen)</option>
                      {availCols.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {step.kind === 'having' && (
                  <>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono, monospace)' }}>
                      HAVING
                    </span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={availCols.includes(step.column) ? step.column : (availCols[availCols.length - 1] ?? step.column)}
                      onChange={(e) => updateStep(idx, { column: e.target.value, enabled: true })}
                    >
                      {availCols.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={step.op}
                      onChange={(e) => updateStep(idx, { op: e.target.value as SqlOperator, enabled: true })}
                    >
                      {SQL_OPERATORS.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      className="input"
                      style={{ width: 78, padding: '2px 7px', fontSize: 11.5 }}
                      value={step.value}
                      onChange={(e) => updateStep(idx, { value: Number(e.target.value) || 0, enabled: true })}
                    />
                  </>
                )}

                {step.kind === 'orderBy' && (
                  <>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--mono, monospace)' }}>
                      ORDER BY
                    </span>
                    <select
                      className="input"
                      style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                      value={availCols.includes(step.column) ? step.column : (availCols[0] ?? step.column)}
                      onChange={(e) => updateStep(idx, { column: e.target.value, enabled: true })}
                    >
                      {availCols.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn outline sm"
                      style={{ padding: '2px 8px', fontSize: 11 }}
                      onClick={() =>
                        updateStep(idx, { direction: step.direction === 'ASC' ? 'DESC' : 'ASC', enabled: true })
                      }
                    >
                      {step.direction === 'ASC' ? '↑ ASC' : '↓ DESC'}
                    </button>
                  </>
                )}

                {stageIdx >= 0 && (
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ marginLeft: 'auto', fontSize: 11, padding: '2px 7px' }}
                    onClick={() => {
                      setPlaying(false);
                      setActiveStageIdx(stageIdx);
                    }}
                  >
                    Anzeigen ({pipeline.stages[stageIdx].rows.length} Z.)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step-by-step Playback Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        <button
          type="button"
          className="btn outline sm"
          onClick={() => {
            setPlaying(false);
            setActiveStageIdx((i) => Math.max(0, i - 1));
          }}
          disabled={clampedStageIdx <= 0}
          title="Vorheriger Schritt"
        >
          ◀
        </button>
        <button
          type="button"
          className={`btn sm ${playing ? 'primary' : 'outline'}`}
          onClick={() => {
            if (!playing && clampedStageIdx >= pipeline.stages.length - 1) {
              setActiveStageIdx(0);
            }
            setPlaying((p) => !p);
          }}
        >
          {playing ? <IconPause size={13} /> : <IconPlay size={13} />}
          <span>{playing ? 'Pause' : 'Abspielen'}</span>
        </button>
        <button
          type="button"
          className="btn outline sm"
          onClick={() => {
            setPlaying(false);
            setActiveStageIdx((i) => Math.min(pipeline.stages.length - 1, i + 1));
          }}
          disabled={clampedStageIdx >= pipeline.stages.length - 1}
          title="Nächster Schritt"
        >
          ▶
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginLeft: 4 }}>
          {pipeline.stages.map((st, idx) => (
            <div key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {idx > 0 && <IconChevron size={12} style={{ color: 'var(--muted)' }} />}
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setActiveStageIdx(idx);
                }}
                style={{
                  padding: '3px 9px',
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: idx === clampedStageIdx ? 700 : 500,
                  cursor: 'pointer',
                  border: `1px solid ${idx === clampedStageIdx ? 'var(--primary)' : 'var(--border)'}`,
                  background: idx === clampedStageIdx ? 'var(--primary)' : 'var(--surface-2)',
                  color: idx === clampedStageIdx ? '#fff' : 'var(--text)',
                }}
              >
                {idx}. {st.step ? st.step.kind.toUpperCase() : 'FROM'} ({st.rows.length})
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* HERO VISUALIZATION 1: Left & Right Mini-Tables + Colored SVG Bézier Join Ribbons */}
      {showJoinRibbons && rightTable && (
        <div
          style={{
            padding: 10,
            borderRadius: 11,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            overflowX: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
              Visueller Join-Fluss:{' '}
              <span style={{ color: 'var(--primary)' }}>
                {ribbonSourceStage?.step?.kind === 'join' ? `${ribbonSourceStage.step.joinType} JOIN` : 'Tabellen'}
              </span>
            </span>
            <span className="muted" style={{ fontSize: 11 }}>
              Maus über Zeile bewegen hebt passende Bänder hervor ·{' '}
              {ribbonSourceStage?.step?.kind === 'join' && ribbonSourceStage.step.joinType === 'LEFT'
                ? 'Gestrichelte Bänder = NULL-Zeilen (kein Treffer rechts)'
                : 'Ausgegraute Zeilen = im INNER JOIN ohne Treffer verworfen'}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: compact ? 'minmax(160px, 1fr) 92px minmax(170px, 1fr)' : 'minmax(190px, 1fr) 120px minmax(210px, 1fr)',
              alignItems: 'start',
              minWidth: 480,
            }}
          >
            {/* Left Table */}
            <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--surface)' }}>
              <div
                style={{
                  height: HEADER_H,
                  display: 'grid',
                  gridTemplateColumns: `repeat(${leftTable.columns.length}, minmax(0, 1fr))`,
                  alignItems: 'center',
                  background: 'var(--primary-soft)',
                  color: 'var(--primary-ink)',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '0 6px',
                  boxSizing: 'border-box',
                }}
              >
                {leftTable.columns.map((col) => (
                  <span key={col} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {col}
                  </span>
                ))}
              </div>
              {leftTable.rows.map((row, li) => {
                const color = ROW_PALETTE[li % ROW_PALETTE.length];
                const isUnmatched = unmatchedLeftSet.has(li);
                const isInnerDropped =
                  isUnmatched &&
                  ribbonSourceStage?.step?.kind === 'join' &&
                  ribbonSourceStage.step.joinType === 'INNER';
                const isHovered = hoveredLeftIdx === li;
                const dimmed =
                  isInnerDropped || (hoveredLeftIdx !== null && hoveredLeftIdx !== li);

                return (
                  <div
                    key={li}
                    onMouseEnter={() => setHoveredLeftIdx(li)}
                    onMouseLeave={() => setHoveredLeftIdx(null)}
                    style={{
                      height: ROW_H,
                      display: 'grid',
                      gridTemplateColumns: `repeat(${leftTable.columns.length}, minmax(0, 1fr))`,
                      alignItems: 'center',
                      padding: '0 6px',
                      boxSizing: 'border-box',
                      fontSize: 11.5,
                      borderTop: '1px solid var(--border)',
                      borderLeft: `4px solid ${isInnerDropped ? 'var(--muted)' : color}`,
                      background: isHovered ? 'var(--primary-soft)' : 'transparent',
                      opacity: dimmed ? 0.36 : 1,
                      textDecoration: isInnerDropped ? 'line-through' : 'none',
                      transition: 'opacity 180ms ease, background 180ms ease',
                      cursor: 'default',
                    }}
                  >
                    {leftTable.columns.map((col) => (
                      <span key={col} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {renderCell(row[col] ?? null)}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Center SVG Bézier Connectors */}
            <svg
              width="100%"
              height={svgHeight}
              viewBox={`0 0 120 ${svgHeight}`}
              preserveAspectRatio="none"
              role="img"
              aria-label="SQL Join Verbindungsbänder"
              style={{ display: 'block', overflow: 'visible' }}
            >
              {joinPairs.map((pair, pi) => {
                const yL = HEADER_H + pair.leftIndex * ROW_H + ROW_H / 2;
                const color = ROW_PALETTE[pair.colorIndex % ROW_PALETTE.length];
                const isActive = hoveredLeftIdx === null || hoveredLeftIdx === pair.leftIndex;

                if (pair.matched && pair.rightIndex !== null) {
                  const yR = HEADER_H + pair.rightIndex * ROW_H + ROW_H / 2;
                  const pathD = `M 0 ${yL} C 48 ${yL}, 72 ${yR}, 120 ${yR}`;
                  return (
                    <g
                      key={`pair-${pi}`}
                      onMouseEnter={() => setHoveredLeftIdx(pair.leftIndex)}
                      onMouseLeave={() => setHoveredLeftIdx(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      <path
                        d={pathD}
                        fill="none"
                        stroke={color}
                        strokeWidth={isActive ? (hoveredLeftIdx === pair.leftIndex ? 4.5 : 3) : 1.5}
                        strokeOpacity={isActive ? 0.85 : 0.16}
                        style={{ transition: 'stroke-opacity 180ms ease, stroke-width 180ms ease' }}
                      />
                      <circle cx={3} cy={yL} r={3.2} fill={color} fillOpacity={isActive ? 0.95 : 0.2} />
                      <circle cx={117} cy={yR} r={3.2} fill={color} fillOpacity={isActive ? 0.95 : 0.2} />
                    </g>
                  );
                }

                // Unmatched LEFT JOIN row -> dashed amber ribbon ending in NULL badge
                return (
                  <g
                    key={`null-${pi}`}
                    onMouseEnter={() => setHoveredLeftIdx(pair.leftIndex)}
                    onMouseLeave={() => setHoveredLeftIdx(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    <path
                      d={`M 0 ${yL} C 26 ${yL}, 38 ${yL}, 58 ${yL}`}
                      fill="none"
                      stroke="var(--warn, #d97706)"
                      strokeWidth={isActive ? 2.6 : 1.4}
                      strokeDasharray="4 3"
                      strokeOpacity={isActive ? 0.95 : 0.22}
                    />
                    <rect
                      x={58}
                      y={yL - 10}
                      width={54}
                      height={20}
                      rx={6}
                      fill="var(--warn-soft)"
                      stroke="var(--warn, #d97706)"
                      strokeWidth={1.2}
                      opacity={isActive ? 1 : 0.3}
                    />
                    <text
                      x={85}
                      y={yL + 3.5}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={800}
                      fill="var(--warn-ink)"
                      opacity={isActive ? 1 : 0.3}
                    >
                      → NULL
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Right Table */}
            <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--surface)' }}>
              <div
                style={{
                  height: HEADER_H,
                  display: 'grid',
                  gridTemplateColumns: `repeat(${rightTable.columns.length}, minmax(0, 1fr))`,
                  alignItems: 'center',
                  background: 'var(--c2-soft, var(--surface-2))',
                  color: 'var(--c2-ink, var(--ink))',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '0 6px',
                  boxSizing: 'border-box',
                }}
              >
                {rightTable.columns.map((col) => (
                  <span key={col} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {col}
                  </span>
                ))}
              </div>
              {rightTable.rows.map((row, ri) => {
                const matchingPairs = joinPairs.filter((p) => p.rightIndex === ri);
                const firstPair = matchingPairs[0];
                const isUnmatchedRight = unmatchedRightSet.has(ri);
                const connectedToHover =
                  hoveredLeftIdx !== null && matchingPairs.some((p) => p.leftIndex === hoveredLeftIdx);
                const dimmed =
                  isUnmatchedRight || (hoveredLeftIdx !== null && !connectedToHover);
                const borderCol = firstPair
                  ? ROW_PALETTE[firstPair.colorIndex % ROW_PALETTE.length]
                  : 'var(--border)';

                return (
                  <div
                    key={ri}
                    onMouseEnter={() => {
                      if (firstPair) setHoveredLeftIdx(firstPair.leftIndex);
                    }}
                    onMouseLeave={() => setHoveredLeftIdx(null)}
                    style={{
                      height: ROW_H,
                      display: 'grid',
                      gridTemplateColumns: `repeat(${rightTable.columns.length}, minmax(0, 1fr))`,
                      alignItems: 'center',
                      padding: '0 6px',
                      boxSizing: 'border-box',
                      fontSize: 11.5,
                      borderTop: '1px solid var(--border)',
                      borderRight: `4px solid ${isUnmatchedRight ? 'var(--muted)' : borderCol}`,
                      background: connectedToHover ? 'var(--primary-soft)' : 'transparent',
                      opacity: dimmed ? 0.34 : 1,
                      transition: 'opacity 180ms ease, background 180ms ease',
                    }}
                  >
                    {rightTable.columns.map((col) => (
                      <span key={col} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {renderCell(row[col] ?? null)}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* HERO VISUALIZATION 2: WHERE / HAVING Fade-Out Filter View */}
      {(activeStage.step?.kind === 'where' || activeStage.step?.kind === 'having') && prevStage && (
        <div
          style={{
            padding: 10,
            borderRadius: 11,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
              Filter-Schritt: <span style={{ color: 'var(--primary)' }}>{activeStage.sqlFragment}</span>
            </span>
            <span style={{ fontSize: 11.5, fontWeight: 600 }}>
              <span style={{ color: 'var(--ok-ink)' }}>{activeStage.keptIndices.length} behalten</span> ·{' '}
              <span style={{ color: 'var(--bad-ink, var(--muted))' }}>
                {activeStage.filteredOutIndices.length} ausgeblendet
              </span>
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {prevStage.rows.map((row, ri) => {
              const filteredOut = activeStage.filteredOutIndices.includes(ri);
              return (
                <div
                  key={ri}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '5px 9px',
                    borderRadius: 7,
                    background: filteredOut ? 'var(--surface)' : 'var(--ok-soft)',
                    border: `1px solid ${filteredOut ? 'var(--border)' : 'var(--ok)'}`,
                    opacity: filteredOut ? 0.34 : 1,
                    textDecoration: filteredOut ? 'line-through' : 'none',
                    fontSize: 11.5,
                    transition: 'opacity 220ms ease',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {prevStage.columns.map((c) => (
                      <span key={c}>
                        <span className="muted" style={{ fontSize: 10.5 }}>{c}:</span>{' '}
                        <strong>{renderCell(row[c] ?? null)}</strong>
                      </span>
                    ))}
                  </div>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: filteredOut ? 'var(--bad-ink, var(--muted))' : 'var(--ok-ink)',
                    }}
                  >
                    {filteredOut ? '✗ ausgefiltert' : '✓ behalten'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* HERO VISUALIZATION 3: GROUP BY Folding Summary Cards */}
      {activeStage.step?.kind === 'groupBy' && activeStage.groupBuckets && (
        <div
          style={{
            padding: 10,
            borderRadius: 11,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
              Gruppen-Faltung: <span style={{ color: 'var(--primary)' }}>{activeStage.label}</span>
            </span>
            <span className="muted" style={{ fontSize: 11 }}>
              {activeStage.inputRowCount} Eingabezeilen → {activeStage.groupBuckets.length} Gruppen-Karten
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fill, minmax(${compact ? 165 : 195}px, 1fr))`,
              gap: 8,
            }}
          >
            {activeStage.groupBuckets.map((bucket, bi) => {
              const accent = ROW_PALETTE[bi % ROW_PALETTE.length];
              return (
                <div
                  key={bi}
                  style={{
                    borderRadius: 9,
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderTop: `3px solid ${accent}`,
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 12.5 }}>{renderCell(bucket.key)}</strong>
                    <span
                      style={{
                        fontSize: 10.5,
                        padding: '1px 6px',
                        borderRadius: 999,
                        background: 'var(--surface-2)',
                        color: 'var(--muted)',
                        fontWeight: 600,
                      }}
                    >
                      {bucket.rows.length} {bucket.rows.length === 1 ? 'Zeile' : 'Zeilen'}
                    </span>
                  </div>

                  {/* Folded mini source rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {bucket.rows.map((r, ri) => (
                      <div
                        key={ri}
                        style={{
                          fontSize: 10.5,
                          padding: '2px 6px',
                          borderRadius: 5,
                          background: 'var(--surface-2)',
                          color: 'var(--muted)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {Object.entries(r)
                          .slice(0, 4)
                          .map(([k, v]) => `${k}=${v === null ? 'NULL' : v}`)
                          .join(' · ')}
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: 'auto',
                      padding: '4px 8px',
                      borderRadius: 6,
                      background: 'var(--primary-soft)',
                      color: 'var(--primary-ink)',
                      fontSize: 11.5,
                      fontWeight: 700,
                      fontFamily: 'var(--mono, monospace)',
                      textAlign: 'center',
                    }}
                  >
                    {bucket.aggregateLabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Split: Live Result Table + Live SQL Query */}
      <div className={`sqlf-split${compact ? ' is-compact' : ''}`}>
        {/* Stage Output Table */}
        <div style={{ borderRadius: 10, border: '1px solid var(--border)', overflow: 'hidden', background: 'var(--surface)' }}>
          <div
            style={{
              padding: '6px 10px',
              background: 'var(--surface-2)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            <span>Ergebnis nach Schritt {clampedStageIdx}: {activeStage.label}</span>
            <span className="muted">{activeStage.rows.length} Zeilen</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)' }}>
                  {activeStage.columns.map((col) => (
                    <th
                      key={col}
                      style={{
                        textAlign: 'left',
                        padding: '6px 8px',
                        borderBottom: '1px solid var(--border)',
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--muted)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeStage.rows.length === 0 ? (
                  <tr>
                    <td colSpan={Math.max(1, activeStage.columns.length)} style={{ padding: 12, textAlign: 'center' }} className="muted">
                      Keine Zeilen im Ergebnis (alle Zeilen wurden herausgefiltert).
                    </td>
                  </tr>
                ) : (
                  activeStage.rows.map((row, ri) => (
                    <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
                      {activeStage.columns.map((col) => (
                        <td key={col} style={{ padding: '5px 8px', whiteSpace: 'nowrap' }}>
                          {renderCell(row[col] ?? null)}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Generated SQL Query */}
        <div
          style={{
            borderRadius: 10,
            border: '1px solid var(--border)',
            background: 'var(--surface-2)',
            padding: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
              Live-SQL-Abfrage
            </span>
            <button type="button" className="btn ghost sm" onClick={handleCopySql} style={{ padding: '2px 7px', fontSize: 11 }}>
              {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
              <span>{copied ? 'Kopiert' : 'Kopieren'}</span>
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: '8px 10px',
              borderRadius: 8,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              fontSize: 11.5,
              lineHeight: 1.5,
              fontFamily: 'var(--mono, monospace)',
              overflowX: 'auto',
            }}
          >
            {highlightSqlQuery(pipeline.sqlQuery)}
          </pre>
        </div>
      </div>
    </div>
  );
}
