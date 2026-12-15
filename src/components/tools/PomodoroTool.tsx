import { useEffect, useRef, useState, type ReactNode } from 'react';
import { fmtClock, pomodoro, usePomodoro, usePomodoroMeta } from '../../lib/pomodoro';
import { useT } from '../../lib/i18n';
import { MIN, remaining } from '../../lib/pomodoroRule';
import { toggleTodo, useStore } from '../../lib/store';
import { IconCheck, IconHeadphones, IconMore, IconPause, IconPlay, IconRefresh, IconSkip, IconSpeaker, IconSpeakerOff } from '../Icons';
import { BreathingTool } from './BreathingTool';
import type { Todo } from '../../lib/todos';

const NO_TODOS: Todo[] = [];

const PRESETS = [
  { label: '15 / 3', work: 15, brk: 3 },
  { label: '25 / 5', work: 25, brk: 5 },
  { label: '50 / 10', work: 50, brk: 10 },
  { label: '90 / 20', work: 90, brk: 20 },
];

const BREAK_TIPS = [
  'Blick für 20 Sekunden aus dem Fenster in die Ferne – entspannt die Augen.',
  'Kurz aufstehen, Schultern kreisen lassen und ein großes Glas Wasser trinken.',
  'Kein Handy-Scrollen – dein Gehirn festigt gerade still das Gelernte.',
  '3 tiefe Atemzüge bis in den Bauch – bringt sofort neue Energie.',
];

/**
 * Pomodoro Timer: 2-column Focus Cockpit in Merkora Tools and lean compact view in the floating popup window.
 */
export function PomodoroTool({
  compact = false,
  home = false,
  skip = true,
  popupActions,
}: {
  compact?: boolean;
  home?: boolean;
  skip?: boolean;
  popupActions?: ReactNode;
}) {
  const { l, t } = useT();
  const p = usePomodoro();
  const meta = usePomodoroMeta();
  // select the array itself – a fresh `[]` from the selector would re-render endlessly (React error 185)
  const todos = useStore((s) => s.data.todos) ?? NO_TODOS;
  const openTodos = todos.filter((t) => !t.doneAt);
  const activeTodo = meta.activeTodoId ? todos.find((t) => t.id === meta.activeTodoId) : undefined;

  const [editDur, setEditDur] = useState(false);
  // compact (pop-up window): only ring and buttons; tasks and durations folded away
  const [more, setMore] = useState(false);
  const [showBreath, setShowBreath] = useState(false);
  const showExtras = !compact || more;
  const [workIn, setWorkIn] = useState(String(meta.workMin));
  const [brkIn, setBrkIn] = useState(String(meta.breakMin));
  const [longIn, setLongIn] = useState(String(meta.longBreakMin));
  const [goalIn, setGoalIn] = useState(String(meta.goal));
  const [rippleKey, setRippleKey] = useState(0);
  const prevStateRef = useRef<{ running: boolean; phase: string; rounds: number }>({
    running: p.running,
    phase: p.phase,
    rounds: p.rounds,
  });
  const [roundBurst, setRoundBurst] = useState(false);

  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = { running: p.running, phase: p.phase, rounds: p.rounds };
    if ((!prev.running && p.running) || prev.phase !== p.phase) {
      setRippleKey((k) => k + 1);
    }
    if (p.rounds > prev.rounds) {
      setRoundBurst(true);
      const id = window.setTimeout(() => setRoundBurst(false), 900);
      return () => window.clearTimeout(id);
    }
  }, [p.running, p.phase, p.rounds]);

  const left = remaining(p, Date.now());
  const breakDur = p.longBreak ? meta.longBreakMin : meta.breakMin;
  const totalMs = (p.phase === 'work' ? meta.workMin : breakDur) * MIN;
  const pct = totalMs > 0 ? Math.max(0, Math.min(1, 1 - left / totalMs)) : 0;

  const size = compact ? 112 : home ? 148 : 216;
  const r = (size - 16) / 2;
  const c = 2 * Math.PI * r;

  const applyCustom = () => {
    const w = Number(workIn);
    const b = Number(brkIn);
    const lb = Number(longIn);
    const g = Number(goalIn);
    if (w >= 1 && b >= 1) pomodoro.setDurations(w, b, lb >= b ? lb : undefined);
    if (g >= 1) pomodoro.setGoal(g);
    setEditDur(false);
  };

  const goalPct = Math.min(100, Math.round((p.rounds / Math.max(1, meta.goal)) * 100));
  const breakTip = BREAK_TIPS[p.rounds % BREAK_TIPS.length];

  const ringBlock = (
    <div className={`pomo-ring-wrap${p.running ? ' is-running' : ''}`}>
      {rippleKey > 0 && <span key={rippleKey} className="pomo-ring-ripple" aria-hidden="true" />}
      <svg className="pomo-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="pomo-ring-bg" cx={size / 2} cy={size / 2} r={r} strokeWidth={compact ? 6 : home ? 8 : 9} fill="none" />
        <circle
          className="pomo-ring-fg"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={compact ? 6 : home ? 8 : 9}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="pomo-ring-center">
        <b className="pomo-big-clock">{fmtClock(left)}</b>
        <small className="muted">
          {p.phase === 'work' ? t('dash.focus') : p.longBreak ? l('Lange Pause', 'Long break', 'Longue pause') : l('Kurze Pause', 'Short break', 'Courte pause')}
          {p.rounds > 0 ? ` · ${p.rounds}×` : ''}
        </small>
      </div>
    </div>
  );

  const controlsBlock = (
    <div className="pomo-controls">
      {p.running ? (
        <button type="button" className="btn primary" onClick={pomodoro.pause} aria-label={l('Pausieren', 'Pause', 'Pause')} title={l('Pausieren', 'Pause', 'Pause')}>
          <IconPause size={15} />
          {compact ? '' : ` ${l('Pausieren', 'Pause', 'Pause')}`}
        </button>
      ) : (
        <button type="button" className="btn primary" onClick={pomodoro.start} aria-label={t('act.start')} title={t('act.start')}>
          <IconPlay size={14} />
          {compact ? '' : ` ${t('act.start')}`}
        </button>
      )}
      {compact && skip && (
        <button
          type="button"
          className="btn ghost"
          aria-label={p.phase === 'work' ? l('Zur Pause wechseln', 'Switch to break', 'Passer en pause') : l('Zur Lernzeit wechseln', 'Switch to focus', 'Passer en focus')}
          title={p.phase === 'work' ? l('Pause', 'Break', 'Pause') : l('Lernzeit', 'Focus', 'Focus')}
          onClick={() => pomodoro.setPhase(p.phase === 'work' ? 'break' : 'work')}
        >
          <IconSkip size={15} />
        </button>
      )}
      <button type="button" className="btn ghost" aria-label={l('Zurücksetzen', 'Reset', 'Réinitialiser')} title={l('Zurücksetzen', 'Reset', 'Réinitialiser')} onClick={pomodoro.reset}>
        <IconRefresh size={15} />
      </button>
      <button
        type="button"
        className={`btn ghost pomo-sound ${meta.soundOn ? 'on' : 'off'}`}
        aria-pressed={meta.soundOn}
        aria-label={meta.soundOn ? l('Ton am Ende ist an – ausschalten', 'Sound on – turn off', 'Son activé') : l('Ton am Ende ist aus – einschalten', 'Sound off – turn on', 'Son désactivé')}
        title={meta.soundOn ? l('Ton am Ende: an', 'Sound on', 'Son activé') : l('Ton am Ende: aus', 'Sound off', 'Son désactivé')}
        onClick={() => pomodoro.setSound(!meta.soundOn)}
      >
        {meta.soundOn ? <IconSpeaker size={15} /> : <IconSpeakerOff size={15} />}
        {!compact && (meta.soundOn ? ` ${l('Ton an', 'Sound on', 'Son on')}` : ` ${l('Ton aus', 'Sound off', 'Son off')}`)}
      </button>
      {compact && (
        <button
          type="button"
          className={more ? 'btn ghost on' : 'btn ghost'}
          aria-expanded={more}
          aria-label="Mehr"
          title="Aufgabe und Dauer"
          onClick={() => setMore((v) => !v)}
        >
          <IconMore size={15} />
        </button>
      )}
    </div>
  );

  const taskSection =
    activeTodo && !activeTodo.doneAt ? (
      <div className="pomo-active-task">
        <button
          type="button"
          className="todo-check"
          aria-label="Aufgabe erledigt"
          title="Als erledigt abhaken"
          onClick={() => {
            toggleTodo(activeTodo.id);
            pomodoro.setActiveTodo(null);
          }}
        >
          <IconCheck size={12} />
        </button>
        <div className="pomo-active-task-info">
          <small className="muted">Aktive Aufgabe</small>
          <b>{activeTodo.text}</b>
        </div>
        <button type="button" className="icon-btn sm" aria-label="Aufgabe lösen" onClick={() => pomodoro.setActiveTodo(null)}>
          ×
        </button>
      </div>
    ) : (
      openTodos.length > 0 && (
        <div className="pomo-task-pick">
          <select
            className="input"
            aria-label="Aufgabe für diese Runde wählen"
            value=""
            onChange={(e) => {
              const t = openTodos.find((x) => x.id === e.target.value);
              if (t) pomodoro.startForTodo(t.id, t.minutes);
            }}
          >
            <option value="">{l('Aufgabe für diese Runde wählen …', 'Pick a to-do for this round …', 'Choisir une tâche …')}</option>
            {openTodos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.text}
                {t.minutes ? ` (${t.minutes} Min.)` : ''}
              </option>
            ))}
          </select>
        </div>
      )
    );

  const presetsSection = (
    <>
      <div className="pomo-presets">
        {PRESETS.map((pr) => (
          <button
            key={pr.label}
            type="button"
            className={`chip ${meta.workMin === pr.work && meta.breakMin === pr.brk ? 'active' : ''}`}
            onClick={() => pomodoro.setDurations(pr.work, pr.brk)}
          >
            {pr.label}
          </button>
        ))}
        <button
          type="button"
          className={`chip ${editDur ? 'active' : ''}`}
          onClick={() => {
            setWorkIn(String(meta.workMin));
            setBrkIn(String(meta.breakMin));
            setLongIn(String(meta.longBreakMin));
            setGoalIn(String(meta.goal));
            setEditDur((v) => !v);
          }}
        >
          Eigene
        </button>
      </div>

      <div className="pomo-toggles">
        <button
          type="button"
          className={`chip ${meta.autoSound ? 'on' : ''}`}
          aria-pressed={meta.autoSound}
          title="Startet Hintergrundklänge automatisch in der Fokus-Phase und pausiert sie in der Pause"
          onClick={() => pomodoro.setAutoSound(!meta.autoSound)}
        >
          <IconHeadphones size={12} /> Klänge koppeln {meta.autoSound ? 'an' : 'aus'}
        </button>
        <button
          type="button"
          className={`chip ${meta.autoStart ? 'on' : ''}`}
          aria-pressed={meta.autoStart}
          title="Startet nach Ende der Pause automatisch die nächste Lernrunde"
          onClick={() => pomodoro.setAutoStart(!meta.autoStart)}
        >
          Auto-Start {meta.autoStart ? 'an' : 'aus'}
        </button>
      </div>

      {editDur && (
        <div className="pomo-custom">
          <label>
            <span>Lernen</span>
            <input type="number" min={1} max={180} className="input" value={workIn} onChange={(e) => setWorkIn(e.target.value)} />
          </label>
          <label>
            <span>Pause</span>
            <input type="number" min={1} max={60} className="input" value={brkIn} onChange={(e) => setBrkIn(e.target.value)} />
          </label>
          <label>
            <span>Lange Pause (4×)</span>
            <input type="number" min={1} max={60} className="input" value={longIn} onChange={(e) => setLongIn(e.target.value)} />
          </label>
          <label>
            <span>Tagesziel</span>
            <input type="number" min={1} max={16} className="input" value={goalIn} onChange={(e) => setGoalIn(e.target.value)} />
          </label>
          <button type="button" className="btn primary sm" onClick={applyCustom}>
            Übernehmen
          </button>
        </div>
      )}
    </>
  );

  if (home) {
    return (
      <div className={`pomo-tool ${p.phase} ${p.running ? 'running' : ''} home`}>
        {ringBlock}

        <div className="pomo-controls">
          {p.running ? (
            <button type="button" className="btn primary" onClick={pomodoro.pause} aria-label={l('Pausieren', 'Pause', 'Pause')} title={l('Pausieren', 'Pause', 'Pause')}>
              <IconPause size={15} /> {l('Pausieren', 'Pause', 'Pause')}
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={pomodoro.start} aria-label={t('act.start')} title={t('act.start')}>
              <IconPlay size={14} /> {t('act.start')}
            </button>
          )}
          <button
            type="button"
            className="btn ghost"
            aria-label={p.phase === 'work' ? l('Zur Pause wechseln', 'Switch to break', 'Passer en pause') : l('Zur Lernzeit wechseln', 'Switch to focus', 'Passer en focus')}
            title={p.phase === 'work' ? l('Pause', 'Break', 'Pause') : l('Lernzeit', 'Focus', 'Focus')}
            onClick={() => pomodoro.setPhase(p.phase === 'work' ? 'break' : 'work')}
          >
            <IconSkip size={15} />
          </button>
          <button type="button" className="btn ghost" aria-label={l('Zurücksetzen', 'Reset', 'Réinitialiser')} title={l('Zurücksetzen', 'Reset', 'Réinitialiser')} onClick={pomodoro.reset}>
            <IconRefresh size={15} />
          </button>
          <button
            type="button"
            className={`btn ghost pomo-sound ${meta.soundOn ? 'on' : 'off'}`}
            aria-pressed={meta.soundOn}
            aria-label={meta.soundOn ? l('Ton am Ende ist an – ausschalten', 'Sound on – turn off', 'Son activé') : l('Ton am Ende ist aus – einschalten', 'Sound off – turn on', 'Son désactivé')}
            title={meta.soundOn ? l('Ton am Ende: an', 'Sound on', 'Son activé') : l('Ton am Ende: aus', 'Sound off', 'Son désactivé')}
            onClick={() => pomodoro.setSound(!meta.soundOn)}
          >
            {meta.soundOn ? <IconSpeaker size={15} /> : <IconSpeakerOff size={15} />}
          </button>
        </div>

        <div className="pomo-presets" aria-label={l('Dauer-Vorgaben', 'Duration presets', 'Durées')}>
          {PRESETS.map((pr) => (
            <button
              key={pr.label}
              type="button"
              className={`chip ${meta.workMin === pr.work && meta.breakMin === pr.brk ? 'active' : ''}`}
              onClick={() => pomodoro.setDurations(pr.work, pr.brk)}
            >
              {pr.label}
            </button>
          ))}
        </div>

        <div className="pomo-home-foot">
          {activeTodo && !activeTodo.doneAt ? (
            <div className="pomo-active-task">
              <button
                type="button"
                className="todo-check"
                aria-label={l('Aufgabe erledigt', 'Mark done', 'Terminer')}
                title={l('Als erledigt abhaken', 'Mark as done', 'Marquer comme fait')}
                onClick={() => {
                  toggleTodo(activeTodo.id);
                  pomodoro.setActiveTodo(null);
                }}
              >
                <IconCheck size={12} />
              </button>
              <div className="pomo-active-task-info">
                <small className="muted">{l('Aktive Aufgabe', 'Active task', 'Tâche active')}</small>
                <b>{activeTodo.text}</b>
              </div>
              <button type="button" className="icon-btn sm" aria-label={l('Aufgabe lösen', 'Detach task', 'Détacher')} onClick={() => pomodoro.setActiveTodo(null)}>
                ×
              </button>
            </div>
          ) : (
            <div className="pomo-home-status">
              <div className="pomo-home-goal" title={l(`Tagesziel: ${p.rounds} von ${meta.goal} Runden`, `Daily goal: ${p.rounds} of ${meta.goal} rounds`, `Objectif : ${p.rounds} / ${meta.goal}`)}>
                <span className="pomo-home-goal-txt">
                  <b>{p.rounds} / {meta.goal}</b> {l('Runden', 'rounds', 'sessions')}
                </span>
                <span className={`pomo-goal-bar${roundBurst ? ' sheen' : ''}`} aria-hidden="true">
                  <i style={{ width: `${goalPct}%` }} />
                </span>
              </div>
              <button
                type="button"
                className={`chip sm${meta.autoSound ? ' on' : ''}`}
                aria-pressed={meta.autoSound}
                title={l('Startet Lern-Klänge automatisch in der Fokus-Phase', 'Automatically start study sounds during focus', 'Lancer les sons en phase focus')}
                onClick={() => pomodoro.setAutoSound(!meta.autoSound)}
              >
                <IconHeadphones size={12} /> {l('Klänge', 'Sounds', 'Sons')}
              </button>
            </div>
          )}
          {p.phase === 'break' && (
            <div className="pomo-mini-break">
              <button
                type="button"
                className={`chip sm${showBreath ? ' on' : ''}`}
                onClick={() => setShowBreath((v) => !v)}
              >
                {showBreath ? l('Atemübung schließen', 'Hide breathing', 'Fermer') : l('Atem-Reset', 'Breathing reset', 'Respiration')}
              </button>
              {showBreath && <BreathingTool compact />}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className={`pomo-tool ${p.phase} ${p.running ? 'running' : ''} compact${popupActions ? ' chromeless-card' : ''}`}>
        {popupActions && <div className="pomo-pop-actions">{popupActions}</div>}
        {ringBlock}
        {controlsBlock}
        {p.phase === 'break' && (
          <div className="pomo-mini-break">
            <button
              type="button"
              className={`chip sm${showBreath ? ' on' : ''}`}
              onClick={() => setShowBreath((v) => !v)}
            >
              {showBreath ? l('Atemübung schließen', 'Hide breathing', 'Fermer') : l('Atem-Reset', 'Breathing reset', 'Respiration')}
            </button>
            {showBreath && <BreathingTool compact />}
          </div>
        )}
        {showExtras && taskSection}
        {showExtras && presetsSection}
      </div>
    );
  }

  return (
    <div className={`pomo-tool pomo-studio ${p.phase} ${p.running ? 'running' : ''}`}>
      <div className="pomo-stage-col">
        <div className="pomo-phase-tabs" role="tablist" aria-label="Pomodoro-Phase">
          <button
            type="button"
            role="tab"
            aria-selected={p.phase === 'work'}
            className={p.phase === 'work' ? 'on' : ''}
            onClick={() => pomodoro.setPhase('work')}
          >
            Lernzeit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={p.phase === 'break'}
            className={p.phase === 'break' ? 'on' : ''}
            onClick={() => pomodoro.setPhase('break')}
          >
            {p.longBreak ? 'Lange Pause' : 'Pause'}
          </button>
        </div>

        {ringBlock}
        {controlsBlock}

        {p.phase === 'break' && (
          <div className="pomo-break-tip">
            <div className="pomo-break-tip-head">
              <small>
                <b>Pausen-Impuls:</b> {breakTip}
              </small>
              <button type="button" className={'chip' + (showBreath ? ' on' : '')} onClick={() => setShowBreath((v) => !v)}>
                {showBreath ? 'Atemübung ausblenden' : '60-Sek.-Atemübung'}
              </button>
            </div>
            {showBreath && <BreathingTool compact />}
          </div>
        )}
      </div>

      <div className="pomo-side-col">
        <div className="pomo-card" title={`Tagesziel: ${meta.goal} Fokus-Runden (jede 4. Runde löst eine lange Pause aus)`}>
          <div className="pomo-card-kicker">Tagesziel heute</div>
          <div className="pomo-goal">
            <div className="pomo-goal-head">
              <small className="muted">Abgeschlossene Fokusrunden</small>
              <small>
                <b>
                  {p.rounds} / {meta.goal}
                </b>{' '}
                {p.rounds >= meta.goal ? '· Erreicht!' : 'Runden'}
              </small>
            </div>
            <div className="pomo-goal-bar" aria-hidden="true">
              <i style={{ width: `${goalPct}%` }} />
            </div>
          </div>
        </div>

        <div className="pomo-card">
          <div className="pomo-card-kicker">Fokus-Aufgabe</div>
          {taskSection || <p className="muted small" style={{ margin: 0 }}>Keine offenen To-dos – starte einfach direkt eine Fokusrunde.</p>}
        </div>

        <div className="pomo-card">
          <div className="pomo-card-kicker">Rhythmus &amp; Automatik</div>
          {presetsSection}
        </div>
      </div>
    </div>
  );
}
