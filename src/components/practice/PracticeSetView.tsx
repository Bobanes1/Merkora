import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { diagramHtml } from '../../lib/diagram';
import { buildLessonGlossary, type GlossaryItem } from '../../lib/glossary';
import { playUi } from '../../lib/uiSound';
import { computeSessionStats, extractCalcUnit } from '../../lib/practiceFlow';
import { buildLessonTimeline } from '../../lib/lessonTimeline';
import { CardContent } from '../CardContent';
import { CodeEditor } from '../CodeEditor';
import { Confetti, Mascot } from '../Mascot';
import { Markdown } from '../Markdown';
import { JavaSetup } from '../JavaSetup';
import { IconBulb, IconChat, IconCheck, IconChevron, IconClose, IconPlay, IconPlus, IconPopout, IconSparkle, IconSpeaker, IconSpeakerOff, IconStar, IconTarget } from '../Icons';
import { buildLessonCompanionSession, setCompanionSession } from '../../lib/companion';
import { toolWindows } from '../../lib/toolWindows';
import type { LessonTutorFocus } from '../../lib/lessonTutor';
import { LessonTutorDrawer } from './LessonTutorDrawer';
import { speak, stopSpeaking, useCanSpeak } from '../../lib/speech';
import { markdownSpeech } from '../../lib/speechText';
import { detectSpeechLang, LANG_LABELS } from '../../lib/speechLang';
import { isDuolingoLanguageSet } from '../../lib/duolingoFlow';
import { useLearnFocus } from '../../lib/learnFocus';
import { useTrackStudyTime } from '../../lib/studyTime';
import { Lab } from '../labs/Labs';
import { matchChemistryLabForTopic } from '../../lib/chemistryLab';
import { matchLabMissionForTopic, MISSION_KIND_META } from '../../lib/labMissions';
import { matchLogicPresetForTopic } from '../../lib/logicSim';
import { matchModel3DForTopic } from '../../lib/models3d';
import { matchPhysicsLabForTopic } from '../../lib/physicsSim';
import { matchTimelineLabForTopic } from '../../lib/timelines';
import { completeJson, gradeAnswer, hasKey } from '../../lib/ai';
import { parseAnnotateMarkup } from '../../lib/annotateTask';
import { gapCheckPrompt, parseGapCheck, type AnnotateTask, type LangMode } from '../../lib/tasks';
import { buildHarness, harnessOffset, localJava, mapErrors, parseResults, runJavaLocal, runJavaOnline, type RunResult, type TestResult } from '../../lib/javaRun';
import { bitesFrom, checkAnswer, checkBiteGap, isFigurePlausibleForSet, isSettled, nextOpen, pickNext, settledCount, parseSimpler, simplerPrompt, DOMAIN_LABEL, problemCount, solvedCount, taskList, type Bite, type BiteCheck, type JavaProblem, type LabSpec, type MathProblem, type PracticeSet, type ProblemProgress } from '../../lib/practice';
import { setSettings, useStore } from '../../lib/store';
import { Modal } from '../Modal';
import { CheckButton, Figures, Hints, TaskFooter, Verdict, type SetHost, type TaskCtx } from './TaskPrimitives';
export { CheckButton, Hints, TaskFooter, Verdict, type SetHost, type TaskCtx } from './TaskPrimitives';
import { CaseTaskView, ClassifyTaskView, ClozeTaskView, MultiTaskView, OrderTaskView } from './ActiveTasks';
import { AnnotateTaskView } from './AnnotateTaskView';
import { LanguageTaskView } from './LanguageTask';
import { MusicTaskView } from './MusicTask';
import { WebCodeTask } from './WebCodeTask';
import { ProgramView, ScoreView, SketchView, SyntaxView, TablesView } from './Visuals';
import { EstimateTaskView, LabelTaskView, RoleplayTaskView, ExplainTaskView, ScenarioTaskView, SheetTaskView, SpotErrorTaskView } from './MoreTasks';
import { HotspotTaskView, ShortcutTaskView, TerminalTaskView } from './SoftwareTasks';
import { BreakCodeTaskView, ConnectTaskView, TraceTaskView, TuneTaskView } from './CreativeTasks';
import { BrilliantLessonView } from './BrilliantLessonView';

const LazyLabMissionRunner = lazy(() => import('../LabMissionRunner').then((m) => ({ default: m.LabMissionRunner })));
const LazyLanguageStudioTool = lazy(() =>
  import('../tools/LanguageStudioTool').then((m) => ({ default: m.LanguageStudioTool })),
);

type TaskArchetypeMeta = { badge: string; hint: string; colorVar: string };
const TASK_ARCHETYPE: Record<string, TaskArchetypeMeta> = {
  scenario: { badge: 'Entscheidungs-Szenario', hint: 'Triff eine Entscheidung und erlebe die Folgen', colorVar: 'var(--c4)' },
  spotError: { badge: 'Fehler-Detektiv', hint: 'Finde den Denkfehler und korrigiere ihn', colorVar: 'var(--c4)' },
  roleplay: { badge: 'Dialog & Rollenspiel', hint: 'Führe das Gespräch im Kontext zum Ziel', colorVar: 'var(--c5)' },
  case: { badge: 'Praxis-Fall', hint: 'Prüfe den Fall strukturiert und begründet', colorVar: 'var(--c5)' },
  explain: { badge: 'Feynman-Check', hint: 'Erkläre das Konzept verständlich in eigenen Worten', colorVar: 'var(--c6)' },
  order: { badge: 'Ablauf & Struktur', hint: 'Bringe alle Schritte in die logische Reihenfolge', colorVar: 'var(--c3)' },
  label: { badge: 'Grafik-Challenge', hint: 'Ordne die Begriffe direkt am Schaubild zu', colorVar: 'var(--c5)' },
  sheet: { badge: 'Tabellen-Labor', hint: 'Rechne live mit Zellbezügen und Formeln', colorVar: 'var(--c5)' },
  cloze: { badge: 'Begriffs-Lücke', hint: 'Setze die passenden Fachbegriffe im Kontext ein', colorVar: 'var(--c3)' },
  code: { badge: 'Code-Werkstatt', hint: 'Schreibe echten Code und teste gegen Live-Tests', colorVar: 'var(--c5)' },
  music: { badge: 'Musik-Studio', hint: 'Höre, spiele auf der Klaviatur oder klopfe den Takt', colorVar: 'var(--c6)' },
  lang: { badge: 'Sprach-Übung', hint: 'Hören, bauen, sprechen und im Kontext anwenden', colorVar: 'var(--c1)' },
  estimate: { badge: 'Schätz-Duell', hint: 'Ordne die Größenordnung mit dem Regler ein', colorVar: 'var(--c4)' },
  classify: { badge: 'Zuordnung', hint: 'Sortiere die Beispiele sauber nach Kategorien', colorVar: 'var(--c3)' },
  multi: { badge: 'Mehrfach-Check', hint: 'Prüfe jede Aussage genau auf Stimmigkeit', colorVar: 'var(--c3)' },
  calc: { badge: 'Anwendungs-Aufgabe', hint: 'Wende das Gelernte konkret Schritt für Schritt an', colorVar: 'var(--c3)' },
  hotspot: { badge: 'UI-Explorer', hint: 'Klicke direkt auf den passenden Bereich der Oberfläche', colorVar: 'var(--c5)' },
  shortcut: { badge: 'Shortcut-Trainer', hint: 'Drücke das Tastenkürzel oder wähle den Befehl', colorVar: 'var(--c4)' },
  terminal: { badge: 'Terminal-Labor', hint: 'Führe die passenden Befehle direkt in der Sandbox aus', colorVar: 'var(--c6)' },
  tune: { badge: 'Regler-Mission', hint: 'Drehe an den Stellschrauben, bis du die Zielzone triffst', colorVar: 'var(--c2)' },
  trace: { badge: 'Variablen-Orakel', hint: 'Verfolge den Ablauf und sage den nächsten Schritt voraus', colorVar: 'var(--c5)' },
  breakCode: { badge: 'Bug-Jäger', hint: 'Finde eine Eingabe, die den versteckten Fehler entlarvt', colorVar: 'var(--c4)' },
  connect: { badge: 'Steckbrett', hint: 'Verbinde Ursachen, Wirkungen und Beziehungen direkt im Netz', colorVar: 'var(--c6)' },
  annotate: { badge: 'Text-Sezierer', hint: 'Markiere Textstellen oder verfeinere Formulierungen direkt im Text', colorVar: 'var(--c1)' },
};

const LANG_MODE_META: Record<LangMode, { badge: string; hint: string }> = {
  pairs: { badge: 'Wort-Paare', hint: 'Verbinde zusammengehörige Begriffe in beiden Sprachen' },
  hearChoice: { badge: 'Hör-Auswahl', hint: 'Höre genau zu und wähle die passende Bedeutung' },
  listen: { badge: 'Hörverstehen', hint: 'Höre den Satz und setze ihn korrekt zusammen' },
  speak: { badge: 'Aussprache', hint: 'Sprich den Ausdruck laut nach und prüfe deinen Klang' },
  conjugate: { badge: 'Grammatik im Satz', hint: 'Setze die passende Form im Kontext ein' },
  dialog: { badge: 'Mini-Dialog', hint: 'Reagiere natürlich im kurzen Gespräch' },
  sentence: { badge: 'Satzbau', hint: 'Baue den Satz aus Bausteinen oder tippe ihn frei' },
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const READ_ALL_KEY = 'merkora.readAll';

export type PracticeSetViewProps = {
  set: PracticeSet;
  host: SetHost;
  head?: ReactNode;
  onDone?: ReactNode | ((stats?: { bestStreak?: number }) => ReactNode);
  guided?: boolean;
  focus?: boolean;
  onBack?: () => void;
  backLabel?: string;
  lessonTitle?: string;
  lessonNote?: string;
  onLessonNote?: (val: string) => void;
};

/**
 * A practice set: explanation, worked example, labs, then the tasks one after another.
 * `guided` (skill lessons): renders in distraction-free Brilliant-style timeline (`BrilliantLessonView`)
 * unless switched to „Alles auf einmal“.
 * `focus`: focus mode for the tasks (stage tests, reviews).
 */
export function PracticeSetView({ set, host, head, onDone, guided, focus, onBack, backLabel, lessonTitle, lessonNote, onLessonNote }: PracticeSetViewProps) {
  useTrackStudyTime(true);
  const tasks = taskList(set);
  // n = core tasks (for „x von y gelöst“ and finishing); total = all, also extra tasks Pip added
  const n = problemCount(set);
  const total = tasks.length;
  const firstOpen = set.progress.findIndex((p) => !isSettled(p));
  const [i, setI] = useState(firstOpen < 0 ? 0 : firstOpen);
  const done = solvedCount(set);
  // confetti only when the last task is solved here, not when an already solved set is opened again
  const [startDone] = useState(done);
  const [readAll, setReadAll] = useState(() => {
    try {
      return localStorage.getItem(READ_ALL_KEY) === '1';
    } catch {
      return false;
    }
  });
  const switchReadAll = (on: boolean) => {
    setReadAll(on);
    try {
      localStorage.setItem(READ_ALL_KEY, on ? '1' : '0');
    } catch {
      /* only for now */
    }
  };
  const bites = guided ? bitesFrom(set) : [];
  const effectiveLabs: LabSpec[] = (() => {
    const extras: LabSpec[] = [];
    if (!set.labs.some((l) => l.type === 'model3d')) {
      const matched = matchModel3DForTopic(set.topic, set.kind);
      if (matched) {
        extras.push({
          type: 'model3d',
          modelId: matched.modelId,
          ...(matched.variantId ? { variantId: matched.variantId } : {}),
          ask: 'Drehe das 3D-Modell, klicke die Markierungen an oder nutze Schichten & Röntgen-Modus.',
        });
      }
    }
    if (!set.labs.some((l) => l.type === 'logic')) {
      const logicMatch = matchLogicPresetForTopic(set.topic, set.kind);
      if (logicMatch) {
        extras.push({
          type: 'logic',
          mode: logicMatch.mode,
          preset: logicMatch.preset,
          ask: 'Probiere die Schaltung oder CPU direkt selbst aus – schalte Eingänge um und verfolge den Signalfluss.',
        });
      }
    }
    if (!set.labs.some((l) => l.type === 'physics')) {
      const phyMatch = matchPhysicsLabForTopic(set.topic, set.kind);
      if (phyMatch) extras.push({ type: 'physics', tab: phyMatch.tab, ask: phyMatch.ask });
    }
    if (!set.labs.some((l) => l.type === 'chemistry')) {
      const chemMatch = matchChemistryLabForTopic(set.topic, set.kind);
      if (chemMatch) {
        extras.push({
          type: 'chemistry',
          tab: chemMatch.tab,
          ...(chemMatch.equation ? { equation: chemMatch.equation } : {}),
          ...(chemMatch.formula ? { formula: chemMatch.formula } : {}),
          ask: chemMatch.ask,
        });
      }
    }
    if (!set.labs.some((l) => l.type === 'timeline')) {
      const tlMatch = matchTimelineLabForTopic(set.topic, set.kind);
      if (tlMatch) extras.push({ type: 'timeline', presetId: tlMatch.presetId, mode: tlMatch.mode, ask: tlMatch.ask });
    }
    return extras.length ? [...extras, ...set.labs] : set.labs;
  })();
  const biteFigIdx = new Set([
    ...bites.map((b) => b.figure),
    ...(set.hook?.figure !== undefined ? [set.hook.figure] : []),
  ].filter((n): n is number => n !== undefined && isFigurePlausibleForSet(set.figures?.[n], set)));
  const extraFigures = (set.figures ?? []).filter((f, idx) => !biteFigIdx.has(idx) && isFigurePlausibleForSet(f, set));
  const hasWorkedExample = !!(set.example || extraFigures.length || set.score || set.sketch || set.syntax?.length || set.tables?.length || set.program);
  const embeddedLabIdx = new Set(
    bites
      .map((b) => b.labIndex)
      .filter((idx): idx is number => typeof idx === 'number' && idx >= 0 && idx < effectiveLabs.length),
  );
  const g = !!guided && !readAll;
  const [focusOn, setFocus] = useLearnFocus(g || (!guided && !!focus));
  const [sheet, setSheet] = useState(false);
  const [vocabSavedNote, setVocabSavedNote] = useState('');
  const [langDrillOpen, setLangDrillOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const isDuo = isDuolingoLanguageSet(set);
  const canOpenLangDrill = set.kind === 'language' && (set.vocab?.length ?? 0) > 0;
  const studioVocab = useMemo(
    () =>
      (set.vocab ?? []).map((v) => ({
        term: v.term,
        meaning: v.translation,
        ...(v.example ? { example: v.example } : {}),
      })),
    [set.vocab],
  );
  const matchedMission = matchLabMissionForTopic(set.topic, set.kind);
  const t = tasks[i];
  const arch = t
    ? t.type === 'lang'
      ? {
          ...TASK_ARCHETYPE.lang,
          ...LANG_MODE_META[t.mode],
        }
      : TASK_ARCHETYPE[t.type] ?? { badge: 'Aufgabe', hint: '', colorVar: 'var(--primary)' }
    : null;
  const bossIdx = typeof set.bossIndex === 'number' && set.bossIndex < n ? set.bossIndex : guided && n >= 4 ? n - 1 : -1;
  const isBoss = i === bossIdx;
  const lessonGlossary = useMemo(() => buildLessonGlossary(set), [set]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
  // Track newly solved tasks to trigger floating +XP combo popups & station spark bursts
  const [xpPop, setXpPop] = useState<{ id: number; xp: number; combo: number; boss: boolean } | null>(null);
  const [burstIdx, setBurstIdx] = useState<number | null>(null);
  useEffect(() => {
    streakRef.current = 0;
    bestStreakRef.current = 0;
    setStreak(0);
    setBestStreak(0);
    setXpPop(null);
    setBurstIdx(null);
    setVocabSavedNote('');
    setLangDrillOpen(false);
  }, [set.id]);
  useEffect(() => {
    if (!xpPop) return;
    const tmr = window.setTimeout(() => setXpPop(null), 1300);
    return () => window.clearTimeout(tmr);
  }, [xpPop]);
  useEffect(() => {
    if (burstIdx === null) return;
    const tmr = window.setTimeout(() => setBurstIdx(null), 900);
    return () => window.clearTimeout(tmr);
  }, [burstIdx]);
  const trackedHost: SetHost = {
    ...host,
    progress: (idx, patch) => {
      const prev = set.progress[idx];
      if (patch.solved && !prev?.solved) {
        const cleanNow = (prev?.tries ?? 0) === 0 && !(prev?.hints ?? 0) && !patch.shown && !patch.dunno && !patch.guessed;
        const nextStreak = cleanNow ? streakRef.current + 1 : 0;
        streakRef.current = nextStreak;
        setStreak(nextStreak);
        if (nextStreak > bestStreakRef.current) {
          bestStreakRef.current = nextStreak;
          setBestStreak(nextStreak);
        }
        const bossSolved = bossIdx >= 0 && idx === bossIdx;
        const xp = bossSolved ? 15 : nextStreak >= 3 ? 10 : 5;
        setXpPop({ id: Date.now(), xp, combo: nextStreak, boss: bossSolved });
        setBurstIdx(idx);
      } else if (!patch.solved && typeof patch.tries === 'number' && patch.tries > (prev?.tries ?? 0)) {
        streakRef.current = 0;
        setStreak(0);
      }
      host.progress(idx, patch);
    },
  };
  const sessionStats = computeSessionStats(set, bestStreak);
  const resolvedOnDone = typeof onDone === 'function' ? onDone({ bestStreak: sessionStats.bestStreak }) : onDone;
  // „Weiter“: to the next task still open (passing solved and skipped ones); when none is left the lesson is through
  const settled = settledCount(set);
  const goNext = () => {
    // the difficulty adapts: after clean solves a harder task, after a mistake not a harder one
    const j = pickNext(set, i);
    if (j !== null) setI(j);
    else {
      const reduced = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      document.querySelector('.lesson-end-card, .test-done, .practice-tasks > .form-ok')?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
  };
  const ctx: TaskCtx = { set, i, prog: set.progress[i] ?? { tries: 0, hints: 0 }, host: trackedHost, onNext: goNext, isLast: nextOpen(set, i) === null, streak, isBoss };

  const renderTaskNode = (idx: number, taskCtx: TaskCtx) => {
    const task = tasks[idx];
    if (!task) return null;
    const key = `${set.id}-${idx}`;
    switch (task.type) {
      case 'calc':
        return <CalcTask key={key} ctx={taskCtx} p={task} />;
      case 'code':
        return task.lang && task.lang !== 'java' ? (
          <WebCodeTask key={key} ctx={taskCtx} p={task} />
        ) : (
          <CodeTask key={key} ctx={taskCtx} p={task} />
        );
      case 'order':
        return <OrderTaskView key={key} ctx={taskCtx} task={task} />;
      case 'classify':
        return <ClassifyTaskView key={key} ctx={taskCtx} task={task} />;
      case 'cloze':
        return <ClozeTaskView key={key} ctx={taskCtx} task={task} />;
      case 'multi':
        return <MultiTaskView key={key} ctx={taskCtx} task={task} />;
      case 'case':
        return <CaseTaskView key={key} ctx={taskCtx} task={task} />;
      case 'music':
        return <MusicTaskView key={key} ctx={taskCtx} task={task} />;
      case 'estimate':
        return <EstimateTaskView key={key} ctx={taskCtx} task={task} />;
      case 'label':
        return <LabelTaskView key={key} ctx={taskCtx} task={task} />;
      case 'sheet':
        return <SheetTaskView key={key} ctx={taskCtx} task={task} />;
      case 'scenario':
        return <ScenarioTaskView key={key} ctx={taskCtx} task={task} />;
      case 'roleplay':
        return <RoleplayTaskView key={key} ctx={taskCtx} task={task} />;
      case 'explain':
        return <ExplainTaskView key={key} ctx={taskCtx} task={task} />;
      case 'spotError':
        return <SpotErrorTaskView key={key} ctx={taskCtx} task={task} />;
      case 'lang':
        return <LanguageTaskView key={key} ctx={taskCtx} task={task} />;
      case 'hotspot':
        return <HotspotTaskView key={key} ctx={taskCtx} task={task} />;
      case 'shortcut':
        return <ShortcutTaskView key={key} ctx={taskCtx} task={task} />;
      case 'terminal':
        return <TerminalTaskView key={key} ctx={taskCtx} task={task} />;
      case 'tune':
        return <TuneTaskView key={key} ctx={taskCtx} task={task} />;
      case 'trace':
        return <TraceTaskView key={key} ctx={taskCtx} task={task} />;
      case 'breakCode':
        return <BreakCodeTaskView key={key} ctx={taskCtx} task={task} />;
      case 'connect':
        return <ConnectTaskView key={key} ctx={taskCtx} task={task} />;
      case 'annotate':
        return <AnnotateTaskStage key={key} ctx={taskCtx} task={task} />;
    }
  };

  // keys in focus mode (non-Brilliant view): Enter = check / go on, ← → = other task, Esc = leave
  useEffect(() => {
    if (!focusOn || g) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      const typing = !!el.closest?.('textarea, [contenteditable="true"], .code-editor');
      const field = el.tagName === 'INPUT' || el.tagName === 'SELECT';
      if (e.key === 'Escape') {
        if (sheet) setSheet(false);
        else if (!document.querySelector('.modal-backdrop')) setFocus(false);
        return;
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (!typing && !field && el.tagName !== 'BUTTON' && el.tagName !== 'A'))) {
        const box = document.querySelector('.practice-tasks');
        const btn = box?.querySelector<HTMLButtonElement>('[data-primary]:not(:disabled)') ?? box?.querySelector<HTMLButtonElement>('.btn.primary:not(:disabled)');
        if (btn) {
          e.preventDefault();
          btn.click();
        }
      } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !typing && !field && !e.altKey && !e.ctrlKey && !e.metaKey && !sheet) {
        setI((x) => Math.max(0, Math.min(total - 1, x + (e.key === 'ArrowRight' ? 1 : -1))));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusOn, g, sheet, total, setFocus]);

  const focusTools = (
    <div className="focus-tools">
      {(g || bites.length > 0 || (set.figures?.length ?? 0) > 0) && (
        <button type="button" className="btn outline sm" onClick={() => setSheet(true)} title="Merksätze & Grafiken dieser Lektion kurz nachschauen">
          <IconBulb size={14} /> Theorie spicken
        </button>
      )}
      <button type="button" className="btn ghost sm" onClick={() => setFocus(!focusOn)} title={focusOn ? 'Seitenleiste wieder zeigen (Esc)' : 'Nur die Aufgabe zeigen'}>
        <IconTarget size={14} /> {focusOn ? 'Fokus beenden' : 'Fokus-Modus'}
      </button>
    </div>
  );

  const taskBox = (
    <section
      className={`panel practice-tasks${arch ? ' has-archetype' : ''}${isBoss ? ' is-boss' : ''}`}
      style={arch ? ({ '--tk-c': isBoss ? 'var(--c4)' : arch.colorVar } as CSSProperties) : undefined}
    >
      <div className="task-segments-bar" role="tablist" aria-label="Aufgaben">
        <div className="task-segments">
          {Array.from({ length: total }, (_, k) => {
            const p = set.progress[k];
            const helped = !!p && (p.hints > 0 || !!p.shown || !!p.dunno || !!p.guessed || p.tries > 1);
            const skipped = (!!p?.dunno || !!p?.shown) && !p?.solved;
            const bossStation = k === bossIdx;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={k === i}
                className={
                  'task-seg' +
                  (k === i ? ' on' : '') +
                  (p?.solved ? (helped ? ' done helped' : ' done') : skipped ? ' skipped' : '') +
                  (p?.extra ? ' extra' : '') +
                  (p?.bonus ? ' bonus' : '') +
                  (bossStation ? ' boss' : '') +
                  (burstIdx === k ? ' just-solved' : '')
                }
                title={bossStation ? 'Finale Challenge' : p?.solved ? (p.guessed ? 'gelöst (als geraten markiert)' : helped ? 'gelöst mit Hilfe' : 'gelöst ohne Hilfe') : skipped ? 'übersprungen – Lösung angesehen' : `Aufgabe ${k + 1}`}
                onClick={() => setI(k)}
              >
                {bossStation ? <IconStar size={11} /> : k === i ? <span>{k + 1}</span> : null}
              </button>
            );
          })}
        </div>
        <div className="task-meta-right" style={{ position: 'relative' }}>
          {!guided && (
            <>
              {streak >= 2 && (
                <span key={`st-${streak}`} className="lesson-streak-pill" title="Fehlerfreie Serie in Folge">
                  🔥 {streak}×
                </span>
              )}
              <span className="lesson-xp-pill">+{sessionStats.earnedXp} XP</span>
            </>
          )}
          {xpPop && !guided && (
            <span key={xpPop.id} className={`xp-float-pop${xpPop.boss ? ' boss' : ''}`} aria-hidden="true">
              +{xpPop.xp} XP{xpPop.boss ? ' · ★ Finale!' : xpPop.combo >= 3 ? ` · ${xpPop.combo}× Serie` : ''}
            </span>
          )}
          {t?.level ? (
            <span className={`task-level lv-${t.level}`} title={`Schwierigkeit: ${LEVEL_NAME[t.level]}`}>
              <i />
              <i />
              <i /> {LEVEL_NAME[t.level]}
            </span>
          ) : null}
          <span className="muted small">
            {done}/{n}
          </span>
          {!guided && focus && focusTools}
        </div>
      </div>
      {(arch || isBoss) && (
        <div className="task-eyebrow">
          {isBoss && <span className="task-boss-pill">★ Finale Challenge</span>}
          {arch && <span className="task-archetype-pill">{arch.badge}</span>}
          <small className="muted">{isBoss ? 'Synthese-Aufgabe zum Abschluss der Mission' : arch?.hint}</small>
        </div>
      )}
      {set.progress[i]?.fixed && (
        <small className="task-fixed" title="Pip hat in dieser Aufgabe vor dem Lösen einen Fehler gefunden und ihn korrigiert">
          <IconCheck size={11} /> Von Pip geprüft und korrigiert
        </small>
      )}
      <div key={`${set.id}-${i}`} className="task-stage-body">
        {renderTaskNode(i, ctx)}
      </div>
      {settled === n && (resolvedOnDone ?? <p className="form-ok">{done === n ? 'Alle Aufgaben gelöst – stark!' : 'Alle Aufgaben durch.'}</p>)}
      {settled === n && startDone < n && <Confetti count={50} />}
    </section>
  );

  const labs = (
    <>
      {effectiveLabs.map((l, k) => <Lab key={k} spec={l} />)}
      {matchedMission && (
        <section
          className="panel lesson-mission-box"
          style={{ '--lm-c': MISSION_KIND_META[matchedMission.kind].colorVar } as CSSProperties}
        >
          <div className="lesson-mission-head">
            <div className="min0">
              <span className="lesson-mission-tag">
                Praxis-Mission · {MISSION_KIND_META[matchedMission.kind].label}
              </span>
              <b>{matchedMission.title}</b>
              <small className="muted">{matchedMission.brief}</small>
            </div>
            <button
              type="button"
              className="btn outline sm"
              onClick={() => setMissionOpen((v) => !v)}
              aria-expanded={missionOpen}
            >
              {missionOpen ? 'Schließen' : 'Selbst ausprobieren (+25 XP)'}
            </button>
          </div>
          {missionOpen && (
            <div className="lesson-mission-body">
              <Suspense fallback={<div className="small muted">Lade Praxis-Labor…</div>}>
                <LazyLabMissionRunner spec={matchedMission} compact />
              </Suspense>
            </div>
          )}
        </section>
      )}
    </>
  );

  const langDrillModal = langDrillOpen && canOpenLangDrill && (
    <Modal title={`Vokabel-Drill · ${set.topic}`} wide onClose={() => setLangDrillOpen(false)}>
      <Suspense fallback={<p className="muted small">Sprachen-Studio wird geladen …</p>}>
        <LazyLanguageStudioTool
          compact
          sourceVocab={studioVocab}
          initialLang={set.targetLang}
          sourceTitle={set.topic}
        />
      </Suspense>
    </Modal>
  );

  if (!g) {
    const hasChat = (set.chat?.length ?? 0) > 0;
    const activeTask = tasks[i];
    const activeProg = set.progress[i];
    const classicFocus: LessonTutorFocus = activeTask
      ? {
          kind: 'task',
          label: `Aufgabe ${i + 1}`,
          taskIndex: i,
          task: activeTask,
          settled: isSettled(activeProg),
          solved: !!activeProg?.solved,
          lastWrong: activeProg?.last,
        }
      : { kind: 'overview', label: lessonTitle || set.topic };
    const tutorBtn = (
      <button
        type="button"
        className={`btn outline sm br-tutor-btn${tutorOpen ? ' is-open' : ''}${hasChat ? ' has-chat' : ''}`}
        aria-expanded={tutorOpen}
        onClick={() => setTutorOpen((o) => !o)}
        title="KI-Tutor Pip fragen"
      >
        <IconChat size={14} /> Pip fragen{hasChat && <span className="br-tutor-dot" aria-hidden="true" />}
      </button>
    );
    return (
      <>
        {guided && (onBack || readAll) && (
          <div className="lesson-readall-bar">
            {onBack && (
              <button type="button" className="btn ghost sm" onClick={onBack}>
                ‹ {backLabel || 'Zurück'}
              </button>
            )}
            <span className="grow" />
            {tutorBtn}
            <button type="button" className="btn outline sm lesson-readall-back" onClick={() => switchReadAll(false)}>
              <IconPlay size={13} /> {isDuo ? 'Zurück zum Sprachmodus' : 'Zurück zu Schritt für Schritt'}
            </button>
          </div>
        )}
        <section className="panel">
          {head}
          <div className="row-gap" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <span className={'badge ' + set.kind}>{DOMAIN_LABEL[set.kind] ?? 'Übung'}</span>
            <div className="row-gap" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
              {canOpenLangDrill && (
                <button type="button" className="btn outline sm" onClick={() => setLangDrillOpen(true)}>
                  <IconSparkle size={14} /> Vokabel-Drill im Sprachen-Studio
                </button>
              )}
              {!guided && tutorBtn}
            </div>
          </div>
          <h2>{set.topic}</h2>
          <Explanation set={set} host={host} extraGlossary={lessonGlossary} />
        </section>
        {labs}
        {taskBox}
        <LessonTutorDrawer
          open={tutorOpen}
          onClose={() => setTutorOpen(false)}
          set={set}
          host={host}
          lessonTitle={lessonTitle}
          lessonNote={lessonNote}
          onLessonNote={onLessonNote}
          focus={classicFocus}
        />
        {langDrillModal}
      </>
    );
  }

  const saveAllVocab = () => {
    const items = set.vocab ?? [];
    if (!items.length) return '';
    for (const v of items) {
      const back = [
        v.translation,
        v.example ? `Beispiel: ${v.example}` : '',
        v.note ? `Hinweis: ${v.note}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
      host.saveCard(v.term, back, false);
    }
    const msg = `✓ ${items.length} Vokabeln als Karten gespeichert`;
    setVocabSavedNote(msg);
    return msg;
  };

  const renderLabSection = (labIdx?: number) => {
    if (labIdx !== undefined) {
      const spec = effectiveLabs[labIdx];
      return spec ? <Lab key={`inline-${labIdx}`} spec={spec} /> : null;
    }
    const unembedded = effectiveLabs.filter((_, idx) => !embeddedLabIdx.has(idx));
    if (!unembedded.length && !matchedMission) return null;
    return (
      <>
        {unembedded.map((l, k) => (
          <Lab key={k} spec={l} />
        ))}
        {matchedMission && (
          <section
            className="panel lesson-mission-box"
            style={{ '--lm-c': MISSION_KIND_META[matchedMission.kind].colorVar } as CSSProperties}
          >
            <div className="lesson-mission-head">
              <div className="min0">
                <span className="lesson-mission-tag">
                  Praxis-Mission · {MISSION_KIND_META[matchedMission.kind].label}
                </span>
                <b>{matchedMission.title}</b>
                <small className="muted">{matchedMission.brief}</small>
              </div>
              <button
                type="button"
                className="btn outline sm"
                onClick={() => setMissionOpen((v) => !v)}
                aria-expanded={missionOpen}
              >
                {missionOpen ? 'Schließen' : 'Selbst ausprobieren (+25 XP)'}
              </button>
            </div>
            {missionOpen && (
              <div className="lesson-mission-body">
                <Suspense fallback={<div className="small muted">Lade Praxis-Labor…</div>}>
                  <LazyLabMissionRunner spec={matchedMission} compact />
                </Suspense>
              </div>
            )}
          </section>
        )}
      </>
    );
  };

  const showCompanionBtn = set.kind === 'software' || Boolean(set.commands?.length);
  const openLessonCompanion = () => {
    setCompanionSession(buildLessonCompanionSession(set, host.skillTitle, lessonTitle));
    toolWindows.open('companion');
  };

  const steps = buildLessonTimeline(set, {
    hasExample: hasWorkedExample,
    labCount: effectiveLabs.length + (matchedMission ? 1 : 0),
  });
  return (
    <>
      <BrilliantLessonView
        set={set}
        host={trackedHost}
        steps={steps}
        startDone={startDone}
        streak={streak}
        xpPop={xpPop}
        sessionStats={sessionStats}
        focusOn={focusOn}
        setFocus={setFocus}
        onSwitchReadAll={() => switchReadAll(true)}
        onOpenSheet={() => setSheet(true)}
        onDone={resolvedOnDone}
        onBack={onBack}
        backLabel={backLabel}
        onOpenCompanion={showCompanionBtn ? openLessonCompanion : undefined}
        onOpenLangDrill={canOpenLangDrill ? () => setLangDrillOpen(true) : undefined}
        lessonTitle={lessonTitle}
        lessonNote={lessonNote}
        onLessonNote={onLessonNote}
        labsNode={effectiveLabs.length || matchedMission ? labs : null}
        renderLab={renderLabSection}
        onSaveVocab={set.vocab?.length ? saveAllVocab : undefined}
        hasLabs={effectiveLabs.length > 0 || !!matchedMission}
        renderBiteCheck={(opts) => (
          <BiteCheckView
            key={opts.key}
            check={opts.check}
            done={opts.done}
            hookMode={opts.hookMode}
            onDone={opts.onDone}
            actions={opts.actions}
            onAccept={opts.onAccept}
          />
        )}
        renderFigures={(figs, onSave, sync) => <Figures figures={figs} onSaveCard={onSave} sync={sync} />}
        renderExplanation={() => <Explanation set={set} host={host} hideText skipFigures={biteFigIdx} extraGlossary={lessonGlossary} />}
        renderTask={(idx, taskCtx) => renderTaskNode(idx, taskCtx)}
        taskMeta={(idx, boss) => {
          const tk = tasks[idx];
          const a = tk
            ? tk.type === 'lang'
              ? {
                  ...TASK_ARCHETYPE.lang,
                  ...LANG_MODE_META[tk.mode],
                  subBadge: LANG_LABELS[tk.lang] ?? tk.lang,
                  extraBadge: tk.grammarNote,
                }
              : TASK_ARCHETYPE[tk.type] ?? { badge: 'Aufgabe', hint: '', colorVar: 'var(--primary)' }
            : { badge: 'Aufgabe', hint: '', colorVar: 'var(--primary)' };
          return { ...a, level: tk?.level, colorVar: boss ? 'var(--c4)' : a.colorVar };
        }}
        levelNames={LEVEL_NAME}
      />
      {sheet &&
        createPortal(
        <div className="cheat-backdrop" onClick={() => setSheet(false)}>
          <aside className="cheat-sheet" role="dialog" aria-label="Spickzettel" onClick={(e) => e.stopPropagation()}>
            <header>
              <b>Spickzettel · Theorie auf einen Blick</b>
              <button type="button" className="icon-btn" aria-label="Spickzettel schließen" onClick={() => setSheet(false)}>
                <IconClose size={18} />
              </button>
            </header>
            {set.vocab && set.vocab.length > 0 && (
              <div className="cheat-vocab">
                <div className="cheat-vocab-head">
                  <span className="bite-callout-head">Vokabeln &amp; Phrasen</span>
                  <div className="row-gap" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    {canOpenLangDrill && (
                      <button
                        type="button"
                        className="btn outline sm"
                        onClick={() => {
                          setSheet(false);
                          setLangDrillOpen(true);
                        }}
                      >
                        <IconSparkle size={13} /> Vokabel-Drill im Sprachen-Studio
                      </button>
                    )}
                    <button type="button" className="btn outline sm" disabled={!!vocabSavedNote} onClick={saveAllVocab}>
                      <IconPlus size={13} /> {vocabSavedNote || `Alle ${set.vocab.length} als Karten`}
                    </button>
                  </div>
                </div>
                <ul className="cheat-vocab-list">
                  {set.vocab.map((v, k) => {
                    const vLang = v.lang ?? set.targetLang ?? detectSpeechLang(v.term);
                    return (
                      <li key={k} className="cheat-vocab-item">
                        <div className="cheat-vocab-top">
                          <b className="cheat-vocab-term">{v.term}</b>
                          <div className="cheat-vocab-audio">
                            <button
                              type="button"
                              className="btn ghost sm"
                              title="Anhören"
                              onClick={() => speak(v.term, undefined, { lang: vLang })}
                            >
                              <IconSpeaker size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn ghost sm"
                              title="Langsam anhören (0,7×)"
                              onClick={() => speak(v.term, undefined, { lang: vLang, rate: 0.72 })}
                            >
                              0,7×
                            </button>
                          </div>
                        </div>
                        <span className="cheat-vocab-tr">{v.translation}</span>
                        {v.example && <small className="muted">{v.example}</small>}
                        {v.note && <small className="cheat-vocab-note">{v.note}</small>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {set.commands && set.commands.length > 0 && (
              <div className="cheat-vocab">
                <div className="cheat-vocab-head">
                  <span className="bite-callout-head">Befehle &amp; Methoden</span>
                </div>
                <ul className="cheat-vocab-list">
                  {set.commands.map((c, k) => (
                    <li key={k} className="cheat-vocab-item">
                      <div className="cheat-vocab-top">
                        <code className="cheat-vocab-term">{c.cmd}</code>
                        {c.shortcut && <kbd className="kbd">{c.shortcut}</kbd>}
                      </div>
                      <span className="cheat-vocab-tr">{c.desc}</span>
                      {c.where && <small className="muted">{c.where}</small>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {bites.some((b) => b.takeaway || b.pitfall) && (
              <div className="cheat-summary">
                <span className="bite-callout-head">Auf einen Blick</span>
                <ul>
                  {bites.map((b, k) =>
                    b.takeaway ? (
                      <li key={`t-${k}`}>
                        <CardContent text={b.takeaway} className="inline" />
                      </li>
                    ) : null,
                  )}
                  {bites.map((b, k) =>
                    b.pitfall ? (
                      <li key={`p-${k}`} className="cheat-pitfall">
                        <strong>Falle:</strong> <CardContent text={b.pitfall} className="inline" />
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
            )}
            {bites.map((b, k) => (
              <div key={k} className="cheat-bite">
                {b.title && <h4>{b.title}</h4>}
                <div className="md">
                  <Markdown text={b.text} extraGlossary={lessonGlossary} />
                </div>
                <BiteCallouts bite={b} />
              </div>
            ))}
            <Explanation set={set} host={host} hideText extraGlossary={lessonGlossary} />
            {labs}
          </aside>
        </div>,
          document.body,
        )}
      {langDrillModal}
    </>
  );
}

function AnnotateTaskStage({ ctx, task }: { ctx: TaskCtx; task: AnnotateTask }) {
  const { prog, host, i } = ctx;
  const parsed = useMemo(
    () => parseAnnotateMarkup(task.markup, task.tags, task.mode),
    [task.markup, task.tags, task.mode],
  );
  return (
    <div className="practice-task">
      <AnnotateTaskView
        task={task}
        solved={!!prog.solved}
        deckHint={ctx.set.topic}
        onSolved={() => host.progress(i, { tries: prog.tries + 1, solved: true })}
        onWrong={() => host.progress(i, { tries: prog.tries + 1 })}
      />
      <Hints
        hints={task.hints}
        used={prog.hints}
        onMore={() => host.progress(i, { hints: prog.hints + 1 })}
      />
      <TaskFooter
        ctx={ctx}
        solution={
          <div className="practice-explain">
            <ul>
              {parsed.spans.map((sp) => {
                const tag = parsed.tags.find((t) => t.id === sp.tagId);
                const detail =
                  task.mode === 'rewrite' && sp.alts?.length
                    ? `→ ${sp.alts[sp.bestAlt ?? 0]}`
                    : `${tag?.label ?? sp.tagId}${sp.note ? `: ${sp.note}` : ''}`;
                return (
                  <li key={sp.id}>
                    <b>„{sp.text}“</b> – {detail}
                  </li>
                );
              })}
            </ul>
            {task.explain && <CardContent text={task.explain} />}
          </div>
        }
        card={() => [
          task.prompt,
          parsed.spans
            .map((sp) => {
              const tag = parsed.tags.find((t) => t.id === sp.tagId);
              return task.mode === 'rewrite' && sp.alts?.length
                ? `• „${sp.text}“ → ${sp.alts[sp.bestAlt ?? 0]}`
                : `• „${sp.text}“ (${tag?.label ?? sp.tagId})${sp.note ? ` – ${sp.note}` : ''}`;
            })
            .join('\n') + (task.explain ? `\n\n${task.explain}` : ''),
        ]}
      />
    </div>
  );
}

const LEVEL_NAME: Record<number, string> = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };

type CheckActions = { pick?: (j: number) => void; primary?: () => void };

function formatEst(v: number, unit: string) {
  const num = Number.isInteger(v) ? v.toLocaleString('de-DE') : v.toLocaleString('de-DE', { maximumFractionDigits: 3 });
  if (!unit) return num;
  return unit === '%' || unit === '°' ? `${num}\u202f${unit}` : `${num} ${unit}`;
}

/** Interactive check inside a bite or discovery hook: choice, true/false, mini-gap, reveal, or slider estimate. */
function BiteCheckView({ check, done, onDone, hookMode, actions, onAccept }: { check: BiteCheck; done?: boolean; onDone: () => void; hookMode?: boolean; actions: { current: CheckActions }; onAccept?: (answer: string) => void }) {
  const [pick, setPick] = useState<number | null>(() => (done && (!check.type || check.type === 'choice') ? check.correct : null));
  const [tfPick, setTfPick] = useState<boolean | null>(() => (done && check.type === 'tf' ? check.answer : null));
  const [gapVal, setGapVal] = useState(() => (done && check.type === 'gap' ? (check.answer[0] ?? '') : ''));
  const [gapState, setGapState] = useState<'idle' | 'checking' | 'right' | 'wrong' | 'shown'>(() =>
    done && check.type === 'gap' ? 'right' : 'idle',
  );
  // an answer not in the list that Pip also counts (e.g. „Eiweiß“ for „Molekül“): why it is right
  const [gapNote, setGapNote] = useState('');
  const [revealed, setRevealed] = useState(() => Boolean(done && check.type === 'reveal'));
  const mid = check.type === 'estimate' ? Math.round(((check.min + check.max) / 2 - check.min) / check.step) * check.step + check.min : 0;
  const [estVal, setEstVal] = useState(() => (done && check.type === 'estimate' ? check.answer : mid));
  const [estDone, setEstDone] = useState(() => Boolean(done && check.type === 'estimate'));

  if (check.type === 'tf') {
    const choose = (val: boolean) => {
      if (tfPick !== null) return;
      setTfPick(val);
      const ok = val === check.answer;
      playUi(ok ? 'right' : 'wrong');
      onDone();
    };
    actions.current = { pick: (j) => (j === 0 ? choose(true) : j === 1 ? choose(false) : undefined) };
    const right = tfPick === check.answer;
    return (
      <div className="bite-check">
        <p>
          <b>Stimmt oder Irrtum?</b> <CardContent text={check.statement} className="inline" />
        </p>
        <div className="bite-tf-row">
          {[true, false].map((val, j) => (
            <button
              key={j}
              type="button"
              className={
                'choice-card bite-tf-btn' +
                (tfPick !== null ? (val === check.answer ? ' right' : val === tfPick ? ' wrong' : '') : '')
              }
              disabled={tfPick !== null}
              onClick={() => choose(val)}
            >
              <span className="choice-key">{j + 1}</span>
              <span className="grow">{val ? 'Stimmt' : 'Irrtum'}</span>
              {tfPick !== null && val === check.answer && <IconCheck size={15} className="choice-state-ico" />}
              {tfPick !== null && val === tfPick && val !== check.answer && <IconClose size={15} className="choice-state-ico" />}
            </button>
          ))}
        </div>
        {tfPick !== null &&
          (right ? (
            <div className="bite-feedback ok">
              <Mascot mood="happy" size={32} />
              <div className="min0 grow">
                <b>Richtig!</b> {check.why && <CardContent text={check.why} className="inline" />}
              </div>
            </div>
          ) : (
            <div className={hookMode ? 'bite-feedback reveal' : 'bite-feedback bad'}>
              <Mascot mood="think" size={32} />
              <div className="min0 grow">
                <b>{check.answer ? 'Tatsächlich stimmt das.' : 'Das ist ein Irrtum.'}</b>{' '}
                {check.why && <CardContent text={check.why} className="inline" />}
              </div>
            </div>
          ))}
      </div>
    );
  }

  if (check.type === 'gap') {
    const gapDone = gapState === 'right' || gapState === 'shown';
    const submit = async (val = gapVal) => {
      if (!val.trim() || gapDone || gapState === 'checking') return;
      let ok = checkBiteGap(check, val);
      // not in the list: Pip looks once more whether it is right in content too (only typed answers – tapped words are clear)
      if (!ok && hasKey() && !check.options) {
        setGapState('checking');
        try {
          const q = gapCheckPrompt(check.prompt, check.answer, gapVal.trim(), check.why);
          const r = parseGapCheck(await completeJson(q.system, q.user, 400));
          if (r.ok) {
            ok = true;
            setGapNote(r.note || 'Das passt inhaltlich auch.');
            onAccept?.(gapVal.trim());
          }
        } catch {
          /* no check possible: as before */
        }
      }
      if (ok) {
        setGapState('right');
        playUi('right');
        onDone();
      } else if (hookMode) {
        setGapState('shown');
        playUi('wrong');
        onDone();
      } else {
        setGapState('wrong');
        playUi('wrong');
      }
    };
    const show = () => {
      setGapState('shown');
      onDone();
    };
    actions.current = {};
    return (
      <div className="bite-check">
        {!hookMode && <div className="bite-check-kicker">Kurz ergänzen</div>}
        <p className="bite-check-q">
          <CardContent text={check.prompt} className="inline" />
        </p>
        {check.options ? (
          <div className="bite-gap-options">
            {check.options.map((o) => (
              <button
                key={o}
                type="button"
                className={'label-chip' + (gapVal === o ? (gapState === 'right' ? ' ok' : gapState === 'wrong' || gapState === 'shown' ? ' bad' : ' picked') : '')}
                disabled={gapDone || gapState === 'checking'}
                onClick={() => {
                  setGapVal(o);
                  void submit(o);
                }}
              >
                <CardContent text={o} className="inline" />
              </button>
            ))}
            {gapState === 'wrong' && !gapDone && (
              <button type="button" className="btn ghost sm" onClick={show}>
                Lösung zeigen
              </button>
            )}
          </div>
        ) : (
        <form
          className="bite-gap-row"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <input
            type="text"
            className="input"
            value={gapVal}
            disabled={gapDone}
            placeholder={check.placeholder || 'Antwort eingeben …'}
            onChange={(e) => {
              setGapVal(e.target.value);
              if (gapState === 'wrong') setGapState('idle');
            }}
          />
          {!gapDone && (
            <button type="submit" className="btn primary sm" disabled={!gapVal.trim() || gapState === 'checking'}>
              {gapState === 'checking' ? 'Pip prüft …' : 'Prüfen'}
            </button>
          )}
          {gapState === 'wrong' && !gapDone && (
            <button type="button" className="btn ghost sm" onClick={show}>
              Lösung zeigen
            </button>
          )}
        </form>
        )}
        {gapState === 'right' && (
          <p className="form-ok">
            <IconCheck size={15} /> Richtig!{' '}
            {gapNote ? (
              <>
                Pip zählt „{gapVal.trim()}“ auch: {gapNote}{' '}
                <span className="muted">
                  (Hinterlegt war: <CardContent text={check.answer[0]} className="inline" />)
                </span>
              </>
            ) : (
              check.why && <CardContent text={check.why} className="inline" />
            )}
          </p>
        )}
        {gapState === 'wrong' && (
          <p className="form-error">
            <IconClose size={15} /> Noch nicht ganz – versuch es nochmal oder schau dir die Lösung an.
          </p>
        )}
        {gapState === 'shown' && (
          <p className="bite-reveal-note">
            <b>Lösung:</b> <CardContent text={check.answer[0]} className="inline" />
            {check.why ? (
              <>
                {' – '}
                <CardContent text={check.why} className="inline" />
              </>
            ) : null}
          </p>
        )}
      </div>
    );
  }

  if (check.type === 'reveal') {
    const open = () => {
      if (revealed) return;
      setRevealed(true);
      onDone();
    };
    actions.current = { primary: open };
    return (
      <div className="bite-check">
        <div className="bite-check-kicker">{hookMode ? 'Kurz überlegen' : 'Kurz im Kopf beantworten'}</div>
        <p className="bite-check-q">
          <CardContent text={check.q} className="inline" />
        </p>
        {!revealed ? (
          <div>
            <button type="button" className="btn outline sm" onClick={open}>
              Antwort aufdecken
            </button>
          </div>
        ) : (
          <div className="bite-reveal-box">
            <CardContent text={check.answer} />
            {check.why && (
              <p className="muted small">
                <CardContent text={check.why} className="inline" />
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  if (check.type === 'estimate') {
    const submit = () => {
      if (estDone) return;
      setEstDone(true);
      const diff = Math.abs(estVal - check.answer);
      playUi(diff <= check.tolerance * 3 ? 'right' : 'wrong');
      onDone();
    };
    actions.current = { primary: submit };
    const span = check.max - check.min || 1;
    const pct = (v: number) => `${Math.max(0, Math.min(100, ((v - check.min) / span) * 100))}%`;
    const diff = Math.abs(estVal - check.answer);
    const verdict = diff <= check.tolerance ? 'Volltreffer!' : diff <= check.tolerance * 3 ? 'Nah dran!' : 'Gute Schätzung – hier die Auflösung:';
    return (
      <div className="bite-check">
        <div className="bite-check-kicker">{hookMode ? 'Deine Schätzung' : 'Kurz schätzen'}</div>
        <p className="bite-check-q">
          <CardContent text={check.q} className="inline" />
        </p>
        <div className="bite-est">
          <div className="bite-est-val">{formatEst(estVal, check.unit)}</div>
          <input
            type="range"
            min={check.min}
            max={check.max}
            step={check.step}
            value={estVal}
            disabled={estDone}
            onChange={(e) => setEstVal(Number(e.target.value))}
          />
          <div className="bite-est-bounds muted small">
            <span>{formatEst(check.min, check.unit)}</span>
            <span>{formatEst(check.max, check.unit)}</span>
          </div>
          {!estDone ? (
            <div>
              <button type="button" className="btn primary sm" onClick={submit}>
                Schätzen
              </button>
            </div>
          ) : (
            <>
              <div className="bite-est-scale" aria-hidden="true">
                <span className="bite-est-pin mine" style={{ left: pct(estVal) }} title="Deine Schätzung" />
                <span className="bite-est-pin truth" style={{ left: pct(check.answer) }} title="Richtiger Wert" />
              </div>
              <p className={diff <= check.tolerance * 3 ? 'form-ok' : 'bite-reveal-note'}>
                {diff <= check.tolerance * 3 && <IconCheck size={15} />} <b>{verdict}</b> Richtig ist <b>{formatEst(check.answer, check.unit)}</b>.{' '}
                {check.why && <CardContent text={check.why} className="inline" />}
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  // Default: choice (backwards compatible with bites without `type`)
  const choiceDone = pick !== null && (pick === check.correct || !!hookMode);
  const choose = (j: number) => {
    if (choiceDone || j < 0 || j >= check.options.length) return;
    setPick(j);
    const ok = j === check.correct;
    playUi(ok ? 'right' : 'wrong');
    if (ok || hookMode) onDone();
  };
  actions.current = { pick: choose };
  return (
    <div className="bite-check">
      {!hookMode && <div className="bite-check-kicker">Kurz gecheckt</div>}
      <p className="bite-check-q">
        <CardContent text={check.q} className="inline" />
      </p>
      <div className="bite-options">
        {check.options.map((o, j) => {
          const isRight = (j === pick && j === check.correct) || (choiceDone && j === check.correct);
          const isWrong = j === pick && j !== check.correct;
          return (
            <button
              key={j}
              type="button"
              className={'choice-card bite-opt' + (isRight ? ' right' : isWrong ? ' wrong' : '')}
              disabled={choiceDone && j !== check.correct}
              onClick={() => choose(j)}
            >
              <span className="choice-key">{j + 1}</span>
              <span className="grow">
                <CardContent text={o} className="inline" />
              </span>
              {isRight && <IconCheck size={15} className="choice-state-ico" />}
              {isWrong && <IconClose size={15} className="choice-state-ico" />}
            </button>
          );
        })}
      </div>
      {pick !== null &&
        (pick === check.correct ? (
          <div className="bite-feedback ok">
            <Mascot mood="happy" size={32} />
            <div className="min0 grow">
              <b>Richtig!</b> {check.why && <CardContent text={check.why} className="inline" />}
            </div>
          </div>
        ) : hookMode ? (
          <div className="bite-feedback reveal">
            <Mascot mood="think" size={32} />
            <div className="min0 grow">
              <b>Auflösung:</b> <CardContent text={check.options[check.correct]} className="inline" />
              {check.why ? (
                <>
                  {' – '}
                  <CardContent text={check.why} className="inline" />
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="bite-feedback bad">
            <Mascot mood="think" size={32} />
            <div className="min0 grow">
              <b>Nicht ganz</b> – lies das Häppchen nochmal und versuch es erneut.
            </div>
          </div>
        ))}
    </div>
  );
}

/** Visual highlight boxes inside a theory bite: everyday analogy, key takeaway, and typical pitfall. */
function BiteCallouts({ bite }: { bite: Bite }) {
  if (!bite.analogy && !bite.takeaway && !bite.pitfall) return null;
  return (
    <div className="bite-callouts">
      {bite.analogy && (
        <div className="bite-callout analogy">
          <span className="bite-callout-head">Alltagsbild</span>
          <CardContent text={bite.analogy} />
        </div>
      )}
      {bite.takeaway && (
        <div className="bite-callout takeaway">
          <span className="bite-callout-head">Merksatz</span>
          <CardContent text={bite.takeaway} />
        </div>
      )}
      {bite.pitfall && (
        <div className="bite-callout pitfall">
          <span className="bite-callout-head">Typische Falle</span>
          <CardContent text={bite.pitfall} />
        </div>
      )}
    </div>
  );
}

const THINK_KEY = 'merkora.exampleThink';

/**
 * A worked example: the task, then interactive step-by-step timeline or all steps at once.
 */
function WorkedExample({
  example,
  code,
  set,
  host,
  extraGlossary,
}: {
  example: NonNullable<PracticeSet['example']>;
  code?: string;
  set?: PracticeSet;
  host?: SetHost;
  extraGlossary?: GlossaryItem[];
}) {
  const [stepMode, setStepMode] = useState(() => {
    try {
      const saved = localStorage.getItem(THINK_KEY);
      return saved === null ? true : saved === '1' || saved === 'step';
    } catch {
      return true;
    }
  });
  const [shownSteps, setShownSteps] = useState(0);
  const [cpPick, setCpPick] = useState<number | null>(null);
  const [whatIfOpen, setWhatIfOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = useCanSpeak();
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
  }, [example]);
  const switchMode = (stepwise: boolean) => {
    setStepMode(stepwise);
    setShownSteps(0);
    try {
      localStorage.setItem(THINK_KEY, stepwise ? '1' : '0');
    } catch {
      /* only for now */
    }
  };
  const totalSteps = example.steps.length;
  const visibleCount = stepMode ? Math.min(shownSteps, totalSteps) : totalSteps;
  const resultShown = !stepMode || shownSteps >= totalSteps;
  const hasWay = totalSteps > 0 || !!example.answer;
  const cp = example.checkpoint;
  const cpStepIdx = cp && totalSteps > 0 ? Math.max(0, Math.min(totalSteps - 1, cp.afterStep)) : -1;
  const toggleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const rawParts = [
      example.problem,
      ...example.steps.slice(0, visibleCount).map((s, k) => `Schritt ${k + 1}: ${s}`),
      resultShown && example.answer ? `Ergebnis: ${example.answer}` : '',
      whatIfOpen && example.whatIf ? `Was wäre, wenn: ${example.whatIf.question} ${example.whatIf.answer}` : '',
    ].filter((x): x is string => Boolean(x && x.trim()));
    const parts = rawParts.flatMap((p) => markdownSpeech(p)).filter(Boolean);
    if (!parts.length) return;
    setSpeaking(true);
    speak(parts, () => setSpeaking(false), { scope: `we-${set?.id ?? 'ex'}` });
  };
  const revealNext = () => {
    playUi('step');
    setShownSteps((s) => Math.min(totalSteps + (example.answer ? 1 : 0), s + 1));
  };
  return (
    <div className="practice-example">
      <div className="example-head">
        <b>So geht's – Schritt für Schritt</b>
        <div className="example-head-tools">
          {canSpeak && (
            <button
              type="button"
              className={'btn sm ' + (speaking ? 'primary' : 'ghost')}
              onClick={toggleSpeak}
              title={speaking ? 'Vorlesen stoppen' : 'Aufgabenstellung, aufgedeckte Schritte & Ergebnis vorlesen'}
            >
              {speaking ? <IconSpeakerOff size={14} /> : <IconSpeaker size={14} />}{' '}
              {speaking ? 'Stopp' : 'Anhören'}
            </button>
          )}
          {hasWay && (
            <button type="button" className="link-btn small" onClick={() => switchMode(!stepMode)}>
              {stepMode ? 'Alle Schritte zeigen' : 'Schrittweise aufdecken'}
            </button>
          )}
        </div>
      </div>
      <small className="muted">
        {stepMode && !resultShown ? 'Denk einen Schritt voraus und decke nach und nach auf.' : 'Verfolge den Rechenweg mit, danach übst du es selbst.'}
      </small>
      <div className="example-problem-box">
        <CardContent text={example.problem} />
      </div>
      {code && <pre className="code" dangerouslySetInnerHTML={{ __html: esc(code) }} />}
      {hasWay && (
        <>
          {visibleCount > 0 && (
            <div className="example-timeline">
              {example.steps.slice(0, visibleCount).map((s, k) => (
                <div key={k}>
                  <div className="practice-step example-step-card">
                    <span>{k + 1}</span>
                    <CardContent text={s} />
                  </div>
                  {cp && k === cpStepIdx && (
                    <div className="we-checkpoint">
                      <span className="we-checkpoint-head">Kurz mitdenken</span>
                      <p className="we-checkpoint-q">
                        <CardContent text={cp.question} className="inline" />
                      </p>
                      <div className="we-checkpoint-opts">
                        {cp.options.map((opt, j) => {
                          const isRight = cpPick !== null && j === cp.correct;
                          const isWrong = cpPick === j && j !== cp.correct;
                          return (
                            <button
                              key={j}
                              type="button"
                              className={'choice-card we-checkpoint-opt' + (isRight ? ' right' : isWrong ? ' wrong' : '')}
                              disabled={cpPick !== null}
                              onClick={() => {
                                setCpPick(j);
                                playUi(j === cp.correct ? 'right' : 'wrong');
                              }}
                            >
                              <span className="grow">
                                <CardContent text={opt} className="inline" />
                              </span>
                              {isRight && <IconCheck size={14} className="choice-state-ico" />}
                              {isWrong && <IconClose size={14} className="choice-state-ico" />}
                            </button>
                          );
                        })}
                      </div>
                      {cpPick !== null && (
                        <p className="we-checkpoint-explain">
                          <b>{cpPick === cp.correct ? 'Richtig!' : 'Auflösung:'}</b>{' '}
                          {cp.explain ? <CardContent text={cp.explain} className="inline" /> : <CardContent text={cp.options[cp.correct]} className="inline" />}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {resultShown && example.answer && (
            <div className="example-result-card">
              <b>Ergebnis:</b> <CardContent text={example.answer} className="inline" />
            </div>
          )}
          {stepMode && !resultShown && (
            <div className="row-gap">
              <button type="button" className="btn outline sm" data-example-next="1" onClick={revealNext}>
                {shownSteps < totalSteps ? `Schritt ${shownSteps + 1} / ${totalSteps} aufdecken` : 'Ergebnis aufdecken'}
              </button>
              {totalSteps > 1 && (
                <button type="button" className="btn ghost sm" onClick={() => setShownSteps(totalSteps)}>
                  Alles aufdecken
                </button>
              )}
            </div>
          )}
          {resultShown && example.whatIf && (
            <div className={`we-whatif${whatIfOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="we-whatif-toggle"
                aria-expanded={whatIfOpen}
                onClick={() => {
                  playUi('tick');
                  setWhatIfOpen((v) => !v);
                }}
              >
                <span className="we-whatif-kicker">Was wäre, wenn …?</span>
                <span className="we-whatif-q">
                  <CardContent text={example.whatIf.question} className="inline" />
                </span>
                <span className="we-whatif-cta">{whatIfOpen ? 'Ausblenden' : 'Auflösen →'}</span>
              </button>
              {whatIfOpen && (
                <div className="we-whatif-answer">
                  <Markdown text={example.whatIf.answer} extraGlossary={extraGlossary} />
                </div>
              )}
            </div>
          )}
          {resultShown && example.figure && set && host && (
            <Figures
              figures={[example.figure]}
              onSaveCard={(f) => host.saveCard(`${set.topic} – Beispiel`, `${f.caption ? `<p>${esc(f.caption)}</p>` : ''}${diagramHtml(f.diagram)}`, true)}
            />
          )}
        </>
      )}
    </div>
  );
}

/** The explanation and worked example – or the simpler version („Einfacher erklären“). */
function Explanation({
  set,
  host,
  hideText,
  skipFigures,
  extraGlossary,
}: {
  set: PracticeSet;
  host: SetHost;
  hideText?: boolean;
  skipFigures?: Set<number>;
  extraGlossary?: GlossaryItem[];
}) {
  const [original, setOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = useCanSpeak();
  const simple = !original && set.simple;
  // guided lessons show the „Grundlagen“ and the short explanation as bites already
  const intro = simple ? set.simple!.intro : hideText ? '' : set.intro;
  const example = simple ? set.simple!.example : set.example;
  const code = !simple ? set.example?.code : undefined;
  const shownFigures = (set.figures ?? []).filter((f, idx) => !skipFigures?.has(idx) && isFigurePlausibleForSet(f, set));
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
  }, [set.id, simple]);
  const speechParts = [
    intro,
    !hideText && !intro ? set.theory : '',
    example?.problem,
    ...(example?.steps ?? []),
    example?.answer ? `Ergebnis: ${example.answer}` : '',
  ]
    .map((x) => (x ?? '').trim())
    .filter(Boolean)
    .flatMap((p) => markdownSpeech(p))
    .filter(Boolean);
  const toggleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!speechParts.length) return;
    setSpeaking(true);
    speak(speechParts, () => setSpeaking(false), { scope: `exp-${set.id}` });
  };
  const simplify = async () => {
    setBusy(true);
    setError('');
    try {
      const p = simplerPrompt(set, host.level);
      const r = parseSimpler(await completeJson(p.system, p.user, p.maxTokens));
      if (!r) throw new Error('Die KI hat keine einfachere Erklärung geliefert. Bitte nochmal versuchen.');
      host.updateSet?.({ simple: r });
      setOriginal(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {set.theory && !hideText && (
        <details className="practice-theory" open={!set.progress.some((p) => p.solved)}>
          <summary>
            <b>Grundlagen</b> <span className="muted small">zuerst verstehen – dann geht’s los</span>
          </summary>
          <div className="md">
            <Markdown text={set.theory} extraGlossary={extraGlossary} />
          </div>
        </details>
      )}
      {intro && (
        <div className={`practice-intro${simple ? ' is-simple' : ''}`}>
          {(simple || (set.simple && host.updateSet) || canSpeak) && (
            <div className="practice-intro-head">
              <div className="practice-intro-badges">
                {simple && <span className="badge ok">Einfacher erklärt</span>}
              </div>
              <div className="practice-intro-tools">
                {set.simple && host.updateSet && (
                  <button type="button" className="btn ghost sm" onClick={() => setOriginal(!original)}>
                    {original ? 'Einfacher erklärt' : 'Original zeigen'}
                  </button>
                )}
                {canSpeak && (
                  <button type="button" className={'btn sm ' + (speaking ? 'primary' : 'ghost')} onClick={toggleSpeak}>
                    {speaking ? <IconSpeakerOff size={14} /> : <IconSpeaker size={14} />}{' '}
                    {speaking ? 'Stopp' : 'Anhören'}
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="md">
            <Markdown text={intro} extraGlossary={extraGlossary} />
          </div>
        </div>
      )}
      {!intro && canSpeak && !example && speechParts.length > 0 && (
        <div className="practice-intro-tools" style={{ justifyContent: 'flex-end', marginBottom: 8 }}>
          <button type="button" className={'btn sm ' + (speaking ? 'primary' : 'ghost')} onClick={toggleSpeak}>
            {speaking ? <IconSpeakerOff size={14} /> : <IconSpeaker size={14} />}{' '}
            {speaking ? 'Stopp' : 'Anhören'}
          </button>
        </div>
      )}
      {shownFigures.length ? (
        <Figures
          figures={shownFigures}
          onSaveCard={(f) => host.saveCard(set.topic, `${f.caption ? `<p>${esc(f.caption)}</p>` : ''}${diagramHtml(f.diagram)}`, true)}
        />
      ) : null}
      {set.score && <ScoreView score={set.score} />}
      {set.sketch && <SketchView sketch={set.sketch} />}
      {set.syntax?.length ? <SyntaxView sentences={set.syntax} lang={set.targetLang} /> : null}
      {set.tables?.length ? <TablesView tables={set.tables} lang={set.targetLang} /> : null}
      {set.program && <ProgramView program={set.program} />}
      {example && <WorkedExample example={example} code={code} set={simple ? undefined : set} host={host} extraGlossary={extraGlossary} />}
      {host.updateSet && (!set.simple || !intro || error) && (
        <div className="row-gap">
          {!set.simple ? (
            <button type="button" className="btn outline sm" onClick={() => void simplify()} disabled={busy}>
              <IconSparkle size={14} /> {busy ? 'Pip erklärt es einfacher …' : 'Einfacher erklären'}
            </button>
          ) : !intro ? (
            <button type="button" className="btn ghost sm" onClick={() => setOriginal(!original)}>
              {original ? 'Einfacher erklärt' : 'Original zeigen'}
            </button>
          ) : null}
          {error && <span className="form-error small">{error}</span>}
        </div>
      )}
    </>
  );
}

function CalcTask({ ctx, p }: { ctx: TaskCtx; p: MathProblem }) {
  const { prog, host, i } = ctx;
  const [input, setInput] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [result, setResult] = useState<'right' | 'wrong' | 'invalid' | null>(prog.solved ? 'right' : null);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const unit = extractCalcUnit(p.problem, p.answer.type);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (p.answer.type === 'choice' || p.answer.type === 'text' || prog.solved) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [i, p.answer.type, prog.solved]);

  const check = async (value = input) => {
    let r = checkAnswer(p.answer, value);
    setFeedback('');
    if (r === 'ai') {
      setBusy(true);
      try {
        const g = await gradeAnswer(p.problem, p.answer.value, value);
        r = g.score >= 3 ? 'right' : 'wrong';
        setFeedback(g.feedback);
      } catch (e) {
        setFeedback((e as Error).message);
        r = 'invalid';
      } finally {
        setBusy(false);
      }
    }
    if (r === 'invalid' && p.answer.type !== 'text') {
      setResult('invalid');
      return;
    }
    if (p.answer.type === 'choice') {
      setPicked(value);
      if (r === 'wrong' && !wrongPicks.includes(value)) setWrongPicks((w) => [...w, value]);
    }
    setResult(r as 'right' | 'wrong');
    host.progress(i, { tries: prog.tries + 1, ...(r === 'right' ? { solved: true } : { last: value }) });
  };

  useEffect(() => {
    if (p.answer.type !== 'choice' && result !== 'right') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest?.('input, textarea, select, [contenteditable="true"], .cheat-sheet, .modal-backdrop')) return;
      if (p.answer.type === 'choice' && result !== 'right' && !busy && /^[1-9]$/.test(e.key)) {
        const opt = p.answer.options?.[Number(e.key) - 1];
        if (opt !== undefined && !wrongPicks.includes(opt)) {
          e.preventDefault();
          setInput(opt);
          void check(opt);
        }
      } else if (e.key === 'Enter' && result === 'right' && !ctx.isLast && el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        e.preventDefault();
        ctx.onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.answer, result, busy, wrongPicks, ctx.isLast]);

  const explainSummary = result === 'right' && p.steps.length ? p.steps.join(' · ') : undefined;

  return (
    <div className="practice-task">
      <CardContent text={p.problem} className="practice-problem" />
      {p.answer.type === 'choice' ? (
        <div className="choice-grid">
          {p.answer.options!.map((o, idx) => {
            const isRight = result === 'right' && (picked === o || o === p.answer.value);
            const isWrong = wrongPicks.includes(o);
            return (
              <button
                key={o}
                type="button"
                className={'choice-card' + (isRight ? ' right' : isWrong ? ' wrong' : picked === o ? ' picked' : '')}
                onClick={() => (setInput(o), void check(o))}
                disabled={busy || result === 'right' || isWrong}
              >
                <span className="choice-key">{idx + 1}</span>
                <span className="grow">
                  <CardContent text={o} className="inline" />
                </span>
                {isRight && <IconCheck size={16} className="choice-state-ico" />}
                {isWrong && <IconClose size={16} className="choice-state-ico" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="input-row">
          {p.answer.type === 'text' ? (
            <textarea className="input" rows={3} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Deine Antwort" />
          ) : (
            <div className={'calc-input-box grow' + (result === 'right' ? ' ok' : result === 'wrong' || result === 'invalid' ? ' bad' : '')}>
              <input
                ref={inputRef}
                className="calc-input"
                value={input}
                onChange={(e) => (setInput(e.target.value), setResult(null))}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  if (result === 'right') {
                    if (!ctx.isLast) ctx.onNext();
                  } else if (input.trim() && !busy) {
                    void check();
                  }
                }}
                placeholder={p.answer.type === 'expr' ? 'Formel in x, z. B. 2*x+3' : p.answer.type === 'fraction' ? 'z. B. 3/8 oder 0,375' : 'Zahl eingeben …'}
                inputMode={p.answer.type === 'expr' ? 'text' : 'decimal'}
                disabled={result === 'right'}
              />
              {unit && <span className="calc-unit-pill">{unit}</span>}
            </div>
          )}
          {result !== 'right' && <CheckButton ctx={ctx} right={false} onCheck={() => void check()} disabled={!input.trim()} busy={busy} />}
        </div>
      )}
      {p.answer.type === 'expr' && input.trim() && <CardContent text={`Vorschau: \\( ${input.replace(/\*/g, ' \\cdot ')} \\)`} className="muted small" />}
      {result === 'invalid' ? (
        <div className="task-feedback-sheet bad" role="status">
          <Mascot mood="think" size={40} />
          <div className="tf-copy min0 grow">
            <b>Eingabe nicht lesbar</b>
            <p className="tf-sub">{p.answer.type === 'expr' ? 'Schreibe die Formel mit x, * und ^.' : 'Gib eine gültige Zahl ein (z. B. 40 oder 0,25).'}</p>
          </div>
        </div>
      ) : (
        <Verdict
          ok={result === null ? null : result === 'right'}
          ctx={ctx}
          text={feedback || (result === 'wrong' && prog.tries >= 2 && prog.hints < p.hints.length ? 'Ein Hinweis hilft dir vielleicht weiter.' : '')}
          explain={explainSummary}
        />
      )}
      <Hints hints={p.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
      <TaskFooter
        noNext
        ctx={ctx}
        solution={
          <ol className="practice-steps">
            {p.steps.map((s, k) => (
              <li key={k}>
                <CardContent text={s} />
              </li>
            ))}
            <li className="answer">
              <b>Ergebnis:</b> <CardContent text={p.answer.value} className="inline" />
            </li>
          </ol>
        }
        card={() => [p.problem, `${p.answer.value}${p.steps.length ? '\n\nLösungsweg:\n' + p.steps.map((s, k) => `${k + 1}. ${s}`).join('\n') : ''}`]}
      />
    </div>
  );
}

const draftKey = (set: PracticeSet, i: number) => `merkora.code.${set.id}.${i}`;
function loadDraft(set: PracticeSet, i: number, fallback: string) {
  try {
    return localStorage.getItem(draftKey(set, i)) ?? fallback;
  } catch {
    return fallback;
  }
}

function CodeTask({ ctx, p }: { ctx: TaskCtx; p: JavaProblem }) {
  const { set, i, prog, host } = ctx;
  const [code, setCode] = useState(() => loadDraft(set, i, p.starter));
  const [running, setRunning] = useState<'' | 'run' | 'test'>('');
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [out, setOut] = useState<{ text: string; error?: string; via?: RunResult['via'] } | null>(null);
  const [askOnline, setAskOnline] = useState<'run' | 'test' | null>(null);
  const onlineOk = useStore((s) => !!s.data.settings.onlineCodeOk);
  const [java, setJava] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    void localJava().then(setJava);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(draftKey(set, i), code);
    } catch {
      /* no storage */
    }
  }, [code, set, i]);

  const exec = async (mode: 'run' | 'test', online: boolean) => {
    const tests = mode === 'test' ? p.tests : [];
    if (mode === 'run' && !/\bstatic\s+void\s+main\s*\(/.test(code)) {
      setOut({ text: '', error: 'Zum Ausführen braucht deine Klasse Solution eine Methode „public static void main(String[] args)“. Mit „Testen“ prüft Merkora deine Methoden direkt.' });
      return;
    }
    const src = buildHarness(code, tests);
    setRunning(mode);
    setOut(null);
    try {
      let r: RunResult | 'no-java' = online ? await runJavaOnline(src) : await runJavaLocal(src);
      if (r === 'no-java') {
        setJava(null);
        if (!onlineOk) {
          setAskOnline(mode);
          return;
        }
        r = await runJavaOnline(src);
      }
      const offset = harnessOffset(tests);
      if (r.compileError) {
        setResults(null);
        setOut({ text: '', error: 'Dein Code lässt sich nicht übersetzen:\n' + mapErrors(r.stderr, offset), via: r.via });
      } else if (r.timedOut) {
        setOut({ text: r.stdout, error: 'Das Programm hat zu lange gebraucht (Endlosschleife?) und wurde gestoppt.', via: r.via });
      } else if (mode === 'test') {
        const pr = parseResults(r.stdout, p.tests);
        setResults(pr.results);
        setOut({ text: pr.output, error: r.stderr.trim() ? mapErrors(r.stderr, offset) : undefined, via: r.via });
        const failed = pr.results.filter((x) => !x.ok).map((x) => `Test ${x.n}: erwartet ${p.tests[x.n - 1]?.expected ?? '?'}, bekommen ${x.got ?? x.error ?? '–'}`);
        host.progress(i, { tries: prog.tries + 1, ...(pr.results.every((x) => x.ok) ? { solved: true } : { last: `${code}\n\n${failed.join('\n')}` }) });
      } else {
        setOut({ text: r.stdout, error: r.stderr.trim() ? mapErrors(r.stderr, offset) : undefined, via: r.via });
      }
    } catch (e) {
      setOut({ text: '', error: (e as Error).message });
    } finally {
      setRunning('');
    }
  };
  const go = (mode: 'run' | 'test') => {
    if (java === null && !onlineOk) {
      setAskOnline(mode);
      return;
    }
    void exec(mode, java === null);
  };
  const passed = results?.filter((r) => r.ok).length ?? 0;
  const codeVerdictOk = results ? passed === results.length : prog.solved ? true : null;

  return (
    <div className="practice-task">
      <h3>{p.title}</h3>
      <CardContent text={p.task} className="practice-problem" />
      {java === null && <JavaSetup compact onReady={(v) => (setJava(v), setAskOnline(null))} />}
      <CodeEditor value={code} onChange={setCode} label={`Code für ${p.title}`} />
      <div className="row-gap">
        <button type="button" className="btn primary" onClick={() => go('test')} disabled={!!running}>
          <IconCheck size={15} /> {running === 'test' ? 'Wird getestet …' : `Testen (${p.tests.length})`}
        </button>
        <button type="button" className="btn outline" onClick={() => go('run')} disabled={!!running}>
          <IconPlay size={14} /> {running === 'run' ? 'Läuft …' : 'Ausführen'}
        </button>
        <button type="button" className="btn ghost sm" onClick={() => setCode(p.starter)} disabled={!!running}>
          Zurücksetzen
        </button>
        <span className="muted small">{java ? `Java ${java} auf diesem PC` : java === null ? (onlineOk ? 'läuft online (wandbox.org)' : 'kein Java auf diesem Gerät') : ''}</span>
      </div>
      {askOnline && (
        <div className="practice-consent">
          <p>
            <b>Code online ausführen?</b> Auf diesem Gerät gibt es kein Java. Merkora kann deinen Code an den kostenlosen Dienst <b>wandbox.org</b> schicken und
            dort ausführen – nur den Code, keine Lerndaten. Schneller geht es mit Java direkt in Merkora (Knopf oben, nur am PC).
          </p>
          <div className="row-gap">
            <button type="button" className="btn primary sm" onClick={() => (setSettings({ onlineCodeOk: true }), setAskOnline(null), void exec(askOnline, true))}>
              Erlauben und ausführen
            </button>
            <button type="button" className="btn ghost sm" onClick={() => setAskOnline(null)}>
              Abbrechen
            </button>
          </div>
        </div>
      )}
      {results && (
        <ul className="test-list">
          {results.map((r, k) => (
            <li key={k} className={r.ok ? 'ok' : 'bad'}>
              {r.ok ? <IconCheck size={14} /> : <IconClose size={14} />}
              <code>{p.tests[k].call}</code>
              {r.ok ? (
                <span className="muted"> = {p.tests[k].expected}</span>
              ) : r.got !== undefined ? (
                <span>
                  {' '}
                  erwartet <code>{p.tests[k].expected}</code>, erhalten <code>{r.got}</code>
                </span>
              ) : (
                <span> {r.error}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      <Verdict
        ok={codeVerdictOk}
        ctx={ctx}
        text={
          results
            ? passed === results.length
              ? 'Alle Tests bestanden!'
              : `${passed} von ${results.length} Tests bestanden.`
            : undefined
        }
      />
      {out && (out.text || out.error) && (
        <div className="code-output">
          {out.text && <pre>{out.text}</pre>}
          {out.error && <pre className="err">{out.error}</pre>}
          {out.via === 'online' && <small className="muted">ausgeführt bei wandbox.org</small>}
        </div>
      )}
      <Hints hints={p.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
      <TaskFooter
        ctx={ctx}
        canShow={prog.tries >= 2 || !!prog.solved}
        solution={p.solution ? <pre className="code" dangerouslySetInnerHTML={{ __html: esc(p.solution) }} /> : undefined}
        card={() => [`<b>${esc(p.title)}</b><br>${esc(p.task)}`, `<pre class="code"><code>${esc(p.solution || code)}</code></pre>`, true]}
      />
    </div>
  );
}
