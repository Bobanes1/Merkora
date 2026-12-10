import { aiConfig, aiReady } from '../lib/ai';
import { costOf, formatCostRange, formatTokens, type Estimate } from '../lib/costs';
import { useStore } from '../lib/store';

/**
 * Small grey line before an AI task: "≈ 14.200 Tokens" (and optionally "· ca. 0,04 $ (model)"
 * only when the user entered custom token prices in Settings).
 * Can be switched off in the settings (Einstellungen › KI › „Geschätzte Tokens und Kosten anzeigen“).
 */
export function CostHint({ est, label, className = '' }: { est: Estimate; label?: string; className?: string }) {
  const snap = useStore((s) => s);
  const show = snap.data.settings.showCosts ?? true;
  if (!show || !aiReady(snap)) return null;

  const cfg = aiConfig('gen');
  const st = snap.data.settings;
  const hasCustomPrice = st.priceIn !== undefined || st.priceOut !== undefined;
  const price = hasCustomPrice ? { in: st.priceIn ?? 0, out: st.priceOut ?? 0, source: 'custom' as const } : null;

  // when the AI decides the number itself, the output is a span
  const high = est.outputHigh !== undefined && est.outputHigh > est.output ? { input: est.input, output: est.outputHigh } : null;
  const total = high ? `${formatTokens(est.input + est.output)}–${formatTokens(est.input + high.output)}` : formatTokens(est.input + est.output);
  const out = high ? `${formatTokens(est.output)}–${formatTokens(high.output)}` : formatTokens(est.output);
  const tip =
    `${formatTokens(est.input)} Tokens Eingabe · ${out} Tokens Ausgabe – grobe Schätzung${
      high ? ', die Spanne kommt daher, dass die KI selbst entscheidet, wie viele Karten nötig sind' : ' (±30 %)'
    }.` +
    (price
      ? ` Preis: ${price.in.toString().replace('.', ',')} $ / ${price.out.toString().replace('.', ',')} $ pro 1 Mio. Tokens (eigener Preis).`
      : '');

  return (
    <p className={`cost-hint ${className}`} title={tip}>
      {label && <b>{label}: </b>}≈ {total} Tokens
      {price && (
        <>
          {' '}
          · ca. {formatCostRange(costOf(est, price), high ? costOf(high, price) : undefined)}{' '}
          <span className="muted">({cfg.model})</span>
        </>
      )}
    </p>
  );
}
