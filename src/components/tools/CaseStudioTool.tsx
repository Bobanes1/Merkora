import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getExtraCases } from '../../lib/contentPacks';
import {
  CASE_DOMAIN_META,
  evaluateContractClauses,
  evaluateLawCase,
  evaluateManagementScenario,
  evaluateMedicalCase,
  loadSolvedCaseIds,
  markCaseSolved,
  OFFLINE_CASES,
  type CaseDomain,
  type CaseEvaluation,
  type CaseSpec,
} from '../../lib/caseSim';
import { useInstalledPacks } from '../../lib/packHooks';
import { addCards, addXp, useStore } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import { notify } from '../../lib/undo';
import { IconArrowDown, IconArrowUp, IconCheck, IconDoc, IconRefresh, IconSparkle } from '../Icons';
import { ReferenceDrawer } from '../ReferenceDrawer';

export type CaseStudioDomain = 'medicine' | 'law' | 'contract' | 'management';

export type CaseStudioToolProps = {
  compact?: boolean;
  initialDomain?: CaseStudioDomain;
  initialCaseId?: string;
  onSolved?: (scorePct: number) => void;
};

function matchesStudioDomain(c: CaseSpec, domain?: CaseStudioDomain): boolean {
  if (!domain) return true;
  if (domain === 'medicine') return c.domain === 'medicine';
  if (domain === 'law') return c.domain === 'law';
  if (domain === 'contract') return c.domain === 'econ' && c.mode === 'clauses';
  if (domain === 'management') return c.domain === 'econ' && c.mode === 'management';
  return true;
}

function toDomainFilter(domain?: CaseStudioDomain): 'all' | CaseDomain {
  if (!domain) return 'all';
  if (domain === 'medicine' || domain === 'law') return domain;
  return 'econ';
}

function initialScrambledSteps(correct: string[]): string[] {
  if (correct.length <= 1) return [...correct];
  // Deterministic non-trivial shuffle: reverse + rotate by 1
  const rev = [...correct].reverse();
  if (rev.every((s, i) => s === correct[i])) {
    return [...correct.slice(1), correct[0]];
  }
  return rev;
}

export function CaseStudioTool({
  compact = false,
  initialDomain,
  initialCaseId,
  onSolved,
}: CaseStudioToolProps = {}) {
  const [params, setParams] = useSearchParams();
  const allDecks = useStore((s) => s.data.decks);
  const decks = useMemo(() => allDecks.filter((d) => !d.archived), [allDecks]);
  const installedPacks = useInstalledPacks();
  const allCases = useMemo(() => [...OFFLINE_CASES, ...getExtraCases(installedPacks)], [installedPacks]);
  const hasLawRef = installedPacks.includes('pack-law-codes');
  const [refOpen, setRefOpen] = useState(false);
  const [domainFilter, setDomainFilter] = useState<'all' | CaseDomain>(() => toDomainFilter(initialDomain));
  const [subEconMode, setSubEconMode] = useState<'clauses' | 'management' | null>(() =>
    initialDomain === 'contract' ? 'clauses' : initialDomain === 'management' ? 'management' : null,
  );
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set(loadSolvedCaseIds()));

  const resolveInitialId = (list: CaseSpec[]): string | null => {
    if (initialCaseId && list.some((c) => c.id === initialCaseId)) return initialCaseId;
    if (!compact) {
      const fromUrl = params.get('c');
      if (fromUrl && list.some((c) => c.id === fromUrl)) return fromUrl;
    }
    if (compact) {
      const match = list.find((c) => matchesStudioDomain(c, initialDomain));
      if (match) return match.id;
    }
    return null;
  };

  const [activeId, setActiveId] = useState<string | null>(() => resolveInitialId(allCases));

  useEffect(() => {
    if (initialDomain) {
      setDomainFilter(toDomainFilter(initialDomain));
      setSubEconMode(initialDomain === 'contract' ? 'clauses' : initialDomain === 'management' ? 'management' : null);
    }
  }, [initialDomain]);

  useEffect(() => {
    if (initialCaseId && allCases.some((x) => x.id === initialCaseId)) {
      setActiveId(initialCaseId);
      return;
    }
    if (compact) {
      const match = allCases.find((c) => matchesStudioDomain(c, initialDomain));
      if (match) setActiveId(match.id);
      return;
    }
    const c = params.get('c');
    if (c && allCases.some((x) => x.id === c)) setActiveId(c);
    else setActiveId(null);
  }, [params, allCases, initialCaseId, initialDomain, compact]);

  const activeCase = useMemo(() => (activeId ? allCases.find((c) => c.id === activeId) : undefined), [activeId, allCases]);

  // Save as FSRS Action-Card popover
  const [deckPickOpen, setDeckPickOpen] = useState(false);
  const [pickedDeckId, setPickedDeckId] = useState(decks[0]?.id ?? '');

  // Case evaluation result
  const [evalRes, setEvalRes] = useState<CaseEvaluation | null>(null);
  const awardedRef = useRef(false);

  // ---- Medicine state ----
  const [pickedActions, setPickedActions] = useState<string[]>([]);
  const [pickedDiag, setPickedDiag] = useState<number>(-1);
  const [pickedTherapy, setPickedTherapy] = useState<number>(-1);

  // ---- Law state ----
  const [lawSteps, setLawSteps] = useState<string[]>([]);
  const [lawAnswers, setLawAnswers] = useState<number[]>([]);

  // ---- Econ state ----
  const [clauseIds, setClauseIds] = useState<string[]>([]);
  const [mgmtChoices, setMgmtChoices] = useState<number[]>([]);

  const initCaseState = (c?: CaseSpec) => {
    setEvalRes(null);
    setDeckPickOpen(false);
    awardedRef.current = false;
    if (!c) return;
    if (c.domain === 'medicine') {
      setPickedActions([]);
      setPickedDiag(-1);
      setPickedTherapy(-1);
    } else if (c.domain === 'law') {
      setLawSteps(initialScrambledSteps(c.correctSteps));
      setLawAnswers(new Array(c.questions.length).fill(-1));
    } else if (c.mode === 'clauses') {
      setClauseIds([]);
    } else {
      setMgmtChoices(new Array(c.rounds.length).fill(-1));
    }
  };

  useEffect(() => {
    initCaseState(activeCase ?? undefined);
  }, [activeCase]);

  const openCase = (id: string) => {
    setActiveId(id);
    if (compact) return;
    const next = new URLSearchParams(params);
    next.set('c', id);
    if (next.toString() === params.toString()) return;
    setParams(next);
  };

  const closeCase = () => {
    setActiveId(null);
    if (compact) return;
    const next = new URLSearchParams(params);
    next.delete('c');
    if (next.toString() === params.toString()) return;
    setParams(next);
  };

  const liveMgmtKpis = useMemo(() => {
    if (!activeCase || activeCase.domain !== 'econ' || activeCase.mode !== 'management') {
      return { budget: 70, quality: 70, morale: 75 };
    }
    let budget = 70;
    let quality = 70;
    let morale = 75;
    activeCase.rounds.forEach((r, idx) => {
      const choice = mgmtChoices[idx];
      const opt = choice >= 0 ? r.options[choice] : undefined;
      if (!opt) return;
      budget = Math.max(0, Math.min(100, budget + opt.delta.budget));
      quality = Math.max(0, Math.min(100, quality + opt.delta.quality));
      morale = Math.max(0, Math.min(100, morale + opt.delta.morale));
    });
    return { budget, quality, morale };
  }, [activeCase, mgmtChoices]);

  const handleEvaluate = () => {
    if (!activeCase) return;
    let res: CaseEvaluation;
    if (activeCase.domain === 'medicine') {
      res = evaluateMedicalCase(activeCase, pickedActions, pickedDiag, pickedTherapy);
    } else if (activeCase.domain === 'law') {
      res = evaluateLawCase(activeCase, lawSteps, lawAnswers);
    } else if (activeCase.mode === 'clauses') {
      res = evaluateContractClauses(activeCase, clauseIds);
    } else {
      res = evaluateManagementScenario(activeCase, mgmtChoices.map((v) => (v < 0 ? 0 : v)));
    }
    setEvalRes(res);
    if (res.passed) {
      playUi('level');
      if (!awardedRef.current) {
        awardedRef.current = true;
        markCaseSolved(activeCase.id);
        setSolvedIds(new Set(loadSolvedCaseIds()));
        addXp(25);
        onSolved?.(res.scorePct);
      }
    } else {
      playUi('wrong');
    }
  };

  const saveCaseAsCard = () => {
    if (!activeCase) return;
    const deckId = pickedDeckId || decks[0]?.id;
    if (!deckId) {
      notify('Lege zuerst ein Kartendeck an, um Action-Cards zu speichern.');
      return;
    }
    const summary =
      activeCase.domain === 'medicine'
        ? activeCase.patientBrief
        : activeCase.domain === 'law'
          ? activeCase.facts
          : activeCase.context;
    addCards(deckId, [
      {
        front: `Fall-Challenge: ${activeCase.title}`,
        back: `${summary}\n\nAuflösung: ${activeCase.explanation}`,
        tags: ['fallstudie', activeCase.domain],
        action: { type: 'case', caseId: activeCase.id },
      },
    ]);
    setDeckPickOpen(false);
    notify('Fall als FSRS Action-Card ins Deck gespeichert!');
  };

  const filtered = useMemo(
    () =>
      allCases.filter((c) => {
        if (domainFilter !== 'all' && c.domain !== domainFilter) return false;
        if (subEconMode && c.domain === 'econ' && c.mode !== subEconMode) return false;
        return true;
      }),
    [allCases, domainFilter, subEconMode],
  );

  const solvedCount = solvedIds.size;
  const pct = Math.round((solvedCount / allCases.length) * 100);
  const lawPrefill = activeCase?.domain === 'law' ? activeCase.normTitle.split('–')[0].trim() : '';

  if (activeCase) {
    const meta = CASE_DOMAIN_META[activeCase.domain];
    const pool = compact && initialDomain ? allCases.filter((c) => matchesStudioDomain(c, initialDomain)) : allCases;
    const navPool = pool.length ? pool : allCases;
    const idx = navPool.findIndex((c) => c.id === activeCase.id);
    const nextCase = navPool.length > 1 ? navPool[(idx + 1) % navPool.length] : undefined;

    return (
      <div className={`case-wrap${compact ? ' compact' : ''}`} style={{ '--cs-c': meta.colorVar } as CSSProperties}>
        <div className="missions-top-bar">
          <button type="button" className="btn outline sm" onClick={closeCase}>
            ← Alle {navPool.length} Fälle
          </button>
          <div className="case-top-right">
            {hasLawRef && (
              <button type="button" className="btn outline sm" onClick={() => setRefOpen(true)}>
                <IconDoc size={13} /> Gesetze (Open-Book)
              </button>
            )}
            {decks.length > 0 && (
              <div className="mr-save-wrap">
                <button type="button" className="btn outline sm" onClick={() => setDeckPickOpen((v) => !v)}>
                  <IconSparkle size={13} /> Als Action-Card
                </button>
                {deckPickOpen && (
                  <div className="mr-save-pop">
                    <label className="small muted" htmlFor={`cs-deck-${activeCase.id}`}>Zieldeck</label>
                    <select
                      id={`cs-deck-${activeCase.id}`}
                      className="input sm"
                      value={pickedDeckId || decks[0]?.id}
                      onChange={(e) => setPickedDeckId(e.target.value)}
                    >
                      {decks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <button type="button" className="btn sm" onClick={saveCaseAsCard}>Speichern</button>
                  </div>
                )}
              </div>
            )}
            {nextCase && (
              <button type="button" className="btn outline sm" onClick={() => openCase(nextCase.id)}>
                Nächster Fall →
              </button>
            )}
          </div>
        </div>

        <section className="case-stage">
          <div className="case-head">
            <div className="mr-badges">
              <span className="mr-badge-kind">{meta.label}</span>
              <span className="mr-badge-diff">{activeCase.difficulty}</span>
              {solvedIds.has(activeCase.id) && <span className="mr-badge-solved">Gelöst · +25 XP</span>}
            </div>
            <h2>{activeCase.title}</h2>
            <p className="muted">{activeCase.setting}</p>
          </div>

          {/* ==================== MEDICINE UI ==================== */}
          {activeCase.domain === 'medicine' && (
            <div className="case-med">
              <div className="case-brief-card">
                <b>Patientenvorstellung</b>
                <p>{activeCase.patientBrief}</p>
              </div>

              <div className="case-vitals-grid" aria-label="Vitalwerte">
                {activeCase.vitals.map((v) => (
                  <div key={v.label} className={`case-vital ${v.alert ? 'alert' : ''}`}>
                    <small>{v.label}</small>
                    <b>{v.value}</b>
                  </div>
                ))}
              </div>

              <div className="case-section">
                <b>1. Anamnese &amp; Diagnostik anfordern</b>
                <small className="muted">Wähle gezielt die sinnvollen Untersuchungen – Klick enthüllt sofort den Befund:</small>
                <div className="case-actions-grid">
                  {activeCase.actions.map((act) => {
                    const picked = pickedActions.includes(act.id);
                    return (
                      <button
                        key={act.id}
                        type="button"
                        className={`case-act-btn ${picked ? (act.relevant ? 'picked rel' : 'picked nonrel') : ''}`}
                        onClick={() =>
                          setPickedActions((prev) =>
                            prev.includes(act.id) ? prev.filter((x) => x !== act.id) : [...prev, act.id],
                          )
                        }
                      >
                        <div className="case-act-top">
                          <span className="case-act-cat">{act.category}</span>
                          <span>{picked ? '✓ Angefordert' : 'Anfordern'}</span>
                        </div>
                        <b>{act.label}</b>
                        {picked && <small className="case-finding">{act.finding}</small>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="case-two-col">
                <div className="case-section">
                  <b>2. Verdachtsdiagnose stellen</b>
                  <div className="case-radio-list">
                    {activeCase.diagnoses.map((d, i) => (
                      <button
                        key={d}
                        type="button"
                        className={`case-choice ${pickedDiag === i ? 'on' : ''}`}
                        onClick={() => setPickedDiag(i)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="case-section">
                  <b>3. Sofortmaßnahme / Ersttherapie</b>
                  <div className="case-radio-list">
                    {activeCase.therapies.map((th, i) => (
                      <button
                        key={th}
                        type="button"
                        className={`case-choice ${pickedTherapy === i ? 'on' : ''}`}
                        onClick={() => setPickedTherapy(i)}
                      >
                        {th}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== LAW UI ==================== */}
          {activeCase.domain === 'law' && (
            <div className="case-law">
              <div className="case-two-col">
                <div className="case-brief-card">
                  <b>Sachverhalt</b>
                  <p>{activeCase.facts}</p>
                </div>
                <div className="case-norm-card">
                  <b>{activeCase.normTitle}</b>
                  <p>{activeCase.normText}</p>
                </div>
              </div>

              <div className="case-section">
                <b>1. Prüfschema im Gutachtenstil richtig sortieren</b>
                <small className="muted">Bringe die Prüfungsschritte mit den Pfeilen in die gesetzlich korrekte Reihenfolge:</small>
                <div className="case-order-list">
                  {lawSteps.map((st, i) => (
                    <div key={st} className="case-order-row">
                      <span className="case-order-num">{i + 1}</span>
                      <b className="grow min0">{st}</b>
                      <div className="case-order-btns">
                        <button
                          type="button"
                          className="btn outline sm"
                          disabled={i === 0}
                          aria-label="Nach oben"
                          onClick={() =>
                            setLawSteps((prev) => {
                              const next = [...prev];
                              [next[i - 1], next[i]] = [next[i], next[i - 1]];
                              return next;
                            })
                          }
                        >
                          <IconArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn outline sm"
                          disabled={i === lawSteps.length - 1}
                          aria-label="Nach unten"
                          onClick={() =>
                            setLawSteps((prev) => {
                              const next = [...prev];
                              [next[i + 1], next[i]] = [next[i], next[i + 1]];
                              return next;
                            })
                          }
                        >
                          <IconArrowDown size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="case-section">
                <b>2. Subsumtion prüfen</b>
                <div className="case-q-list">
                  {activeCase.questions.map((q, qIdx) => (
                    <div key={qIdx} className="case-q-card">
                      <b>{q.prompt}</b>
                      <div className="case-radio-list">
                        {q.options.map((opt, oIdx) => (
                          <button
                            key={opt}
                            type="button"
                            className={`case-choice ${lawAnswers[qIdx] === oIdx ? 'on' : ''}`}
                            onClick={() => setLawAnswers((prev) => prev.map((x, k) => (k === qIdx ? oIdx : x)))}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {evalRes && <small className="case-why">{q.why}</small>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== ECON UI ==================== */}
          {activeCase.domain === 'econ' && activeCase.mode === 'clauses' && (
            <div className="case-econ-clauses">
              <div className="case-section">
                <b>Markiere alle unwirksamen oder kritischen Vertragsklauseln („Vertragsfallen“):</b>
                <div className="case-clause-list">
                  {activeCase.clauses.map((cl) => {
                    const marked = clauseIds.includes(cl.id);
                    return (
                      <button
                        key={cl.id}
                        type="button"
                        className={`case-clause ${marked ? 'marked' : ''} ${evalRes ? (cl.trap ? 'is-trap' : 'is-safe') : ''}`}
                        onClick={() =>
                          setClauseIds((prev) =>
                            prev.includes(cl.id) ? prev.filter((x) => x !== cl.id) : [...prev, cl.id],
                          )
                        }
                      >
                        <div className="case-clause-head">
                          <span>{marked ? '⚠ Als Falle markiert' : 'Klausel prüfen / markieren'}</span>
                          {evalRes && <b>{cl.trap ? 'Unwirksam / Risiko' : 'Zulässig'}</b>}
                        </div>
                        <p>„{cl.text}“</p>
                        {evalRes && <small className="case-why">{cl.why}</small>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeCase.domain === 'econ' && activeCase.mode === 'management' && (
            <div className="case-econ-mgmt">
              <div className="case-kpi-bar" aria-label="Live-Kennzahlen">
                {[
                  { label: 'Budget', val: liveMgmtKpis.budget, color: 'var(--c1)' },
                  { label: 'Qualität', val: liveMgmtKpis.quality, color: 'var(--c5)' },
                  { label: 'Team-Moral', val: liveMgmtKpis.morale, color: 'var(--c4)' },
                ].map((k) => (
                  <div key={k.label} className="case-kpi-item">
                    <div className="case-kpi-top">
                      <span>{k.label}</span>
                      <b>{k.val} %</b>
                    </div>
                    <div className="case-kpi-track">
                      <div className="case-kpi-fill" style={{ width: `${k.val}%`, background: k.color }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="case-rounds">
                {activeCase.rounds.map((rnd, rIdx) => (
                  <div key={rIdx} className="case-q-card">
                    <b>Runde {rIdx + 1}: {rnd.prompt}</b>
                    <div className="case-radio-list">
                      {rnd.options.map((opt, oIdx) => {
                        const chosen = mgmtChoices[rIdx] === oIdx;
                        return (
                          <button
                            key={opt.text}
                            type="button"
                            className={`case-choice ${chosen ? 'on' : ''}`}
                            onClick={() => setMgmtChoices((prev) => prev.map((x, k) => (k === rIdx ? oIdx : x)))}
                          >
                            <div>{opt.text}</div>
                            {chosen && <small className="case-why">{opt.feedback}</small>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== ACTION & RESULT ==================== */}
          <div className="mr-actions">
            <button type="button" className="btn" onClick={handleEvaluate}>
              <IconCheck size={15} /> Fall auswerten
            </button>
            <button type="button" className="btn ghost sm" onClick={() => initCaseState(activeCase)}>
              <IconRefresh size={14} /> Neu beginnen
            </button>
          </div>

          {evalRes && (
            <div className={`mr-outcome ${evalRes.passed ? 'ok' : 'fail'}`}>
              <div className="case-score-head">
                <span className="case-score-pill">{evalRes.scorePct} %</span>
                <div className="mr-outcome-msg">{evalRes.feedback}</div>
              </div>
              <ul className="case-detail-list">
                {evalRes.details.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
              <div className="case-explain">
                <b>Merksatz &amp; Lösung:</b> {activeCase.explanation}
              </div>
            </div>
          )}
        </section>
        {hasLawRef && <ReferenceDrawer open={refOpen} initialTab="law" initialQuery={lawPrefill} onClose={() => setRefOpen(false)} />}
      </div>
    );
  }

  return (
    <div className={`case-wrap${compact ? ' compact' : ''}`}>
      {!compact && (
        <section className="missions-hero case-hero">
          <div className="min0">
            <div className="missions-kicker">
              <IconSparkle size={14} /> Fall-, Diagnose- &amp; Entscheidungs-Studio
            </div>
            <h2>Echte Situationen entscheiden statt bloß lesen</h2>
            <p className="muted">
              Stelle Diagnosen aus Vitalwerten &amp; Laborbefunden, baue juristische Prüfschemata im Gutachtenstil,
              enttarne Vertragsfallen und steuere Projekt-KPIs – komplett offline.
            </p>
          </div>
          <div className="missions-progress-box">
            <div className="missions-prog-num">
              <b>{solvedCount}</b><span>/ {allCases.length}</span>
            </div>
            <small className="muted">Fälle gelöst ({pct} %)</small>
            <div className="missions-prog-track" aria-hidden="true">
              <div className="missions-prog-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </section>
      )}

      <div className="missions-filters">
        <div className="missions-filter-pills" role="tablist" aria-label="Fachbereich">
          <button
            type="button"
            className={`mr-filter-pill ${domainFilter === 'all' ? 'on' : ''}`}
            onClick={() => {
              setDomainFilter('all');
              setSubEconMode(null);
            }}
          >
            Alle ({allCases.length})
          </button>
          {(Object.keys(CASE_DOMAIN_META) as CaseDomain[]).map((d) => (
            <button
              key={d}
              type="button"
              className={`mr-filter-pill ${domainFilter === d ? 'on' : ''}`}
              style={{ '--mf-c': CASE_DOMAIN_META[d].colorVar } as CSSProperties}
              onClick={() => {
                setDomainFilter(d);
                setSubEconMode(null);
              }}
            >
              {CASE_DOMAIN_META[d].label}
            </button>
          ))}
        </div>
        {hasLawRef && (
          <button type="button" className="btn outline sm" onClick={() => setRefOpen(true)}>
            <IconDoc size={13} /> Gesetze (Open-Book)
          </button>
        )}
      </div>

      <div className="missions-grid">
        {filtered.map((c) => {
          const meta = CASE_DOMAIN_META[c.domain];
          const done = solvedIds.has(c.id);
          return (
            <button
              key={c.id}
              type="button"
              className={`mission-card ${done ? 'done' : ''}`}
              style={{ '--mc-c': meta.colorVar } as CSSProperties}
              onClick={() => openCase(c.id)}
            >
              <div className="mission-card-top">
                <span className="mission-card-kind">{meta.label}</span>
                <span className="mission-card-diff">{c.difficulty}</span>
                {done && (
                  <span className="mission-card-done" aria-label="Gelöst">
                    <IconCheck size={12} /> Gelöst
                  </span>
                )}
              </div>
              <b>{c.title}</b>
              <small className="muted">{c.setting}</small>
              <div className="mission-card-foot">
                <span>+25 XP</span>
                <span className="mission-card-go">Fall öffnen →</span>
              </div>
            </button>
          );
        })}
      </div>
      {hasLawRef && <ReferenceDrawer open={refOpen} initialTab="law" onClose={() => setRefOpen(false)} />}
    </div>
  );
}

export default CaseStudioTool;
