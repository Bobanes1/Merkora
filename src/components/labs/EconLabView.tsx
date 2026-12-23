import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  DEFAULT_LEDGER_CASES,
  MARKET_PRESETS,
  applyBooking,
  checkLedgerCase,
  checkMarketGoal,
  createLedgerState,
  solveMarket,
  summarizeLedger,
  type LedgerCase,
  type LedgerState,
  type MarketGoal,
  type MarketParams,
  type TAccountView,
} from '../../lib/econLab';
import { IconBulb, IconCheck, IconRefresh } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

/* ============================================================================
   A) BUCHFÜHRUNGS- & BILANZ-WAAGE (LedgerLabView)
   ============================================================================ */

export type LedgerLabViewProps = {
  compact?: boolean;
  balances?: Partial<Record<string, number>>;
  cases?: LedgerCase[];
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

function fmtEur(v: number, withSign = false): string {
  const abs = Math.abs(v).toLocaleString('de-DE', { maximumFractionDigits: 0 });
  if (withSign) {
    if (v > 0) return `+${abs} €`;
    if (v < 0) return `−${abs} €`;
    return '±0 €';
  }
  return `${v < 0 ? '−' : ''}${abs} €`;
}

function BalanceScaleSvg({
  aktiva,
  passiva,
  tiltDeg,
  balanced,
  compact,
}: {
  aktiva: number;
  passiva: number;
  tiltDeg: number;
  balanced: boolean;
  compact: boolean;
}) {
  const w = 520;
  const h = compact ? 168 : 196;
  const cx = w / 2;
  const pivotY = 54;
  const beamHalf = 148;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Bilanz-Waage: Aktiva ${fmtEur(aktiva)}, Passiva ${fmtEur(passiva)}`}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
      }}
    >
      {/* Base & Pillar */}
      <rect x={cx - 58} y={h - 18} width={116} height={10} rx={5} fill="var(--muted)" fillOpacity={0.35} />
      <polygon points={`${cx - 16},${h - 18} ${cx + 16},${h - 18} ${cx + 5},${pivotY + 6} ${cx - 5},${pivotY + 6}`} fill="var(--muted)" fillOpacity={0.45} />

      {/* Rotating Beam Assembly */}
      <g
        style={{
          transform: `rotate(${tiltDeg.toFixed(2)}deg)`,
          transformOrigin: `${cx}px ${pivotY}px`,
          transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Beam */}
        <line
          x1={cx - beamHalf}
          y1={pivotY}
          x2={cx + beamHalf}
          y2={pivotY}
          stroke={balanced ? 'var(--ok)' : 'var(--bad, var(--danger))'}
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Left Pan: Aktiva */}
        <g transform={`translate(${cx - beamHalf}, ${pivotY})`}>
          <line x1={0} y1={0} x2={-38} y2={58} stroke="var(--muted)" strokeWidth={1.6} />
          <line x1={0} y1={0} x2={38} y2={58} stroke="var(--muted)" strokeWidth={1.6} />
          <rect x={-64} y={56} width={128} height={44} rx={8} fill="var(--primary-soft)" stroke="var(--primary)" strokeWidth={1.8} />
          <text x={0} y={73} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--primary-ink)">
            AKTIVA (Vermögen)
          </text>
          <text x={0} y={91} textAnchor="middle" fontSize={14} fontWeight={800} fill="var(--ink)">
            {fmtEur(aktiva)}
          </text>
        </g>

        {/* Right Pan: Passiva */}
        <g transform={`translate(${cx + beamHalf}, ${pivotY})`}>
          <line x1={0} y1={0} x2={-38} y2={58} stroke="var(--muted)" strokeWidth={1.6} />
          <line x1={0} y1={0} x2={38} y2={58} stroke="var(--muted)" strokeWidth={1.6} />
          <rect x={-64} y={56} width={128} height={44} rx={8} fill="var(--c2-soft, var(--surface))" stroke="var(--c2, #1d68b6)" strokeWidth={1.8} />
          <text x={0} y={73} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--c2-ink, var(--text))">
            PASSIVA (Kapital)
          </text>
          <text x={0} y={91} textAnchor="middle" fontSize={14} fontWeight={800} fill="var(--ink)">
            {fmtEur(passiva)}
          </text>
        </g>
      </g>

      {/* Center Pivot Pin */}
      <circle cx={cx} cy={pivotY} r={8} fill="var(--surface)" stroke={balanced ? 'var(--ok)' : 'var(--bad, var(--danger))'} strokeWidth={3} />

      {/* Balance Status Pill */}
      <g transform={`translate(${cx}, 22)`}>
        <rect
          x={-84}
          y={-13}
          width={168}
          height={24}
          rx={12}
          fill={balanced ? 'var(--ok-soft)' : 'var(--bad-soft)'}
          stroke={balanced ? 'var(--ok)' : 'var(--bad, var(--danger))'}
          strokeWidth={1}
        />
        <text x={0} y={3} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={balanced ? 'var(--ok-ink)' : 'var(--bad-ink)'}>
          {balanced ? '✓ Bilanz im Gleichgewicht' : `⚠ Differenz: ${fmtEur(Math.abs(aktiva - passiva))}`}
        </text>
      </g>
    </svg>
  );
}

function TAccountCard({ acc }: { acc: TAccountView }) {
  const catColor =
    acc.category === 'aktiva'
      ? 'var(--primary)'
      : acc.category === 'passiva'
        ? 'var(--c2, #1d68b6)'
        : acc.category === 'ertrag'
          ? 'var(--ok)'
          : 'var(--warn, var(--warn-ink))';
  const debitNormal = acc.category === 'aktiva' || acc.category === 'aufwand';
  const hasActivity = acc.opening !== 0 || acc.debitEntries.length > 0 || acc.creditEntries.length > 0;

  return (
    <div
      style={{
        background: 'var(--surface-2)',
        border: `1px solid ${hasActivity ? 'var(--border)' : 'var(--border)'}`,
        borderRadius: 9,
        padding: '7px 9px',
        fontSize: 11.5,
        opacity: hasActivity ? 1 : 0.72,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 4,
          borderBottom: `2px solid ${catColor}`,
          marginBottom: 5,
        }}
      >
        <strong style={{ fontSize: 12, color: 'var(--ink)' }}>
          {acc.label}
          {acc.isCash && (
            <span style={{ marginLeft: 5, fontSize: 9.5, padding: '1px 5px', borderRadius: 99, background: 'var(--ok-soft)', color: 'var(--ok-ink)' }}>
              Cash
            </span>
          )}
        </strong>
        <span style={{ fontWeight: 700, color: catColor }}>{fmtEur(acc.balance)}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        {/* Soll */}
        <div style={{ paddingRight: 6, borderRight: '1px solid var(--border)' }}>
          <div className="muted" style={{ fontSize: 10, fontWeight: 700, marginBottom: 2 }}>Soll</div>
          {debitNormal && acc.opening !== 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)' }}>
              <span>AB</span>
              <span>{acc.opening.toLocaleString('de-DE')}</span>
            </div>
          )}
          {acc.debitEntries.map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.counterLabel}</span>
              <b>{r.amount.toLocaleString('de-DE')}</b>
            </div>
          ))}
        </div>
        {/* Haben */}
        <div style={{ paddingLeft: 6 }}>
          <div className="muted" style={{ fontSize: 10, fontWeight: 700, marginBottom: 2 }}>Haben</div>
          {!debitNormal && acc.opening !== 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)' }}>
              <span>AB</span>
              <span>{acc.opening.toLocaleString('de-DE')}</span>
            </div>
          )}
          {acc.creditEntries.map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.counterLabel}</span>
              <b>{r.amount.toLocaleString('de-DE')}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LedgerLabView({
  compact = false,
  balances,
  cases,
  ask,
  onSolved,
  defaultCourseId,
}: LedgerLabViewProps) {
  const activeCases = cases && cases.length > 0 ? cases : DEFAULT_LEDGER_CASES;
  const [ledger, setLedger] = useState<LedgerState>(() => createLedgerState(balances));
  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [debit, setDebit] = useState<string>('abschreibung');
  const [credit, setCredit] = useState<string>('maschinen');
  const [amount, setAmount] = useState<string>(String(activeCases[0]?.expectedAmount ?? 2000));
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [tab, setTab] = useState<'taccounts' | 'journal'>('taccounts');
  const solvedFiredRef = useRef(false);

  useEffect(() => {
    setLedger(createLedgerState(balances));
    setCaseIdx(0);
    setSolvedIds({});
    setFeedback(null);
    setShowHint(false);
    solvedFiredRef.current = false;
    if (activeCases[0]) {
      setAmount(String(activeCases[0].expectedAmount));
    }
  }, [balances, cases]);

  const summary = useMemo(() => summarizeLedger(ledger), [ledger]);
  const currentCase = activeCases[caseIdx] ?? activeCases[0];
  const solvedCount = activeCases.filter((c) => solvedIds[c.id]).length;
  const allSolved = solvedCount >= activeCases.length && activeCases.length > 0;

  useEffect(() => {
    if (allSolved && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  }, [allSolved, onSolved]);

  const accountOptions = useMemo(() => {
    const all = Object.values(ledger.accounts);
    const groups: { label: string; items: typeof all }[] = [
      { label: 'Aktiva (Vermögen)', items: all.filter((a) => a.category === 'aktiva') },
      { label: 'Passiva (Kapital)', items: all.filter((a) => a.category === 'passiva') },
      { label: 'Aufwand (GuV −)', items: all.filter((a) => a.category === 'aufwand') },
      { label: 'Ertrag (GuV +)', items: all.filter((a) => a.category === 'ertrag') },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [ledger.accounts]);

  const handleBook = (mode: 'check' | 'free') => {
    const numAmt = Number(amount.replace(',', '.'));
    if (mode === 'check' && currentCase) {
      const check = checkLedgerCase({ debit, credit, amount: numAmt }, currentCase);
      if (!check.ok) {
        setFeedback({ ok: false, text: check.feedback });
        return;
      }
      const res = applyBooking(ledger, { debit, credit, amount: numAmt, description: currentCase.title });
      if (res.error) {
        setFeedback({ ok: false, text: res.error });
        return;
      }
      setLedger(res.state);
      setSolvedIds((prev) => ({ ...prev, [currentCase.id]: true }));
      setFeedback({ ok: true, text: check.feedback });
      setShowHint(false);
      // If this was a single-case mission from a skill, onSolved triggers via effect
      return;
    }

    const res = applyBooking(ledger, { debit, credit, amount: numAmt, description: 'Freie Buchung' });
    if (res.error) {
      setFeedback({ ok: false, text: res.error });
      return;
    }
    setLedger(res.state);
    setFeedback({ ok: true, text: res.summary.lastInsight });
  };

  const handleUndo = () => {
    if (ledger.bookings.length === 0) return;
    let rebuilt = createLedgerState(balances);
    for (let i = 0; i < ledger.bookings.length - 1; i++) {
      const b = ledger.bookings[i];
      rebuilt = applyBooking(rebuilt, b).state;
    }
    setLedger(rebuilt);
    setFeedback(null);
  };

  const handleReset = () => {
    setLedger(createLedgerState(balances));
    setSolvedIds({});
    setFeedback(null);
    setShowHint(false);
    solvedFiredRef.current = false;
  };

  const cardPayload = useMemo(() => {
    const last = ledger.bookings[ledger.bookings.length - 1];
    if (last) {
      const dLbl = ledger.accounts[last.debit]?.label ?? last.debit;
      const cLbl = ledger.accounts[last.credit]?.label ?? last.credit;
      return {
        front: `Buchungssatz „${dLbl} an ${cLbl} (${fmtEur(last.amount)})“: Wie wirken sich Gewinn (GuV) und Cash (Bank + Kasse) aus?`,
        back: `${summary.lastInsight}\nAktueller Stand: Gewinn = ${fmtEur(summary.profit, true)} · Cash-Veränderung = ${fmtEur(summary.cashDelta, true)} · Bilanzsumme = ${fmtEur(summary.aktivaTotal)}.`,
        hint: 'Merke: Aufwand/Ertrag verändert den Gewinn (GuV); nur Bank/Kasse verändern den Cashbestand!',
      };
    }
    return {
      front: 'Warum senkt eine Abschreibung den Gewinn, lässt aber den Cashbestand unverändert?',
      back: 'Buchungssatz: Abschreibung (Aufwand) an Maschinen (Aktiva). Der Aufwand mindert den Gewinn (GuV) und damit das Eigenkapital. Da weder Bank noch Kasse betroffen sind, fließt kein Geld ab (Cash bleibt gleich).',
      hint: 'Gewinn (GuV) ≠ Liquidität (Cashflow).',
    };
  }, [ledger, summary]);

  const boxStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: compact ? 10 : 14,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 9 : 12,
    color: 'var(--text)',
  };

  return (
    <div style={boxStyle}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>Doppelte Buchführung & Bilanz-Waage</strong>
          <div className="muted" style={{ fontSize: 12 }}>
            {ask ?? 'Buche Geschäftsfälle und beobachte Bilanz-Waage, Gewinn (GuV) und Cash (Bank + Kasse) getrennt!'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn ghost sm" onClick={handleUndo} disabled={ledger.bookings.length === 0}>
            Rückgängig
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

      {/* Balance Scale + Gewinn vs. Cash KPI Panel */}
      <div className={`econ-split${compact ? ' is-compact' : ''}`}>
        <BalanceScaleSvg
          aktiva={summary.aktivaTotal}
          passiva={summary.passivaTotal}
          tiltDeg={summary.tiltDeg}
          balanced={summary.balanced}
          compact={compact}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'space-between' }}>
          {/* Gewinn (GuV) */}
          <div
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '9px 11px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div>
              <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>Gewinn / Verlust (GuV)</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                Ertrag {fmtEur(summary.ertragTotal)} − Aufwand {fmtEur(summary.aufwandTotal)}
              </div>
            </div>
            <strong
              style={{
                fontSize: 18,
                color: summary.profit > 0 ? 'var(--ok)' : summary.profit < 0 ? 'var(--bad, var(--danger))' : 'var(--ink)',
              }}
            >
              {fmtEur(summary.profit, true)}
            </strong>
          </div>

          {/* Cash (Bank + Kasse) */}
          <div
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '9px 11px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div>
              <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>Cashbestand (Bank + Kasse)</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>Start: {fmtEur(summary.cashStart)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <strong style={{ fontSize: 18, color: 'var(--primary)' }}>{fmtEur(summary.cash)}</strong>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: summary.cashDelta > 0 ? 'var(--ok)' : summary.cashDelta < 0 ? 'var(--bad, var(--danger))' : 'var(--muted)',
                }}
              >
                Δ {fmtEur(summary.cashDelta, true)}
              </div>
            </div>
          </div>

          {/* Live Insight */}
          <div
            style={{
              background: 'var(--primary-soft)',
              color: 'var(--primary-ink)',
              borderRadius: 9,
              padding: '7px 10px',
              fontSize: 12,
              lineHeight: 1.38,
              fontWeight: 500,
            }}
          >
            {summary.lastInsight}
          </div>
        </div>
      </div>

      {/* Case Mission Selector & Prompt */}
      {currentCase && (
        <div
          style={{
            background: 'var(--surface-2)',
            border: `1px solid ${allSolved ? 'var(--ok)' : 'var(--border)'}`,
            borderRadius: 10,
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {activeCases.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  className={`btn sm ${idx === caseIdx ? 'primary' : 'outline'}`}
                  onClick={() => {
                    setCaseIdx(idx);
                    setAmount(String(c.expectedAmount));
                    setFeedback(null);
                    setShowHint(false);
                  }}
                >
                  {solvedIds[c.id] && <IconCheck size={13} />}
                  <span>Fall {idx + 1}</span>
                </button>
              ))}
            </div>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: allSolved ? 'var(--ok)' : 'var(--surface)',
                color: allSolved ? '#fff' : 'var(--muted)',
              }}
            >
              {solvedCount} / {activeCases.length} gelöst
            </span>
          </div>

          <div style={{ fontSize: 13 }}>
            <strong>{currentCase.title}:</strong> {currentCase.prompt}
          </div>

          {showHint && currentCase.hint && (
            <div style={{ fontSize: 12, color: 'var(--warn-ink)', background: 'var(--warn-soft)', padding: '6px 9px', borderRadius: 7 }}>
              💡 Tipp: {currentCase.hint}
            </div>
          )}
        </div>
      )}

      {/* Booking Sentence Composer (Soll an Haben) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'end',
          gap: 8,
          padding: '10px 12px',
          borderRadius: 10,
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 150px' }}>
          <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Soll-Konto</span>
          <select className="input" value={debit} onChange={(e) => setDebit(e.target.value)}>
            {accountOptions.map((grp) => (
              <optgroup key={grp.label} label={grp.label}>
                {grp.items.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        <span style={{ fontWeight: 800, paddingBottom: 9, color: 'var(--primary)' }}>an</span>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: '1 1 150px' }}>
          <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Haben-Konto</span>
          <select className="input" value={credit} onChange={(e) => setCredit(e.target.value)}>
            {accountOptions.map((grp) => (
              <optgroup key={grp.label} label={grp.label}>
                {grp.items.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 3, width: 115 }}>
          <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Betrag (€)</span>
          <input
            className="input"
            type="number"
            min={1}
            step={100}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {currentCase && (
            <button type="button" className="btn primary sm" onClick={() => handleBook('check')}>
              Fall prüfen & buchen
            </button>
          )}
          <button type="button" className="btn outline sm" onClick={() => handleBook('free')}>
            Frei buchen
          </button>
          {currentCase?.hint && (
            <button type="button" className="btn ghost sm" onClick={() => setShowHint((h) => !h)} title="Tipp anzeigen">
              <IconBulb size={14} /> Tipp
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          style={{
            padding: '8px 11px',
            borderRadius: 9,
            fontSize: 12.5,
            fontWeight: 600,
            background: feedback.ok ? 'var(--ok-soft)' : 'var(--bad-soft)',
            color: feedback.ok ? 'var(--ok-ink)' : 'var(--bad-ink)',
            border: `1px solid ${feedback.ok ? 'var(--ok)' : 'var(--bad, var(--danger))'}`,
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* T-Accounts / Journal Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className={`btn sm ${tab === 'taccounts' ? 'primary' : 'outline'}`} onClick={() => setTab('taccounts')}>
            T-Konten ({summary.tAccounts.length})
          </button>
          <button type="button" className={`btn sm ${tab === 'journal' ? 'primary' : 'outline'}`} onClick={() => setTab('journal')}>
            Buchungsjournal ({ledger.bookings.length})
          </button>
        </div>
        <span className="muted" style={{ fontSize: 11.5 }}>
          EK inkl. GuV: <b>{fmtEur(summary.eigenkapitalEnde)}</b> · FK: <b>{fmtEur(summary.fremdkapital)}</b>
        </span>
      </div>

      {tab === 'taccounts' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8 }}>
          {summary.tAccounts.map((acc) => (
            <TAccountCard key={acc.id} acc={acc} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {ledger.bookings.length === 0 ? (
            <div className="muted" style={{ fontSize: 12.5, padding: 8 }}>Noch keine Buchungssätze verbucht.</div>
          ) : (
            ledger.bookings.map((b, i) => (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 10px',
                  borderRadius: 8,
                  background: 'var(--surface-2)',
                  fontSize: 12.5,
                }}
              >
                <span>
                  <b>#{i + 1}</b> {ledger.accounts[b.debit]?.label ?? b.debit} <b>an</b> {ledger.accounts[b.credit]?.label ?? b.credit}
                  {b.description ? <span className="muted"> · {b.description}</span> : null}
                </span>
                <strong>{fmtEur(b.amount)}</strong>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   B) VWL-MARKT-, STEUER- & WOHLFAHRTS-LABOR (MarketLabView)
   ============================================================================ */

export type MarketLabViewProps = {
  compact?: boolean;
  initialParams?: Partial<MarketParams>;
  goal?: MarketGoal;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

const MW = 600;
const MH_FULL = 320;
const MH_COMPACT = 255;
const MPAD_L = 50;
const MPAD_R = 24;
const MPAD_T = 20;
const MPAD_B = 40;

function mergeMarketParams(partial?: Partial<MarketParams>): MarketParams {
  return {
    demand: partial?.demand ?? [100, 1],
    supply: partial?.supply ?? [10, 0.8],
    demandShift: partial?.demandShift ?? 0,
    supplyShift: partial?.supplyShift ?? 0,
    tax: partial?.tax ?? 0,
    priceCap: partial?.priceCap ?? null,
    priceFloor: partial?.priceFloor ?? null,
  };
}

export function MarketLabView({
  compact = false,
  initialParams,
  goal,
  ask,
  onSolved,
  defaultCourseId,
}: MarketLabViewProps) {
  const [params, setParams] = useState<MarketParams>(() => mergeMarketParams(initialParams));
  const svgRef = useRef<SVGSVGElement>(null);
  const dragCurveRef = useRef<'demand' | 'supply' | null>(null);
  const dragStartRef = useRef<{ startY: number; startShift: number }>({ startY: 0, startShift: 0 });
  const solvedFiredRef = useRef(false);

  useEffect(() => {
    setParams(mergeMarketParams(initialParams));
    solvedFiredRef.current = false;
  }, [initialParams]);

  const sol = useMemo(() => solveMarket(params), [params]);
  const goalCheck = useMemo(() => (goal ? checkMarketGoal(sol, goal) : null), [goal, sol]);

  useEffect(() => {
    if (goalCheck?.met && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  }, [goalCheck, onSolved]);

  const svgH = compact ? MH_COMPACT : MH_FULL;
  const plotW = MW - MPAD_L - MPAD_R;
  const plotH = svgH - MPAD_T - MPAD_B;
  const maxQ = Math.max(110, sol.maxQ);
  const maxP = Math.max(120, sol.maxP);
  const sx = (q: number) => MPAD_L + (q / maxQ) * plotW;
  const sy = (p: number) => svgH - MPAD_B - (p / maxP) * plotH;

  const startCurveDrag = (e: ReactPointerEvent<SVGGElement>, curve: 'demand' | 'supply') => {
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    dragCurveRef.current = curve;
    dragStartRef.current = {
      startY: e.clientY,
      startShift: curve === 'demand' ? (params.demandShift ?? 0) : (params.supplyShift ?? 0),
    };
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const which = dragCurveRef.current;
    if (!which || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.height <= 0) return;
    const deltaSvgY = ((e.clientY - dragStartRef.current.startY) / rect.height) * svgH;
    // Moving mouse UP decreases svgY => increases price intercept!
    const deltaPrice = (-deltaSvgY / plotH) * maxP;
    const nextShift = Math.round(Math.max(-40, Math.min(40, dragStartRef.current.startShift + deltaPrice)));
    setParams((prev) => (which === 'demand' ? { ...prev, demandShift: nextShift } : { ...prev, supplyShift: nextShift }));
  };

  const handleSvgPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dragCurveRef.current) {
      try {
        svgRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      dragCurveRef.current = null;
    }
  };

  // Polygon coordinates for Welfare areas (CS, PS, Tax Revenue, DWL)
  const polys = useMemo(() => {
    const q = sol.qTraded;
    const margD = sol.a - sol.b * q;
    const margS = sol.c + sol.d * q;

    // Consumer Surplus polygon: (0, a) -> (q, margD) -> (q, pBuyer) -> (0, pBuyer)
    const cs =
      q > 0 && sol.consumerSurplus > 0
        ? [
            `${sx(0)},${sy(sol.a)}`,
            `${sx(q)},${sy(margD)}`,
            `${sx(q)},${sy(sol.pBuyer)}`,
            `${sx(0)},${sy(sol.pBuyer)}`,
          ].join(' ')
        : '';

    // Producer Surplus polygon: (0, pSeller) -> (q, pSeller) -> (q, margS) -> (0, c)
    const ps =
      q > 0 && sol.producerSurplus > 0
        ? [
            `${sx(0)},${sy(sol.pSeller)}`,
            `${sx(q)},${sy(sol.pSeller)}`,
            `${sx(q)},${sy(margS)}`,
            `${sx(0)},${sy(sol.c)}`,
          ].join(' ')
        : '';

    // Tax Revenue rectangle: (0, pBuyer) -> (q, pBuyer) -> (q, pSeller) -> (0, pSeller)
    const taxRect =
      q > 0 && sol.tax > 0
        ? {
            x: sx(0),
            y: sy(sol.pBuyer),
            width: Math.max(0, sx(q) - sx(0)),
            height: Math.max(0, sy(sol.pSeller) - sy(sol.pBuyer)),
          }
        : null;

    // Deadweight Loss triangle: (q, margD) -> (eqQ, eqP) -> (q, margS)
    const dwl =
      sol.deadweightLoss > 0.05 && sol.eqQ > q
        ? [`${sx(q)},${sy(margD)}`, `${sx(sol.eqQ)},${sy(sol.eqP)}`, `${sx(q)},${sy(margS)}`].join(' ')
        : '';

    return { cs, ps, taxRect, dwl };
  }, [sol, maxQ, maxP, svgH]);

  const demandEndQ = Math.min(maxQ, sol.a / sol.b);
  const demandEndP = Math.max(0, sol.a - sol.b * demandEndQ);
  const supplyEndQ = Math.min(maxQ, (maxP - sol.c) / sol.d);
  const supplyEndP = sol.c + sol.d * supplyEndQ;

  // Handle positions on curves
  const dHandleQ = Math.min(demandEndQ * 0.78, maxQ * 0.78);
  const dHandleP = Math.max(4, sol.a - sol.b * dHandleQ);
  const sHandleQ = Math.min(supplyEndQ * 0.78, maxQ * 0.78);
  const sHandleP = Math.min(maxP - 4, sol.c + sol.d * sHandleQ);

  const cardPayload = useMemo(() => {
    const policy = sol.bindingCap
      ? `Bindender Preisdeckel bei P = ${sol.pBuyer.toFixed(1)}`
      : sol.bindingFloor
        ? `Bindender Mindestpreis bei P = ${sol.pSeller.toFixed(1)}`
        : sol.tax > 0
          ? `Mengensteuer t = ${sol.tax.toFixed(1)}`
          : 'Freies Marktgleichgewicht';
    return {
      front: `VWL-Marktanalyse (${policy}): Welche Wirkung entsteht auf Menge, Renten und Wohlfahrtsverlust (DWL)?`,
      back: `Gleichgewicht ohne Eingriff: Q* = ${sol.eqQ.toFixed(1)}, P* = ${sol.eqP.toFixed(1)}.\nNach Eingriff: gehandelte Menge Q = ${sol.qTraded.toFixed(1)}, Käuferpreis = ${sol.pBuyer.toFixed(1)}, Verkäuferpreis = ${sol.pSeller.toFixed(1)}.\n• Konsumentenrente (KR): ${sol.consumerSurplus.toFixed(0)} · Produzentenrente (PR): ${sol.producerSurplus.toFixed(0)}\n• Steuereinnahmen: ${sol.taxRevenue.toFixed(0)} · Wohlfahrtsverlust (DWL): ${sol.deadweightLoss.toFixed(0)}${sol.excessDemand > 0 ? `\n• Nachfrageüberschuss (Knappheit): ${sol.excessDemand.toFixed(1)}` : ''}${sol.excessSupply > 0 ? `\n• Angebotsüberschuss: ${sol.excessSupply.toFixed(1)}` : ''}`,
      hint: 'DWL entsteht immer dann, wenn durch Eingriffe vorteilhafte Transaktionen unterhalb von Q* verhindert werden.',
    };
  }, [sol]);

  const kpiStyle: CSSProperties = {
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    borderRadius: 9,
    padding: compact ? '6px 9px' : '8px 11px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  };

  const qTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * maxQ));
  const pTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * maxP));

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: compact ? 10 : 14,
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 8 : 12,
        color: 'var(--text)',
      }}
    >
      {/* Header & Presets */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {MARKET_PRESETS.map((pr) => (
            <button
              key={pr.id}
              type="button"
              className="btn outline sm"
              onClick={() => setParams(mergeMarketParams(pr.params))}
              title={pr.subtitle}
            >
              {pr.title}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              solvedFiredRef.current = false;
              setParams(mergeMarketParams(initialParams));
            }}
          >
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

      {/* Mission Banner */}
      {(ask || goalCheck) && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: `1px solid ${goalCheck?.met ? 'var(--ok)' : 'var(--border)'}`,
            background: goalCheck?.met ? 'var(--ok-soft)' : 'var(--surface-2)',
            color: goalCheck?.met ? 'var(--ok-ink)' : 'var(--text)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
            {goalCheck?.met && <IconCheck size={16} />}
            <span>{ask ?? goal?.description ?? 'VWL-Markt-Mission'}</span>
          </div>
          {goalCheck && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: goalCheck.met ? 'var(--ok)' : 'var(--surface)',
                color: goalCheck.met ? '#fff' : 'var(--muted)',
              }}
            >
              {goalCheck.summary}
            </span>
          )}
        </div>
      )}

      {/* Interactive Supply/Demand SVG */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${MW} ${svgH}`}
        role="img"
        aria-label="VWL Angebots- und Nachfragediagramm"
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerUp}
        onPointerCancel={handleSvgPointerUp}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          borderRadius: 10,
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        <defs>
          <pattern id="merkora-dwl-hatch" width="7" height="7" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--bad, var(--danger))" strokeWidth="2.2" strokeOpacity="0.55" />
          </pattern>
        </defs>

        {/* Gridlines */}
        {qTicks.map((q) => (
          <g key={`q-${q}`}>
            <line x1={sx(q)} y1={MPAD_T} x2={sx(q)} y2={svgH - MPAD_B} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={sx(q)} y={svgH - MPAD_B + 15} textAnchor="middle" fontSize={10.5} fill="var(--muted)">{q}</text>
          </g>
        ))}
        {pTicks.map((p) => (
          <g key={`p-${p}`}>
            <line x1={MPAD_L} y1={sy(p)} x2={MW - MPAD_R} y2={sy(p)} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={MPAD_L - 8} y={sy(p) + 4} textAnchor="end" fontSize={10.5} fill="var(--muted)">{p}</text>
          </g>
        ))}

        {/* Welfare Polygons */}
        {polys.cs && <polygon points={polys.cs} fill="var(--primary)" fillOpacity={0.22} />}
        {polys.ps && <polygon points={polys.ps} fill="var(--c2, #1d68b6)" fillOpacity={0.22} />}
        {polys.taxRect && (
          <rect
            x={polys.taxRect.x}
            y={polys.taxRect.y}
            width={polys.taxRect.width}
            height={polys.taxRect.height}
            fill="var(--warn, var(--warn-ink))"
            fillOpacity={0.28}
            stroke="var(--warn, var(--warn-ink))"
            strokeWidth={1}
          />
        )}
        {polys.dwl && (
          <g>
            <polygon points={polys.dwl} fill="var(--bad, var(--danger))" fillOpacity={0.22} />
            <polygon points={polys.dwl} fill="url(#merkora-dwl-hatch)" />
          </g>
        )}

        {/* Axes */}
        <line x1={MPAD_L} y1={svgH - MPAD_B} x2={MW - MPAD_R} y2={svgH - MPAD_B} stroke="var(--muted)" strokeWidth={1.5} />
        <line x1={MPAD_L} y1={MPAD_T} x2={MPAD_L} y2={svgH - MPAD_B} stroke="var(--muted)" strokeWidth={1.5} />
        <text x={MPAD_L + plotW / 2} y={svgH - 6} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--muted)">
          Menge Q
        </text>
        <text
          x={14}
          y={MPAD_T + plotH / 2}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill="var(--muted)"
          transform={`rotate(-90 14 ${MPAD_T + plotH / 2})`}
        >
          Preis P (€)
        </text>

        {/* Supply Curve (S) */}
        <line x1={sx(0)} y1={sy(sol.c)} x2={sx(supplyEndQ)} y2={sy(supplyEndP)} stroke="var(--c2, #1d68b6)" strokeWidth={2.8} />
        {/* Demand Curve (D) */}
        <line x1={sx(0)} y1={sy(sol.a)} x2={sx(demandEndQ)} y2={sy(demandEndP)} stroke="var(--primary)" strokeWidth={2.8} />

        {/* Price Cap / Floor Line + Surplus/Shortage bracket */}
        {params.priceCap !== null && params.priceCap !== undefined && (
          <g>
            <line
              x1={MPAD_L}
              y1={sy(params.priceCap)}
              x2={MW - MPAD_R}
              y2={sy(params.priceCap)}
              stroke="var(--bad, var(--danger))"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <text x={MW - MPAD_R - 4} y={sy(params.priceCap) - 6} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--bad, var(--danger))">
              Preisdeckel ({params.priceCap} €){sol.bindingCap ? ' · bindend' : ' · nicht bindend'}
            </text>
            {sol.excessDemand > 0.2 && (
              <line
                x1={sx(sol.qSupplyAtPrice)}
                y1={sy(params.priceCap)}
                x2={sx(sol.qDemandAtPrice)}
                y2={sy(params.priceCap)}
                stroke="var(--bad, var(--danger))"
                strokeWidth={5}
                strokeOpacity={0.75}
              />
            )}
          </g>
        )}

        {params.priceFloor !== null && params.priceFloor !== undefined && (
          <g>
            <line
              x1={MPAD_L}
              y1={sy(params.priceFloor)}
              x2={MW - MPAD_R}
              y2={sy(params.priceFloor)}
              stroke="var(--c3, #7445d6)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <text x={MW - MPAD_R - 4} y={sy(params.priceFloor) - 6} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--c3, #7445d6)">
              Mindestpreis ({params.priceFloor} €){sol.bindingFloor ? ' · bindend' : ' · nicht bindend'}
            </text>
            {sol.excessSupply > 0.2 && (
              <line
                x1={sx(sol.qDemandAtPrice)}
                y1={sy(params.priceFloor)}
                x2={sx(sol.qSupplyAtPrice)}
                y2={sy(params.priceFloor)}
                stroke="var(--c3, #7445d6)"
                strokeWidth={5}
                strokeOpacity={0.75}
              />
            )}
          </g>
        )}

        {/* Free Equilibrium Point (Q*, P*) */}
        <line x1={sx(sol.eqQ)} y1={sy(sol.eqP)} x2={sx(sol.eqQ)} y2={svgH - MPAD_B} stroke="var(--muted)" strokeDasharray="3 3" />
        <line x1={MPAD_L} y1={sy(sol.eqP)} x2={sx(sol.eqQ)} y2={sy(sol.eqP)} stroke="var(--muted)" strokeDasharray="3 3" />
        <circle cx={sx(sol.eqQ)} cy={sy(sol.eqP)} r={5.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2} />
        <text x={sx(sol.eqQ) + 8} y={sy(sol.eqP) - 6} fontSize={10.5} fontWeight={700} fill="var(--ink)">
          E* ({sol.eqQ.toFixed(0)} | {sol.eqP.toFixed(0)} €)
        </text>

        {/* Active traded quantity guide if intervention is active */}
        {(sol.tax > 0 || sol.bindingCap || sol.bindingFloor) && sol.qTraded > 0 && (
          <g>
            <line x1={sx(sol.qTraded)} y1={sy(sol.pBuyer)} x2={sx(sol.qTraded)} y2={svgH - MPAD_B} stroke="var(--warn, var(--warn-ink))" strokeWidth={1.6} strokeDasharray="4 3" />
            <circle cx={sx(sol.qTraded)} cy={sy(sol.pBuyer)} r={4.5} fill="var(--primary)" stroke="var(--surface)" strokeWidth={1.5} />
            <circle cx={sx(sol.qTraded)} cy={sy(sol.pSeller)} r={4.5} fill="var(--c2, #1d68b6)" stroke="var(--surface)" strokeWidth={1.5} />
          </g>
        )}

        {/* Draggable Shock Handles for Demand (D) and Supply (S) */}
        <g style={{ cursor: 'ns-resize' }} onPointerDown={(e) => startCurveDrag(e, 'demand')}>
          <circle cx={sx(dHandleQ)} cy={sy(dHandleP)} r={11} fill="var(--primary)" stroke="var(--surface)" strokeWidth={2} />
          <text x={sx(dHandleQ)} y={sy(dHandleP) + 4} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff" pointerEvents="none">
            D
          </text>
          <title>Nachfragekurve (D) hoch/runter ziehen für Nachfrageschock</title>
        </g>

        <g style={{ cursor: 'ns-resize' }} onPointerDown={(e) => startCurveDrag(e, 'supply')}>
          <circle cx={sx(sHandleQ)} cy={sy(sHandleP)} r={11} fill="var(--c2, #1d68b6)" stroke="var(--surface)" strokeWidth={2} />
          <text x={sx(sHandleQ)} y={sy(sHandleP) + 4} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff" pointerEvents="none">
            S
          </text>
          <title>Angebotskurve (S) hoch/runter ziehen für Angebotsschock</title>
        </g>

        {/* Area Legend */}
        <g transform={`translate(${MPAD_L + 6}, ${MPAD_T + 2})`}>
          <rect x={0} y={0} width={10} height={10} rx={2} fill="var(--primary)" fillOpacity={0.4} />
          <text x={14} y={9} fontSize={10} fill="var(--muted)">KR</text>
          <rect x={36} y={0} width={10} height={10} rx={2} fill="var(--c2, #1d68b6)" fillOpacity={0.4} />
          <text x={50} y={9} fontSize={10} fill="var(--muted)">PR</text>
          <rect x={72} y={0} width={10} height={10} rx={2} fill="var(--warn, var(--warn-ink))" fillOpacity={0.45} />
          <text x={86} y={9} fontSize={10} fill="var(--muted)">Steuer</text>
          <rect x={126} y={0} width={10} height={10} rx={2} fill="var(--bad, var(--danger))" fillOpacity={0.45} />
          <text x={140} y={9} fontSize={10} fill="var(--muted)">DWL</text>
        </g>
      </svg>

      {/* Interactive Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, fontSize: 12.5 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span>Nachfrageschock (ΔD): <b>{params.demandShift ?? 0}</b></span>
          <input
            type="range"
            min={-40}
            max={40}
            step={2}
            value={params.demandShift ?? 0}
            onChange={(e) => setParams((p) => ({ ...p, demandShift: Number(e.target.value) }))}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span>Angebotsschock (ΔS): <b>{params.supplyShift ?? 0}</b></span>
          <input
            type="range"
            min={-30}
            max={40}
            step={2}
            value={params.supplyShift ?? 0}
            onChange={(e) => setParams((p) => ({ ...p, supplyShift: Number(e.target.value) }))}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span>Mengensteuer t: <b>{params.tax ?? 0} €</b></span>
          <input
            type="range"
            min={0}
            max={60}
            step={2}
            value={params.tax ?? 0}
            onChange={(e) => setParams((p) => ({ ...p, tax: Number(e.target.value) }))}
          />
        </label>

        {/* Price Cap toggle & slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={params.priceCap !== null && params.priceCap !== undefined}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  priceCap: e.target.checked ? Math.max(10, Math.round(sol.eqP - 15)) : null,
                  priceFloor: e.target.checked ? null : p.priceFloor,
                }))
              }
            />
            <span>Preisdeckel: <b>{params.priceCap ?? 'Aus'}</b></span>
          </label>
          {params.priceCap !== null && params.priceCap !== undefined && (
            <input
              type="range"
              min={5}
              max={Math.round(sol.a)}
              step={1}
              value={params.priceCap}
              onChange={(e) => setParams((p) => ({ ...p, priceCap: Number(e.target.value) }))}
            />
          )}
        </div>

        {/* Price Floor toggle & slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={params.priceFloor !== null && params.priceFloor !== undefined}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  priceFloor: e.target.checked ? Math.min(Math.round(sol.a - 5), Math.round(sol.eqP + 15)) : null,
                  priceCap: e.target.checked ? null : p.priceCap,
                }))
              }
            />
            <span>Mindestpreis: <b>{params.priceFloor ?? 'Aus'}</b></span>
          </label>
          {params.priceFloor !== null && params.priceFloor !== undefined && (
            <input
              type="range"
              min={5}
              max={Math.round(sol.a)}
              step={1}
              value={params.priceFloor}
              onChange={(e) => setParams((p) => ({ ...p, priceFloor: Number(e.target.value) }))}
            />
          )}
        </div>
      </div>

      {/* Live Welfare KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(122px, 1fr))', gap: 8 }}>
        <div style={kpiStyle}>
          <span className="muted" style={{ fontSize: 11 }}>Menge Q / Preis</span>
          <strong style={{ fontSize: 14.5 }}>Q = {sol.qTraded.toFixed(1)}</strong>
          <span className="muted" style={{ fontSize: 10.5 }}>
            P_K {sol.pBuyer.toFixed(1)} € · P_V {sol.pSeller.toFixed(1)} €
          </span>
        </div>
        <div style={kpiStyle}>
          <span className="muted" style={{ fontSize: 11 }}>Konsumentenrente</span>
          <strong style={{ fontSize: 16, color: 'var(--primary)' }}>{Math.round(sol.consumerSurplus).toLocaleString('de-DE')}</strong>
          <span className="muted" style={{ fontSize: 10.5 }}>KR</span>
        </div>
        <div style={kpiStyle}>
          <span className="muted" style={{ fontSize: 11 }}>Produzentenrente</span>
          <strong style={{ fontSize: 16, color: 'var(--c2, #1d68b6)' }}>{Math.round(sol.producerSurplus).toLocaleString('de-DE')}</strong>
          <span className="muted" style={{ fontSize: 10.5 }}>PR</span>
        </div>
        <div style={kpiStyle}>
          <span className="muted" style={{ fontSize: 11 }}>Steuereinnahmen</span>
          <strong style={{ fontSize: 16, color: 'var(--warn, var(--warn-ink))' }}>{Math.round(sol.taxRevenue).toLocaleString('de-DE')}</strong>
          <span className="muted" style={{ fontSize: 10.5 }}>
            {sol.tax > 0 ? `Käufer ${Math.round(sol.consumerTaxShare * 100)} % / Verk. ${Math.round(sol.producerTaxShare * 100)} %` : 'keine Steuer'}
          </span>
        </div>
        <div style={kpiStyle}>
          <span className="muted" style={{ fontSize: 11 }}>Wohlfahrtsverlust</span>
          <strong style={{ fontSize: 16, color: sol.deadweightLoss > 0.5 ? 'var(--bad, var(--danger))' : 'var(--ok)' }}>
            {Math.round(sol.deadweightLoss).toLocaleString('de-DE')}
          </strong>
          <span className="muted" style={{ fontSize: 10.5 }}>DWL (Harberger-Dreieck)</span>
        </div>
      </div>

      {/* Excess Demand / Excess Supply Warning */}
      {(sol.excessDemand > 0.2 || sol.excessSupply > 0.2) && (
        <div
          style={{
            padding: '8px 11px',
            borderRadius: 9,
            fontSize: 12.5,
            fontWeight: 600,
            background: 'var(--warn-soft)',
            color: 'var(--warn-ink)',
            border: '1px solid var(--warn, var(--warn-ink))',
          }}
        >
          {sol.excessDemand > 0.2
            ? `Nachfrageüberschuss (Knappheit): ${sol.excessDemand.toFixed(1)} Einheiten — zum Preisdeckel von ${sol.pBuyer.toFixed(1)} € werden ${sol.qDemandAtPrice.toFixed(1)} nachgefragt, aber nur ${sol.qSupplyAtPrice.toFixed(1)} angeboten.`
            : `Angebotsüberschuss: ${sol.excessSupply.toFixed(1)} Einheiten — zum Mindestpreis von ${sol.pSeller.toFixed(1)} € werden ${sol.qSupplyAtPrice.toFixed(1)} angeboten, aber nur ${sol.qDemandAtPrice.toFixed(1)} nachgefragt.`}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   C) KOMBINIERTES STUDIO-WRAPPER (EconLabStudio)
   ============================================================================ */

export type EconLabStudioProps = {
  initialTab?: 'ledger' | 'market';
  compact?: boolean;
  defaultCourseId?: string;
};

export function EconLabStudio({ initialTab = 'ledger', compact = false, defaultCourseId }: EconLabStudioProps) {
  const [tab, setTab] = useState<'ledger' | 'market'>(initialTab);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <button
          type="button"
          className={`btn sm ${tab === 'ledger' ? 'primary' : 'outline'}`}
          onClick={() => setTab('ledger')}
        >
          Buchführung & Bilanz
        </button>
        <button
          type="button"
          className={`btn sm ${tab === 'market' ? 'primary' : 'outline'}`}
          onClick={() => setTab('market')}
        >
          VWL-Markt & Steuern
        </button>
      </div>

      {tab === 'ledger' ? (
        <LedgerLabView compact={compact} defaultCourseId={defaultCourseId} />
      ) : (
        <MarketLabView compact={compact} defaultCourseId={defaultCourseId} />
      )}
    </div>
  );
}
