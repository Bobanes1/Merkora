import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  AUTOMATON_CHALLENGES,
  REGEX_CHALLENGES,
  evaluateRegexSafe,
  stepAutomaton,
  testAutomaton,
  type AutomatonSpec,
  type AutomatonState,
  type AutomatonTransition,
} from '../../lib/csLabs';
import { IconCheck, IconEdit, IconPause, IconPlay, IconPlus, IconRefresh, IconTrash } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type RegexAutomatonLabViewProps = {
  compact?: boolean;
  initialMode?: 'regex' | 'automaton';
  text?: string;
  mustMatch?: string[];
  mustReject?: string[];
  automaton?: AutomatonSpec;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

const REGEX_CHEAT_TOKENS: { token: string; title: string }[] = [
  { token: '\\d', title: 'Ziffer (0–9)' },
  { token: '\\w', title: 'Wortzeichen (Buchstabe, Ziffer, _)' },
  { token: '\\s', title: 'Leerzeichen' },
  { token: '+', title: 'Einmal oder öfter' },
  { token: '*', title: 'Nullmal oder öfter' },
  { token: '?', title: 'Optional (0 oder 1)' },
  { token: '{4}', title: 'Genau 4-mal' },
  { token: '^', title: 'Zeilen-/Wortanfang' },
  { token: '$', title: 'Zeilen-/Wortende' },
  { token: '[a-z]', title: 'Kleinbuchstaben a bis z' },
  { token: '[1-9]', title: 'Ziffern 1 bis 9' },
  { token: '()', title: 'Capture-Gruppe' },
];

const MATCH_BG = ['rgba(37, 99, 235, 0.22)', 'rgba(13, 148, 136, 0.24)', 'rgba(124, 58, 237, 0.22)'];
const MATCH_BORDER = ['#2563eb', '#0d9488', '#7c3aed'];

function cloneAutomaton(spec: AutomatonSpec): AutomatonSpec {
  return {
    ...spec,
    alphabet: [...spec.alphabet],
    states: spec.states.map((s) => ({ ...s })),
    transitions: spec.transitions.map((t) => ({ ...t })),
    tests: spec.tests ? spec.tests.map((tc) => ({ ...tc })) : [],
  };
}

export function RegexAutomatonLabView({
  compact = false,
  initialMode = 'regex',
  text,
  mustMatch,
  mustReject,
  automaton,
  ask,
  onSolved,
  defaultCourseId,
}: RegexAutomatonLabViewProps) {
  const hasCustomRegex = Boolean(text !== undefined || mustMatch !== undefined || mustReject !== undefined);
  const hasCustomAutomaton = Boolean(automaton);

  const [mode, setMode] = useState<'regex' | 'automaton'>(initialMode);

  /* ---------- Regex State ---------- */
  const [regexPresetId, setRegexPresetId] = useState(REGEX_CHALLENGES[0].id);
  const activeRegexPreset = useMemo(
    () => REGEX_CHALLENGES.find((c) => c.id === regexPresetId) ?? REGEX_CHALLENGES[0],
    [regexPresetId],
  );

  const [pattern, setPattern] = useState<string>(() =>
    hasCustomRegex ? '' : REGEX_CHALLENGES[0].initialPattern,
  );
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(true);
  const [sampleText, setSampleText] = useState<string>(() =>
    text ?? REGEX_CHALLENGES[0].text,
  );
  const [editingText, setEditingText] = useState(false);
  const patternInputRef = useRef<HTMLInputElement | null>(null);

  const activeMustMatch = useMemo(
    () => (hasCustomRegex ? (mustMatch ?? []) : activeRegexPreset.mustMatch),
    [hasCustomRegex, mustMatch, activeRegexPreset],
  );
  const activeMustReject = useMemo(
    () => (hasCustomRegex ? (mustReject ?? []) : activeRegexPreset.mustReject),
    [hasCustomRegex, mustReject, activeRegexPreset],
  );

  const flags = `g${flagI ? 'i' : ''}${flagM ? 'm' : ''}`;
  const regexEval = useMemo(
    () => evaluateRegexSafe(pattern, flags, sampleText, activeMustMatch, activeMustReject),
    [pattern, flags, sampleText, activeMustMatch, activeMustReject],
  );

  /* ---------- Automaton State ---------- */
  const [autoPresetId, setAutoPresetId] = useState<string>(
    AUTOMATON_CHALLENGES[0].id ?? 'binary-ends-01',
  );
  const [autoSpec, setAutoSpec] = useState<AutomatonSpec>(() =>
    cloneAutomaton(automaton ?? AUTOMATON_CHALLENGES[0]),
  );
  const [wordInput, setWordInput] = useState<string>(() =>
    (automaton ?? AUTOMATON_CHALLENGES[0]).sampleInput ?? '01',
  );
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [playing, setPlaying] = useState(false);
  const [repairMode, setRepairMode] = useState<boolean>(() => {
    const init = automaton ?? AUTOMATON_CHALLENGES[0];
    return !testAutomaton(init).allPassed;
  });
  const [selectedSymbol, setSelectedSymbol] = useState<string>(() =>
    (automaton ?? AUTOMATON_CHALLENGES[0]).alphabet[0] ?? '0',
  );
  const [edgeSourceId, setEdgeSourceId] = useState<string | null>(null);
  const [quickFrom, setQuickFrom] = useState<string>(() => autoSpec.states[0]?.id ?? 'q0');
  const [quickTo, setQuickTo] = useState<string>(() => autoSpec.states[1]?.id ?? autoSpec.states[0]?.id ?? 'q0');

  const autoRun = useMemo(() => stepAutomaton(autoSpec, wordInput), [autoSpec, wordInput]);
  const autoTests = useMemo(() => testAutomaton(autoSpec), [autoSpec]);
  const clampedStep = Math.min(stepIdx, Math.max(0, autoRun.steps.length - 1));
  const currentTrace = autoRun.steps[clampedStep] ?? autoRun.steps[0];

  /* ---------- Solved Tracking ---------- */
  const [userTouched, setUserTouched] = useState(false);
  const solvedFiredRef = useRef(false);
  const isSolved = mode === 'regex' ? regexEval.allPassed : autoTests.allPassed;

  useEffect(() => {
    if (isSolved && userTouched && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  }, [isSolved, userTouched, onSolved]);

  /* ---------- Automaton Playback ---------- */
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= autoRun.steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 780);
    return () => window.clearInterval(id);
  }, [playing, autoRun.steps.length]);

  /* ---------- Handlers ---------- */
  const switchRegexPreset = (id: string) => {
    const found = REGEX_CHALLENGES.find((c) => c.id === id);
    if (!found) return;
    setRegexPresetId(id);
    setPattern(found.initialPattern);
    setSampleText(found.text);
    setFlagI(found.flags?.includes('i') ?? false);
    setFlagM(found.flags?.includes('m') ?? true);
  };

  const switchAutoPreset = (id: string) => {
    const found = AUTOMATON_CHALLENGES.find((c) => c.id === id);
    if (!found) return;
    const cloned = cloneAutomaton(found);
    setAutoPresetId(id);
    setAutoSpec(cloned);
    setWordInput(cloned.sampleInput ?? '');
    setStepIdx(0);
    setPlaying(false);
    setEdgeSourceId(null);
    setSelectedSymbol(cloned.alphabet[0] ?? '0');
    setQuickFrom(cloned.states[0]?.id ?? 'q0');
    setQuickTo(cloned.states[1]?.id ?? cloned.states[0]?.id ?? 'q0');
    setRepairMode(!testAutomaton(cloned).allPassed);
  };

  const resetCurrent = () => {
    if (mode === 'regex') {
      if (hasCustomRegex) {
        setPattern('');
        setSampleText(text ?? '');
      } else {
        switchRegexPreset(regexPresetId);
      }
    } else {
      if (hasCustomAutomaton && automaton) {
        const cloned = cloneAutomaton(automaton);
        setAutoSpec(cloned);
        setWordInput(cloned.sampleInput ?? '');
        setStepIdx(0);
        setPlaying(false);
        setEdgeSourceId(null);
      } else {
        switchAutoPreset(autoPresetId);
      }
    }
  };

  const insertToken = (token: string) => {
    setUserTouched(true);
    const el = patternInputRef.current;
    if (!el) {
      setPattern((p) => p + token);
      return;
    }
    const start = el.selectionStart ?? pattern.length;
    const end = el.selectionEnd ?? pattern.length;
    const next = pattern.slice(0, start) + token + pattern.slice(end);
    setPattern(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const caret = token === '()' ? start + 1 : start + token.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const addTransition = (fromId: string, toId: string, sym: string) => {
    const cleanSym = sym.trim() || '0';
    setUserTouched(true);
    setAutoSpec((prev) => {
      // Check if an edge between fromId and toId already exists; merge symbol if not duplicate
      const existing = prev.transitions.find((t) => t.from === fromId && t.to === toId);
      if (existing) {
        const parts = existing.symbol.split(',').map((s) => s.trim()).filter(Boolean);
        if (parts.includes(cleanSym)) return prev;
        return {
          ...prev,
          transitions: prev.transitions.map((t) =>
            t.id === existing.id ? { ...t, symbol: [...parts, cleanSym].join(',') } : t,
          ),
        };
      }
      const nextTr: AutomatonTransition = {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        from: fromId,
        to: toId,
        symbol: cleanSym,
      };
      return {
        ...prev,
        transitions: [...prev.transitions, nextTr],
      };
    });
    setEdgeSourceId(null);
  };

  const removeTransition = (id: string) => {
    setUserTouched(true);
    setAutoSpec((prev) => ({
      ...prev,
      transitions: prev.transitions.filter((t) => t.id !== id),
    }));
  };

  const handleStateClick = (stateId: string) => {
    if (!repairMode) return;
    if (!edgeSourceId) {
      setEdgeSourceId(stateId);
      setQuickFrom(stateId);
    } else {
      addTransition(edgeSourceId, stateId, selectedSymbol);
      setQuickTo(stateId);
    }
  };

  /* ---------- Highlighted Text Segments ---------- */
  const textSegments = useMemo(() => {
    const segs: { text: string; matchIndex?: number; groups?: string[] }[] = [];
    let cursor = 0;
    for (const m of regexEval.matches) {
      if (m.start > cursor) {
        segs.push({ text: sampleText.slice(cursor, m.start) });
      }
      if (m.end > m.start) {
        segs.push({ text: sampleText.slice(m.start, m.end), matchIndex: m.index, groups: m.groups });
        cursor = m.end;
      }
    }
    if (cursor < sampleText.length) {
      segs.push({ text: sampleText.slice(cursor) });
    }
    return segs;
  }, [sampleText, regexEval.matches]);

  const cardPayload = useMemo(() => {
    if (mode === 'regex') {
      return {
        front: `Was erkennt der reguläre Ausdruck /${pattern || '…'}/${flags}?`,
        back: `Muster: /${pattern}/${flags}\nTreffer im Beispieltext: ${regexEval.matches.length}\nPassende Beispiele: ${activeMustMatch.join(', ') || '–'}\nAbgelehnte Beispiele: ${activeMustReject.join(', ') || '–'}`,
        hint: hasCustomRegex ? 'Achte auf Anker (^, $) und Quantoren (+, *, {n}).' : activeRegexPreset.hint,
      };
    }
    return {
      front: `Wie entscheidet ein ${autoRun.isNfa ? 'NEA' : 'DEA'} (${autoSpec.title ?? 'Endlicher Automat'}), ob ein Wort akzeptiert wird?`,
      back: `Er startet im Startzustand, verarbeitet jedes Eingabezeichen entlang passender Übergangskanten und akzeptiert genau dann, wenn am Wortende mindestens ein aktiver Zustand ein Akzeptanzzustand (Doppelring) ist.\n\nZustände: ${autoSpec.states.map((s) => s.id).join(', ')}\nÜbergänge: ${autoSpec.transitions.map((t) => `${t.from} --${t.symbol}--> ${t.to}`).join(' | ')}`,
      hint: 'Doppelring = akzeptierender Endzustand; DEA = genau 1 Kante pro (Zustand, Zeichen).',
    };
  }, [mode, pattern, flags, regexEval.matches.length, activeMustMatch, activeMustReject, hasCustomRegex, activeRegexPreset, autoRun.isNfa, autoSpec]);

  const cardStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: compact ? 12 : 16,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 10 : 12,
  };

  const stateById = useMemo(() => new Map(autoSpec.states.map((s) => [s.id, s])), [autoSpec.states]);
  const activeStateSet = useMemo(() => new Set(currentTrace?.activeStates ?? []), [currentTrace]);
  const usedEdgeSet = useMemo(() => new Set(currentTrace?.usedTransitionIds ?? []), [currentTrace]);

  const regexPassedCount =
    regexEval.mustMatchResults.filter((r) => r.passed).length +
    regexEval.mustRejectResults.filter((r) => r.passed).length;
  const regexTotalCount = regexEval.mustMatchResults.length + regexEval.mustRejectResults.length;

  const autoPassedCount = autoTests.results.filter((r) => r.passed).length;
  const autoTotalCount = autoTests.results.length;

  return (
    <div style={cardStyle}>
      {/* Top Mode Bar + Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className={`btn sm ${mode === 'regex' ? 'primary' : 'outline'}`}
            onClick={() => setMode('regex')}
          >
            Regex-Labor
          </button>
          <button
            type="button"
            className={`btn sm ${mode === 'automaton' ? 'primary' : 'outline'}`}
            onClick={() => setMode('automaton')}
          >
            Automaten-Labor (DEA/NEA)
          </button>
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

      {/* Mission / Status Banner */}
      {(ask || (mode === 'regex' && !hasCustomRegex) || (mode === 'automaton' && autoSpec.description)) && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: `1px solid ${isSolved ? 'var(--ok)' : 'var(--border)'}`,
            background: isSolved ? 'var(--ok-soft)' : 'var(--surface-2)',
            color: isSolved ? 'var(--ok-ink)' : 'var(--text)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 12.5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
            {isSolved && <IconCheck size={16} />}
            <span>
              {ask ??
                (mode === 'regex'
                  ? activeRegexPreset.description
                  : autoSpec.description ?? 'Teste und repariere den endlichen Automaten.')}
            </span>
          </div>
          {((mode === 'regex' && regexTotalCount > 0) || (mode === 'automaton' && autoTotalCount > 0)) && (
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '2px 9px',
                borderRadius: 999,
                background: isSolved ? 'var(--ok)' : 'var(--surface)',
                color: isSolved ? '#fff' : 'var(--muted)',
                border: isSolved ? 'none' : '1px solid var(--border)',
              }}
            >
              {mode === 'regex'
                ? `${regexPassedCount} / ${regexTotalCount} Tests grün`
                : `${autoPassedCount} / ${autoTotalCount} Wörter korrekt`}
            </span>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 1: REGEX-LABOR
          ==================================================================== */}
      {mode === 'regex' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Preset selector when standalone */}
          {!hasCustomRegex && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: 11.5, fontWeight: 600 }}>Challenge:</span>
              {REGEX_CHALLENGES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`btn sm ${regexPresetId === c.id ? 'primary' : 'ghost'}`}
                  style={{ fontSize: 11.5, padding: '3px 9px' }}
                  onClick={() => switchRegexPreset(c.id)}
                >
                  {c.title}
                </button>
              ))}
            </div>
          )}

          {/* Pattern Input Bar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 6,
              padding: '6px 10px',
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: `1.5px solid ${!regexEval.valid ? 'var(--bad, var(--danger))' : isSolved ? 'var(--ok)' : 'var(--border)'}`,
            }}
          >
            <span style={{ fontFamily: 'var(--mono, monospace)', fontWeight: 800, color: 'var(--primary)', fontSize: 16 }}>/</span>
            <input
              ref={patternInputRef}
              type="text"
              value={pattern}
              onChange={(e) => {
                setUserTouched(true);
                setPattern(e.target.value);
              }}
              placeholder="z. B. ^[1-9]\d{3}$"
              spellCheck={false}
              style={{
                flex: '1 1 180px',
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontFamily: 'var(--mono, monospace)',
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--ink)',
              }}
            />
            <span style={{ fontFamily: 'var(--mono, monospace)', fontWeight: 800, color: 'var(--primary)', fontSize: 16 }}>/</span>
            <button
              type="button"
              className={`btn sm ${flagI ? 'primary' : 'ghost'}`}
              style={{ fontFamily: 'var(--mono, monospace)', padding: '2px 7px', fontSize: 11.5 }}
              onClick={() => {
                setUserTouched(true);
                setFlagI((v) => !v);
              }}
              title="Flag i: Groß-/Kleinschreibung ignorieren"
            >
              i
            </button>
            <button
              type="button"
              className={`btn sm ${flagM ? 'primary' : 'ghost'}`}
              style={{ fontFamily: 'var(--mono, monospace)', padding: '2px 7px', fontSize: 11.5 }}
              onClick={() => {
                setUserTouched(true);
                setFlagM((v) => !v);
              }}
              title="Flag m: ^ und $ gelten pro Zeile"
            >
              m
            </button>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--muted)',
              }}
            >
              {regexEval.matches.length} {regexEval.matches.length === 1 ? 'Treffer' : 'Treffer'}
            </span>
          </div>

          {/* Error banner if invalid / ReDoS guarded */}
          {!regexEval.valid && regexEval.error && (
            <div
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                background: 'var(--bad-soft)',
                color: 'var(--bad-ink)',
                border: '1px solid var(--bad, var(--danger))',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Regex-Fehler: {regexEval.error}
            </div>
          )}

          {/* Spick-Tasten (Cheat Sheet Insert Bar) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
            <span className="muted" style={{ fontSize: 11, fontWeight: 600 }}>Spick-Tasten:</span>
            {REGEX_CHEAT_TOKENS.map((t) => (
              <button
                key={t.token}
                type="button"
                title={t.title}
                onClick={() => insertToken(t.token)}
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-2)',
                  color: 'var(--ink)',
                  fontFamily: 'var(--mono, monospace)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t.token}
              </button>
            ))}
          </div>

          {/* Live Highlighted Text Box */}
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
              <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)' }}>
                Beispieltext mit Live-Treffer-Markierung
              </span>
              <button
                type="button"
                className="btn ghost sm"
                style={{ fontSize: 11, padding: '2px 7px' }}
                onClick={() => setEditingText((v) => !v)}
              >
                <IconEdit size={12} />
                <span>{editingText ? 'Highlight zeigen' : 'Text bearbeiten'}</span>
              </button>
            </div>

            {editingText ? (
              <textarea
                className="input"
                rows={3}
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                style={{ fontFamily: 'var(--mono, monospace)', fontSize: 12.5 }}
              />
            ) : (
              <div
                style={{
                  padding: '9px 11px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  fontFamily: 'var(--mono, monospace)',
                  fontSize: 13,
                  lineHeight: 1.65,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {textSegments.map((seg, i) =>
                  seg.matchIndex !== undefined ? (
                    <mark
                      key={i}
                      title={
                        seg.groups && seg.groups.length > 0
                          ? `Treffer #${seg.matchIndex + 1} · Gruppen: ${seg.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(', ')}`
                          : `Treffer #${seg.matchIndex + 1}`
                      }
                      style={{
                        background: MATCH_BG[seg.matchIndex % MATCH_BG.length],
                        color: 'var(--ink)',
                        borderBottom: `2px solid ${MATCH_BORDER[seg.matchIndex % MATCH_BORDER.length]}`,
                        borderRadius: 3,
                        padding: '0 2px',
                        fontWeight: 700,
                      }}
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  ),
                )}
              </div>
            )}

            {/* Capture groups strip */}
            {regexEval.matches.some((m) => m.groups.length > 0) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11.5 }}>
                <span className="muted" style={{ fontWeight: 700 }}>Gruppen:</span>
                {regexEval.matches.slice(0, 6).map((m) => (
                  <span
                    key={m.index}
                    style={{
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      fontFamily: 'var(--mono, monospace)',
                    }}
                  >
                    #{m.index + 1}: {m.groups.map((g, gi) => `$${gi + 1}=${g || '∅'}`).join(' · ')}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Test Cases: mustMatch & mustReject */}
          {(regexEval.mustMatchResults.length > 0 || regexEval.mustRejectResults.length > 0) && (
            <div className={`rx-grid-2${compact ? ' is-compact' : ''}`}>
              {/* Must Match */}
              <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ok-ink)', marginBottom: 6 }}>
                  Muss matchen ({regexEval.mustMatchResults.filter((r) => r.passed).length}/{regexEval.mustMatchResults.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {regexEval.mustMatchResults.map((tc, i) => (
                    <span
                      key={i}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 8px',
                        borderRadius: 7,
                        fontFamily: 'var(--mono, monospace)',
                        fontSize: 12,
                        fontWeight: 600,
                        background: tc.passed ? 'var(--ok-soft)' : 'var(--bad-soft)',
                        color: tc.passed ? 'var(--ok-ink)' : 'var(--bad-ink)',
                        border: `1px solid ${tc.passed ? 'var(--ok)' : 'var(--bad, var(--danger))'}`,
                      }}
                    >
                      <span>{tc.passed ? '✓' : '✗'}</span>
                      <span>{tc.input || 'ε'}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Must Reject */}
              <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--bad-ink, var(--muted))', marginBottom: 6 }}>
                  Darf NICHT matchen ({regexEval.mustRejectResults.filter((r) => r.passed).length}/{regexEval.mustRejectResults.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {regexEval.mustRejectResults.map((tc, i) => (
                    <span
                      key={i}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 8px',
                        borderRadius: 7,
                        fontFamily: 'var(--mono, monospace)',
                        fontSize: 12,
                        fontWeight: 600,
                        background: tc.passed ? 'var(--ok-soft)' : 'var(--bad-soft)',
                        color: tc.passed ? 'var(--ok-ink)' : 'var(--bad-ink)',
                        border: `1px solid ${tc.passed ? 'var(--ok)' : 'var(--bad, var(--danger))'}`,
                      }}
                    >
                      <span>{tc.passed ? '✓' : '✗'}</span>
                      <span>{tc.input || 'ε'}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: AUTOMATEN-LABOR (DEA / NEA)
          ==================================================================== */}
      {mode === 'automaton' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Preset selector + DEA/NEA badge + Repair toggle */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {!hasCustomAutomaton &&
                AUTOMATON_CHALLENGES.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`btn sm ${autoPresetId === a.id ? 'primary' : 'ghost'}`}
                    style={{ fontSize: 11.5, padding: '3px 9px' }}
                    onClick={() => switchAutoPreset(a.id!)}
                  >
                    {a.title}
                  </button>
                ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: autoRun.isNfa ? 'var(--warn-soft)' : 'var(--primary-soft)',
                  color: autoRun.isNfa ? 'var(--warn-ink)' : 'var(--primary-ink)',
                }}
              >
                {autoRun.isNfa ? 'NEA (nicht-det.)' : 'DEA (deterministisch)'}
              </span>
              <button
                type="button"
                className={`btn sm ${repairMode ? 'primary' : 'outline'}`}
                onClick={() => {
                  setRepairMode((v) => !v);
                  setEdgeSourceId(null);
                }}
              >
                <IconEdit size={13} />
                <span>{repairMode ? 'Reparatur-Modus aktiv' : 'Kanten bearbeiten'}</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG State Graph */}
          <div
            style={{
              borderRadius: 11,
              background: 'var(--surface-2)',
              border: `1.5px solid ${repairMode ? 'var(--primary)' : 'var(--border)'}`,
              padding: 8,
            }}
          >
            <svg
              viewBox="0 0 560 230"
              role="img"
              aria-label="Interaktiver Zustandsgraph des endlichen Automaten"
              style={{ width: '100%', height: 'auto', display: 'block', userSelect: 'none' }}
            >
              <defs>
                <marker id="auto-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--muted)" />
                </marker>
                <marker id="auto-arrow-active" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--primary)" />
                </marker>
              </defs>

              {/* Edges */}
              {autoSpec.transitions.map((tr) => {
                const from = stateById.get(tr.from);
                const to = stateById.get(tr.to);
                if (!from || !to) return null;

                const isUsed = usedEdgeSet.has(tr.id);
                const stroke = isUsed ? 'var(--primary)' : 'var(--muted)';
                const strokeW = isUsed ? 3.2 : 1.9;
                const marker = isUsed ? 'url(#auto-arrow-active)' : 'url(#auto-arrow)';
                const R = 25;

                // Self-loop
                if (from.id === to.id) {
                  const x1 = from.x - 11;
                  const y1 = from.y - R + 2;
                  const x2 = from.x + 11;
                  const y2 = from.y - R + 2;
                  const d = `M ${x1} ${y1} C ${from.x - 30} ${from.y - 76}, ${from.x + 30} ${from.y - 76}, ${x2} ${y2}`;
                  const lx = from.x;
                  const ly = from.y - 68;
                  return (
                    <g key={tr.id}>
                      <path d={d} fill="none" stroke={stroke} strokeWidth={strokeW} markerEnd={marker} />
                      <g
                        onClick={() => {
                          if (repairMode) removeTransition(tr.id);
                        }}
                        style={{ cursor: repairMode ? 'pointer' : 'default' }}
                      >
                        <title>{repairMode ? `Kante ${tr.from} --${tr.symbol}--> ${tr.to} anklicken zum Entfernen` : `${tr.from} --${tr.symbol}--> ${tr.to}`}</title>
                        <rect
                          x={lx - 15}
                          y={ly - 10}
                          width={30}
                          height={19}
                          rx={6}
                          fill={isUsed ? 'var(--primary)' : 'var(--surface)'}
                          stroke={isUsed ? 'var(--primary)' : repairMode ? 'var(--bad, var(--danger))' : 'var(--border)'}
                          strokeWidth={1.2}
                        />
                        <text
                          x={lx}
                          y={ly + 3.5}
                          textAnchor="middle"
                          fontSize={11.5}
                          fontWeight={700}
                          fontFamily="var(--mono, monospace)"
                          fill={isUsed ? '#fff' : 'var(--ink)'}
                        >
                          {tr.symbol}
                        </text>
                      </g>
                    </g>
                  );
                }

                // Check if opposite edge exists to curve them apart cleanly
                const hasReverse = autoSpec.transitions.some(
                  (other) => other.from === tr.to && other.to === tr.from,
                );
                const dx = to.x - from.x;
                const dy = to.y - from.y;
                const dist = Math.max(1, Math.hypot(dx, dy));
                const ux = dx / dist;
                const uy = dy / dist;
                // Perpendicular normal
                const nx = -uy;
                const ny = ux;
                const curveOffset = hasReverse ? 34 : 0;

                const mx = (from.x + to.x) / 2 + nx * curveOffset;
                const my = (from.y + to.y) / 2 + ny * curveOffset;

                // Start/end points trimmed at circle radius R
                const startDirX = mx - from.x;
                const startDirY = my - from.y;
                const sLen = Math.max(1, Math.hypot(startDirX, startDirY));
                const sx = from.x + (startDirX / sLen) * R;
                const sy = from.y + (startDirY / sLen) * R;

                const endDirX = to.x - mx;
                const endDirY = to.y - my;
                const eLen = Math.max(1, Math.hypot(endDirX, endDirY));
                const ex = to.x - (endDirX / eLen) * (R + 3);
                const ey = to.y - (endDirY / eLen) * (R + 3);

                const pathD = hasReverse
                  ? `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`
                  : `M ${sx} ${sy} L ${ex} ${ey}`;
                const lx = hasReverse ? 0.25 * sx + 0.5 * mx + 0.25 * ex : (sx + ex) / 2;
                const ly = hasReverse ? 0.25 * sy + 0.5 * my + 0.25 * ey : (sy + ey) / 2 - 11;

                return (
                  <g key={tr.id}>
                    <path d={pathD} fill="none" stroke={stroke} strokeWidth={strokeW} markerEnd={marker} />
                    <g
                      onClick={() => {
                        if (repairMode) removeTransition(tr.id);
                      }}
                      style={{ cursor: repairMode ? 'pointer' : 'default' }}
                    >
                      <title>{repairMode ? `Kante ${tr.from} --${tr.symbol}--> ${tr.to} anklicken zum Entfernen` : `${tr.from} --${tr.symbol}--> ${tr.to}`}</title>
                      <rect
                        x={lx - 16}
                        y={ly - 10}
                        width={32}
                        height={19}
                        rx={6}
                        fill={isUsed ? 'var(--primary)' : 'var(--surface)'}
                        stroke={isUsed ? 'var(--primary)' : repairMode ? 'var(--bad, var(--danger))' : 'var(--border)'}
                        strokeWidth={1.2}
                      />
                      <text
                        x={lx}
                        y={ly + 3.5}
                        textAnchor="middle"
                        fontSize={11.5}
                        fontWeight={700}
                        fontFamily="var(--mono, monospace)"
                        fill={isUsed ? '#fff' : 'var(--ink)'}
                      >
                        {tr.symbol}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* States */}
              {autoSpec.states.map((st: AutomatonState) => {
                const isActive = activeStateSet.has(st.id);
                const isEndStep = clampedStep === autoRun.steps.length - 1;
                const isAcceptedNow = isActive && isEndStep && Boolean(st.isAccept);
                const isSelectedSource = repairMode && edgeSourceId === st.id;

                const ringStroke = isAcceptedNow
                  ? 'var(--ok)'
                  : isActive
                    ? 'var(--primary)'
                    : isSelectedSource
                      ? 'var(--warn, #d97706)'
                      : 'var(--ink)';
                const fill = isAcceptedNow
                  ? 'var(--ok-soft)'
                  : isActive
                    ? 'var(--primary-soft)'
                    : 'var(--surface)';

                return (
                  <g
                    key={st.id}
                    onClick={() => handleStateClick(st.id)}
                    style={{ cursor: repairMode ? 'pointer' : 'default' }}
                  >
                    {/* Start arrow */}
                    {st.isStart && (
                      <g>
                        <line
                          x1={st.x - 58}
                          y1={st.y}
                          x2={st.x - 29}
                          y2={st.y}
                          stroke="var(--ink)"
                          strokeWidth={2}
                          markerEnd="url(#auto-arrow)"
                        />
                        <text x={st.x - 62} y={st.y + 4} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--muted)">
                          Start
                        </text>
                      </g>
                    )}

                    {/* Outer glow when active */}
                    {isActive && (
                      <circle
                        cx={st.x}
                        cy={st.y}
                        r={31}
                        fill="none"
                        stroke={isAcceptedNow ? 'var(--ok)' : 'var(--primary)'}
                        strokeWidth={2.5}
                        strokeOpacity={0.35}
                      />
                    )}

                    {/* Selection ring in repair mode */}
                    {isSelectedSource && (
                      <circle
                        cx={st.x}
                        cy={st.y}
                        r={30}
                        fill="none"
                        stroke="var(--warn, #d97706)"
                        strokeWidth={2.2}
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Main circle */}
                    <circle
                      cx={st.x}
                      cy={st.y}
                      r={24}
                      fill={fill}
                      stroke={ringStroke}
                      strokeWidth={isActive ? 3 : 2}
                    />

                    {/* Double circle for accepting state */}
                    {st.isAccept && (
                      <circle
                        cx={st.x}
                        cy={st.y}
                        r={19}
                        fill="none"
                        stroke={ringStroke}
                        strokeWidth={1.6}
                      />
                    )}

                    <text
                      x={st.x}
                      y={st.y + 4}
                      textAnchor="middle"
                      fontSize={13.5}
                      fontWeight={800}
                      fontFamily="var(--mono, monospace)"
                      fill="var(--ink)"
                    >
                      {st.id}
                    </text>

                    {st.label && (
                      <text
                        x={st.x}
                        y={st.y + 40}
                        textAnchor="middle"
                        fontSize={10.5}
                        fontWeight={600}
                        fill="var(--muted)"
                      >
                        {st.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Repair Toolbar */}
            {repairMode && (
              <div
                style={{
                  marginTop: 6,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px dashed var(--primary)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                }}
              >
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  {edgeSourceId
                    ? `Zielzustand anklicken für Kante ${edgeSourceId} --${selectedSymbol}--> ?`
                    : 'Klicke 2 Zustände an (Start → Ziel), um eine Kante zu legen, oder klicke ein Kanten-Label zum Löschen:'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="muted" style={{ fontSize: 11 }}>Symbol:</span>
                  {[...autoSpec.alphabet, 'ε'].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      className={`btn sm ${selectedSymbol === sym ? 'primary' : 'outline'}`}
                      style={{ fontFamily: 'var(--mono, monospace)', padding: '2px 8px', fontSize: 11.5 }}
                      onClick={() => setSelectedSymbol(sym)}
                    >
                      {sym}
                    </button>
                  ))}
                </div>

                {/* Quick dropdown add */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto', flexWrap: 'wrap' }}>
                  <select
                    className="input"
                    style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                    value={quickFrom}
                    onChange={(e) => setQuickFrom(e.target.value)}
                  >
                    {autoSpec.states.map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                  <span className="muted">--{selectedSymbol}→</span>
                  <select
                    className="input"
                    style={{ width: 'auto', padding: '2px 6px', fontSize: 11.5 }}
                    value={quickTo}
                    onChange={(e) => setQuickTo(e.target.value)}
                  >
                    {autoSpec.states.map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn primary sm"
                    style={{ padding: '2px 8px', fontSize: 11.5 }}
                    onClick={() => addTransition(quickFrom, quickTo, selectedSymbol)}
                  >
                    <IconPlus size={12} /> Kante
                  </button>
                  {autoSpec.transitions.length > 0 && (
                    <button
                      type="button"
                      className="btn ghost sm"
                      style={{ padding: '2px 6px', fontSize: 11 }}
                      onClick={() => removeTransition(autoSpec.transitions[autoSpec.transitions.length - 1].id)}
                      title="Letzte Kante entfernen"
                    >
                      <IconTrash size={12} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Word Input + Step-by-step Tape Playback */}
          <div
            style={{
              padding: 10,
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }} htmlFor="auto-word-input">
                Eingabewort:
              </label>
              <input
                id="auto-word-input"
                className="input"
                style={{ width: 150, padding: '4px 8px', fontFamily: 'var(--mono, monospace)', fontWeight: 700, fontSize: 13 }}
                value={wordInput}
                onChange={(e) => {
                  setWordInput(e.target.value);
                  setStepIdx(0);
                  setPlaying(false);
                }}
                placeholder="z. B. 10101"
              />

              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx(0);
                  }}
                  disabled={clampedStep <= 0}
                  title="Zurück zum Start"
                >
                  ⏮
                </button>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((i) => Math.max(0, i - 1));
                  }}
                  disabled={clampedStep <= 0}
                  title="Schritt zurück"
                >
                  ◀
                </button>
                <button
                  type="button"
                  className={`btn sm ${playing ? 'primary' : 'outline'}`}
                  onClick={() => {
                    if (!playing && clampedStep >= autoRun.steps.length - 1) setStepIdx(0);
                    setPlaying((p) => !p);
                  }}
                >
                  {playing ? <IconPause size={13} /> : <IconPlay size={13} />}
                  <span>{playing ? 'Pause' : 'Animieren'}</span>
                </button>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((i) => Math.min(autoRun.steps.length - 1, i + 1));
                  }}
                  disabled={clampedStep >= autoRun.steps.length - 1}
                  title="Nächster Schritt"
                >
                  ▶
                </button>
              </div>

              {/* Status pill */}
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: currentTrace.deadEnd
                    ? 'var(--bad-soft)'
                    : clampedStep === autoRun.steps.length - 1
                      ? autoRun.accepted
                        ? 'var(--ok-soft)'
                        : 'var(--bad-soft)'
                      : 'var(--primary-soft)',
                  color: currentTrace.deadEnd
                    ? 'var(--bad-ink)'
                    : clampedStep === autoRun.steps.length - 1
                      ? autoRun.accepted
                        ? 'var(--ok-ink)'
                        : 'var(--bad-ink)'
                      : 'var(--primary-ink)',
                }}
              >
                {currentTrace.deadEnd
                  ? `✗ Sackgasse bei „${currentTrace.char}“`
                  : clampedStep === autoRun.steps.length - 1
                    ? autoRun.accepted
                      ? `✓ AKZEPTIERT in {${currentTrace.activeStates.join(', ')}}`
                      : `✗ ABGELEHNT in {${currentTrace.activeStates.join(', ')}}`
                    : `Schritt ${clampedStep}/${autoRun.steps.length - 1} · aktiv: {${currentTrace.activeStates.join(', ')}}`}
              </span>
            </div>

            {/* Interactive Character Tape */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
              {autoRun.steps.map((st, idx) => {
                const isCur = idx === clampedStep;
                const isPast = idx < clampedStep;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStepIdx(idx);
                    }}
                    style={{
                      minWidth: 32,
                      padding: '4px 8px',
                      borderRadius: 7,
                      fontFamily: 'var(--mono, monospace)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: `1.5px solid ${isCur ? 'var(--primary)' : st.deadEnd ? 'var(--bad, var(--danger))' : 'var(--border)'}`,
                      background: isCur ? 'var(--primary)' : isPast ? 'var(--primary-soft)' : 'var(--surface)',
                      color: isCur ? '#fff' : 'var(--ink)',
                    }}
                  >
                    {idx === 0 ? 'Start' : st.char}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Automaton Test Suite Badges */}
          {autoTests.results.length > 0 && (
            <div style={{ padding: 10, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--muted)' }}>
                  Testwörter (anklicken zum Abspielen)
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: autoTests.allPassed ? 'var(--ok-ink)' : 'var(--muted)' }}>
                  {autoPassedCount} / {autoTotalCount} bestanden
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {autoTests.results.map((tc, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setWordInput(tc.input);
                      setStepIdx(tc.input.length);
                      setPlaying(false);
                    }}
                    title={`Soll ${tc.shouldAccept ? 'akzeptiert' : 'abgelehnt'} werden · aktuell: ${tc.accepted ? 'akzeptiert' : 'abgelehnt'}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 9px',
                      borderRadius: 7,
                      fontFamily: 'var(--mono, monospace)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: tc.passed ? 'var(--ok-soft)' : 'var(--bad-soft)',
                      color: tc.passed ? 'var(--ok-ink)' : 'var(--bad-ink)',
                      border: `1px solid ${tc.passed ? 'var(--ok)' : 'var(--bad, var(--danger))'}`,
                    }}
                  >
                    <span>{tc.passed ? '✓' : '✗'}</span>
                    <span>„{tc.input || 'ε'}“</span>
                    <span style={{ fontSize: 10, opacity: 0.78 }}>
                      ({tc.shouldAccept ? 'akzept.' : 'ablehn.'})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
