import { useEffect, useState } from 'react';
import { IconPause, IconPlay, IconRefresh } from '../Icons';

type Pattern = { id: string; name: string; rhythm: string; hint: string; phases: { label: string; sec: number; scale: number }[] };

const PATTERNS: Pattern[] = [
  {
    id: 'box',
    name: 'Box Breathing',
    rhythm: '4 · 4 · 4 · 4 s',
    hint: 'Beruhigt Nervosität vor Prüfungen und bringt den Fokus zurück.',
    phases: [
      { label: 'Einatmen', sec: 4, scale: 1.28 },
      { label: 'Halten', sec: 4, scale: 1.28 },
      { label: 'Ausatmen', sec: 4, scale: 0.78 },
      { label: 'Halten', sec: 4, scale: 0.78 },
    ],
  },
  {
    id: '478',
    name: '4–7–8 Entspannung',
    rhythm: '4 · 7 · 8 s',
    hint: 'Senkt Stress spürbar – perfekt für eine kurze Lernpause.',
    phases: [
      { label: 'Ruhig einatmen', sec: 4, scale: 1.3 },
      { label: 'Sanft halten', sec: 7, scale: 1.3 },
      { label: 'Lang ausatmen', sec: 8, scale: 0.75 },
    ],
  },
  {
    id: '55',
    name: '5–5 Fokus-Takt',
    rhythm: '5 · 5 s',
    hint: 'Gleichmäßiges, ruhiges Atmen für klare Konzentration.',
    phases: [
      { label: 'Einatmen', sec: 5, scale: 1.26 },
      { label: 'Ausatmen', sec: 5, scale: 0.8 },
    ],
  },
];

/** Calm animated breathing & focus reset guide (1–3 min), usable standalone or inside Pomodoro breaks. */
export function BreathingTool({ compact = false }: { compact?: boolean }) {
  const [patId, setPatId] = useState(PATTERNS[0].id);
  const [minutes, setMinutes] = useState(compact ? 1 : 2);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const pat = PATTERNS.find((p) => p.id === patId) ?? PATTERNS[0];
  const totalSec = minutes * 60;
  const cycleSec = pat.phases.reduce((s, p) => s + p.sec, 0);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= totalSec) {
          setRunning(false);
          return totalSec;
        }
        return e + 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, totalSec]);

  let pos = elapsed % cycleSec;
  let phaseIdx = 0;
  let phase = pat.phases[0];
  let leftInPhase = phase.sec;
  for (let i = 0; i < pat.phases.length; i++) {
    const ph = pat.phases[i];
    if (pos < ph.sec) {
      phaseIdx = i;
      phase = ph;
      leftInPhase = ph.sec - pos;
      break;
    }
    pos -= ph.sec;
  }

  const done = elapsed >= totalSec && !running && elapsed > 0;
  const remSec = Math.max(0, totalSec - elapsed);
  const progressPct = totalSec > 0 ? Math.min(100, Math.round((elapsed / totalSec) * 100)) : 0;
  const clock = `${Math.floor(remSec / 60)}:${String(remSec % 60).padStart(2, '0')}`;

  const reset = () => {
    setRunning(false);
    setElapsed(0);
  };

  return (
    <div className={`breath-tool ${compact ? 'compact' : ''}`}>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Atem- &amp; Fokus-Reset</h2>
            <p className="muted small">1–3 Minuten ruhiges Atmen – ideal vor Prüfungen oder in der Pomodoro-Pause.</p>
          </div>
        </div>
      )}

      {!compact && (
        <div className="breath-patterns" role="radiogroup" aria-label="Atem-Muster">
          {PATTERNS.map((p) => {
            const on = p.id === pat.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={'breath-pat-card' + (on ? ' on' : '')}
                onClick={() => (setPatId(p.id), reset())}
              >
                <div className="breath-pat-top">
                  <b>{p.name}</b>
                  <span className="breath-rhythm">{p.rhythm}</span>
                </div>
                <small className="muted">{p.hint}</small>
              </button>
            );
          })}
        </div>
      )}

      <div className="breath-stage">
        <div className={'breath-halo' + (running ? ' on' : '')} aria-hidden="true" />
        <div
          className={'breath-orb' + (running ? ' on' : '')}
          style={{ transform: `scale(${running ? phase.scale : 1})`, transitionDuration: `${running ? phase.sec : 0.6}s` }}
        >
          <b>{done ? 'Geschafft!' : running ? phase.label : 'Bereit'}</b>
          <small>{running ? `${leftInPhase} s` : clock}</small>
        </div>
      </div>

      {!compact && (
        <div className="breath-steps" aria-label="Atemphasen">
          {pat.phases.map((ph, idx) => (
            <span key={idx} className={'breath-step' + (running && idx === phaseIdx ? ' on' : '')}>
              {ph.label} · {ph.sec} s
            </span>
          ))}
        </div>
      )}

      {!compact && (
        <div className="breath-progress" aria-hidden="true">
          <i style={{ width: `${progressPct}%` }} />
        </div>
      )}

      <div className="breath-controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (done) setElapsed(0);
            setRunning((r) => !r);
          }}
        >
          {running ? <IconPause size={14} /> : <IconPlay size={14} />} {running ? 'Pause' : done ? 'Nochmal' : 'Starten'}
        </button>
        <button type="button" className="btn ghost" onClick={reset} aria-label="Zurücksetzen" title="Zurücksetzen">
          <IconRefresh size={14} />
        </button>
        <span className="muted small breath-clock">Restzeit: {clock}</span>
        {!compact && (
          <div className="chips">
            {[1, 2, 3].map((m) => (
              <button key={m} type="button" className={'chip' + (minutes === m ? ' on' : '')} onClick={() => (setMinutes(m), reset())}>
                {m} Min.
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
