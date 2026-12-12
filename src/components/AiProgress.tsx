import { useEffect, useState } from 'react';
import { AI_STEPS, aiProgress, aiStep, typicalAiSeconds, type AiKind } from '../lib/aiTiming';
import { LEARNING_TIPS, pickTipIndex } from '../lib/learningTips';
import { IconCheck, IconSparkle } from './Icons';
import { Mascot } from './Mascot';

/** „12 s“, „1:05 Min.“ */
const clock = (s: number) => (s < 60 ? `${Math.floor(s)} s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')} Min.`);

/**
 * While the AI works: what Pip is doing right now (steps), ambient underwater bubbles,
 * a realistic progress bar, and calm rotating learning tips so waiting feels short and useful.
 */
export function AiProgress({
  kind,
  text,
  since,
  note,
  onCancel,
}: {
  kind: AiKind;
  text: string;
  since?: number;
  note?: string;
  onCancel?: () => void;
}) {
  const [start] = useState(() => since ?? Date.now());
  const [now, setNow] = useState(Date.now());
  const [tipIdx, setTipIdx] = useState(() => pickTipIndex((since ?? Date.now()) / 1000));

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 400);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const rot = window.setInterval(() => {
      setTipIdx((idx) => (idx + 1) % LEARNING_TIPS.length);
    }, 12000);
    return () => window.clearInterval(rot);
  }, []);

  const from = since ?? start;
  const elapsed = (now - from) / 1000;
  const typical = typicalAiSeconds(kind);
  const share = aiProgress(elapsed, typical);
  const steps = AI_STEPS[kind];
  const step = aiStep(share, steps.length);
  const long = elapsed > typical * 1.4;
  const tip = LEARNING_TIPS[tipIdx % LEARNING_TIPS.length];

  return (
    <div className="skill-busy ai-progress" role="status" aria-live="polite">
      <div className="ai-bubbles" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="ai-live-pill">
        <span className="ai-live-dot" aria-hidden="true" />
        <IconSparkle size={12} /> Pip arbeitet
      </div>
      <div className="ai-pip-stage" aria-hidden="true">
        <span className="ai-pip-halo" />
        <Mascot mood="think" size={66} className="ai-pip-mascot" />
      </div>
      <b className="ai-progress-title">{text}</b>
      <ol className="ai-steps">
        {steps.map((s, k) => {
          const state = k < step ? 'done' : k === step ? 'now' : 'wait';
          return (
            <li key={s} className={state}>
              <span className="ai-step-dot" aria-hidden="true">
                {k < step ? <IconCheck size={10} /> : k > step ? <span className="ai-step-num">{k + 1}</span> : null}
              </span>
              <span className="ai-step-label">{s}</span>
            </li>
          );
        })}
      </ol>
      <span className="bar ai-bar" aria-hidden="true">
        <i style={{ width: `${Math.max(4, share * 100)}%` }} />
      </span>
      <div className="ai-meta-row">
        <span className="ai-time-pill">{clock(elapsed)}</span>
        {note ? (
          <span className="ai-retry-note">{note}</span>
        ) : (
          <small className="muted">
            {long ? 'heute dauert es etwas länger – Pip ist noch dran' : `meist ca. ${clock(typical)}`}
          </small>
        )}
      </div>
      <div className="ai-tip-box">
        <div className="ai-tip-head">
          <span className="ai-tip-tag">Lerntipp · {tip.tag}</span>
          <button
            type="button"
            className="link-btn small"
            onClick={() => setTipIdx((idx) => (idx + 1) % LEARNING_TIPS.length)}
          >
            Nächster Tipp →
          </button>
        </div>
        <b>{tip.title}</b>
        <p>{tip.text}</p>
      </div>
      <small className="muted ai-hint">Du kannst währenddessen woanders hin – Pip arbeitet im Hintergrund weiter.</small>
      {onCancel && (
        <div className="ai-actions">
          <button type="button" className="btn ghost sm" onClick={onCancel}>
            Abbrechen
          </button>
        </div>
      )}
    </div>
  );
}
