import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  mixLabel,
  pauseAll,
  playMix,
  PRESETS,
  resumeAll,
  setMasterVolume,
  SOUNDS,
  stopAll,
  toggleSound,
  useAmbient,
  type SoundId,
} from '../../lib/ambient';
import { fmtClock, pomodoro, usePomodoro, usePomodoroMeta } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import { addTodo, toggleTodo, useStore } from '../../lib/store';
import type { Todo } from '../../lib/todos';
import { BreathingTool } from './BreathingTool';
import {
  IconCheck,
  IconChecklist,
  IconClose,
  IconHeadphones,
  IconPause,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconStop,
} from '../Icons';

const NO_TODOS: Todo[] = [];

type SceneId = 'library' | 'rain' | 'fire' | 'stars';

const SCENES: { id: SceneId; label: string; mix: Partial<Record<SoundId, number>>; hint: string }[] = [
  { id: 'library', label: 'Nacht-Bibliothek', mix: { library: 0.65, classical: 0.54 }, hint: 'Lesesaal + Klassik' },
  { id: 'rain', label: 'Regen am Fenster', mix: { rain: 0.72, piano: 0.45 }, hint: 'Regen + Klavier' },
  { id: 'fire', label: 'Kaminfeuer', mix: { fire: 0.74, piano: 0.35 }, hint: 'Kamin + Klavier' },
  { id: 'stars', label: 'Sternenhimmel', mix: { classical: 0.62, pad: 0.36 }, hint: 'Klassik + Ruhige Klänge' },
];

const QUICK_SOUND_IDS: SoundId[] = ['classical', 'lofi', 'piano', 'rain', 'fire', 'library', 'cafe', 'brown', 'pad'];

// Deterministic ambient particle coordinates (no re-randomizing on re-render)
const RAIN_DROPS = Array.from({ length: 20 }, (_, i) => ({
  left: ((i * 37 + 7) % 98) + 1,
  delay: -((i * 0.43) % 4.2),
  dur: 2.2 + (i % 5) * 0.32,
  len: 44 + (i % 4) * 18,
  op: 0.14 + (i % 3) * 0.06,
}));

const FIRE_EMBERS = Array.from({ length: 14 }, (_, i) => ({
  left: ((i * 29 + 11) % 88) + 6,
  delay: -((i * 0.78) % 8.5),
  dur: 6.5 + (i % 4) * 1.4,
  size: 3 + (i % 3) * 1.6,
}));

const LIB_MOTES = Array.from({ length: 16 }, (_, i) => ({
  left: ((i * 41 + 9) % 90) + 5,
  top: ((i * 23 + 12) % 76) + 10,
  delay: -((i * 0.9) % 10),
  dur: 11 + (i % 5) * 2.4,
  size: 2.5 + (i % 3) * 1.2,
}));

const STAR_DOTS = Array.from({ length: 30 }, (_, i) => ({
  left: ((i * 31 + 5) % 94) + 3,
  top: ((i * 19 + 7) % 74) + 5,
  delay: -((i * 0.67) % 7.5),
  dur: 4.5 + (i % 5) * 1.2,
  size: i % 5 === 0 ? 3 : 2,
}));

/**
 * Fullscreen distraction-free Deep-Focus Room 2.0:
 * - Strict body/html scroll-lock (zero stray scrollbar or background scrolling)
 * - Gentle blurred color orb drift + subtle scene-specific ambient visuals & matching sound mixes
 * - Built-in Sound Picker popover (switch presets, toggle sounds, adjust volume)
 * - Collapsible To-do drawer (check off, pin active focus task, quick-add)
 */
export function FocusRoomOverlay({ onClose }: { onClose: () => void }) {
  const [scene, setScene] = useState<SceneId>('library');
  const [nowClock, setNowClock] = useState(() => new Date());
  const [soundOpen, setSoundOpen] = useState(false);
  const [todosOpen, setTodosOpen] = useState(false);
  const [breathOpen, setBreathOpen] = useState(false);
  const [todoDraft, setTodoDraft] = useState('');

  const p = usePomodoro();
  const meta = usePomodoroMeta();
  const amb = useAmbient();
  // select the array itself – a fresh `[]` from the selector would re-render endlessly (React error 185)
  const todos = useStore((s) => s.data.todos) ?? NO_TODOS;
  const openTodos = useMemo(() => todos.filter((t) => !t.doneAt), [todos]);
  const activeTodo = meta.activeTodoId
    ? openTodos.find((t) => t.id === meta.activeTodoId) ?? openTodos[0]
    : openTodos[0];
  const soundCount = Object.keys(amb.playing).length;
  const activeScene = SCENES.find((s) => s.id === scene) ?? SCENES[0];

  // Lock page scroll while Deep-Focus Room is mounted
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevOverscroll = body.style.overscrollBehavior;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevOverscroll;
    };
  }, []);

  useEffect(() => {
    if (p.phase === 'work' && breathOpen) setBreathOpen(false);
  }, [p.phase, breathOpen]);

  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 15_000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (breathOpen) setBreathOpen(false);
        else if (soundOpen) setSoundOpen(false);
        else if (todosOpen) setTodosOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, soundOpen, todosOpen, breathOpen]);

  const selectScene = (next: SceneId) => {
    setScene(next);
    // If audio is already playing (and not paused), seamlessly adapt the soundscape to the chosen scene
    if (soundCount > 0 && !amb.paused) {
      const target = SCENES.find((s) => s.id === next);
      if (target) playMix(target.mix);
    }
  };

  const quickAddTodo = () => {
    const text = todoDraft.trim();
    if (!text) return;
    const created = addTodo({ text });
    if (!meta.activeTodoId) pomodoro.setActiveTodo(created.id);
    setTodoDraft('');
  };

  const left = remaining(p, Date.now());
  const quickSounds = SOUNDS.filter((s) => QUICK_SOUND_IDS.includes(s.id));

  return createPortal(
    <div className={`focus-room scene-${scene}`} role="dialog" aria-modal="true" aria-label="Deep-Focus-Raum">
      {/* Gentle blurred moving color orbs + subtle scene-specific atmosphere */}
      <div className="focus-room-bg" aria-hidden="true">
        <span className="focus-orb orb-a" />
        <span className="focus-orb orb-b" />
        <span className="focus-orb orb-c" />

        {scene === 'rain' && (
          <div className="focus-fx focus-fx-rain">
            {RAIN_DROPS.map((d, idx) => (
              <i
                key={idx}
                style={{
                  left: `${d.left}%`,
                  height: `${d.len}px`,
                  opacity: d.op,
                  animationDelay: `${d.delay}s`,
                  animationDuration: `${d.dur}s`,
                }}
              />
            ))}
          </div>
        )}

        {scene === 'fire' && (
          <div className="focus-fx focus-fx-fire">
            <span className="focus-hearth-glow" />
            {FIRE_EMBERS.map((e, idx) => (
              <i
                key={idx}
                style={{
                  left: `${e.left}%`,
                  width: `${e.size}px`,
                  height: `${e.size}px`,
                  animationDelay: `${e.delay}s`,
                  animationDuration: `${e.dur}s`,
                }}
              />
            ))}
          </div>
        )}

        {scene === 'library' && (
          <div className="focus-fx focus-fx-library">
            <span className="focus-lamp-cone" />
            {LIB_MOTES.map((m, idx) => (
              <i
                key={idx}
                style={{
                  left: `${m.left}%`,
                  top: `${m.top}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  animationDelay: `${m.delay}s`,
                  animationDuration: `${m.dur}s`,
                }}
              />
            ))}
          </div>
        )}

        {scene === 'stars' && (
          <div className="focus-fx focus-fx-stars">
            {STAR_DOTS.map((st, idx) => (
              <i
                key={idx}
                style={{
                  left: `${st.left}%`,
                  top: `${st.top}%`,
                  width: `${st.size}px`,
                  height: `${st.size}px`,
                  animationDelay: `${st.delay}s`,
                  animationDuration: `${st.dur}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <header className="focus-room-top">
        <div className="focus-room-scenes" role="tablist" aria-label="Atmosphäre">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={scene === s.id}
              className={scene === s.id ? 'on' : ''}
              title={`${s.label} (${s.hint})`}
              onClick={() => selectScene(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="focus-room-right">
          <button
            type="button"
            className={`focus-room-btn${todosOpen ? ' on' : ''}`}
            onClick={() => setTodosOpen((o) => !o)}
            aria-expanded={todosOpen}
          >
            <IconChecklist size={15} /> To-dos{openTodos.length > 0 ? ` (${openTodos.length})` : ''}
          </button>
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
          {p.phase === 'break' && (
            <button
              type="button"
              className={`focus-room-btn${breathOpen ? ' on' : ''}`}
              onClick={() => setBreathOpen((v) => !v)}
            >
              {breathOpen ? 'Atemübung ausblenden' : '1 Min. Atem-Reset'}
            </button>
          )}
        </div>

        {p.phase === 'break' && breathOpen && (
          <div className="focus-room-breath">
            <BreathingTool compact />
          </div>
        )}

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

      {/* Collapsible To-do Drawer */}
      {todosOpen && (
        <aside className="focus-room-drawer" aria-label="Aufgaben im Fokus-Raum">
          <div className="focus-drawer-head">
            <b>Offene Aufgaben ({openTodos.length})</b>
            <button type="button" className="focus-drawer-x" onClick={() => setTodosOpen(false)} aria-label="Aufgaben schließen">
              <IconClose size={15} />
            </button>
          </div>

          <form
            className="focus-drawer-add"
            onSubmit={(e) => {
              e.preventDefault();
              quickAddTodo();
            }}
          >
            <input
              value={todoDraft}
              onChange={(e) => setTodoDraft(e.target.value)}
              placeholder="Neue Aufgabe hinzufügen …"
              aria-label="Neue Aufgabe"
            />
            <button type="submit" aria-label="Aufgabe hinzufügen" disabled={!todoDraft.trim()}>
              <IconPlus size={14} />
            </button>
          </form>

          <div className="focus-drawer-list">
            {openTodos.length === 0 ? (
              <p className="focus-drawer-empty">Alle Aufgaben erledigt – genieße den Fokus!</p>
            ) : (
              openTodos.map((t) => {
                const isPinned = activeTodo?.id === t.id;
                return (
                  <div key={t.id} className={`focus-drawer-item${isPinned ? ' on' : ''}`}>
                    <button
                      type="button"
                      className="focus-room-check"
                      aria-label={`„${t.text}“ abhaken`}
                      onClick={() => {
                        toggleTodo(t.id);
                        if (meta.activeTodoId === t.id) pomodoro.setActiveTodo(null);
                      }}
                    >
                      <IconCheck size={12} />
                    </button>
                    <button
                      type="button"
                      className="focus-drawer-label"
                      title="Als Fokus-Aufgabe unter der Uhr anheften"
                      onClick={() => pomodoro.setActiveTodo(t.id)}
                    >
                      <span>{t.text}</span>
                      {isPinned && <small>Aktiver Fokus</small>}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      )}

      {/* Collapsible Sound Picker Popover */}
      {soundOpen && (
        <div className="focus-sound-pop" role="dialog" aria-label="Klänge wechseln">
          <div className="focus-sound-head">
            <b>Klänge &amp; Musik</b>
            <div className="row-gap">
              <button
                type="button"
                className="focus-room-pill"
                onClick={() => playMix(activeScene.mix)}
                title={`Passender Klang zu „${activeScene.label}“`}
              >
                <IconPlay size={11} /> Passend zur Szene
              </button>
              <button type="button" className="focus-drawer-x" onClick={() => setSoundOpen(false)} aria-label="Klang-Menü schließen">
                <IconClose size={14} />
              </button>
            </div>
          </div>

          <div className="focus-sound-sec">
            <small>Fertige Mischungen</small>
            <div className="focus-sound-chips">
              {PRESETS.slice(0, 6).map((pr) => (
                <button key={pr.name} type="button" className="focus-room-pill" onClick={() => playMix(pr.mix)}>
                  <IconPlay size={10} /> {pr.name}
                </button>
              ))}
            </div>
          </div>

          <div className="focus-sound-sec">
            <small>Einzelklänge mischen</small>
            <div className="focus-sound-chips">
              {quickSounds.map((s) => {
                const on = amb.playing[s.id] !== undefined;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`focus-room-pill${on ? ' on' : ''}`}
                    onClick={() => toggleSound(s.id)}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="focus-sound-vol">
            <small>Lautstärke</small>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={amb.master}
              aria-label="Gesamtlautstärke"
              onChange={(e) => setMasterVolume(Number(e.target.value))}
            />
            {soundCount > 0 && (
              <button type="button" className="focus-room-pill" onClick={stopAll} title="Alle Klänge stoppen">
                <IconStop size={11} /> Stopp
              </button>
            )}
          </div>
        </div>
      )}

      <footer className="focus-room-foot">
        <IconHeadphones size={15} />
        {soundCount > 0 ? (
          <>
            <span className="focus-foot-mix">{mixLabel(amb.playing)}</span>
            <button type="button" className="focus-room-pill" onClick={() => (amb.paused ? resumeAll() : pauseAll())}>
              {amb.paused ? <IconPlay size={12} /> : <IconPause size={12} />} {amb.paused ? 'Weiter' : 'Pause'}
            </button>
            <button type="button" className="focus-room-pill" onClick={stopAll} title="Stopp">
              <IconStop size={11} />
            </button>
          </>
        ) : (
          <button
            type="button"
            className="focus-room-pill"
            onClick={() => playMix(activeScene.mix)}
            title={`Startet ${activeScene.hint}`}
          >
            <IconPlay size={11} /> {activeScene.hint}
          </button>
        )}
        <button
          type="button"
          className={`focus-room-pill${soundOpen ? ' on' : ''}`}
          onClick={() => setSoundOpen((o) => !o)}
          aria-expanded={soundOpen}
        >
          Klänge wechseln
        </button>
      </footer>
    </div>,
    document.body,
  );
}
