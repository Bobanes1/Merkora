import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ANCHOR_TRIALS,
  COMM_DECODER_SCENARIOS,
  FRAMING_SCENARIOS,
  STROOP_COLORS,
  createStroopTrials,
  evaluateAnchoring,
  evaluateCommDecoder,
  evaluateFraming,
  evaluateStroop,
  type AnchorAnswer,
  type AnchorDirection,
  type AnchorResult,
  type CommDecoderEvaluation,
  type CommDecoderScenario,
  type FramingChoice,
  type FramingResult,
  type StroopColorId,
  type StroopResponse,
  type StroopResult,
  type StroopTrial,
} from '../../lib/subsumptionPsych';
import { IconBulb, IconCheck, IconPlay, IconRefresh } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type PsychCommMode = 'stroop' | 'framing' | 'anchor' | '4ears' | 'gfk';

export type PsychCommLabViewProps = {
  compact?: boolean;
  initialMode?: PsychCommMode;
  customComm?: CommDecoderScenario;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

const MODE_TABS: { id: PsychCommMode; label: string; group: 'exp' | 'comm' }[] = [
  { id: 'stroop', label: 'Stroop-Test', group: 'exp' },
  { id: 'framing', label: 'Framing', group: 'exp' },
  { id: 'anchor', label: 'Anker-Effekt', group: 'exp' },
  { id: '4ears', label: '4-Ohren', group: 'comm' },
  { id: 'gfk', label: 'GFK-Dekoder', group: 'comm' },
];

/* ============================================================================
   SVG VISUALIZATIONS (100 % offline, theme-aware)
   ============================================================================ */

function StroopChartSvg({ result, compact }: { result: StroopResult; compact: boolean }) {
  const w = 480;
  const h = compact ? 156 : 176;
  const maxVal = Math.max(400, result.congruentAvgMs, result.incongruentAvgMs, 1) * 1.18;
  const leftPad = 122;
  const rightPad = 74;
  const barAreaW = w - leftPad - rightPad;

  const congW = Math.max(8, (result.congruentAvgMs / maxVal) * barAreaW);
  const incongW = Math.max(8, (result.incongruentAvgMs / maxVal) * barAreaW);
  const deltaSign = result.stroopEffectMs >= 0 ? '+' : '−';

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Stroop-Reaktionszeiten: Kongruent ${result.congruentAvgMs} ms, Inkongruent ${result.incongruentAvgMs} ms`}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
      }}
    >
      <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--ink)">
        Deine mittlere Reaktionszeit (ms)
      </text>
      <text x={w - 14} y={24} textAnchor="end" fontSize={11.5} fontWeight={700} fill="var(--primary-ink)">
        Trefferquote: {result.accuracyPct} % ({result.correctCount}/{result.totalTrials})
      </text>

      {/* Bar 1: Kongruent */}
      <text x={14} y={66} fontSize={11.5} fontWeight={600} fill="var(--text)">
        Kongruent
      </text>
      <text x={14} y={80} fontSize={10} fill="var(--muted)">
        Wort = Farbe
      </text>
      <rect x={leftPad} y={50} width={barAreaW} height={30} rx={7} fill="var(--surface)" stroke="var(--border)" />
      <rect x={leftPad} y={50} width={congW} height={30} rx={7} fill="var(--ok)" />
      <text x={leftPad + congW + 8} y={69} fontSize={12.5} fontWeight={800} fill="var(--ink)">
        {result.congruentAvgMs} ms
      </text>

      {/* Bar 2: Inkongruent */}
      <text x={14} y={114} fontSize={11.5} fontWeight={600} fill="var(--text)">
        Inkongruent
      </text>
      <text x={14} y={128} fontSize={10} fill="var(--muted)">
        Wort ≠ Farbe
      </text>
      <rect x={leftPad} y={98} width={barAreaW} height={30} rx={7} fill="var(--surface)" stroke="var(--border)" />
      <rect
        x={leftPad}
        y={98}
        width={incongW}
        height={30}
        rx={7}
        fill={result.stroopEffectMs >= 40 ? 'var(--danger)' : 'var(--primary)'}
      />
      <text x={leftPad + incongW + 8} y={117} fontSize={12.5} fontWeight={800} fill="var(--ink)">
        {result.incongruentAvgMs} ms
      </text>

      {/* Stroop Delta Footer Pill */}
      <rect
        x={14}
        y={h - 32}
        width={w - 28}
        height={24}
        rx={8}
        fill={result.stroopEffectMs >= 40 ? 'var(--warn-soft)' : 'var(--ok-soft)'}
      />
      <text
        x={w / 2}
        y={h - 16}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={700}
        fill={result.stroopEffectMs >= 40 ? 'var(--warn-ink)' : 'var(--ok-ink)'}
      >
        Persönlicher Stroop-Effekt: {deltaSign}
        {Math.abs(result.stroopEffectMs)} ms (Inkongruent − Kongruent)
      </text>
    </svg>
  );
}

function FramingChartSvg({ result }: { result: FramingResult }) {
  const w = 480;
  const rowH = 56;
  const h = 38 + result.pairs.length * rowH + 14;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="Auswertung Framing-Experiment: Gewinn-Frame vs. Verlust-Frame"
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
      }}
    >
      <text x={14} y={24} fontSize={12} fontWeight={700} fill="var(--ink)">
        Vergleich: Gewinn-Frame vs. Verlust-Frame
      </text>
      <text x={w - 14} y={24} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--primary-ink)">
        Framing-Switch: {result.switchCount}/{result.totalPairs}
      </text>

      {result.pairs.map((p, idx) => {
        const y = 38 + idx * rowH;
        const badgeColor = p.classicSwitch ? 'var(--warn-soft)' : 'var(--ok-soft)';
        const badgeInk = p.classicSwitch ? 'var(--warn-ink)' : 'var(--ok-ink)';
        return (
          <g key={p.pairId} transform={`translate(14, ${y})`}>
            <rect x={0} y={0} width={w - 28} height={46} rx={8} fill="var(--surface)" stroke="var(--border)" />
            <text x={10} y={17} fontSize={11.5} fontWeight={700} fill="var(--ink)">
              {p.pairTitle}
            </text>

            {/* Gain pill */}
            <rect x={10} y={23} width={142} height={17} rx={5} fill="var(--primary-soft)" />
            <text x={81} y={35} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--primary-ink)">
              Gewinn: {p.gainChoice === 'safe' ? 'Sicher' : 'Riskant'}
            </text>

            <text x={162} y={35} textAnchor="middle" fontSize={11} fill="var(--muted)">
              →
            </text>

            {/* Loss pill */}
            <rect x={172} y={23} width={142} height={17} rx={5} fill="var(--bad-soft)" />
            <text x={243} y={35} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--bad-ink)">
              Verlust: {p.lossChoice === 'safe' ? 'Sicher' : 'Riskant'}
            </text>

            {/* Outcome pill */}
            <rect x={324} y={13} width={118} height={22} rx={11} fill={badgeColor} />
            <text x={383} y={28} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={badgeInk}>
              {p.classicSwitch ? '⚡ Framing-Switch' : p.consistent ? '✓ Konsistent' : '↺ Umgekehrt'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function AnchorScaleSvg({ result }: { result: AnchorResult }) {
  const w = 480;
  const blockH = 82;
  const h = 34 + result.items.length * blockH + 10;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="Auswertung Anker-Experiment: Anker, Schätzung und wahrer Wert"
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
      }}
    >
      <text x={14} y={22} fontSize={12} fontWeight={700} fill="var(--ink)">
        Skala: Dein Anker · Deine Schätzung · Wahrer Wert
      </text>

      {result.items.map((item, idx) => {
        const trial = ANCHOR_TRIALS.find((t) => t.id === item.trialId)!;
        const y = 34 + idx * blockH;
        const padX = 24;
        const lineW = w - padX * 2;
        const pos = (val: number) => {
          const ratio = Math.max(0, Math.min(1, (val - trial.min) / (trial.max - trial.min)));
          return padX + ratio * lineW;
        };

        const xAnchor = pos(item.anchorValue);
        const xTrue = pos(item.trueValue);
        const xEst = pos(item.estimate);

        return (
          <g key={item.trialId} transform={`translate(0, ${y})`}>
            <rect x={12} y={0} width={w - 24} height={72} rx={9} fill="var(--surface)" stroke="var(--border)" />
            <text x={22} y={18} fontSize={11.5} fontWeight={700} fill="var(--ink)">
              {item.title}
            </text>
            <text x={w - 22} y={18} textAnchor="end" fontSize={10.5} fontWeight={600} fill="var(--muted)">
              Wahr: {item.trueValue.toLocaleString('de-DE')} {item.unit} · Abweichung: {item.errorPct} %
            </text>

            {/* Scale Rail */}
            <line x1={padX} y1={42} x2={w - padX} y2={42} stroke="var(--border)" strokeWidth={4} strokeLinecap="round" />

            {/* Pull highlight between True Value and Estimate */}
            <line
              x1={xTrue}
              y1={42}
              x2={xEst}
              y2={42}
              stroke={item.pulledTowardAnchor ? 'var(--warn-ink)' : 'var(--ok)'}
              strokeWidth={4.5}
            />

            {/* Marker: Anchor */}
            <circle cx={xAnchor} cy={42} r={5.5} fill="var(--danger)" />
            <text x={xAnchor} y={32} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--bad-ink)">
              Anker {item.anchorValue.toLocaleString('de-DE')}
            </text>

            {/* Marker: True value */}
            <rect x={xTrue - 3} y={34} width={6} height={16} rx={2} fill="var(--ok)" />
            <text x={xTrue} y={64} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--ok-ink)">
              Wahr
            </text>

            {/* Marker: User Estimate */}
            <circle cx={xEst} cy={42} r={6} fill="var(--primary)" stroke="#fff" strokeWidth={1.8} />
            <text x={xEst} y={64} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="var(--primary-ink)">
              Du: {item.estimate.toLocaleString('de-DE')}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================================
   MAIN COMPONENT: PsychCommLabView
   ============================================================================ */

export function PsychCommLabView({
  compact = false,
  initialMode,
  customComm,
  ask,
  onSolved,
  defaultCourseId,
}: PsychCommLabViewProps) {
  const defaultMode: PsychCommMode = initialMode ?? customComm?.model ?? 'stroop';
  const [mode, setMode] = useState<PsychCommMode>(defaultMode);
  const solvedFiredRef = useRef<boolean>(false);

  const fireSolvedOnce = useCallback(() => {
    if (!solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  }, [onSolved]);

  useEffect(() => {
    setMode(initialMode ?? customComm?.model ?? 'stroop');
  }, [initialMode, customComm?.model]);

  /* --- STROOP STATE --- */
  const [stroopSeed, setStroopSeed] = useState<number>(1);
  const [stroopPhase, setStroopPhase] = useState<'intro' | 'running' | 'done'>('intro');
  const [stroopTrials, setStroopTrials] = useState<StroopTrial[]>(() => createStroopTrials(1));
  const [stroopIdx, setStroopIdx] = useState<number>(0);
  const [stroopResponses, setStroopResponses] = useState<StroopResponse[]>([]);
  const [stroopFlash, setStroopFlash] = useState<'ok' | 'bad' | null>(null);
  const trialStartRef = useRef<number>(0);

  const stroopResult = useMemo<StroopResult | null>(
    () => (stroopPhase === 'done' ? evaluateStroop(stroopResponses) : null),
    [stroopPhase, stroopResponses],
  );

  const startStroop = (nextSeed?: number) => {
    const s = nextSeed ?? stroopSeed;
    setStroopSeed(s);
    setStroopTrials(createStroopTrials(s));
    setStroopIdx(0);
    setStroopResponses([]);
    setStroopFlash(null);
    setStroopPhase('running');
    trialStartRef.current = performance.now();
  };

  const answerStroop = useCallback(
    (chosenColor: StroopColorId) => {
      if (stroopPhase !== 'running') return;
      const current = stroopTrials[stroopIdx];
      if (!current) return;
      const reactionMs = Math.max(80, Math.round(performance.now() - trialStartRef.current));
      const correct = chosenColor === current.inkColor;
      const entry: StroopResponse = {
        trialId: current.id,
        congruent: current.congruent,
        chosenColor,
        correctColor: current.inkColor,
        correct,
        reactionMs,
      };
      const nextList = [...stroopResponses, entry];
      setStroopResponses(nextList);
      setStroopFlash(correct ? 'ok' : 'bad');

      if (stroopIdx + 1 >= stroopTrials.length) {
        setStroopPhase('done');
        fireSolvedOnce();
      } else {
        setStroopIdx((i) => i + 1);
        trialStartRef.current = performance.now();
      }
    },
    [stroopPhase, stroopTrials, stroopIdx, stroopResponses, fireSolvedOnce],
  );

  useEffect(() => {
    if (mode !== 'stroop' || stroopPhase !== 'running') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const match = STROOP_COLORS.find((c) => c.shortcut === e.key);
      if (match) {
        e.preventDefault();
        answerStroop(match.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, stroopPhase, answerStroop]);

  /* --- FRAMING STATE --- */
  const [framingIdx, setFramingIdx] = useState<number>(0);
  const [framingChoices, setFramingChoices] = useState<Record<string, FramingChoice>>({});
  const [framingDone, setFramingDone] = useState<boolean>(false);

  const framingResult = useMemo<FramingResult | null>(
    () => (framingDone ? evaluateFraming(framingChoices) : null),
    [framingDone, framingChoices],
  );

  const pickFraming = (choice: FramingChoice) => {
    const scenario = FRAMING_SCENARIOS[framingIdx];
    if (!scenario) return;
    const next = { ...framingChoices, [scenario.id]: choice };
    setFramingChoices(next);
    if (framingIdx + 1 >= FRAMING_SCENARIOS.length) {
      setFramingDone(true);
      fireSolvedOnce();
    } else {
      setFramingIdx((i) => i + 1);
    }
  };

  const resetFraming = () => {
    setFramingIdx(0);
    setFramingChoices({});
    setFramingDone(false);
  };

  /* --- ANCHOR STATE --- */
  const [anchorCondition, setAnchorCondition] = useState<'high' | 'low'>('high');
  const [anchorIdx, setAnchorIdx] = useState<number>(0);
  const [anchorDirection, setAnchorDirection] = useState<AnchorDirection | null>(null);
  const [anchorEstimate, setAnchorEstimate] = useState<number>(ANCHOR_TRIALS[0].highAnchor);
  const [anchorAnswers, setAnchorAnswers] = useState<Record<string, AnchorAnswer>>({});
  const [anchorDone, setAnchorDone] = useState<boolean>(false);

  const currentAnchorTrial = ANCHOR_TRIALS[anchorIdx] ?? ANCHOR_TRIALS[0];
  const currentAnchorVal =
    anchorCondition === 'high' ? currentAnchorTrial.highAnchor : currentAnchorTrial.lowAnchor;

  const anchorResult = useMemo<AnchorResult | null>(
    () => (anchorDone ? evaluateAnchoring(ANCHOR_TRIALS, anchorAnswers) : null),
    [anchorDone, anchorAnswers],
  );

  const submitAnchorStep = () => {
    if (!anchorDirection) return;
    const clamped = Math.max(
      currentAnchorTrial.min,
      Math.min(currentAnchorTrial.max, Math.round(anchorEstimate)),
    );
    const nextAnswers: Record<string, AnchorAnswer> = {
      ...anchorAnswers,
      [currentAnchorTrial.id]: {
        trialId: currentAnchorTrial.id,
        condition: anchorCondition,
        anchorValue: currentAnchorVal,
        direction: anchorDirection,
        estimate: clamped,
      },
    };
    setAnchorAnswers(nextAnswers);
    if (anchorIdx + 1 >= ANCHOR_TRIALS.length) {
      setAnchorDone(true);
      fireSolvedOnce();
    } else {
      const nextTrial = ANCHOR_TRIALS[anchorIdx + 1];
      setAnchorIdx((i) => i + 1);
      setAnchorDirection(null);
      setAnchorEstimate(anchorCondition === 'high' ? nextTrial.highAnchor : nextTrial.lowAnchor);
    }
  };

  const resetAnchor = (nextCond?: 'high' | 'low') => {
    const cond = nextCond ?? anchorCondition;
    setAnchorCondition(cond);
    setAnchorIdx(0);
    setAnchorDirection(null);
    setAnchorEstimate(cond === 'high' ? ANCHOR_TRIALS[0].highAnchor : ANCHOR_TRIALS[0].lowAnchor);
    setAnchorAnswers({});
    setAnchorDone(false);
  };

  /* --- COMM DECODER STATE (4-Ears & GFK) --- */
  const commScenariosForMode = useMemo(() => {
    if (mode !== '4ears' && mode !== 'gfk') return [];
    const builtIn = COMM_DECODER_SCENARIOS.filter((s) => s.model === mode);
    if (customComm && customComm.model === mode) {
      return [customComm, ...builtIn.filter((s) => s.id !== customComm.id)];
    }
    return builtIn;
  }, [mode, customComm]);

  const [selectedCommId, setSelectedCommId] = useState<string>(() => customComm?.id ?? COMM_DECODER_SCENARIOS[0].id);
  const [commChoices, setCommChoices] = useState<Record<string, number>>({});
  const [commReplyChoice, setCommReplyChoice] = useState<number | null>(null);
  const [commEval, setCommEval] = useState<CommDecoderEvaluation | null>(null);

  const activeComm: CommDecoderScenario | null = useMemo(() => {
    if (commScenariosForMode.length === 0) return null;
    return commScenariosForMode.find((s) => s.id === selectedCommId) ?? commScenariosForMode[0];
  }, [commScenariosForMode, selectedCommId]);

  useEffect(() => {
    if (activeComm) {
      setSelectedCommId(activeComm.id);
    }
  }, [activeComm?.id]);

  useEffect(() => {
    setCommChoices({});
    setCommReplyChoice(null);
    setCommEval(null);
  }, [activeComm?.id, mode]);

  const handleCheckComm = () => {
    if (!activeComm) return;
    const res = evaluateCommDecoder(activeComm, commChoices, commReplyChoice);
    setCommEval(res);
    if (res.solved) {
      fireSolvedOnce();
    }
  };

  const resetComm = () => {
    setCommChoices({});
    setCommReplyChoice(null);
    setCommEval(null);
  };

  /* --- DYNAMIC SAVE CARD PAYLOAD --- */
  const cardPayload = useMemo(() => {
    if (mode === 'stroop') {
      const personal = stroopResult
        ? `\nMein Messwert: Kongruent ${stroopResult.congruentAvgMs} ms vs. Inkongruent ${stroopResult.incongruentAvgMs} ms (Effekt: ${stroopResult.stroopEffectMs >= 0 ? '+' : ''}${stroopResult.stroopEffectMs} ms).`
        : '';
      return {
        front: 'Was ist der Stroop-Effekt (1935) und was beweist er über menschliche Informationsverarbeitung?',
        back: `Bei inkongruenten Farbwörtern (z. B. „BLAU“ in roter Schrift) steigt die Reaktionszeit deutlich an, weil automatisiertes Lesen schneller abläuft als bewusste Farbbenennung und aktiv gehemmt werden muss (exekutive Kontrolle).${personal}`,
        hint: 'Automatischer Prozess (Lesen) interferiert mit kontrolliertem Prozess (Farbe nennen).',
      };
    }
    if (mode === 'framing') {
      return {
        front: 'Wie wirkt der Framing-Effekt (Kahneman & Tversky, Prospect Theory) auf Entscheidungen?',
        back: 'Mathematisch identische Optionen werden je nach Formulierung unterschiedlich gewählt: Im Gewinn-Frame handeln Menschen risikoscheu (sicherer Gewinn), im Verlust-Frame risikofreudig (um sicheren Verlust zu vermeiden), weil Verluste ca. doppelt so stark schmerzen wie Gewinne.',
        hint: 'Verlustaversion: „200 retten“ vs. „400 sterben“.',
      };
    }
    if (mode === 'anchor') {
      return {
        front: 'Was besagt der Ankereffekt (Anchoring Bias, Tversky & Kahneman 1974)?',
        back: 'Menschen orientieren sich bei Schätzungen unbewusst an einer zuvor genannten Ausgangszahl (Anker) – selbst wenn diese offensichtlich zufällig ist – und passen ihren Wert danach zu wenig an (insufficient adjustment).',
        hint: 'Gegenmittel: Erst eigene Unter-/Obergrenze bestimmen, bevor man den Anker berücksichtigt.',
      };
    }
    if (mode === 'gfk') {
      return {
        front: 'Welche 4 Schritte umfasst die Gewaltfreie Kommunikation (GFK) nach Marshall B. Rosenberg?',
        back: '1. Beobachtung (konkret, ohne Bewertung)\n2. Gefühl (echte Emotion, kein Pseudogefühl/Vorwurf)\n3. Bedürfnis (universeller Wert dahinter)\n4. Bitte (konkret, positiv, erfüllbar, keine Forderung)',
        hint: 'Merke: B-G-B-B (Beobachtung – Gefühl – Bedürfnis – Bitte).',
      };
    }
    return {
      front: 'Welche 4 Seiten hat jede Nachricht im Kommunikationsquadrat (4-Ohren-Modell) von Friedemann Schulz von Thun?',
      back: '1. Sachebene (Blau): Daten & Fakten\n2. Selbstkundgabe (Grün): Was der Sender über sich preisgibt\n3. Beziehungsebene (Gelb): Wie Sender & Empfänger zueinanderstehen\n4. Appellseite (Rot): Wozu der Empfänger veranlasst werden soll',
      hint: 'Konflikte entstehen oft, wenn das „Beziehungsohr“ zu laut eingestellt ist.',
    };
  }, [mode, stroopResult]);

  const boxStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: compact ? 10 : 14,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 10 : 12,
    color: 'var(--text)',
  };

  const isExpMode = mode === 'stroop' || mode === 'framing' || mode === 'anchor';

  return (
    <div style={boxStyle}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: '1 1 240px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>
              {isExpMode ? 'Psychologie-Mini-Labor' : 'Kommunikations-Dekoder'}
            </strong>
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
              {mode === 'stroop'
                ? 'Kognitionspsychologie'
                : mode === 'framing'
                  ? 'Prospect Theory'
                  : mode === 'anchor'
                    ? 'Heuristiken & Biases'
                    : mode === 'gfk'
                      ? 'Marshall Rosenberg'
                      : 'Schulz von Thun'}
            </span>
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
            {ask ??
              (isExpMode
                ? 'Erlebe kognitive Effekte im 20-Sekunden-Selbstexperiment mit persönlicher Auswertung.'
                : 'Entschlüssle heikle Alltagssätze Ebene für Ebene und teste deeskalierende Antworten.')}
          </div>
        </div>

        <SaveCardButton
          front={cardPayload.front}
          back={cardPayload.back}
          hint={cardPayload.hint}
          defaultCourseId={defaultCourseId}
          compact
        />
      </div>

      {/* Mode Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        {MODE_TABS.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              style={{
                border: `1px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                background: active ? 'var(--primary-soft)' : 'var(--surface-2)',
                color: active ? 'var(--primary-ink)' : 'var(--text)',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 130ms ease',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          MODE 1: STROOP-TEST
          ===================================================================== */}
      {mode === 'stroop' && (
        <div
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 11,
            padding: compact ? 11 : 15,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {stroopPhase === 'intro' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, padding: '8px 6px' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
                20-Sekunden-Stroop-Experiment (8 Durchgänge)
              </div>
              <div style={{ fontSize: 12.5, maxWidth: 460, lineHeight: 1.5, color: 'var(--text)' }}>
                Klicke so schnell und genau wie möglich auf die <strong>Schriftfarbe</strong> – ignoriere, was das Wort bedeutet!
                Beispiel: Steht <strong style={{ color: '#dc2626' }}>BLAU</strong> in roter Farbe, wählst du <strong>Rot</strong> (Taste 1–4 oder Klick).
              </div>
              <button type="button" className="btn primary" onClick={() => startStroop(stroopSeed)}>
                <IconPlay size={14} /> Experiment starten
              </button>
            </div>
          )}

          {stroopPhase === 'running' && stroopTrials[stroopIdx] && (() => {
            const trial = stroopTrials[stroopIdx];
            const inkDef = STROOP_COLORS.find((c) => c.id === trial.inkColor)!;
            const pct = Math.round((stroopIdx / stroopTrials.length) * 100);
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Progress */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
                    Durchgang {stroopIdx + 1} / {stroopTrials.length}
                  </span>
                  <span className="muted" style={{ fontSize: 11.5 }}>
                    Wähle die <strong>Schriftfarbe</strong> (Tasten 1–4)
                  </span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'var(--surface)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)', transition: 'width 180ms ease' }} />
                </div>

                {/* Big Stimulus Card */}
                <div
                  style={{
                    background: 'var(--surface)',
                    border: `2px solid ${
                      stroopFlash === 'ok' ? 'var(--ok)' : stroopFlash === 'bad' ? 'var(--danger)' : 'var(--border)'
                    }`,
                    borderRadius: 12,
                    padding: compact ? '22px 12px' : '30px 16px',
                    textAlign: 'center',
                    userSelect: 'none',
                  }}
                >
                  <div
                    style={{
                      fontSize: compact ? 34 : 44,
                      fontWeight: 900,
                      letterSpacing: 2,
                      color: inkDef.hex,
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    {trial.word}
                  </div>
                </div>

                {/* 4 Color Choice Buttons */}
                <div className="psy-grid-4">
                  {STROOP_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => answerStroop(c.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        padding: '10px 8px',
                        borderRadius: 9,
                        border: '1.5px solid var(--border)',
                        background: 'var(--surface)',
                        color: 'var(--ink)',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ width: 12, height: 12, borderRadius: '50%', background: c.hex, flexShrink: 0 }} />
                      <span>{c.label}</span>
                      <span className="muted" style={{ fontSize: 10.5 }}>[{c.shortcut}]</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {stroopPhase === 'done' && stroopResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <StroopChartSvg result={stroopResult} compact={compact} />

              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{stroopResult.interpretation}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.48 }}>
                  <IconBulb size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {stroopResult.scienceNote}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn sm" onClick={() => startStroop(stroopSeed + 1)}>
                  <IconRefresh size={14} /> Neue Reihenfolge testen
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 2: FRAMING-EXPERIMENT
          ===================================================================== */}
      {mode === 'framing' && (
        <div
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 11,
            padding: compact ? 11 : 15,
            display: 'flex',
            flexDirection: 'column',
            gap: 11,
          }}
        >
          {!framingDone && FRAMING_SCENARIOS[framingIdx] && (() => {
            const sc = FRAMING_SCENARIOS[framingIdx];
            const pct = Math.round((framingIdx / FRAMING_SCENARIOS.length) * 100);
            return (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
                    Entscheidung {framingIdx + 1} / {FRAMING_SCENARIOS.length}
                  </span>
                  <span className="muted" style={{ fontSize: 11.5 }}>Entscheide spontan aus dem Bauch heraus</span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'var(--surface)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)', transition: 'width 180ms ease' }} />
                </div>

                <div
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '12px 14px',
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: 'var(--ink)',
                    lineHeight: 1.48,
                  }}
                >
                  {sc.prompt}
                </div>

                <div className={`psy-grid-2${compact ? ' is-compact' : ''}`}>
                  <button
                    type="button"
                    onClick={() => pickFraming('safe')}
                    style={{
                      textAlign: 'left',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: '1.5px solid var(--border)',
                      background: 'var(--surface)',
                      color: 'var(--text)',
                      cursor: 'pointer',
                      fontSize: 12.5,
                      lineHeight: 1.45,
                    }}
                  >
                    <strong style={{ display: 'block', color: 'var(--primary-ink)', marginBottom: 4 }}>Sichere Variante</strong>
                    {sc.safeLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => pickFraming('risky')}
                    style={{
                      textAlign: 'left',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: '1.5px solid var(--border)',
                      background: 'var(--surface)',
                      color: 'var(--text)',
                      cursor: 'pointer',
                      fontSize: 12.5,
                      lineHeight: 1.45,
                    }}
                  >
                    <strong style={{ display: 'block', color: 'var(--ink)', marginBottom: 4 }}>Wahrscheinlichkeits-Variante</strong>
                    {sc.riskyLabel}
                  </button>
                </div>
              </>
            );
          })()}

          {framingDone && framingResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <FramingChartSvg result={framingResult} />

              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{framingResult.headline}</div>
                {framingResult.pairs.map((p) => (
                  <div key={p.pairId} style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.45 }}>
                    <strong>{p.pairTitle}:</strong> {p.explanation}
                  </div>
                ))}
                <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.48, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <IconBulb size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {framingResult.scienceNote}
                </div>
              </div>

              <div>
                <button type="button" className="btn sm" onClick={resetFraming}>
                  <IconRefresh size={14} /> Nochmal durchspielen
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 3: ANKER-EFFEKT
          ===================================================================== */}
      {mode === 'anchor' && (
        <div
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 11,
            padding: compact ? 11 : 15,
            display: 'flex',
            flexDirection: 'column',
            gap: 11,
          }}
        >
          {!anchorDone && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
                  Schätzrunde {anchorIdx + 1} / {ANCHOR_TRIALS.length}: {currentAnchorTrial.title}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: 'var(--bad-soft)',
                    color: 'var(--bad-ink)',
                  }}
                >
                  Vorgegebener Anker: {currentAnchorVal.toLocaleString('de-DE')} {currentAnchorTrial.unit}
                </span>
              </div>

              {/* Step 1: Higher or Lower vs. Anchor */}
              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '11px 13px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 9,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                  Schritt 1: Liegt der wahre Wert von „{currentAnchorTrial.title}“ höher oder niedriger als{' '}
                  <strong style={{ color: 'var(--bad-ink)' }}>
                    {currentAnchorVal.toLocaleString('de-DE')} {currentAnchorTrial.unit}
                  </strong>
                  ?
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {([
                    { id: 'higher', label: `↑ Höher als ${currentAnchorVal.toLocaleString('de-DE')} ${currentAnchorTrial.unit}` },
                    { id: 'lower', label: `↓ Niedriger als ${currentAnchorVal.toLocaleString('de-DE')} ${currentAnchorTrial.unit}` },
                  ] as { id: AnchorDirection; label: string }[]).map((opt) => {
                    const active = anchorDirection === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAnchorDirection(opt.id)}
                        style={{
                          flex: 1,
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                          background: active ? 'var(--primary-soft)' : 'var(--surface-2)',
                          color: active ? 'var(--primary-ink)' : 'var(--text)',
                          fontWeight: active ? 700 : 500,
                          fontSize: 12.5,
                          cursor: 'pointer',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Concrete Estimate */}
              {anchorDirection && (
                <div
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '11px 13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 9,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                      Schritt 2: {currentAnchorTrial.question}
                    </span>
                    <strong style={{ fontSize: 15, color: 'var(--primary-ink)', whiteSpace: 'nowrap' }}>
                      {anchorEstimate.toLocaleString('de-DE')} {currentAnchorTrial.unit}
                    </strong>
                  </div>

                  <input
                    type="range"
                    min={currentAnchorTrial.min}
                    max={currentAnchorTrial.max}
                    step={currentAnchorTrial.step}
                    value={anchorEstimate}
                    onChange={(e) => setAnchorEstimate(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--primary)' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)' }}>
                    <span>{currentAnchorTrial.min.toLocaleString('de-DE')} {currentAnchorTrial.unit}</span>
                    <span>Anker: {currentAnchorVal.toLocaleString('de-DE')} {currentAnchorTrial.unit}</span>
                    <span>{currentAnchorTrial.max.toLocaleString('de-DE')} {currentAnchorTrial.unit}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn primary sm" onClick={submitAnchorStep}>
                      <IconCheck size={14} /> {anchorIdx + 1 >= ANCHOR_TRIALS.length ? 'Auswerten' : 'Weiter zur 2. Frage'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {anchorDone && anchorResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <AnchorScaleSvg result={anchorResult} />

              <div
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{anchorResult.headline}</div>
                {anchorResult.items.map((item) => (
                  <div key={item.trialId} style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.45 }}>
                    <strong>{item.title}:</strong> {item.note} (Typisch in Studien: Ø{' '}
                    {item.typicalGroupAvg.toLocaleString('de-DE')} {item.unit} mit diesem Anker vs. Ø{' '}
                    {item.typicalOppositeAvg.toLocaleString('de-DE')} {item.unit} beim Gegen-Anker.)
                  </div>
                ))}
                <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.48, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <IconBulb size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {anchorResult.scienceNote}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => resetAnchor(anchorCondition === 'high' ? 'low' : 'high')}
                >
                  <IconRefresh size={14} /> Mit {anchorCondition === 'high' ? 'niedrigem' : 'hohem'} Gegen-Anker testen
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 4 & 5: KOMMUNIKATIONS-DEKODER (4-OHREN & GFK)
          ===================================================================== */}
      {(mode === '4ears' || mode === 'gfk') && activeComm && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {/* Scenario selector (when multiple scenarios exist for this model) */}
          {commScenariosForMode.length > 1 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {commScenariosForMode.map((sc) => {
                const active = sc.id === activeComm.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedCommId(sc.id)}
                    style={{
                      border: `1px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                      background: active ? 'var(--tint, var(--primary-soft))' : 'var(--surface)',
                      color: active ? 'var(--primary-ink)' : 'var(--muted)',
                      borderRadius: 8,
                      padding: '4px 9px',
                      fontSize: 11.5,
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {sc.title ?? sc.utterance}
                  </button>
                );
              })}
            </div>
          )}

          {/* Focus Quote Card */}
          <div
            style={{
              background: 'var(--tint, var(--surface-2))',
              border: '1.5px solid var(--line-strong, var(--border))',
              borderRadius: 12,
              padding: compact ? '12px 13px' : '15px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>{activeComm.context}</div>
            <div
              style={{
                fontSize: compact ? 17 : 20,
                fontWeight: 800,
                color: 'var(--ink)',
                fontFamily: 'var(--font-display)',
                lineHeight: 1.3,
              }}
            >
              {activeComm.utterance}
            </div>
          </div>

          {/* 4 Channels Grid */}
          <div className={`psy-grid-2${compact ? ' is-compact' : ''}`}>
            {activeComm.channels.map((ch) => {
              const chosenIdx = commChoices[ch.id];
              const chEval = commEval?.channels.find((e) => e.channelId === ch.id);

              return (
                <div
                  key={ch.id}
                  style={{
                    background: 'var(--surface-2)',
                    border: `1px solid ${
                      chEval ? (chEval.isCorrect ? 'var(--ok)' : 'var(--danger)') : 'var(--border)'
                    }`,
                    borderLeft: `4px solid ${ch.color}`,
                    borderRadius: 10,
                    padding: '9px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 7,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 12.5, color: 'var(--ink)' }}>{ch.label}</strong>
                    {chEval && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: chEval.isCorrect ? 'var(--ok-ink)' : 'var(--bad-ink)',
                        }}
                      >
                        {chEval.isCorrect ? '✓ Richtig' : '✕ Prüfen'}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {ch.options.map((opt, idx) => {
                      const isSelected = chosenIdx === idx;
                      const isCorrectOpt = chEval ? idx === ch.correct : false;
                      const isWrongSelected = chEval ? isSelected && !chEval.isCorrect : false;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setCommEval(null);
                            setCommChoices((prev) => ({ ...prev, [ch.id]: idx }));
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '6px 8px',
                            borderRadius: 7,
                            fontSize: 12,
                            lineHeight: 1.38,
                            cursor: 'pointer',
                            border: `1.5px solid ${
                              isCorrectOpt
                                ? 'var(--ok)'
                                : isWrongSelected
                                  ? 'var(--danger)'
                                  : isSelected
                                    ? 'var(--primary)'
                                    : 'var(--border)'
                            }`,
                            background: isCorrectOpt
                              ? 'var(--ok-soft)'
                              : isWrongSelected
                                ? 'var(--bad-soft)'
                                : isSelected
                                  ? 'var(--primary-soft)'
                                  : 'var(--surface)',
                            color: isCorrectOpt
                              ? 'var(--ok-ink)'
                              : isWrongSelected
                                ? 'var(--bad-ink)'
                                : isSelected
                                  ? 'var(--primary-ink)'
                                  : 'var(--text)',
                            fontWeight: isSelected || isCorrectOpt ? 600 : 400,
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {chEval && (
                    <div
                      style={{
                        fontSize: 11.5,
                        lineHeight: 1.42,
                        color: chEval.isCorrect ? 'var(--ok-ink)' : 'var(--bad-ink)',
                        background: chEval.isCorrect ? 'var(--ok-soft)' : 'var(--bad-soft)',
                        borderRadius: 7,
                        padding: '5px 8px',
                      }}
                    >
                      {chEval.why}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Constructive Reply Tester */}
          {activeComm.betterReply && (
            <div
              style={{
                background: 'var(--surface-2)',
                border: `1px solid ${
                  commEval?.replyCorrect === true
                    ? 'var(--ok)'
                    : commEval?.replyCorrect === false
                      ? 'var(--danger)'
                      : 'var(--border)'
                }`,
                borderRadius: 10,
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 12.5, color: 'var(--ink)' }}>
                  {mode === 'gfk'
                    ? 'Gesamtsatz testen: Welche vollständige GFK-Antwort löst die Spannung?'
                    : 'Antwort-Test: Welche Reaktion deeskaliert das Gespräch?'}
                </strong>
                {commEval && commEval.replyCorrect !== null && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: commEval.replyCorrect ? 'var(--ok-ink)' : 'var(--bad-ink)',
                    }}
                  >
                    {commEval.replyCorrect ? '✓ Deeskalierend' : '✕ Eskaliert eher'}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {activeComm.betterReply.options.map((opt, idx) => {
                  const isSelected = commReplyChoice === idx;
                  const isCorrectOpt = commEval ? idx === activeComm.betterReply!.correct : false;
                  const isWrongSelected = commEval ? isSelected && commEval.replyCorrect === false : false;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCommEval(null);
                        setCommReplyChoice(idx);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: 8,
                        fontSize: 12.5,
                        lineHeight: 1.4,
                        cursor: 'pointer',
                        border: `1.5px solid ${
                          isCorrectOpt
                            ? 'var(--ok)'
                            : isWrongSelected
                              ? 'var(--danger)'
                              : isSelected
                                ? 'var(--primary)'
                                : 'var(--border)'
                        }`,
                        background: isCorrectOpt
                          ? 'var(--ok-soft)'
                          : isWrongSelected
                            ? 'var(--bad-soft)'
                            : isSelected
                              ? 'var(--primary-soft)'
                              : 'var(--surface)',
                        color: isCorrectOpt
                          ? 'var(--ok-ink)'
                          : isWrongSelected
                            ? 'var(--bad-ink)'
                            : isSelected
                              ? 'var(--primary-ink)'
                              : 'var(--text)',
                        fontWeight: isSelected || isCorrectOpt ? 600 : 400,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {commEval && commEval.replyWhy && (
                <div
                  style={{
                    fontSize: 12,
                    lineHeight: 1.45,
                    borderRadius: 7,
                    padding: '6px 9px',
                    background: commEval.replyCorrect ? 'var(--ok-soft)' : 'var(--bad-soft)',
                    color: commEval.replyCorrect ? 'var(--ok-ink)' : 'var(--bad-ink)',
                  }}
                >
                  {commEval.replyWhy}
                </div>
              )}
            </div>
          )}

          {/* Comm Actions & Result */}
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
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn primary" onClick={handleCheckComm}>
                <IconCheck size={15} /> Dekodierung prüfen
              </button>
              <button type="button" className="btn ghost sm" onClick={resetComm}>
                <IconRefresh size={14} /> Zurücksetzen
              </button>
            </div>

            {commEval && (
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: commEval.solved ? 'var(--ok-ink)' : 'var(--warn-ink)',
                }}
              >
                {commEval.solved
                  ? `✓ Alles entschlüsselt! (${commEval.score}/${commEval.maxScore} · 100 %)`
                  : `${commEval.score}/${commEval.maxScore} richtig (${commEval.scorePct} %) – sieh dir die Begründungen an`}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
