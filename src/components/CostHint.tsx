import { useMemo, useState } from 'react';
import { SECOND_MODEL } from '../config';
import { aiConfig, aiReady, knownOpenRouterPrices, type Purpose } from '../lib/ai';
import { applyAiPreset, findMatchingPreset, presetSubtitle, useAiPresets, type AiPreset } from '../lib/aiPresets';
import {
  formatEurAmount,
  formatEurRange,
  getMonthlyBudgetEur,
  isFreeOrLocalModel,
  monthlyAiUsage,
  usdToEur,
} from '../lib/aiUsage';
import { costOf, formatTokens, priceFor, type Estimate } from '../lib/costs';
import { setChatKey, setSettings, useStore } from '../lib/store';
import { notify } from '../lib/undo';
import { IconCheck, IconChevronDown } from './Icons';
import { PortalMenu } from './PortalMenu';

/**
 * Small grey line before an AI task: "≈ 14.200 Tokens · ca. 1,2 ct (model)"
 * Automatically estimates Euro/Cent costs via `priceFor()` (and live OpenRouter prices) even without manual
 * custom prices, and displays a friendly monthly budget notice with 1-click preset switching when configured.
 */
export function CostHint({
  est,
  label,
  className = '',
  purpose = 'gen',
}: {
  est: Estimate;
  label?: string;
  className?: string;
  purpose?: Purpose;
}) {
  const snap = useStore((s) => s);
  const presets = useAiPresets();
  const [presetMenu, setPresetMenu] = useState(false);
  const show = snap.data.settings.showCosts ?? true;
  const st = snap.data.settings;
  const useChatTarget = purpose === 'chat' && Boolean(SECOND_MODEL && st.chatSeparate);

  const activePreset = useMemo(
    () =>
      findMatchingPreset(
        presets,
        useChatTarget
          ? {
              provider: st.chatProvider,
              model: st.chatModel,
              baseUrl: st.chatBaseUrl,
              reasoningEffort: st.reasoningEffort,
              claudeBatch: st.claudeBatch,
              apiKey: snap.chatKey || (st.chatProvider === st.provider ? snap.apiKey : ''),
            }
          : {
              provider: st.provider,
              model: st.model,
              baseUrl: st.baseUrl,
              reasoningEffort: st.reasoningEffort,
              claudeBatch: st.claudeBatch,
              apiKey: snap.apiKey,
            },
        useChatTarget ? null : undefined,
      ),
    [
      presets,
      useChatTarget,
      st.chatProvider,
      st.chatModel,
      st.chatBaseUrl,
      st.provider,
      st.model,
      st.baseUrl,
      st.reasoningEffort,
      st.claudeBatch,
      snap.apiKey,
      snap.chatKey,
    ],
  );

  const switchPreset = (p: AiPreset) => {
    if (useChatTarget) {
      setSettings({
        chatProvider: p.provider,
        chatModel: p.model,
        chatBaseUrl: p.baseUrl ?? '',
        reasoningEffort: p.reasoningEffort ?? 'auto',
      });
      setChatKey(p.provider === 'local' ? '' : (p.apiKey ?? ''));
    } else {
      applyAiPreset(p);
    }
  };

  if (!show || !aiReady(snap, purpose)) return null;

  const cfg = aiConfig(purpose);
  const freeOrLocal = isFreeOrLocalModel(cfg.provider, cfg.model);
  const hasCustomPrice = !freeOrLocal && (st.priceIn !== undefined || st.priceOut !== undefined);
  const price =
    freeOrLocal || (cfg.provider === 'custom' && !hasCustomPrice)
      ? ({ in: 0, out: 0, source: 'table' } as const)
      : priceFor(cfg.model, {
          ...(hasCustomPrice ? { custom: { in: st.priceIn, out: st.priceOut } } : {}),
          ...(cfg.provider === 'openrouter' ? { live: knownOpenRouterPrices() } : {}),
        });

  // when the AI decides the number itself, the output is a span
  const high = est.outputHigh !== undefined && est.outputHigh > est.output ? { input: est.input, output: est.outputHigh } : null;
  const total = high ? `${formatTokens(est.input + est.output)}–${formatTokens(est.input + high.output)}` : formatTokens(est.input + est.output);
  const out = high ? `${formatTokens(est.output)}–${formatTokens(high.output)}` : formatTokens(est.output);

  const lowEur = price ? usdToEur(costOf(est, price)) : null;
  const highEur = price && high ? usdToEur(costOf(high, price)) : undefined;
  const isFree = price !== null && price.in <= 0 && price.out <= 0;

  const budgetEur = getMonthlyBudgetEur();
  const spentEur = budgetEur !== null ? monthlyAiUsage().estCostEur : 0;
  const taskMaxEur = highEur ?? lowEur ?? 0;
  const budgetReached = budgetEur !== null && !isFree && (spentEur >= budgetEur || spentEur + taskMaxEur > budgetEur);
  const cheaperPreset =
    budgetReached && presets.length > 0
      ? presets.find((p) => p.id !== activePreset?.id && (p.provider === 'local' || /:free$/i.test(p.model) || p.model === 'openrouter/free')) ??
        presets.find((p) => p.id !== activePreset?.id) ??
        null
      : null;

  const sourceHint =
    price?.source === 'custom'
      ? 'eigener Preis'
      : price?.source === 'live'
        ? 'OpenRouter Live-Preis'
        : cfg.provider === 'local'
          ? 'lokal, 0 €'
          : 'Richtwert';

  const tip =
    `${formatTokens(est.input)} Tokens Eingabe · ${out} Tokens Ausgabe – grobe Schätzung${
      high ? ', die Spanne kommt daher, dass die KI selbst entscheidet, wie viele Karten nötig sind' : ' (±30 %)'
    }.` +
    (price
      ? ` Preis: ${price.in.toString().replace('.', ',')} $ / ${price.out.toString().replace('.', ',')} $ pro 1 Mio. Tokens (${sourceHint}).`
      : '');

  return (
    <div className={`cost-hint-wrap ${className}`.trim()}>
      <p className="cost-hint" title={tip}>
        {label && <b>{label}: </b>}≈ {total} Tokens
        {price && (
          <>
            {' '}
            ·{' '}
            {isFree ? (
              <span>0 € ({cfg.provider === 'local' ? 'lokal' : 'kostenlos'})</span>
            ) : (
              <>ca. {formatEurRange(lowEur!, highEur)}</>
            )}{' '}
            <span className="muted">({cfg.model})</span>
          </>
        )}
      </p>
      {budgetReached && budgetEur !== null && (
        <div className="cost-budget-warn" role="status">
          <span>
            Monatsbudget {spentEur >= budgetEur ? 'erreicht' : 'fast erreicht'} ({formatEurAmount(spentEur)} / {formatEurAmount(budgetEur)})
          </span>
          {presets.length > 0 && (
            <span className="cost-budget-switch">
              {cheaperPreset && presets.length <= 2 ? (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    switchPreset(cheaperPreset);
                    notify(useChatTarget ? `Chat-Preset gewechselt: ${cheaperPreset.name}` : `KI-Preset gewechselt: ${cheaperPreset.name}`);
                  }}
                >
                  Zu „{cheaperPreset.name}“ wechseln
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn ghost sm"
                    aria-expanded={presetMenu}
                    aria-haspopup="menu"
                    onClick={() => setPresetMenu((v) => !v)}
                  >
                    Preset wechseln <IconChevronDown size={11} />
                  </button>
                  {presetMenu && (
                    <PortalMenu className="ai-preset-pop" align="right" preferAbove onClose={() => setPresetMenu(false)}>
                      <div className="ai-preset-pop-head">Günstigeres KI-Preset wählen</div>
                      <div className="ai-preset-pop-list">
                        {presets.map((p) => {
                          const isOn = activePreset?.id === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={isOn}
                              className={`ai-preset-pop-item${isOn ? ' on' : ''}`}
                              onClick={() => {
                                switchPreset(p);
                                setPresetMenu(false);
                                notify(useChatTarget ? `Chat-Preset: ${p.name}` : `KI-Preset: ${p.name}`);
                              }}
                            >
                              <span className="ai-preset-pop-check" aria-hidden="true">
                                {isOn && <IconCheck size={13} />}
                              </span>
                              <span className="ai-preset-pop-text">
                                <b>{p.name}</b>
                                <small>{presetSubtitle(p)}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </PortalMenu>
                  )}
                </>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
