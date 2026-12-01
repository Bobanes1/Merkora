import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { mixLabel, pauseAll, playMix, PRESETS, resumeAll, useAmbient } from '../../lib/ambient';
import { fmtClock, pomodoro, usePomodoro, usePomodoroMeta } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import { toggleTodo, useStore } from '../../lib/store';
import { IconCheck, IconClose, IconHeadphones, IconPause, IconPlay, IconRefresh } from '../Icons';

type SceneId = 'library' | 'rain' | 'fire' | 'stars';

const SCENES: { id: SceneId; label: string }[] = [
  { id: 'library', label: 'Nacht-Bibliothek' },
  { id: 'rain', label: 'Regen am Fenster' },
  { id: 'fire', label: 'Kaminfeuer' },
  { id: 'stars', label: 'Sternenhimmel' },
];

/**
 * Fullscreen distraction-free Deep-Focus Room:
 * combines calm ambient scene, giant Pomodoro timer, active task check-off, and sound mix controls (ideal for 2nd monitor / book study).
 */
export function FocusRoomOverlay({ onClose }: { onClose: () => void }) {
  const [scene, setScene] = useState<SceneId>('library');
  const [nowClock, setNowClock] = useState(() => new Date());

  const p = usePomodoro();
  const meta = usePomodoroMeta();
  const amb = useAmbient();
  const todos = useStore((s) => s.data.todos ?? []);
  const activeTodo = meta.activeTodoId ? todos.find((t) => t.id === meta.activeTodoId && !t.doneAt) : todos.find((t) => !t.doneAt);
  const soundCount = Object.keys(amb.playing).length;

  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 15_000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const left = remaining(p, Date.now());

  return createPortal(
    <div className={`focus-room scene-${scene}`} role="dialog" aria-label="Deep-Focus-Raum">
      <div className="focus-room-bg" aria-hidden="true" />

      <header className="focus-room-top">
        <div className="focus-room-scenes" role="tablist" aria-label="Atmosphäre">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={scene === s.id}
              className={scene === s.id ? 'on' : ''}
              onClick={() => setScene(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="focus-room-right">
          <span className="focus-room-now">
            {nowClock.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <button type="button" className="focus-room-close" onClick={onClose} aria-label="Fokus-Raum schließen">
            <IconClose size={16} /> Schließen
          </button>
        </div>
      </header>

      <main className="focus-room-center">
        <span className="focus-room-phase">
          {p.phase === 'work' ? 'Fokusphase' : p.longBreak ? 'Lange Pause' : 'Kurze Pause'} · Runde {p.rounds + 1} / {meta.goal}
        </span>
        <div className="focus-room-clock">{fmtClock(left)}</div>

        <div className="focus-room-controls">
          <button
            type="button"
            className="btn primary"
            onClick={() => (p.running ? pomodoro.pause() : pomodoro.start())}
          >
            {p.running ? <IconPause size={16} /> : <IconPlay size={16} />} {p.running ? 'Pausieren' : 'Fokus starten'}
          </button>
          <button type="button" className="focus-room-ghost" onClick={pomodoro.reset} title="Zurücksetzen" aria-label="Zurücksetzen">
            <IconRefresh size={16} />
          </button>
        </div>

        {activeTodo && (
          <div className="focus-room-task">
            <button
              type="button"
              className="focus-room-check"
              aria-label={`„${activeTodo.text}“ abhaken`}
              onClick={() => {
                toggleTodo(activeTodo.id);
                if (meta.activeTodoId === activeTodo.id) pomodoro.setActiveTodo(null);
              }}
            >
              <IconCheck size={13} />
            </button>
            <span>{activeTodo.text}</span>
          </div>
        )}
      </main>

      <footer className="focus-room-foot">
        <IconHeadphones size={15} />
        {soundCount > 0 ? (
          <>
            <span>{mixLabel(amb.playing)}</span>
            <button type="button" className="focus-room-pill" onClick={() => (amb.paused ? resumeAll() : pauseAll())}>
              {amb.paused ? <IconPlay size={12} /> : <IconPause size={12} />} {amb.paused ? 'Weiter' : 'Pause'}
            </button>
          </>
        ) : (
          <div className="focus-room-presets">
            {PRESETS.slice(0, 3).map((pr) => (
              <button key={pr.name} type="button" className="focus-room-pill" onClick={() => playMix(pr.mix)}>
                <IconPlay size={11} /> {pr.name}
              </button>
            ))}
          </div>
        )}
      </footer>
    </div>,
    document.body,
  );
}
