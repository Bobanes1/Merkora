import { useEffect, useRef, useState, type ReactNode } from 'react';
import { completeJson } from '../../lib/ai';
import { diagramHtml } from '../../lib/diagram';
import {
  cleanSolve,
  goingWell,
  harderPrompt,
  insertTaskAfter,
  insertTaskLater,
  isSettled,
  mistakePrompt,
  parseHarder,
  parseMistake,
  taskList,
  type PracticeFigure,
  type PracticeSet,
  type ProblemProgress,
  type SkillDepth,
} from '../../lib/practice';
import { pipReactionFor } from '../../lib/practiceFlow';
import { playUi } from '../../lib/uiSound';
import { CardContent } from '../CardContent';
import { IconBulb, IconCheck, IconChevron, IconHelp, IconPlus, IconSparkle, IconStar } from '../Icons';
import { Markdown } from '../Markdown';
import { Mascot } from '../Mascot';
import { BuildFigure } from './Visuals';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** What a set view needs from its owner (a deck or a skill). */
export type SetHost = {
  /** Saves the progress of task i. */
  progress: (i: number, patch: Partial<ProblemProgress>) => void;
  /** Saves a task as a flashcard (front/back, HTML or plain). Returns a short note to show. */
  saveCard: (front: string, back: string, html?: boolean) => string;
  /** Changes the set itself (e.g. stores the simpler explanation, bonus tasks, or tutor chat). */
  updateSet?: (patch: Partial<PracticeSet> | ((cur: PracticeSet) => Partial<PracticeSet>)) => void;
  /** Education level of the person (for simpler explanations & tutor). */
  level?: string;
  /** Parent skill title & depth (optional, for the in-lesson AI tutor). */
  skillTitle?: string;
  depth?: SkillDepth;
};

/** Shared by all task views: progress of this task, saving it, going on. */
export type TaskCtx = {
  set: PracticeSet;
  i: number;
  prog: ProblemProgress;
  host: SetHost;
  onNext: () => void;
  isLast: boolean;
  streak?: number;
  isBoss?: boolean;
  /** True inside BrilliantLessonView where a bottom sticky "Weiter" dock button is already rendered. */
  hasExternalNext?: boolean;
};

/** The pictures of an explanation, drawn by Merkora from the AI's description (light or dark). */
export function Figures({
  figures,
  onSaveCard,
}: {
  figures: NonNullable<PracticeSet['figures']>;
  onSaveCard?: (f: PracticeFigure) => string | void;
}) {
  return (
    <div className="practice-figures">
      {figures.map((f, k) => (
        <BuildFigure
          key={k}
          diagram={f.diagram}
          caption={f.caption}
          narration={f.narration}
          onSaveCard={onSaveCard ? () => onSaveCard(f) : undefined}
        />
      ))}
    </div>
  );
}

/** „Prüfen“ – and once the answer is right, the same button takes you on to the next task. */
export function CheckButton({ ctx, right, onCheck, disabled, busy }: { ctx: TaskCtx; right: boolean; onCheck: () => void; disabled?: boolean; busy?: boolean }) {
  if (right) {
    if (ctx.hasExternalNext) return null;
    return ctx.isLast ? (
      <button type="button" className="btn primary" disabled>
        <IconCheck size={15} /> Gelöst
      </button>
    ) : (
      <button type="button" className="btn primary next-btn" data-primary onClick={ctx.onNext}>
        Weiter <IconChevron size={15} />
      </button>
    );
  }
  return (
    <button type="button" className="btn primary" data-primary onClick={onCheck} disabled={disabled || busy}>
      {busy ? 'Wird geprüft …' : 'Prüfen'}
    </button>
  );
}

export function Hints({ hints, used, onMore }: { hints: string[]; used: number; onMore: () => void }) {
  if (!hints.length) return null;
  return (
    <div className="practice-hints">
      {hints.slice(0, used).map((h, k) => (
        <div key={k} className="practice-hint">
          <b>Hinweis {k + 1}:</b> <CardContent text={h} className="inline" />
        </div>
      ))}
      {used < hints.length && (
        <button type="button" className="btn ghost sm" onClick={onMore}>
          <IconBulb size={15} /> {used ? 'Noch ein Hinweis' : 'Hinweis'} ({used}/{hints.length})
        </button>
      )}
    </div>
  );
}

/** The row under every task: show solution, save as card, next task. */
export function TaskFooter({ ctx, solution, card, canShow, noNext }: { ctx: TaskCtx; solution?: ReactNode; card: () => [string, string, boolean?]; canShow?: boolean; noNext?: boolean }) {
  const [show, setShow] = useState(!!ctx.prog.shown);
  const [note, setNote] = useState('');
  const [why, setWhy] = useState<'' | 'busy' | string>('');
  // „Warum falsch?“: Pip explains the last wrong answer and adds a similar, easier task right after this one
  const canExplain = !ctx.prog.solved && !!ctx.prog.last && !ctx.prog.dunno && !!ctx.host.updateSet;
  const explain = async (dunno = false) => {
    const task = taskList(ctx.set)[ctx.i];
    if (!task || (!dunno && !ctx.prog.last)) return;
    setWhy('busy');
    try {
      const p = mistakePrompt(ctx.set, task, ctx.prog.last ?? '', ctx.host.level, dunno);
      const r = parseMistake(await completeJson(p.system, p.user, p.maxTokens));
      if (!r) throw new Error('Pip konnte gerade keine Erklärung schreiben. Bitte nochmal versuchen.');
      // one update for both, so the explanation is not overwritten by the older progress
      const mark = dunno ? { dunno: true, shown: true, last: '(weiß nicht)' } : {};
      const explainPatch = { ...mark, mistake: r.explain, mistakeFor: dunno ? '(weiß nicht)' : (ctx.prog.last ?? '') };
      // one follow-up per task, placed a little later – none for a follow-up itself (no chains)
      if (r.similar && ctx.host.updateSet && !ctx.prog.extra && !ctx.prog.mistake) {
        const similar = r.similar;
        ctx.host.updateSet((cur) => {
          const next = insertTaskLater(cur, ctx.i, similar);
          next.progress[ctx.i] = { ...next.progress[ctx.i], ...explainPatch };
          return next;
        });
      }
      ctx.host.progress(ctx.i, explainPatch);
      setWhy('');
    } catch (e) {
      setWhy((e as Error).message);
    }
  };
  // it goes very well and nothing harder is left: once per set a bonus task, one level harder
  const [bonus, setBonus] = useState<'' | 'busy' | string>('');
  const curLevel = taskList(ctx.set)[ctx.i]?.level ?? 2;
  const harderLeft = taskList(ctx.set).some((t, k) => !isSettled(ctx.set.progress[k]) && (t.level ?? 0) > curLevel);
  const canBonus = !!ctx.host.updateSet && cleanSolve(ctx.prog) && !ctx.prog.extra && !ctx.set.bonusAsked && goingWell(ctx.set) && !harderLeft;
  const addBonus = async () => {
    const task = taskList(ctx.set)[ctx.i];
    if (!task || !ctx.host.updateSet) return;
    setBonus('busy');
    try {
      const p = harderPrompt(ctx.set, task, ctx.host.level);
      const t = parseHarder(await completeJson(p.system, p.user, p.maxTokens));
      if (!t) throw new Error('Pip konnte gerade keine Bonus-Aufgabe erstellen.');
      ctx.host.updateSet((cur) => {
        const curTask = taskList(cur)[ctx.i] ?? task;
        const next = insertTaskAfter(cur, ctx.i, { ...t, level: Math.min(3, (curTask.level ?? 2) + 1) });
        next.progress[ctx.i + 1] = { ...next.progress[ctx.i + 1], extra: true, bonus: true };
        return { ...next, bonusAsked: true };
      });
      setBonus('');
    } catch (e) {
      setBonus((e as Error).message);
    }
  };
  // „Weiß nicht“: show the solution at once, Pip explains the way and adds a similar, easier task after this one
  const dunno = () => {
    setShow(true);
    ctx.host.progress(ctx.i, { dunno: true, shown: true, last: '(weiß nicht)' });
    if (ctx.host.updateSet) void explain(true);
  };
  return (
    <>
      {ctx.prog.mistake && !ctx.prog.solved && (
        <div className={'mistake-box' + (ctx.prog.dunno ? ' dunno' : '')}>
          <b>{ctx.prog.dunno ? 'So geht’s – Schritt für Schritt' : 'Warum es nicht gepasst hat'}</b>
          <Markdown text={ctx.prog.mistake} />
          {ctx.prog.mistakeFigure && (
            <Figures
              figures={[ctx.prog.mistakeFigure]}
              onSaveCard={(f) => ctx.host.saveCard(`${ctx.set.topic} – Merksatz`, `${f.caption ? `<p>${esc(f.caption)}</p>` : ''}${diagramHtml(f.diagram)}`, true)}
            />
          )}
          {!ctx.prog.extra && <small className="muted">Etwas später wartet eine ähnliche Aufgabe in anderer Form zum Üben.</small>}
        </div>
      )}
      {canBonus && (
        <div className="bonus-offer">
          <span className="grow">
            <b>Läuft super!</b> Lust auf eine Bonus-Aufgabe, eine Stufe schwerer? Sie zählt nicht gegen dich.
          </span>
          <button type="button" className="btn outline sm" onClick={() => void addBonus()} disabled={bonus === 'busy'}>
            <IconStar size={14} /> {bonus === 'busy' ? 'Pip denkt sich etwas aus …' : 'Bonus-Aufgabe'}
          </button>
          <button type="button" className="link-btn small" onClick={() => ctx.host.updateSet?.({ bonusAsked: true })}>
            Nein danke
          </button>
          {bonus && bonus !== 'busy' && <small className="err-msg">{bonus}</small>}
        </div>
      )}
      <div className="task-util-bar">
        {!ctx.prog.solved && !ctx.prog.dunno && !ctx.prog.shown && (
          <button type="button" className="btn ghost sm dunno-btn" onClick={dunno} disabled={why === 'busy'} title="Lösung ansehen – Pip erklärt den Weg und gibt dir eine ähnliche Aufgabe">
            <IconHelp size={14} /> Weiß nicht
          </button>
        )}
        {ctx.prog.dunno && why === 'busy' && <small className="muted">Pip erklärt dir den Lösungsweg …</small>}
        {canExplain && (!ctx.prog.mistake || (ctx.prog.mistakeFor !== undefined && ctx.prog.last !== ctx.prog.mistakeFor)) && (
          <button type="button" className="btn outline sm" onClick={() => void explain()} disabled={why === 'busy'}>
            <IconSparkle size={14} />{' '}
            {why === 'busy' ? 'Pip schaut es sich an …' : ctx.prog.mistake ? 'Neu erklären' : 'Warum falsch?'}
          </button>
        )}
        {why && why !== 'busy' && <small className="err-msg">{why}</small>}
        {solution && (canShow ?? (ctx.prog.tries >= 1 || ctx.prog.solved)) && (
          <button type="button" className="btn ghost sm" onClick={() => (setShow(!show), ctx.host.progress(ctx.i, { shown: true }))}>
            {show ? 'Lösung ausblenden' : 'Lösung zeigen'}
          </button>
        )}
        <button
          type="button"
          className="btn ghost sm"
          disabled={!!note}
          onClick={() => {
            const [f, b, h] = card();
            setNote(ctx.host.saveCard(f, b, h));
          }}
        >
          <IconPlus size={14} /> {note || 'Als Karte speichern'}
        </button>
        {ctx.prog.solved && !ctx.prog.shown && !ctx.prog.dunno && (
          <button
            type="button"
            className={'btn sm ' + (ctx.prog.guessed ? 'soft' : 'ghost')}
            onClick={() => ctx.host.progress(ctx.i, { guessed: !ctx.prog.guessed })}
            title="Als unsicher markieren – kommt beim Fehler-Drill und in der Wiederholung wieder dran"
          >
            {ctx.prog.guessed ? 'Geraten ✓' : 'War geraten'}
          </button>
        )}
        {ctx.prog.solved && !noNext && !ctx.hasExternalNext && (
          <button type="button" className="btn outline sm" data-primary onClick={ctx.onNext}>
            Nächste Aufgabe ›
          </button>
        )}
        {(ctx.prog.dunno || ctx.prog.shown) && !ctx.prog.solved && !ctx.hasExternalNext && (
          <button type="button" className="btn primary sm next-btn" data-primary onClick={ctx.onNext}>
            Weiter <IconChevron size={14} />
          </button>
        )}
      </div>
      {show && solution}
    </>
  );
}

/** Right / wrong feedback sheet after checking: shows Pip reaction, concise explanation, and single next CTA when `ctx` is passed. */
export function Verdict({
  ok,
  text,
  ctx,
  explain,
}: {
  ok: boolean | null;
  text?: string;
  ctx?: TaskCtx;
  explain?: string;
}) {
  // only for a fresh answer – not when an already solved task is opened again
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    if (ok !== null) playUi(ok ? ((ctx?.streak ?? 0) >= 2 ? 'combo' : 'right') : 'wrong');
  }, [ok, ctx?.streak]);
  if (ok === null) return null;
  const reaction = pipReactionFor(ok ? 'right' : 'wrong', ctx?.streak ?? 0, !!ctx?.isBoss, ctx?.prog.tries ?? 1);
  if (ok) {
    return (
      <div className="task-feedback-sheet ok" role="status">
        <Mascot mood={reaction.mood} size={42} />
        <div className="tf-copy min0 grow">
          <div className="tf-title-row">
            <b>{reaction.title}</b>
            {(ctx?.streak ?? 0) >= 2 && <span className="tf-streak-tag">🔥 {ctx!.streak}× Serie</span>}
          </div>
          {text && (
            <p className="tf-sub">
              <CardContent text={text} className="inline" />
            </p>
          )}
          {explain && (
            <div className="tf-explain">
              <CardContent text={explain} />
            </div>
          )}
        </div>
        {ctx && !ctx.isLast && !ctx.hasExternalNext && (
          <button type="button" className="btn primary tf-next" data-primary onClick={ctx.onNext}>
            Weiter <IconChevron size={15} />
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="task-feedback-sheet bad" role="status">
      <Mascot mood={reaction.mood} size={42} />
      <div className="tf-copy min0 grow">
        <b>{reaction.title}</b>
        <p className="tf-sub">{text ? <CardContent text={text} className="inline" /> : reaction.line}</p>
      </div>
    </div>
  );
}
