import { lazy, Suspense, useMemo, useState } from 'react';
import { IconCheck, IconPlay, IconSparkle } from './Icons';
import { Markdown } from './Markdown';
import { runPython, runSql, sameRows, type SqlTable } from '../lib/codeRun';
import { getExtraMissions } from '../lib/contentPacks';
import { getMissionById, LAB_MISSIONS } from '../lib/labMissions';
import type { Bit } from '../lib/logicSim';
import { useInstalledPacks } from '../lib/packHooks';
import {
  CODING_CHALLENGE_SPEC,
  FINANCE_CHALLENGE_ASSETS,
  SQL_CHALLENGE_SPEC,
  binomialPmf,
  checkBinomialChallenge,
  checkFinanceCrashChallenge,
  checkHalfAdderGates,
  evalHalfAdderLive,
  type LogicGateChoice,
} from '../lib/skillChallengeCheck';
import type { ChallengeQuestion, StageChallenge } from '../lib/skills';
import type { CaseStudioDomain } from './tools/CaseStudioTool';

const LabMissionRunner = lazy(() => import('./LabMissionRunner').then((m) => ({ default: m.LabMissionRunner })));
const CaseStudioTool = lazy(() => import('./tools/CaseStudioTool').then((m) => ({ default: m.CaseStudioTool })));

export type ExtendedStageChallenge = StageChallenge & {
  missionId?: string;
  caseDomain?: CaseStudioDomain;
  caseId?: string;
};

export type SkillChallengeRunnerProps = {
  challenge: ExtendedStageChallenge;
  alreadyDone: boolean;
  onComplete: () => void;
  missionId?: string;
  caseDomain?: CaseStudioDomain;
  caseId?: string;
};

function checkMissionQuestion(q: ChallengeQuestion, pickedIdx: number | undefined, textVal: string | undefined): boolean {
  if (q.options?.length) {
    return typeof q.correct === 'number' && pickedIdx === q.correct;
  }
  const wantRaw = (q.answer ?? '').trim();
  const gotRaw = (textVal ?? '').trim();
  if (!wantRaw || !gotRaw) return false;
  const wantNum = Number(wantRaw.replace(',', '.'));
  const gotNum = Number(gotRaw.replace(',', '.').replace(/[^\d.+-]/g, ''));
  if (Number.isFinite(wantNum) && /^-?\d+([.,]\d+)?$/.test(wantRaw)) {
    const tol = q.tolerance ?? 0.05;
    return Number.isFinite(gotNum) && Math.abs(gotNum - wantNum) <= tol;
  }
  return gotRaw.toLowerCase().replace(/\s+/g, ' ') === wantRaw.toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Inline auto-verified lab runner inside SkillPage:
 * executes real Python/SQL/Logic/Math/Trading checks, interactive Lab Missions, Case Studio drills,
 * AND data-driven domain missions without leaving the skill.
 */
export function SkillChallengeRunner({
  challenge,
  alreadyDone,
  onComplete,
  missionId: propMissionId,
  caseDomain: propCaseDomain,
  caseId: propCaseId,
}: SkillChallengeRunnerProps) {
  const installedPacks = useInstalledPacks();
  const resolvedMissionId = propMissionId ?? challenge.missionId;
  const resolvedCaseDomain = propCaseDomain ?? challenge.caseDomain;
  const resolvedCaseId = propCaseId ?? challenge.caseId;

  const resolvedMissionSpec = useMemo(() => {
    if (!resolvedMissionId) return null;
    const direct = getMissionById(resolvedMissionId);
    if (direct) return direct;
    const extra = getExtraMissions(installedPacks);
    return [...LAB_MISSIONS, ...extra].find((m) => m.id === resolvedMissionId) ?? null;
  }, [resolvedMissionId, installedPacks]);
  // Coding (Python) state
  const [pyCode, setPyCode] = useState(CODING_CHALLENGE_SPEC.starterCode);
  const [pyBusy, setPyBusy] = useState(false);
  const [pyResults, setPyResults] = useState<{ call: string; got: string; want: string; ok: boolean }[] | null>(null);
  const [pyErr, setPyErr] = useState('');

  // SQL state
  const [sqlQuery, setSqlQuery] = useState(SQL_CHALLENGE_SPEC.starterQuery);
  const [sqlTable, setSqlTable] = useState<SqlTable | null>(null);
  const [sqlErr, setSqlErr] = useState('');

  // Logic state
  const [sumGate, setSumGate] = useState<LogicGateChoice>('OR');
  const [carryGate, setCarryGate] = useState<LogicGateChoice>('AND');
  const [bitA, setBitA] = useState<Bit>(1);
  const [bitB, setBitB] = useState<Bit>(1);
  const [logicRes, setLogicRes] = useState<ReturnType<typeof checkHalfAdderGates> | null>(null);

  // Math Binomial state
  const [nVal] = useState(20);
  const [pVal] = useState(0.4);
  const [meanIn, setMeanIn] = useState('');
  const [sdIn, setSdIn] = useState('');
  const [upIn, setUpIn] = useState('');
  const [mathRes, setMathRes] = useState<ReturnType<typeof checkBinomialChallenge> | null>(null);

  // Finance crash state
  const [shares, setShares] = useState<Record<string, number>>({ ACWI: 30, NVDA: 15, ROCHE: 20, VESTA: 0 });
  const [slSymbol, setSlSymbol] = useState('NVDA');
  const [slTrigger, setSlTrigger] = useState('102');
  const [finRes, setFinRes] = useState<ReturnType<typeof checkFinanceCrashChallenge> | null>(null);

  // Data-driven domain mission state
  const [missionChoice, setMissionChoice] = useState<Record<number, number>>({});
  const [missionText, setMissionText] = useState<Record<number, string>>({});
  const [missionChecked, setMissionChecked] = useState<Record<number, boolean>>({});
  const [missionEvaluated, setMissionEvaluated] = useState(false);
  const [missionHint, setMissionHint] = useState('');

  const [justPassed, setJustPassed] = useState(false);

  const markPassed = () => {
    setJustPassed(true);
    if (!alreadyDone) onComplete();
  };

  const missionQuestions = challenge.questions ?? [];
  const missionChecklist = challenge.checklist ?? [];
  const isMission =
    challenge.mode === 'mission' || missionQuestions.length > 0 || missionChecklist.length > 0;

  // Determine which inline lab mode applies
  const mode: 'lab-mission' | 'case' | 'mission' | 'python' | 'sql' | 'logic' | 'math' | 'trading' = resolvedMissionId
    ? 'lab-mission'
    : resolvedCaseId || resolvedCaseDomain
      ? 'case'
      : isMission
        ? 'mission'
        : challenge.id === 'ch-sql-query'
          ? 'sql'
          : challenge.tool === 'logic'
            ? 'logic'
            : challenge.tool === 'math'
              ? 'math'
              : challenge.tool === 'trading'
                ? 'trading'
                : 'python';

  const verifyMission = () => {
    setMissionEvaluated(true);
    const qOk = missionQuestions.every((q, i) => checkMissionQuestion(q, missionChoice[i], missionText[i]));
    const cOk = missionChecklist.every((_, i) => Boolean(missionChecked[i]));
    if (qOk && cOk) {
      setMissionHint('');
      markPassed();
    } else if (!qOk) {
      const wrongCount = missionQuestions.filter((q, i) => !checkMissionQuestion(q, missionChoice[i], missionText[i])).length;
      setMissionHint(
        `${wrongCount === 1 ? '1 Aufgabe stimmt' : `${wrongCount} Aufgaben stimmen`} noch nicht – lies die Hinweise und korrigiere deine Antwort.`,
      );
    } else {
      setMissionHint('Alle Fach-Aufgaben sitzen! Hake jetzt noch die Praxis-Checkliste ab, um die Mission abzuschließen.');
    }
  };

  const runPyVerify = async () => {
    setPyErr('');
    setPyBusy(true);
    try {
      const res = await runPython(pyCode, CODING_CHALLENGE_SPEC.calls);
      if (res.timedOut) {
        setPyErr('Zeitlimit überschritten (Endlosschleife?).');
        setPyResults(null);
        return;
      }
      if (res.compileError) {
        setPyErr(res.compileError);
        setPyResults(null);
        return;
      }
      const rows = CODING_CHALLENGE_SPEC.calls.map((call, idx) => {
        const r = res.results[idx];
        const got = r && !r.ok ? `Fehler: ${r.error ?? 'Unbekannt'}` : (r?.v ?? '');
        const want = CODING_CHALLENGE_SPEC.expected[idx];
        const norm = (s: string) => s.replace(/\s+/g, '');
        return { call, got, want, ok: Boolean(r?.ok) && norm(got) === norm(want) };
      });
      setPyResults(rows);
      if (rows.every((r) => r.ok)) markPassed();
    } catch (e) {
      setPyErr((e as Error)?.message ?? 'Python-Umgebung konnte nicht gestartet werden.');
    } finally {
      setPyBusy(false);
    }
  };

  const runSqlVerify = async () => {
    setSqlErr('');
    const res = await runSql(SQL_CHALLENGE_SPEC.schema, sqlQuery);
    if ('error' in res) {
      setSqlErr(res.error);
      setSqlTable(null);
      return;
    }
    setSqlTable(res);
    const matches = sameRows(res, SQL_CHALLENGE_SPEC.expectedTable, false);
    if (matches) markPassed();
    else setSqlErr('Ergebnis stimmt noch nicht mit den erwarteten Gruppensummen pro Fach überein (SELECT fach, SUM(punkte) … GROUP BY fach).');
  };

  const liveHa = useMemo(() => evalHalfAdderLive(sumGate, carryGate, bitA, bitB), [sumGate, carryGate, bitA, bitB]);
  const binomBars = useMemo(() => binomialPmf(nVal, pVal), [nVal, pVal]);
  const maxProb = Math.max(0.01, ...binomBars.map((b) => b.prob));

  return (
    <div className="sk-challenge-runner">
      {mode === 'lab-mission' && (
        <div className="sk-run-box">
          {resolvedMissionSpec ? (
            <Suspense fallback={<p className="muted small">Labor-Mission wird geladen …</p>}>
              <LabMissionRunner spec={resolvedMissionSpec} compact onSolved={() => markPassed()} />
            </Suspense>
          ) : (
            <p className="muted small">
              Labor-Mission <code>{resolvedMissionId}</code> konnte nicht gefunden werden.
            </p>
          )}
        </div>
      )}

      {mode === 'case' && (
        <div className="sk-run-box">
          <Suspense fallback={<p className="muted small">Fall-Studio wird geladen …</p>}>
            <CaseStudioTool
              compact
              initialDomain={resolvedCaseDomain}
              initialCaseId={resolvedCaseId}
              onSolved={() => markPassed()}
            />
          </Suspense>
        </div>
      )}

      {mode === 'mission' && (
        <div className="sk-run-box sk-mission">
          {missionQuestions.map((q, qi) => {
            const ok = missionEvaluated ? checkMissionQuestion(q, missionChoice[qi], missionText[qi]) : null;
            return (
              <div key={qi} className={`sk-mission-q${ok === true ? ' is-ok' : ok === false ? ' is-bad' : ''}`}>
                <div className="sk-mission-q-head">
                  <span className="badge">Aufgabe {qi + 1}/{missionQuestions.length}</span>
                  {ok === true && <span className="sk-mission-state ok">✓ Richtig</span>}
                  {ok === false && <span className="sk-mission-state bad">✗ Noch prüfen</span>}
                </div>
                <div className="sk-mission-prompt">
                  <Markdown text={q.prompt} />
                </div>
                {q.options?.length ? (
                  <div className="sk-mission-opts" role="radiogroup" aria-label={`Aufgabe ${qi + 1}`}>
                    {q.options.map((opt, oi) => {
                      const selected = missionChoice[qi] === oi;
                      const showOk = missionEvaluated && selected && oi === q.correct;
                      const showBad = missionEvaluated && selected && oi !== q.correct;
                      return (
                        <button
                          key={oi}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={`sk-mission-opt${selected ? ' is-selected' : ''}${showOk ? ' is-ok' : ''}${showBad ? ' is-bad' : ''}`}
                          onClick={() => {
                            setMissionChoice((prev) => ({ ...prev, [qi]: oi }));
                            setMissionHint('');
                          }}
                        >
                          <Markdown text={opt} />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="sk-mission-input-row">
                    <input
                      className="input sm"
                      value={missionText[qi] ?? ''}
                      placeholder="Deine Antwort …"
                      aria-label={`Antwort zu Aufgabe ${qi + 1}`}
                      onChange={(e) => {
                        setMissionText((prev) => ({ ...prev, [qi]: e.target.value }));
                        setMissionHint('');
                      }}
                    />
                    {q.unit && <span className="muted small">{q.unit}</span>}
                  </div>
                )}
                {missionEvaluated && q.explain && (
                  <div className={`sk-mission-explain ${ok ? 'ok' : 'bad'}`}>
                    <Markdown text={q.explain} />
                  </div>
                )}
              </div>
            );
          })}

          {missionChecklist.length > 0 && (
            <div className="sk-mission-checklist">
              <div className="field-label" style={{ marginBottom: 6 }}>
                Praxis-Checkliste ({missionChecklist.filter((_, i) => missionChecked[i]).length}/{missionChecklist.length})
              </div>
              {missionChecklist.map((item, ci) => {
                const done = Boolean(missionChecked[ci]);
                return (
                  <label key={ci} className={`sk-mission-check-item${done ? ' is-done' : ''}`}>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={(e) => {
                        setMissionChecked((prev) => ({ ...prev, [ci]: e.target.checked }));
                        setMissionHint('');
                      }}
                    />
                    <span>
                      <Markdown text={item} />
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          <div className="row-gap">
            <button type="button" className="btn primary sm" onClick={verifyMission}>
              <IconCheck size={13} /> Mission prüfen &amp; abschließen
            </button>
          </div>
          {missionHint && <div className="form-error">{missionHint}</div>}
        </div>
      )}

      {mode === 'python' && (
        <div className="sk-run-box">
          <p className="muted small">
            Bearbeite <code>filter_quadrat(nums)</code> direkt hier und prüfe gegen 3 automatische Testfälle:
          </p>
          <textarea
            className="input diag-code"
            rows={5}
            spellCheck={false}
            value={pyCode}
            onChange={(e) => setPyCode(e.target.value)}
            aria-label="Python-Code für Challenge"
          />
          <div className="row-gap">
            <button type="button" className="btn outline sm" disabled={pyBusy} onClick={() => void runPyVerify()}>
              <IconPlay size={13} /> {pyBusy ? 'Python wird ausgeführt …' : 'Code testen & Ergebnis prüfen'}
            </button>
          </div>
          {pyErr && <div className="form-error">{pyErr}</div>}
          {pyResults && (
            <ul className="sk-check-list">
              {pyResults.map((r) => (
                <li key={r.call} className={r.ok ? 'ok' : 'bad'}>
                  <code>{r.call}</code> → <b>{r.got || '—'}</b> {!r.ok && <small>(erwartet: {r.want})</small>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {mode === 'sql' && (
        <div className="sk-run-box">
          <p className="muted small">
            Tabelle: <code>abgaben(id, fach, punkte)</code>. Berechne die Punkt-Summe je Fach mit <code>GROUP BY</code>:
          </p>
          <textarea
            className="input diag-code"
            rows={4}
            spellCheck={false}
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            aria-label="SQL-Abfrage für Challenge"
          />
          <div className="row-gap">
            <button type="button" className="btn outline sm" onClick={() => void runSqlVerify()}>
              <IconPlay size={13} /> Abfrage ausführen &amp; prüfen
            </button>
          </div>
          {sqlErr && <div className="form-error">{sqlErr}</div>}
          {sqlTable && (
            <table className="chem-table">
              <thead>
                <tr>{sqlTable.columns.map((c) => <th key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {sqlTable.rows.map((r, ri) => (
                  <tr key={ri}>{r.map((cell, ci) => <td key={ci}>{String(cell ?? 'NULL')}</td>)}</tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {mode === 'logic' && (
        <div className="sk-run-box">
          <div className="form-grid">
            <div>
              <label className="field-label">SUM-Gatter (Ergebnisbit)</label>
              <select className="input sm" value={sumGate} onChange={(e) => setSumGate(e.target.value as LogicGateChoice)}>
                {(['XOR', 'AND', 'OR', 'NAND', 'NOR', 'XNOR'] as LogicGateChoice[]).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">CARRY-Gatter (Übertrag)</label>
              <select className="input sm" value={carryGate} onChange={(e) => setCarryGate(e.target.value as LogicGateChoice)}>
                {(['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'] as LogicGateChoice[]).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="sk-logic-sim-bar">
            <button type="button" className={`btn sm ${bitA ? 'soft' : 'outline'}`} onClick={() => setBitA(bitA ? 0 : 1)}>
              Eingang A = {bitA}
            </button>
            <button type="button" className={`btn sm ${bitB ? 'soft' : 'outline'}`} onClick={() => setBitB(bitB ? 0 : 1)}>
              Eingang B = {bitB}
            </button>
            <span className="badge">Live: SUM = {liveHa.sum} · CARRY = {liveHa.carry}</span>
          </div>

          <div className="row-gap">
            <button
              type="button"
              className="btn outline sm"
              onClick={() => {
                const res = checkHalfAdderGates(sumGate, carryGate);
                setLogicRes(res);
                if (res.passed) markPassed();
              }}
            >
              <IconSparkle size={13} /> Schaltung &amp; Wahrheitstabelle prüfen
            </button>
          </div>

          {logicRes && (
            <>
              <div className={logicRes.passed ? 'form-ok' : 'form-error'}>{logicRes.feedback}</div>
              {logicRes.table && (
                <table className="chem-table">
                  <thead>
                    <tr>
                      <th>A</th><th>B</th><th>SUM</th><th>CARRY</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logicRes.table.rows.map((r, i) => (
                      <tr key={i}>
                        <td>{r.ins[0]}</td>
                        <td>{r.ins[1]}</td>
                        <td><b>{r.outs[0]}</b></td>
                        <td><b>{r.outs[1]}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      )}

      {mode === 'math' && (
        <div className="sk-run-box">
          <svg viewBox="0 0 420 120" className="phy-svg" aria-label="Binomialverteilung n=20, p=0.4">
            {binomBars.map((b) => {
              const x = 14 + b.k * 19;
              const h = (b.prob / maxProb) * 86;
              return (
                <rect key={b.k} x={x} y={102 - h} width="14" height={h} rx="2" fill="var(--primary)" opacity={b.k >= 4 && b.k <= 12 ? 0.9 : 0.4} />
              );
            })}
            <line x1="10" y1="102" x2="410" y2="102" stroke="var(--line-strong)" strokeWidth="1" />
          </svg>
          <div className="form-grid">
            <div>
              <label className="field-label">Erwartungswert μ = n·p</label>
              <input className="input sm" placeholder="Zahl eingeben" value={meanIn} onChange={(e) => setMeanIn(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Standardabw. σ</label>
              <input className="input sm" placeholder="z. B. 4,5" value={sdIn} onChange={(e) => setSdIn(e.target.value)} />
            </div>
            <div>
              <label className="field-label">2σ-Obergrenze (μ + 2σ)</label>
              <input className="input sm" placeholder="Zahl eingeben" value={upIn} onChange={(e) => setUpIn(e.target.value)} />
            </div>
          </div>
          <div className="row-gap">
            <button
              type="button"
              className="btn outline sm"
              onClick={() => {
                const res = checkBinomialChallenge(
                  nVal,
                  pVal,
                  Number(meanIn.replace(',', '.')),
                  Number(sdIn.replace(',', '.')),
                  Number(upIn.replace(',', '.')),
                );
                setMathRes(res);
                if (res.passed) markPassed();
              }}
            >
              <IconCheck size={13} /> Werte prüfen
            </button>
          </div>
          {mathRes && <div className={mathRes.passed ? 'form-ok' : 'form-error'}>{mathRes.feedback}</div>}
        </div>
      )}

      {mode === 'trading' && (
        <div className="sk-run-box">
          <p className="muted small">
            Startkapital: <b>10.000 €</b>. Wähle Stücke für mind. <b>3 Werte</b> (inkl. mind. 1 ETF) und setze einen Stop-Loss:
          </p>
          <div className="form-grid">
            {FINANCE_CHALLENGE_ASSETS.map((a) => (
              <div key={a.symbol}>
                <label className="field-label">
                  {a.symbol} · {a.name} ({a.price} €, {a.assetType === 'etf' ? 'ETF' : 'Aktie'})
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input sm"
                  value={shares[a.symbol] ?? 0}
                  onChange={(e) => setShares((prev) => ({ ...prev, [a.symbol]: Number(e.target.value) || 0 }))}
                />
              </div>
            ))}
          </div>
          <div className="input-row">
            <select className="input sm" value={slSymbol} onChange={(e) => setSlSymbol(e.target.value)} aria-label="Stop-Loss Wert">
              {FINANCE_CHALLENGE_ASSETS.map((a) => (
                <option key={a.symbol} value={a.symbol}>Stop-Loss für {a.symbol} ({a.price} €)</option>
              ))}
            </select>
            <input
              className="input sm"
              style={{ width: 120 }}
              value={slTrigger}
              onChange={(e) => setSlTrigger(e.target.value)}
              placeholder="Trigger €"
            />
            <button
              type="button"
              className="btn outline sm"
              onClick={() => {
                const res = checkFinanceCrashChallenge(shares, slSymbol, Number(slTrigger.replace(',', '.')));
                setFinRes(res);
                if (res.passed) markPassed();
              }}
            >
              <IconPlay size={13} /> Crash-Test (−25 %) &amp; prüfen
            </button>
          </div>
          {finRes && (
            <div className={finRes.passed ? 'form-ok' : 'form-error'}>
              <b>{finRes.feedback}</b>
              <ul className="sk-check-list" style={{ marginTop: 6 }}>
                {finRes.checks.map((c) => (
                  <li key={c.label} className={c.ok ? 'ok' : 'bad'}>
                    {c.ok ? '✓' : '✗'} {c.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {(justPassed || alreadyDone) && (
        <div className="form-ok" style={{ marginTop: 8 }}>
          <IconCheck size={14} /> Challenge verifiziert &amp; abgeschlossen (+25 XP gutgeschrieben).
        </div>
      )}
    </div>
  );
}
