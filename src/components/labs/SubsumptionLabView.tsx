import { useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent } from 'react';
import {
  SUBSUMPTION_CASES,
  computeSubsumptionTreeFlow,
  evaluateSubsumption,
  getSubsumptionCaseByJurisdiction,
  type SubsumptionBindings,
  type SubsumptionCase,
  type SubsumptionEvaluation,
  type SubsumptionOutcome,
  type SubsumptionOutcomes,
} from '../../lib/subsumptionPsych';
import { IconBulb, IconCheck, IconClose, IconGrip, IconRefresh } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type SubsumptionLabViewProps = {
  compact?: boolean;
  caseData?: SubsumptionCase;
  jurisdiction?: string;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

const OUTCOME_META: Record<
  SubsumptionOutcome,
  { label: string; short: string; color: string; soft: string; ink: string }
> = {
  yes: {
    label: 'Erfüllt',
    short: '✓ Erfüllt',
    color: 'var(--ok)',
    soft: 'var(--ok-soft)',
    ink: 'var(--ok-ink)',
  },
  no: {
    label: 'Nicht erfüllt',
    short: '✕ Nicht erfüllt',
    color: 'var(--danger)',
    soft: 'var(--bad-soft)',
    ink: 'var(--bad-ink)',
  },
  disputed: {
    label: 'Strittig',
    short: '? Strittig',
    color: 'var(--warn-ink)',
    soft: 'var(--warn-soft)',
    ink: 'var(--warn-ink)',
  },
};

export function SubsumptionLabView({
  compact = false,
  caseData,
  jurisdiction,
  ask,
  onSolved,
  defaultCourseId,
}: SubsumptionLabViewProps) {
  const initialCase = useMemo(
    () => caseData ?? getSubsumptionCaseByJurisdiction(jurisdiction),
    [caseData, jurisdiction],
  );

  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCase.id);
  const [bindings, setBindings] = useState<SubsumptionBindings>({});
  const [outcomes, setOutcomes] = useState<SubsumptionOutcomes>({});
  const [selectedFactId, setSelectedFactId] = useState<string | null>(null);
  const [dragFactId, setDragFactId] = useState<string | null>(null);
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<SubsumptionEvaluation | null>(null);
  const [showDefs, setShowDefs] = useState<boolean>(!compact);
  const solvedFiredRef = useRef<boolean>(false);

  const activeCase: SubsumptionCase = useMemo(() => {
    if (caseData) return caseData;
    return SUBSUMPTION_CASES.find((c) => c.id === selectedCaseId) ?? initialCase;
  }, [caseData, selectedCaseId, initialCase]);

  useEffect(() => {
    setSelectedCaseId(initialCase.id);
  }, [initialCase.id]);

  useEffect(() => {
    setBindings({});
    setOutcomes({});
    setSelectedFactId(null);
    setDragFactId(null);
    setDragOverNodeId(null);
    setEvaluation(null);
    solvedFiredRef.current = false;
  }, [activeCase.id]);

  const factIndexMap = useMemo(() => {
    const m = new Map<string, number>();
    activeCase.facts.forEach((f, idx) => m.set(f.id, idx + 1));
    return m;
  }, [activeCase.facts]);

  const factById = useMemo(() => {
    const m = new Map(activeCase.facts.map((f) => [f.id, f]));
    return m;
  }, [activeCase.facts]);

  // Reverse lookup: which nodes currently hold each fact chip
  const nodesByFactId = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const node of activeCase.tree) {
      for (const fid of bindings[node.id] ?? []) {
        if (!map[fid]) map[fid] = [];
        map[fid].push(node.id);
      }
    }
    return map;
  }, [activeCase.tree, bindings]);

  const treeFlow = useMemo(
    () => computeSubsumptionTreeFlow(activeCase, outcomes),
    [activeCase, outcomes],
  );

  const flowByNodeId = useMemo(() => {
    const map = new Map(treeFlow.nodes.map((n) => [n.nodeId, n]));
    return map;
  }, [treeFlow.nodes]);

  const toggleFactOnNode = (nodeId: string, factId: string, mode: 'toggle' | 'add' = 'toggle') => {
    setEvaluation(null);
    setBindings((prev) => {
      const current = prev[nodeId] ?? [];
      const exists = current.includes(factId);
      if (exists && mode === 'add') return prev;
      const next = exists ? current.filter((id) => id !== factId) : [...current, factId];
      return { ...prev, [nodeId]: next };
    });
  };

  const removeFactFromNode = (nodeId: string, factId: string) => {
    setEvaluation(null);
    setBindings((prev) => {
      const current = prev[nodeId] ?? [];
      return { ...prev, [nodeId]: current.filter((id) => id !== factId) };
    });
  };

  const handleSelectOutcome = (nodeId: string, outcome: SubsumptionOutcome) => {
    setEvaluation(null);
    setOutcomes((prev) => ({
      ...prev,
      [nodeId]: prev[nodeId] === outcome ? undefined : outcome,
    }));
  };

  const handleNodeTapAssign = (nodeId: string) => {
    if (!selectedFactId) return;
    toggleFactOnNode(nodeId, selectedFactId, 'toggle');
    setSelectedFactId(null);
  };

  const handleFactDragStart = (e: DragEvent<HTMLButtonElement>, factId: string) => {
    setDragFactId(factId);
    setSelectedFactId(factId);
    e.dataTransfer.setData('text/plain', factId);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleNodeDragOver = (e: DragEvent<HTMLDivElement>, nodeId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (dragOverNodeId !== nodeId) setDragOverNodeId(nodeId);
  };

  const handleNodeDrop = (e: DragEvent<HTMLDivElement>, nodeId: string) => {
    e.preventDefault();
    const fid = e.dataTransfer.getData('text/plain') || dragFactId;
    if (fid && factById.has(fid)) {
      toggleFactOnNode(nodeId, fid, 'add');
    }
    setDragFactId(null);
    setDragOverNodeId(null);
    setSelectedFactId(null);
  };

  const handleCheck = () => {
    const res = evaluateSubsumption(activeCase, bindings, outcomes);
    setEvaluation(res);
    if (res.solved && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  };

  const handleRevealSolution = () => {
    const nextBindings: SubsumptionBindings = {};
    const nextOutcomes: SubsumptionOutcomes = {};
    for (const node of activeCase.tree) {
      nextBindings[node.id] = [...node.expectFacts];
      nextOutcomes[node.id] = node.expectOutcome;
    }
    setBindings(nextBindings);
    setOutcomes(nextOutcomes);
    setSelectedFactId(null);
    const res = evaluateSubsumption(activeCase, nextBindings, nextOutcomes);
    setEvaluation(res);
  };

  const handleReset = () => {
    setBindings({});
    setOutcomes({});
    setSelectedFactId(null);
    setDragFactId(null);
    setDragOverNodeId(null);
    setEvaluation(null);
    solvedFiredRef.current = false;
  };

  const answeredCount = activeCase.tree.filter((n) => Boolean(outcomes[n.id])).length;
  const assignedFactTotal = activeCase.tree.reduce((sum, n) => sum + (bindings[n.id]?.length ?? 0), 0);

  const cardPayload = useMemo(() => {
    const stepsText = activeCase.tree
      .map((n, i) => `${i + 1}. ${n.label.replace(/^\d+\.\s*/, '')} – ${n.definition}`)
      .join('\n');
    return {
      front:
        activeCase.cardFront ??
        `Prüfschema ${activeCase.norm} (${activeCase.law}): Welche Tatbestandsmerkmale musst du subsumieren?`,
      back: activeCase.cardBack ?? `${stepsText}\n\nFazit Fallbeispiel: ${activeCase.summary}`,
      hint: activeCase.cardHint ?? `Obersatz → Definition → Subsumtion (Sachverhalt) → Ergebnis.`,
    };
  }, [activeCase]);

  const boxStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: compact ? 10 : 14,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 10 : 13,
    color: 'var(--text)',
  };

  const overallBanner = (() => {
    if (treeFlow.inferredOverall === 'yes') {
      return {
        bg: 'var(--ok-soft)',
        border: 'var(--ok)',
        ink: 'var(--ok-ink)',
        badge: '✓ Prüfbaum schaltet durch',
        text: 'Alle Tatbestandsmerkmale sind erfüllt → Rechtsfolge tritt ein (JA).',
      };
    }
    if (treeFlow.inferredOverall === 'no') {
      const failedNode = activeCase.tree.find((n) => n.id === treeFlow.firstFailedNodeId);
      return {
        bg: 'var(--bad-soft)',
        border: 'var(--danger)',
        ink: 'var(--bad-ink)',
        badge: '✕ Prüfbaum biegt ab',
        text: failedNode
          ? `Voraussetzung „${failedNode.label}“ nicht erfüllt → Anspruch / Recht scheitert (NEIN).`
          : 'Mindestens eine Voraussetzung nicht erfüllt → Rechtsfolge tritt nicht ein (NEIN).',
      };
    }
    if (treeFlow.inferredOverall === 'disputed') {
      return {
        bg: 'var(--warn-soft)',
        border: 'var(--warn-ink)',
        ink: 'var(--warn-ink)',
        badge: '? Strittiger Knoten',
        text: 'Ein Merkmal wurde als strittig markiert – prüfe Beweise und Streitstand.',
      };
    }
    return {
      bg: 'var(--surface-2)',
      border: 'var(--border)',
      ink: 'var(--muted)',
      badge: `Offen (${answeredCount}/${activeCase.tree.length})`,
      text: 'Ordne Sachverhalts-Chips zu und bewerte jedes Tatbestandsmerkmal.',
    };
  })();

  return (
    <div style={boxStyle}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: '1 1 240px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>Jura-Subsumtions-Prüfbaum</strong>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'var(--primary-soft)',
                color: 'var(--primary-ink)',
              }}
            >
              {activeCase.norm}
            </span>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
            {ask ?? 'Weise Sachverhalts-Chips den Tatbestandsmerkmalen zu (Klick oder Drag & Drop) und prüfe das Ergebnis.'}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => setShowDefs((v) => !v)}
            title="Juristische Definitionen ein- oder ausblenden"
          >
            <IconBulb size={14} /> {showDefs ? 'Definitionen aus' : 'Definitionen an'}
          </button>
          <button type="button" className="btn ghost sm" onClick={handleReset}>
            <IconRefresh size={14} /> Reset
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

      {/* Case switcher (only when no external custom caseData is locked in) */}
      {!caseData && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {SUBSUMPTION_CASES.map((c) => {
            const active = c.id === activeCase.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCaseId(c.id)}
                style={{
                  border: `1px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                  background: active ? 'var(--primary-soft)' : 'var(--surface-2)',
                  color: active ? 'var(--primary-ink)' : 'var(--text)',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 140ms ease',
                }}
              >
                {c.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Fallfrage / Case Banner */}
      <div
        style={{
          background: 'var(--tint, var(--surface-2))',
          border: '1px solid var(--line-strong, var(--border))',
          borderRadius: 10,
          padding: compact ? '8px 10px' : '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary-ink)', textTransform: 'uppercase', letterSpacing: 0.4 }}>
          {activeCase.law} · Fallfrage
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
          {activeCase.question ?? `Prüfe den Anspruch bzw. die Rechtsfolge nach ${activeCase.norm}.`}
        </div>
      </div>

      {/* Active Tap-to-Assign helper bar */}
      {selectedFactId && (
        <div
          style={{
            background: 'var(--primary-soft)',
            border: '1px solid var(--primary)',
            color: 'var(--primary-ink)',
            borderRadius: 9,
            padding: '7px 10px',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span>
            <strong>Beweis S{factIndexMap.get(selectedFactId)} ausgewählt:</strong> Klicke jetzt rechts auf ein Tatbestandsmerkmal, um ihn zuzuordnen.
          </span>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => setSelectedFactId(null)}
            style={{ padding: '2px 6px' }}
          >
            Abbrechen
          </button>
        </div>
      )}

      {/* Main 2-column workspace: Left = Sachverhalt chips, Right = Interactive Prüfbaum */}
      <div className={`sub-split${compact ? ' is-compact' : ''}`}>
        {/* LEFT COLUMN: Sachverhalt & Beweis-Chips */}
        <div
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 11,
            padding: compact ? 9 : 11,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <strong style={{ fontSize: 12.5, color: 'var(--ink)' }}>Sachverhalt (Beweis-Chips)</strong>
            <span className="muted" style={{ fontSize: 11 }}>
              {assignedFactTotal} zugeordnet
            </span>
          </div>
          <div className="muted" style={{ fontSize: 11.5, marginTop: -3 }}>
            Klicke einen Satz an (oder ziehe ihn) und lege ihn auf das passende Tatbestandsmerkmal. Achtung: Nicht jeder Satz ist juristisch relevant!
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {activeCase.facts.map((fact, idx) => {
              const isSelected = selectedFactId === fact.id;
              const assignedNodes = nodesByFactId[fact.id] ?? [];
              const chipNum = idx + 1;

              return (
                <button
                  key={fact.id}
                  type="button"
                  draggable
                  onDragStart={(e) => handleFactDragStart(e, fact.id)}
                  onDragEnd={() => {
                    setDragFactId(null);
                    setDragOverNodeId(null);
                  }}
                  onClick={() => setSelectedFactId((prev) => (prev === fact.id ? null : fact.id))}
                  style={{
                    textAlign: 'left',
                    background: isSelected ? 'var(--primary-soft)' : 'var(--surface)',
                    border: `1.5px solid ${
                      isSelected ? 'var(--primary)' : assignedNodes.length > 0 ? 'var(--line-strong, var(--primary))' : 'var(--border)'
                    }`,
                    borderRadius: 9,
                    padding: '8px 10px',
                    cursor: 'grab',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                    boxShadow: isSelected ? '0 0 0 2px rgba(9, 129, 126, 0.16)' : 'none',
                    transition: 'border-color 140ms ease, background 140ms ease, box-shadow 140ms ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 2,
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 6,
                        background: isSelected ? 'var(--primary)' : 'var(--surface-2)',
                        color: isSelected ? '#fff' : 'var(--ink)',
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      <IconGrip size={11} />
                      S{chipNum}
                    </span>
                    <span style={{ fontSize: 12.5, lineHeight: 1.4, color: 'var(--text)' }}>{fact.text}</span>
                  </div>

                  {assignedNodes.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, paddingLeft: 2 }}>
                      {assignedNodes.map((nid) => {
                        const nodeObj = activeCase.tree.find((n) => n.id === nid);
                        return (
                          <span
                            key={nid}
                            style={{
                              fontSize: 10.5,
                              fontWeight: 600,
                              padding: '1px 6px',
                              borderRadius: 999,
                              background: 'var(--primary-soft)',
                              color: 'var(--primary-ink)',
                            }}
                          >
                            → {nodeObj?.label ?? nid}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Interaktiver Prüfbaum */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Norm Root Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '7px 11px',
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)' }}>
              Prüfbaum: {activeCase.norm}
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: overallBanner.bg,
                color: overallBanner.ink,
                border: `1px solid ${overallBanner.border}`,
              }}
            >
              {overallBanner.badge}
            </span>
          </div>

          {/* Connected Tree Nodes */}
          {activeCase.tree.map((node, index) => {
            const flow = flowByNodeId.get(node.id);
            const assignedIds = bindings[node.id] ?? [];
            const chosenOutcome = outcomes[node.id];
            const nodeEval = evaluation?.nodeById[node.id];
            const isDropHover = dragOverNodeId === node.id;

            const railColor =
              index === 0
                ? 'var(--primary)'
                : (() => {
                    const prevFlow = flowByNodeId.get(activeCase.tree[index - 1].id);
                    if (prevFlow?.visualState === 'pass') return 'var(--ok)';
                    if (prevFlow?.visualState === 'fail') return 'var(--danger)';
                    if (prevFlow?.visualState === 'disputed') return 'var(--warn-ink)';
                    return 'var(--border)';
                  })();

            const borderColor = isDropHover
              ? 'var(--primary)'
              : nodeEval
                ? nodeEval.status === 'correct'
                  ? 'var(--ok)'
                  : nodeEval.status === 'partial'
                    ? 'var(--warn-ink)'
                    : 'var(--danger)'
                : flow?.visualState === 'pass'
                  ? 'var(--ok)'
                  : flow?.visualState === 'fail'
                    ? 'var(--danger)'
                    : flow?.visualState === 'disputed'
                      ? 'var(--warn-ink)'
                      : 'var(--border)';

            return (
              <div key={node.id} style={{ display: 'flex', flexDirection: 'column' }}>
                {/* Vertical connector rail */}
                <div style={{ display: 'flex', justifyContent: 'center', height: 14, position: 'relative' }}>
                  <div
                    style={{
                      width: 2.5,
                      height: '100%',
                      background: railColor,
                      transition: 'background 220ms ease',
                    }}
                  />
                </div>

                {/* Node Card */}
                <div
                  onDragOver={(e) => handleNodeDragOver(e, node.id)}
                  onDragLeave={() => setDragOverNodeId((cur) => (cur === node.id ? null : cur))}
                  onDrop={(e) => handleNodeDrop(e, node.id)}
                  style={{
                    background: isDropHover ? 'var(--primary-soft)' : 'var(--surface)',
                    border: `1.5px solid ${borderColor}`,
                    borderRadius: 11,
                    padding: compact ? '9px 10px' : '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    opacity: flow?.blockedByUpstream && !nodeEval ? 0.72 : 1,
                    transition: 'border-color 180ms ease, background 150ms ease, opacity 180ms ease',
                  }}
                >
                  {/* Node Title + Live Status */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 800,
                          background:
                            flow?.visualState === 'pass'
                              ? 'var(--ok)'
                              : flow?.visualState === 'fail'
                                ? 'var(--danger)'
                                : flow?.visualState === 'disputed'
                                  ? 'var(--warn-ink)'
                                  : 'var(--surface-2)',
                          color:
                            flow?.visualState === 'pass' ||
                            flow?.visualState === 'fail' ||
                            flow?.visualState === 'disputed'
                              ? '#fff'
                              : 'var(--muted)',
                          flexShrink: 0,
                        }}
                      >
                        {flow?.visualState === 'pass'
                          ? '✓'
                          : flow?.visualState === 'fail'
                            ? '✕'
                            : flow?.visualState === 'disputed'
                              ? '?'
                              : index + 1}
                      </span>
                      <strong style={{ fontSize: 13, color: 'var(--ink)' }}>{node.label}</strong>
                    </div>

                    {flow?.blockedByUpstream && !nodeEval && (
                      <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--bad-ink)', background: 'var(--bad-soft)', padding: '1px 7px', borderRadius: 999 }}>
                        Prüfbaum oben abgebogen
                      </span>
                    )}

                    {nodeEval && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 999,
                          background:
                            nodeEval.status === 'correct'
                              ? 'var(--ok-soft)'
                              : nodeEval.status === 'partial'
                                ? 'var(--warn-soft)'
                                : 'var(--bad-soft)',
                          color:
                            nodeEval.status === 'correct'
                              ? 'var(--ok-ink)'
                              : nodeEval.status === 'partial'
                                ? 'var(--warn-ink)'
                                : 'var(--bad-ink)',
                        }}
                      >
                        {nodeEval.status === 'correct'
                          ? '✓ Korrekt subsumiert'
                          : nodeEval.status === 'partial'
                            ? '◐ Teilweise korrekt'
                            : '✕ Noch nicht stimmig'}
                      </span>
                    )}
                  </div>

                  {/* Legal Definition (Obersatz) */}
                  {showDefs && (
                    <div
                      style={{
                        fontSize: 11.5,
                        color: 'var(--muted)',
                        background: 'var(--surface-2)',
                        borderRadius: 7,
                        padding: '5px 8px',
                        lineHeight: 1.4,
                      }}
                    >
                      <strong style={{ color: 'var(--text)' }}>Definition:</strong> {node.definition}
                    </div>
                  )}

                  {/* Dropzone / Assigned Facts */}
                  <div
                    onClick={() => {
                      if (selectedFactId) handleNodeTapAssign(node.id);
                    }}
                    style={{
                      minHeight: 36,
                      borderRadius: 8,
                      border: `1px dashed ${selectedFactId || isDropHover ? 'var(--primary)' : 'var(--border)'}`,
                      background: selectedFactId ? 'var(--tint, var(--surface-2))' : 'var(--surface-2)',
                      padding: '6px 8px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 6,
                      cursor: selectedFactId ? 'pointer' : 'default',
                    }}
                  >
                    {assignedIds.length === 0 ? (
                      <span style={{ fontSize: 11.5, color: selectedFactId ? 'var(--primary-ink)' : 'var(--muted)' }}>
                        {selectedFactId
                          ? `+ Beweis S${factIndexMap.get(selectedFactId)} hier ablegen`
                          : 'Beweis-Chip hierher ziehen oder links auswählen & antippen …'}
                      </span>
                    ) : (
                      <>
                        {assignedIds.map((fid) => {
                          const fact = factById.get(fid);
                          const fNum = factIndexMap.get(fid);
                          const isExtra = nodeEval ? nodeEval.extraFacts.includes(fid) : false;
                          const isMatched = nodeEval ? nodeEval.matchedFacts.includes(fid) : false;
                          return (
                            <span
                              key={fid}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontSize: 11.5,
                                padding: '3px 7px',
                                borderRadius: 7,
                                background: isExtra
                                  ? 'var(--bad-soft)'
                                  : isMatched
                                    ? 'var(--ok-soft)'
                                    : 'var(--primary-soft)',
                                color: isExtra
                                  ? 'var(--bad-ink)'
                                  : isMatched
                                    ? 'var(--ok-ink)'
                                    : 'var(--primary-ink)',
                                border: `1px solid ${
                                  isExtra ? 'var(--danger)' : isMatched ? 'var(--ok)' : 'var(--line-strong, var(--primary))'
                                }`,
                                maxWidth: '100%',
                              }}
                              title={fact?.text}
                            >
                              <strong>S{fNum}</strong>
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: compact ? 160 : 210,
                                }}
                              >
                                {fact?.text}
                              </span>
                              <button
                                type="button"
                                aria-label={`Beweis S${fNum} entfernen`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFactFromNode(node.id, fid);
                                }}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  padding: 0,
                                  cursor: 'pointer',
                                  color: 'inherit',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                }}
                              >
                                <IconClose size={12} />
                              </button>
                            </span>
                          );
                        })}
                        {selectedFactId && !assignedIds.includes(selectedFactId) && (
                          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary-ink)' }}>
                            + S{factIndexMap.get(selectedFactId)}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {/* Outcome Buttons */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(['yes', 'no', 'disputed'] as SubsumptionOutcome[]).map((opt) => {
                      const meta = OUTCOME_META[opt];
                      const active = chosenOutcome === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelectOutcome(node.id, opt)}
                          style={{
                            flex: '1 1 92px',
                            padding: '5px 8px',
                            borderRadius: 8,
                            border: `1.5px solid ${active ? meta.color : 'var(--border)'}`,
                            background: active ? meta.soft : 'var(--surface-2)',
                            color: active ? meta.ink : 'var(--text)',
                            fontSize: 12,
                            fontWeight: active ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 130ms ease',
                          }}
                        >
                          {meta.short}
                        </button>
                      );
                    })}
                  </div>

                  {/* Post-check explanation */}
                  {nodeEval && (
                    <div
                      style={{
                        borderRadius: 8,
                        padding: '7px 9px',
                        fontSize: 12,
                        lineHeight: 1.45,
                        background:
                          nodeEval.status === 'correct'
                            ? 'var(--ok-soft)'
                            : nodeEval.status === 'partial'
                              ? 'var(--warn-soft)'
                              : 'var(--bad-soft)',
                        color:
                          nodeEval.status === 'correct'
                            ? 'var(--ok-ink)'
                            : nodeEval.status === 'partial'
                              ? 'var(--warn-ink)'
                              : 'var(--bad-ink)',
                      }}
                    >
                      {(!nodeEval.factsCorrect || !nodeEval.outcomeCorrect) && (
                        <div style={{ fontWeight: 700, marginBottom: 3 }}>
                          {nodeEval.missingFacts.length > 0 && (
                            <span>
                              Fehlender Beweis: {nodeEval.missingFacts.map((id) => `S${factIndexMap.get(id)}`).join(', ')}.{' '}
                            </span>
                          )}
                          {nodeEval.extraFacts.length > 0 && (
                            <span>
                              Nicht passend: {nodeEval.extraFacts.map((id) => `S${factIndexMap.get(id)}`).join(', ')}.{' '}
                            </span>
                          )}
                          {!nodeEval.outcomeCorrect && (
                            <span>Erwartet: {OUTCOME_META[nodeEval.expectedOutcome].label}.</span>
                          )}
                        </div>
                      )}
                      <div>{nodeEval.why}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Connector to Final Outcome Node */}
          <div style={{ display: 'flex', justifyContent: 'center', height: 14 }}>
            <div
              style={{
                width: 2.5,
                height: '100%',
                background:
                  treeFlow.inferredOverall === 'yes'
                    ? 'var(--ok)'
                    : treeFlow.inferredOverall === 'no'
                      ? 'var(--danger)'
                      : treeFlow.inferredOverall === 'disputed'
                        ? 'var(--warn-ink)'
                        : 'var(--border)',
              }}
            />
          </div>

          {/* Live Rechtsfolge / Ergebnis Card */}
          <div
            style={{
              background: overallBanner.bg,
              border: `1.5px solid ${overallBanner.border}`,
              color: overallBanner.ink,
              borderRadius: 11,
              padding: '9px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Ergebnis (Rechtsfolge)
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{overallBanner.text}</div>
          </div>
        </div>
      </div>

      {/* Action Footer & Evaluation Summary */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          paddingTop: 4,
          borderTop: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn primary" onClick={handleCheck}>
            <IconCheck size={15} /> Subsumtion prüfen
          </button>
          {evaluation && !evaluation.solved && (
            <button type="button" className="btn ghost sm" onClick={handleRevealSolution}>
              Musterlösung anzeigen
            </button>
          )}
        </div>

        {evaluation && (
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: evaluation.solved ? 'var(--ok-ink)' : 'var(--warn-ink)',
            }}
          >
            {evaluation.solved
              ? `✓ Perfekt subsumiert! (${evaluation.correctNodes}/${evaluation.totalNodes} Knoten · 100 %)`
              : `${evaluation.correctNodes}/${evaluation.totalNodes} Knoten komplett richtig (${evaluation.scorePct} %)`}
          </div>
        )}
      </div>

      {evaluation && (
        <div
          style={{
            background: evaluation.solved ? 'var(--ok-soft)' : 'var(--surface-2)',
            border: `1px solid ${evaluation.solved ? 'var(--ok)' : 'var(--border)'}`,
            borderRadius: 10,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, color: evaluation.solved ? 'var(--ok-ink)' : 'var(--ink)' }}>
            {evaluation.solved ? 'Gutachten-Fazit' : 'Hinweis zur Lösung'}
          </div>
          <div style={{ fontSize: 12.5, lineHeight: 1.48, color: 'var(--text)' }}>
            {evaluation.solved
              ? evaluation.summary
              : 'Prüfe die markierten Knoten oben – achte darauf, irrelevante Sachverhalts-Chips wegzulassen und jedem Tatbestandsmerkmal den passenden Beweis zuzuordnen.'}
          </div>
        </div>
      )}
    </div>
  );
}
