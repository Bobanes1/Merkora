import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setSettings, useStore } from '../lib/store';
import { Mascot, type Mood } from './Mascot';

type Step = {
  title: string;
  text: string;
  highlights?: string[];
  mood: Mood;
  color: number;
  to?: string;
  go?: string;
};

/** The steps of the short introduction (pure data, so it is easy to change). */
export const TOUR_STEPS: Step[] = [
  {
    title: 'Hallo, ich bin Pip! 🐬',
    text: 'Willkommen in Merkora – deinem ruhigen Lernplatz, der komplett offline auf deinem Gerät läuft. Mit Strg+K springst du überall hin, und diese Tour findest du jederzeit unter Einstellungen › Über die App.',
    highlights: ['100 % Offline', 'Kein Account nötig', 'Strg+K Schnellsuche'],
    mood: 'wave',
    color: 1,
  },
  {
    title: 'Bibliothek & smarte Karten',
    text: 'Ordne dein Wissen in Kurse und Decks: Erstelle Karten mit Lückentext, LaTeX oder Bildverdeckung, importiere Anki- oder Markdown/Obsidian-Notizen – oder erzeuge Decks aus PDF, Folien und Foto-Scan.',
    highlights: ['Anki & Markdown', 'PDF · Folien · Foto-Scan', 'Lückentext & Bildverdeckung'],
    mood: 'think',
    color: 2,
    to: '/library',
    go: 'Zur Bibliothek',
  },
  {
    title: 'Lernen mit FSRS & Prüfungsmodus',
    text: 'Wiederhole klassisch mit FSRS-5, im Lernpfad, im Quiz, beim Zuordnen oder teste dich mit Probeprüfungen & Prüfungs-Bosskampf. Mit Prüfungstermin plant Merkora automatisch dein Tagespensum.',
    highlights: ['FSRS-5 Algorithmus', 'Lernpfad & Probeprüfung', 'Bosskampf & Streak'],
    mood: 'happy',
    color: 5,
  },
  {
    title: 'Skills: Lernen durch Ausprobieren',
    text: 'Starte sofort mit 12 fertigen Offline-Skills (Python, Börse, Physik, Chemie, Biologie, Geschichte, Musik u. v. m.) oder baue deinen eigenen Pfad – mit eingebetteten Laboren, Stufentests & Mini-Projekten.',
    highlights: ['12 Offline-Starter', 'Live-Labore & Code', 'Stufentests & Projekte'],
    mood: 'cheer',
    color: 3,
    to: '/skills',
    go: 'Skills entdecken',
  },
  {
    title: '27 Offline-Tools & 3D-Labore',
    text: 'Entdecke interaktive 3D-Modelle, Drag-&-Drop Netzwerk- & Logik-Labore, Mathe- & Algo-Labore, Rechner mit 2D-Plotter, Periodensystem, Whiteboard 2.0, Diagramm- & Sprachen-Studio.',
    highlights: ['3D-Studio & Netzwerk-Lab', 'Mathe-, Physik- & Chemie-Lab', 'Whiteboard, Diagramme & Sprachen'],
    mood: 'cheer',
    color: 6,
    to: '/tools',
    go: 'Tools öffnen',
  },
  {
    title: 'Hausaufgaben, Noten & Deep Focus',
    text: 'Behalte Hausaufgaben, Stundenplan und Prüfungstermine im Blick, rechne Teilnoten & Schnitte (CH/DE/Punkte) aus und lerne ablenkungsfrei im Deep-Focus-Raum mit Pomodoro-Timer & Offline-Klängen.',
    highlights: ['Hausaufgaben & Noten', 'Stundenplan & Prüfungen', 'Deep-Focus-Raum'],
    mood: 'happy',
    color: 4,
    to: '/homework',
    go: 'Hausaufgaben öffnen',
  },
];

/** Short introduction with Pip after the first start (can be opened again in the settings). */
export function Tour() {
  const show = useStore((s) => s.data.settings.setupDone && !s.data.settings.tourDone);
  const [i, setI] = useState(0);
  const navigate = useNavigate();

  const last = i === TOUR_STEPS.length - 1;
  const done = () => (setSettings({ tourDone: true }), setI(0));

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSettings({ tourDone: true });
        setI(0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setI((prev) => (prev >= TOUR_STEPS.length - 1 ? prev : prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setI((prev) => (prev <= 0 ? 0 : prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show]);

  if (!show) return null;
  const step = TOUR_STEPS[i];

  return (
    <div className="tour-back" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="tour-card" style={{ ['--tc' as string]: `var(--c${step.color})`, ['--tc-soft' as string]: `var(--c${step.color}-soft)` }}>
        <div className="tour-pip">
          <Mascot mood={step.mood} size={96} />
        </div>
        <span className="tour-step-tag">
          Schritt {i + 1} von {TOUR_STEPS.length}
        </span>
        <h2 id="tour-title">{step.title}</h2>
        <p>{step.text}</p>
        {step.highlights && step.highlights.length > 0 && (
          <div className="tour-pills">
            {step.highlights.map((item) => (
              <span key={item} className="tour-pill">
                {item}
              </span>
            ))}
          </div>
        )}
        <div className="tour-dots" aria-label={`Schritt ${i + 1} von ${TOUR_STEPS.length}`}>
          {TOUR_STEPS.map((s, k) => (
            <button key={s.title} type="button" className={k === i ? 'on' : ''} aria-label={`Schritt ${k + 1}`} onClick={() => setI(k)} />
          ))}
        </div>
        <div className="tour-actions">
          <button type="button" className="btn ghost sm" onClick={done}>
            {last ? 'Schließen' : 'Überspringen'}
          </button>
          <span className="grow" />
          {step.to && (
            <button type="button" className="btn outline sm" onClick={() => (done(), navigate(step.to!))}>
              {step.go}
            </button>
          )}
          {i > 0 && (
            <button type="button" className="btn ghost sm" onClick={() => setI(i - 1)}>
              Zurück
            </button>
          )}
          <button type="button" className="btn primary" onClick={() => (last ? done() : setI(i + 1))} autoFocus>
            {last ? 'Los geht’s!' : 'Weiter'}
          </button>
        </div>
      </div>
    </div>
  );
}
