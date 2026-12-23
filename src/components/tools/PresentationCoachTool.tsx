import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { aiReady, complete } from '../../lib/ai';
import { audioExtFor } from '../../lib/deckFiles';
import { useData, type Card } from '../../lib/store';
import { notify } from '../../lib/undo';
import { useVoiceInput } from '../../lib/voiceInput';
import {
  IconArrowDown,
  IconArrowUp,
  IconBulb,
  IconCheck,
  IconChevron,
  IconClock,
  IconDownload,
  IconMic,
  IconNote,
  IconPause,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconSparkle,
  IconStop,
  IconTarget,
  IconTrash,
} from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type PresentationCoachToolProps = {
  courseId?: string;
  deckId?: string;
  compact?: boolean;
};

type CoachMode = 'plan' | 'rehearse' | 'review';

type TalkSection = {
  id: string;
  title: string;
  targetMin: number;
  bullets: string;
  actualSec: number;
};

type ExaminerQuestion = {
  id: string;
  category: string;
  question: string;
  guide: string;
  userAnswer: string;
  confidence?: 'sure' | 'unsure';
};

const STORAGE_KEY = 'merkora.presentationCoach.v1';

export const FILLER_WORDS = [
  'ähm',
  'äh',
  'quasi',
  'halt',
  'sozusagen',
  'eigentlich',
  'irgendwie',
  'like',
  'um',
  'uh',
] as const;

const FILLER_REGEX = new RegExp(`(?<![\\p{L}\\p{N}])(${FILLER_WORDS.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

function mkId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
}

function defaultSections(): TalkSection[] {
  return [
    {
      id: mkId('sec'),
      title: 'Einstieg & Leitfrage',
      targetMin: 2,
      bullets: 'Aufhänger / Relevanz des Themas\nZentrale Forschungs- oder Leitfrage\nKurzer Überblick über die Gliederung',
      actualSec: 0,
    },
    {
      id: mkId('sec'),
      title: 'Hauptteil & Methodik',
      targetMin: 6,
      bullets: 'Kernaussage 1 mit Beispiel / Beleg\nMethodik oder theoretischer Rahmen\nWichtigste Ergebnisse & Einordnung',
      actualSec: 0,
    },
    {
      id: mkId('sec'),
      title: 'Fazit & Ausblick',
      targetMin: 2,
      bullets: 'Klare Antwort auf die Leitfrage\nLimitationen & kritische Reflexion\nTake-Away-Satz & Übergabe an Fragen',
      actualSec: 0,
    },
  ];
}

function loadSavedPlan(): { title: string; sections: TalkSection[] } {
  if (typeof localStorage === 'undefined') return { title: 'Mein Vortrag', sections: defaultSections() };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as {
      title?: string;
      sections?: TalkSection[];
    } | null;
    if (raw && Array.isArray(raw.sections) && raw.sections.length > 0) {
      return {
        title: typeof raw.title === 'string' && raw.title.trim() ? raw.title : 'Mein Vortrag',
        sections: raw.sections.map((s) => ({
          id: s.id || mkId('sec'),
          title: s.title || 'Abschnitt',
          targetMin: Math.max(0.5, Number(s.targetMin) || 2),
          bullets: typeof s.bullets === 'string' ? s.bullets : '',
          actualSec: 0,
        })),
      };
    }
  } catch {
    /* ignore malformed storage */
  }
  return { title: 'Mein Vortrag', sections: defaultSections() };
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function analyzeFillers(text: string, manualCounts: Record<string, number>) {
  const counts: Record<string, number> = {};
  for (const [k, v] of Object.entries(manualCounts)) {
    if (v > 0) counts[k] = v;
  }
  const matches = text.match(FILLER_REGEX) ?? [];
  for (const m of matches) {
    const key = m.toLowerCase();
    counts[key] = (counts[key] ?? 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return { total, counts, sorted };
}

function paceFeedback(wpm: number): { label: string; tone: 'ok' | 'warn' | 'bad' | 'muted' } {
  if (wpm <= 0) return { label: 'Noch kein Text erfasst', tone: 'muted' };
  if (wpm < 100) return { label: 'Etwas langsam (Ziel: 110–145 WPM)', tone: 'warn' };
  if (wpm <= 145) return { label: 'Idealzone (110–145 WPM)', tone: 'ok' };
  if (wpm <= 165) return { label: 'Etwas flott – kurze Pausen einbauen', tone: 'warn' };
  return { label: 'Zu schnell – bewusst verlangsamen', tone: 'bad' };
}

function stripHtmlSimple(s: string): string {
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildOfflineQuestions(
  title: string,
  sections: TalkSection[],
  weakCards: Card[],
): ExaminerQuestion[] {
  const qs: ExaminerQuestion[] = [];
  const mainSec = sections[1] ?? sections[0];
  const conclusionSec = sections[sections.length - 1];

  qs.push({
    id: mkId('qa'),
    category: 'Kernbotschaft',
    question: `Wenn Sie „${title}“ in zwei prägnanten Sätzen zusammenfassen müssten – was ist Ihr zentrales Ergebnis?`,
    guide: 'Klarer roter Faden ohne Fachjargon-Ballast: Problem, zentraler Befund und praktische Bedeutung.',
    userAnswer: '',
  });

  if (mainSec) {
    qs.push({
      id: mkId('qa'),
      category: 'Methodik & Begründung',
      question: `Im Abschnitt „${mainSec.title}“: Warum haben Sie genau diesen Ansatz gewählt, und welche Alternative wäre denkbar gewesen?`,
      guide: 'Stärken des eigenen Ansatzes begründen, mindestens eine Alternative sachlich abwägen.',
      userAnswer: '',
    });
  }

  qs.push({
    id: mkId('qa'),
    category: 'Kritische Reflexion',
    question: `Wo liegen die wichtigsten Grenzen oder Schwachstellen Ihrer Argumentation${conclusionSec ? ` rund um „${conclusionSec.title}“` : ''}?`,
    guide: 'Prüfer schätzen souveräne Selbstkritik: 1–2 konkrete Limitationen nennen und direkt einordnen.',
    userAnswer: '',
  });

  for (const card of weakCards.slice(0, 3)) {
    const front = stripHtmlSimple(card.front);
    const back = stripHtmlSimple(card.back);
    if (!front) continue;
    qs.push({
      id: mkId('qa'),
      category: 'Schwache Lernkarte',
      question: front.endsWith('?') ? front : `Vertiefungsfrage aus Ihrem Deck: Erläutern Sie „${front}“!`,
      guide: back || 'Begriff präzise definieren und mit einem Beispiel aus dem Vortrag verknüpfen.',
      userAnswer: '',
    });
  }

  qs.push({
    id: mkId('qa'),
    category: 'Transfer',
    question: 'Wie würden Sie Ihre Erkenntnisse auf ein neues Praxisbeispiel oder eine Nachbardisziplin übertragen?',
    guide: 'Konkretes Szenario nennen, eine Übertragbarkeits-Bedingung erklären.',
    userAnswer: '',
  });

  return qs;
}

const COACH_CSS = `
.pc-root {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.pc-panel {
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pc-soft {
  background: var(--surface-2);
}
.pc-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.pc-sec-card {
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--surface);
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pc-stage-card {
  border: 1px solid color-mix(in srgb, var(--primary) 35%, var(--line));
  border-radius: var(--r-xl);
  background: var(--surface);
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: var(--shadow-sm);
}
.pc-bullets {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pc-bullet {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 17px;
  line-height: 1.5;
  color: var(--ink);
  padding: 8px 10px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  cursor: pointer;
  transition: opacity 0.14s ease, background 0.14s ease;
}
.pc-bullet.checked {
  opacity: 0.52;
  text-decoration: line-through;
}
.pc-bar-track {
  height: 10px;
  border-radius: var(--r-full);
  background: var(--surface-2);
  overflow: hidden;
}
.pc-bar-fill {
  height: 100%;
  border-radius: var(--r-full);
  background: var(--primary);
  transition: width 0.25s ease, background 0.25s ease;
}
.pc-bar-fill.warn {
  background: #d97706;
}
.pc-bar-fill.over {
  background: var(--danger);
}
.pc-bar-fill.ok {
  background: var(--ok);
}
.pc-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 10px;
}
.pc-kpi {
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pc-kpi-val {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.pc-filler-mark {
  background: var(--warn-soft);
  color: var(--warn-ink);
  border-radius: 4px;
  padding: 0 3px;
  font-weight: 700;
}
.pc-rec-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--danger);
  display: inline-block;
  animation: pcPulse 1.1s infinite ease-in-out;
}
@keyframes pcPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}
.pc-qa-card {
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--surface);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pc-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: var(--r-full);
  background: var(--primary-soft);
  color: var(--primary-ink);
  font-size: 11.5px;
  font-weight: 600;
}
`;

export function PresentationCoachTool({ courseId, deckId, compact = false }: PresentationCoachToolProps) {
  const data = useData();
  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);

  const initialPlan = useMemo(() => loadSavedPlan(), []);
  const [mode, setMode] = useState<CoachMode>('plan');
  const [title, setTitle] = useState(initialPlan.title);
  const [sections, setSections] = useState<TalkSection[]>(initialPlan.sections);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => {
    if (courseId) return courseId;
    if (deckId) return activeDecks.find((d) => d.id === deckId)?.courseId ?? activeCourses[0]?.id ?? '';
    return activeCourses[0]?.id ?? '';
  });
  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => deckId ?? '');
  const [speechLang, setSpeechLang] = useState<'de' | 'en'>('de');
  const [enableAudio, setEnableAudio] = useState(true);
  const [enableStt, setEnableStt] = useState(true);

  // Rehearsal state
  const [secIdx, setSecIdx] = useState(0);
  const [checkedBullets, setCheckedBullets] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState(false);
  const [totalElapsedSec, setTotalElapsedSec] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [manualFillers, setManualFillers] = useState<Record<string, number>>({});
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<{ blob: Blob; mime: string } | null>(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [mediaErr, setMediaErr] = useState('');

  // Q&A state
  const [questions, setQuestions] = useState<ExaminerQuestion[]>([]);
  const [openGuideId, setOpenGuideId] = useState<string | null>(null);
  const [qaBusy, setQaBusy] = useState(false);
  const [qaErr, setQaErr] = useState('');

  const mrRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const voice = useVoiceInput({
    lang: speechLang,
    continuous: true,
    onFinal: (txt) => setTranscript((prev) => (prev ? `${prev} ${txt}` : txt)),
  });

  // Sync external props
  useEffect(() => {
    if (courseId) setSelectedCourseId(courseId);
  }, [courseId]);
  useEffect(() => {
    if (deckId) setSelectedDeckId(deckId);
  }, [deckId]);

  // Persist outline in localStorage
  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ title, sections }));
    } catch {
      /* ignore */
    }
  }, [title, sections]);

  // Manage audio playback object URL
  useEffect(() => {
    if (!audioBlob) {
      setAudioUrl('');
      return;
    }
    const url = URL.createObjectURL(audioBlob.blob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioBlob]);

  // Cleanup MediaRecorder on unmount
  useEffect(() => {
    return () => {
      try {
        if (mrRef.current && mrRef.current.state !== 'inactive') mrRef.current.stop();
      } catch {
        /* ignore */
      }
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    };
  }, []);

  // Rehearsal timer (total + per section)
  useEffect(() => {
    if (mode !== 'rehearse' || paused) return;
    const id = window.setInterval(() => {
      setTotalElapsedSec((s) => s + 1);
      setSections((prev) =>
        prev.map((sec, i) => (i === secIdx ? { ...sec, actualSec: sec.actualSec + 1 } : sec)),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, paused, secIdx]);

  // Course notes & decks for 1-click import & weak-card Q&A
  const courseNotes = useMemo(
    () => (data.courseNotes ?? []).filter((n) => !selectedCourseId || n.courseId === selectedCourseId),
    [data.courseNotes, selectedCourseId],
  );
  const scopedDecks = useMemo(
    () => activeDecks.filter((d) => !selectedCourseId || d.courseId === selectedCourseId),
    [activeDecks, selectedCourseId],
  );
  const weakCards = useMemo(() => {
    const decksToScan = selectedDeckId
      ? activeDecks.filter((d) => d.id === selectedDeckId)
      : scopedDecks;
    const all = decksToScan.flatMap((d) => d.cards).filter((c) => !c.suspended);
    return [...all]
      .sort((a, b) => {
        const aScore = (a.srs?.lapses ?? 0) * 3 + (a.srs?.reps < 2 ? 2 : 0) - (a.srs?.ease ?? 2.5);
        const bScore = (b.srs?.lapses ?? 0) * 3 + (b.srs?.reps < 2 ? 2 : 0) - (b.srs?.ease ?? 2.5);
        return bScore - aScore;
      })
      .slice(0, 8);
  }, [activeDecks, scopedDecks, selectedDeckId]);

  const totalTargetMin = useMemo(
    () => sections.reduce((sum, s) => sum + Math.max(0.5, Number(s.targetMin) || 0.5), 0),
    [sections],
  );

  // Live speech metrics
  const combinedText = `${transcript} ${voice.interim}`.trim();
  const wordCount = countWords(combinedText);
  const wpm = totalElapsedSec >= 8 && wordCount > 0 ? Math.round((wordCount / totalElapsedSec) * 60) : 0;
  const pace = paceFeedback(wpm);
  const fillerStats = useMemo(() => analyzeFillers(combinedText, manualFillers), [combinedText, manualFillers]);

  const startAudioCapture = async () => {
    setMediaErr('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMediaErr('Audio-Aufnahme ist in diesem Browser nicht verfügbar – Zeit- & Stichwort-Coach läuft trotzdem normal.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) =>
        MediaRecorder.isTypeSupported?.(m),
      );
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        const finalMime = mr.mimeType || mime || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (blob.size > 0) setAudioBlob({ blob, mime: finalMime });
        setRecording(false);
      };
      mrRef.current = mr;
      mr.start(1000);
      setRecording(true);
    } catch (e) {
      setMediaErr(`Mikrofon konnte nicht gestartet werden (${(e as Error).message}). Du kannst ohne Audio weiterüben.`);
    }
  };

  const stopAudioCapture = () => {
    try {
      if (mrRef.current && mrRef.current.state !== 'inactive') mrRef.current.stop();
    } catch {
      /* ignore */
    }
    mrRef.current = null;
    setRecording(false);
  };

  const startRehearsal = async () => {
    if (!sections.length) {
      notify('Bitte lege mindestens einen Abschnitt an.');
      return;
    }
    setSections((prev) => prev.map((s) => ({ ...s, actualSec: 0 })));
    setSecIdx(0);
    setCheckedBullets({});
    setTotalElapsedSec(0);
    setTranscript('');
    setManualFillers({});
    setAudioBlob(null);
    setPaused(false);
    setMediaErr('');
    setMode('rehearse');

    if (enableAudio) void startAudioCapture();
    if (enableStt && voice.supported) voice.start();
  };

  const togglePause = () => {
    setPaused((wasPaused) => {
      const next = !wasPaused;
      if (mrRef.current) {
        try {
          if (next && mrRef.current.state === 'recording') mrRef.current.pause();
          else if (!next && mrRef.current.state === 'paused') mrRef.current.resume();
        } catch {
          /* ignore */
        }
      }
      if (next && voice.listening) voice.stop();
      else if (!next && enableStt && voice.supported && !voice.listening) voice.start();
      return next;
    });
  };

  const finishRehearsal = () => {
    stopAudioCapture();
    if (voice.listening) voice.stop();
    setPaused(false);
    setQuestions(buildOfflineQuestions(title, sections, weakCards));
    setQaErr('');
    setMode('review');
  };

  // 1-Click import from Course Note
  const importFromNote = (noteId: string) => {
    const note = courseNotes.find((n) => n.id === noteId);
    if (!note) return;
    const raw = [note.cues, note.body, note.summary].filter(Boolean).join('\n');
    const blocks = raw.split(/\n(?=##\s+)/).map((b) => b.trim()).filter(Boolean);
    const built: TalkSection[] = blocks.slice(0, 8).map((blk, idx) => {
      const lines = blk.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const heading = lines[0]?.startsWith('#') ? lines[0].replace(/^#+\s*/, '') : idx === 0 ? note.title : `Abschnitt ${idx + 1}`;
      const bodyLines = (lines[0]?.startsWith('#') ? lines.slice(1) : lines)
        .map((l) => l.replace(/^[-*•]\s*/, '').trim())
        .filter(Boolean);
      return {
        id: mkId('sec'),
        title: heading,
        targetMin: Math.max(1, Math.round(10 / Math.max(1, blocks.length))),
        bullets: bodyLines.slice(0, 6).join('\n') || heading,
        actualSec: 0,
      };
    });
    if (built.length) {
      setTitle(note.title);
      setSections(built);
      notify(`${built.length} Abschnitte aus Notiz „${note.title}“ übernommen.`);
    }
  };

  // 1-Click import from Deck Cards
  const importFromDeck = (dId: string) => {
    const deck = activeDecks.find((d) => d.id === dId);
    if (!deck || !deck.cards.length) {
      notify('Dieses Deck enthält noch keine Karten.');
      return;
    }
    const cards = deck.cards.filter((c) => !c.suspended).slice(0, 12);
    const chunkSize = Math.max(2, Math.ceil(cards.length / 3));
    const built: TalkSection[] = [];
    for (let i = 0; i < cards.length; i += chunkSize) {
      const slice = cards.slice(i, i + chunkSize);
      const partNo = built.length + 1;
      built.push({
        id: mkId('sec'),
        title: partNo === 1 ? 'Einstieg & Grundlagen' : partNo === 2 ? 'Vertiefung & Kernkonzepte' : `Teil ${partNo} & Fazit`,
        targetMin: partNo === 2 ? 5 : 2.5,
        bullets: slice.map((c) => stripHtmlSimple(c.front).slice(0, 110)).join('\n'),
        actualSec: 0,
      });
    }
    setTitle(deck.name);
    setSelectedDeckId(deck.id);
    setSections(built);
    notify(`Stichpunkte aus ${cards.length} Karten von „${deck.name}“ erstellt.`);
  };

  // Optional AI Examiner Questions via Merkora's complete()
  const generateAiQuestions = async () => {
    setQaErr('');
    if (!aiReady()) {
      setQuestions(buildOfflineQuestions(title, sections, weakCards));
      notify('Offline-Kolloquiumsfragen aktualisiert (kein KI-Schlüssel eingerichtet).');
      return;
    }
    setQaBusy(true);
    try {
      const outline = sections
        .map((s) => `## ${s.title} (${s.targetMin} Min)\n${s.bullets}`)
        .join('\n\n');
      const weakSummary = weakCards
        .slice(0, 5)
        .map((c) => `- ${stripHtmlSimple(c.front)} -> ${stripHtmlSimple(c.back).slice(0, 120)}`)
        .join('\n');
      const prompt = [
        `Erstelle genau 5 realistische, fachlich präzise Prüfer-Rückfragen für ein mündliches Kolloquium / Referat.`,
        `Titel: ${title}`,
        `Gliederung:\n${outline}`,
        transcript.trim() ? `Gesprochener Text (Auszug):\n${transcript.trim().slice(0, 2200)}` : '',
        weakSummary ? `Schwache Lernkarten des Studierenden (gern 1–2 gezielt aufgreifen):\n${weakSummary}` : '',
        `Antworte NUR als JSON-Array mit Objekten: [{"category":"Methodik|Vertiefung|Kritik|Transfer","question":"...","guide":"Worauf Prüfer bei der Antwort achten (1–2 Sätze)"}]`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const raw = await complete([{ role: 'user', content: prompt }], {
        purpose: 'chat',
        json: true,
        maxTokens: 900,
        system: 'Du bist ein wohlwollender, aber anspruchsvoller Hochschulprüfer im Kolloquium.',
      });
      const jsonMatch = /\[[\s\S]*\]/.exec(raw);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw) as {
        category?: string;
        question?: string;
        guide?: string;
      }[];
      const mapped: ExaminerQuestion[] = (Array.isArray(parsed) ? parsed : [])
        .filter((q) => q && typeof q.question === 'string' && q.question.trim())
        .map((q) => ({
          id: mkId('qa'),
          category: (q.category ?? 'Kolloquium').trim(),
          question: q.question!.trim(),
          guide: (q.guide ?? 'Klar strukturieren und mit einem Beispiel belegen.').trim(),
          userAnswer: '',
        }));
      if (!mapped.length) throw new Error('Leere KI-Antwort');
      setQuestions(mapped);
      notify(`${mapped.length} KI-Prüferfragen generiert.`);
    } catch (e) {
      setQaErr(`KI-Fragen konnten nicht geladen werden (${(e as Error).message}) – Offline-Leitfragen bleiben aktiv.`);
    } finally {
      setQaBusy(false);
    }
  };

  const renderHighlightedTranscript = (text: string) => {
    if (!text.trim()) return <span className="muted">Kein Transkript aufgezeichnet.</span>;
    const parts = text.split(FILLER_REGEX);
    return parts.map((part, i) => {
      const isFiller = FILLER_WORDS.includes(part.toLowerCase() as (typeof FILLER_WORDS)[number]);
      return isFiller ? (
        <mark key={i} className="pc-filler-mark">
          {part}
        </mark>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      );
    });
  };

  const moveSection = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    setSections((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const currentSection = sections[secIdx] ?? sections[0];
  const currentBullets = currentSection
    ? currentSection.bullets
        .split(/\r?\n/)
        .map((l) => l.replace(/^[-*•]\s*/, '').trim())
        .filter(Boolean)
    : [];
  const nextSection = sections[secIdx + 1];

  return (
    <div className="pc-root">
      <style>{COACH_CSS}</style>

      {/* ==================== PLAN PHASE ==================== */}
      {mode === 'plan' && (
        <>
          <div className="pc-panel">
            <div className="pc-row">
              <div>
                <h3 style={{ fontSize: 16, color: 'var(--ink)' }}>Vortrags- & Kolloquiums-Coach</h3>
                <div className="muted" style={{ fontSize: 13 }}>
                  Plane Stichwort-Karten, trainiere Zeitgefühl & Sprechtempo (110–145 WPM) und simuliere Prüfer-Rückfragen.
                </div>
              </div>
              <span className="pc-badge">
                <IconClock size={12} />
                <span>Gesamtbudget: {totalTargetMin} Min</span>
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <div>
                <label className="field-label" htmlFor="pc-title">Vortragstitel</label>
                <input
                  id="pc-title"
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="z. B. Bachelor-Kolloquium: Nachhaltige Lieferketten"
                />
              </div>

              {!courseId && activeCourses.length > 0 && (
                <div>
                  <label className="field-label" htmlFor="pc-course">Kurs</label>
                  <select
                    id="pc-course"
                    className="input"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                  >
                    <option value="">Alle Kurse</option>
                    {activeCourses.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="field-label" htmlFor="pc-lang">Sprache (STT)</label>
                <select
                  id="pc-lang"
                  className="input"
                  value={speechLang}
                  onChange={(e) => setSpeechLang(e.target.value as 'de' | 'en')}
                >
                  <option value="de">Deutsch</option>
                  <option value="en">Englisch</option>
                </select>
              </div>
            </div>

            {/* 1-Click Import from Course Notes or Deck Cards */}
            {(courseNotes.length > 0 || scopedDecks.length > 0) && (
              <div className="pc-panel pc-soft" style={{ padding: 11 }}>
                <span className="field-label" style={{ margin: 0 }}>
                  1-Klick Stichpunkte übernehmen:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {courseNotes.length > 0 && (
                    <select
                      className="input"
                      style={{ flex: '1 1 200px' }}
                      aria-label="Aus Kurs-Notiz übernehmen"
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) {
                          importFromNote(e.target.value);
                          e.target.value = '';
                        }
                      }}
                    >
                      <option value="">Aus Kurs-Notiz übernehmen …</option>
                      {courseNotes.map((n) => (
                        <option key={n.id} value={n.id}>{n.title}</option>
                      ))}
                    </select>
                  )}

                  {scopedDecks.length > 0 && (
                    <select
                      className="input"
                      style={{ flex: '1 1 200px' }}
                      aria-label="Aus Deck-Karten übernehmen"
                      value={selectedDeckId}
                      onChange={(e) => {
                        const id = e.target.value;
                        setSelectedDeckId(id);
                        if (id) importFromDeck(id);
                      }}
                    >
                      <option value="">Aus Deck-Karten übernehmen …</option>
                      {scopedDecks.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.cards.length} Karten)
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section Cue Cards Editor */}
          <div className="pc-panel">
            <div className="pc-row">
              <strong style={{ fontSize: 14, color: 'var(--ink)' }}>Stichwort-Karten & Zeitbudget</strong>
              <button
                type="button"
                className="btn sm"
                onClick={() =>
                  setSections((prev) => [
                    ...prev,
                    { id: mkId('sec'), title: `Abschnitt ${prev.length + 1}`, targetMin: 2, bullets: '', actualSec: 0 },
                  ])
                }
              >
                <IconPlus size={13} />
                <span>Abschnitt hinzufügen</span>
              </button>
            </div>

            {sections.map((sec, idx) => (
              <div key={sec.id} className="pc-sec-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <span className="pc-badge">{idx + 1}</span>
                  <input
                    className="input"
                    style={{ flex: '1 1 180px', fontWeight: 600 }}
                    value={sec.title}
                    placeholder="Abschnittstitel"
                    onChange={(e) =>
                      setSections((prev) => prev.map((s) => (s.id === sec.id ? { ...s, title: e.target.value } : s)))
                    }
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <input
                      type="number"
                      min={0.5}
                      max={60}
                      step={0.5}
                      className="input"
                      style={{ width: 70 }}
                      value={sec.targetMin}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s) =>
                            s.id === sec.id ? { ...s, targetMin: Math.max(0.5, Number(e.target.value) || 0.5) } : s,
                          ),
                        )
                      }
                    />
                    <span className="muted" style={{ fontSize: 12.5 }}>Min</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      aria-label="Nach oben"
                    >
                      <IconArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={idx === sections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      aria-label="Nach unten"
                    >
                      <IconArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={sections.length <= 1}
                      onClick={() => setSections((prev) => prev.filter((s) => s.id !== sec.id))}
                      aria-label="Entfernen"
                    >
                      <IconTrash size={13} />
                    </button>
                  </div>
                </div>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Stichpunkte (eine Zeile pro Punkt) …"
                  value={sec.bullets}
                  onChange={(e) =>
                    setSections((prev) => prev.map((s) => (s.id === sec.id ? { ...s, bullets: e.target.value } : s)))
                  }
                />
              </div>
            ))}

            {/* Recording / STT Options & Start Button */}
            <div className="pc-row" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={enableAudio} onChange={(e) => setEnableAudio(e.target.checked)} />
                  <span>Audio zum Nachhören aufnehmen</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={enableStt} onChange={(e) => setEnableStt(e.target.checked)} />
                  <span>
                    Live-Spracherkennung (WPM & Füllwörter)
                    {!voice.supported ? ' · manueller Fallback aktiv' : ''}
                  </span>
                </label>
              </div>

              <button type="button" className="btn primary" onClick={() => void startRehearsal()}>
                <IconPlay size={14} />
                <span>Probedurchlauf starten</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* ==================== REHEARSE PHASE ==================== */}
      {mode === 'rehearse' && currentSection && (
        <>
          <div className="pc-panel">
            <div className="pc-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--ink)' }}>{title}</strong>
                {recording && (
                  <span className="pc-badge" style={{ background: 'var(--bad-soft)', color: 'var(--bad-ink)' }}>
                    <span className="pc-rec-dot" />
                    <span>Aufnahme</span>
                  </span>
                )}
                {voice.listening && (
                  <span className="pc-badge">
                    <IconMic size={12} />
                    <span>STT aktiv</span>
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                    fontSize: 18,
                    fontWeight: 800,
                    color: 'var(--ink)',
                  }}
                >
                  {formatSec(totalElapsedSec)} / {formatSec(totalTargetMin * 60)}
                </span>
                <button type="button" className="btn sm" onClick={togglePause}>
                  {paused ? <IconPlay size={13} /> : <IconPause size={13} />}
                  <span>{paused ? 'Weiter' : 'Pause'}</span>
                </button>
                <button type="button" className="btn primary sm" onClick={finishRehearsal}>
                  <IconStop size={13} />
                  <span>Beenden & auswerten</span>
                </button>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }} className="muted">
                <span>Gesamtzeit</span>
                <span>Abschnitt {secIdx + 1} von {sections.length}</span>
              </div>
              <div className="pc-bar-track" style={{ marginTop: 4 }}>
                <div
                  className={`pc-bar-fill${totalElapsedSec > totalTargetMin * 60 ? ' over' : totalElapsedSec > totalTargetMin * 54 ? ' warn' : ''}`}
                  style={{ width: `${Math.min(100, (totalElapsedSec / Math.max(1, totalTargetMin * 60)) * 100)}%` }}
                />
              </div>
            </div>

            {mediaErr && <div style={{ fontSize: 12.5, color: 'var(--warn-ink)' }}>{mediaErr}</div>}
            {voice.error && <div style={{ fontSize: 12.5, color: 'var(--warn-ink)' }}>{voice.error}</div>}
          </div>

          {/* Large Cue Card */}
          <div className="pc-stage-card">
            <div className="pc-row">
              <div>
                <span className="pc-badge">Abschnitt {secIdx + 1} / {sections.length}</span>
                <h2 style={{ fontSize: compact ? 20 : 24, color: 'var(--ink)', marginTop: 6 }}>
                  {currentSection.title}
                </h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div
                  style={{
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                    fontSize: 20,
                    fontWeight: 800,
                    color: currentSection.actualSec > currentSection.targetMin * 60 ? 'var(--danger)' : 'var(--ink)',
                  }}
                >
                  {formatSec(currentSection.actualSec)} / {formatSec(currentSection.targetMin * 60)}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>Zeit für diesen Abschnitt</div>
              </div>
            </div>

            <div className="pc-bar-track">
              <div
                className={`pc-bar-fill${
                  currentSection.actualSec > currentSection.targetMin * 60
                    ? ' over'
                    : currentSection.actualSec > currentSection.targetMin * 52
                      ? ' warn'
                      : ' ok'
                }`}
                style={{
                  width: `${Math.min(100, (currentSection.actualSec / Math.max(1, currentSection.targetMin * 60)) * 100)}%`,
                }}
              />
            </div>

            <ul className="pc-bullets">
              {currentBullets.length ? (
                currentBullets.map((line, i) => {
                  const key = `${currentSection.id}_${i}`;
                  const done = Boolean(checkedBullets[key]);
                  return (
                    <li
                      key={key}
                      className={`pc-bullet${done ? ' checked' : ''}`}
                      onClick={() => setCheckedBullets((prev) => ({ ...prev, [key]: !prev[key] }))}
                    >
                      <IconCheck size={18} style={{ color: done ? 'var(--ok)' : 'var(--muted)', flexShrink: 0, marginTop: 3 }} />
                      <span>{line}</span>
                    </li>
                  );
                })
              ) : (
                <li className="muted">Keine Stichpunkte für diesen Abschnitt hinterlegt.</li>
              )}
            </ul>

            <div className="pc-row" style={{ paddingTop: 6 }}>
              <button
                type="button"
                className="btn"
                disabled={secIdx === 0}
                onClick={() => setSecIdx((i) => Math.max(0, i - 1))}
              >
                <IconChevron size={14} style={{ transform: 'rotate(180deg)' }} />
                <span>Vorheriger Abschnitt</span>
              </button>

              {nextSection ? (
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => setSecIdx((i) => Math.min(sections.length - 1, i + 1))}
                >
                  <span>Weiter: {nextSection.title}</span>
                  <IconChevron size={14} />
                </button>
              ) : (
                <button type="button" className="btn primary" onClick={finishRehearsal}>
                  <IconCheck size={14} />
                  <span>Vortrag abschließen</span>
                </button>
              )}
            </div>
          </div>

          {/* Live WPM, Fillers & Manual Fallback Strip */}
          <div className="pc-panel pc-soft">
            <div className="pc-row">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
                <div>
                  <span className="muted" style={{ fontSize: 12 }}>Sprechtempo: </span>
                  <strong style={{ color: 'var(--ink)' }}>{wpm > 0 ? `${wpm} WPM` : '— WPM'}</strong>
                  <span className="muted" style={{ fontSize: 12, marginLeft: 6 }}>({pace.label})</span>
                </div>
                <div>
                  <span className="muted" style={{ fontSize: 12 }}>Füllwörter: </span>
                  <strong style={{ color: fillerStats.total > 5 ? 'var(--warn-ink)' : 'var(--ink)' }}>
                    {fillerStats.total}
                  </strong>
                </div>
              </div>

              {voice.supported && (
                <button type="button" className="btn ghost sm" onClick={() => voice.toggle()}>
                  <IconMic size={13} />
                  <span>{voice.listening ? 'STT pausieren' : 'STT starten'}</span>
                </button>
              )}
            </div>

            {/* Quick manual filler tap buttons (great fallback & peer-feedback helper!) */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: 12 }}>Manuell zählen:</span>
              {(['ähm', 'quasi', 'halt', 'sozusagen', 'eigentlich', 'irgendwie'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  className="btn ghost sm"
                  onClick={() => setManualFillers((prev) => ({ ...prev, [w]: (prev[w] ?? 0) + 1 }))}
                >
                  +1 „{w}“{manualFillers[w] ? ` (${manualFillers[w]})` : ''}
                </button>
              ))}
            </div>

            {(!voice.supported || !enableStt || transcript || voice.interim) && (
              <textarea
                className="input"
                rows={2}
                placeholder="Live-Transkript erscheint hier (oder eigenen Vortragstext manuell einfügen für WPM- & Füllwort-Analyse) …"
                value={voice.interim ? `${transcript}${transcript ? ' ' : ''}${voice.interim}` : transcript}
                onChange={(e) => setTranscript(e.target.value)}
              />
            )}
          </div>
        </>
      )}

      {/* ==================== REVIEW & PRÜFER-Q&A PHASE ==================== */}
      {mode === 'review' && (
        <>
          <div className="pc-panel">
            <div className="pc-row">
              <div>
                <h3 style={{ fontSize: 16, color: 'var(--ink)' }}>Auswertung · {title}</h3>
                <div className="muted" style={{ fontSize: 13 }}>
                  Zeit-Treue, Sprechtempo, Füllwörter & anschließende Kolloquiums-Fragerunde.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn sm" onClick={() => void startRehearsal()}>
                  <IconRefresh size={13} />
                  <span>Nochmal proben</span>
                </button>
                <button type="button" className="btn ghost sm" onClick={() => setMode('plan')}>
                  <IconNote size={13} />
                  <span>Gliederung bearbeiten</span>
                </button>
              </div>
            </div>

            <div className="pc-kpi-grid">
              <div className="pc-kpi">
                <span className="muted" style={{ fontSize: 12 }}>Gesamtzeit vs. Ziel</span>
                <span className="pc-kpi-val">
                  {formatSec(totalElapsedSec)} / {formatSec(totalTargetMin * 60)}
                </span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {Math.abs(totalElapsedSec - totalTargetMin * 60) <= 30
                    ? 'Punktlandung im Zeitbudget'
                    : totalElapsedSec > totalTargetMin * 60
                      ? `+${formatSec(totalElapsedSec - totalTargetMin * 60)} überzogen`
                      : `${formatSec(totalTargetMin * 60 - totalElapsedSec)} Puffer übrig`}
                </span>
              </div>

              <div className="pc-kpi">
                <span className="muted" style={{ fontSize: 12 }}>Sprechtempo (Ideal: 110–145)</span>
                <span className="pc-kpi-val">{wpm > 0 ? `${wpm} WPM` : '— WPM'}</span>
                <span
                  style={{
                    fontSize: 12,
                    color:
                      pace.tone === 'ok'
                        ? 'var(--ok-ink)'
                        : pace.tone === 'bad'
                          ? 'var(--bad-ink)'
                          : pace.tone === 'warn'
                            ? 'var(--warn-ink)'
                            : 'var(--muted)',
                  }}
                >
                  {pace.label}
                </span>
              </div>

              <div className="pc-kpi">
                <span className="muted" style={{ fontSize: 12 }}>Füllwörter</span>
                <span className="pc-kpi-val">{fillerStats.total}</span>
                <span className="muted" style={{ fontSize: 12 }}>
                  {fillerStats.sorted.length
                    ? fillerStats.sorted
                        .slice(0, 3)
                        .map(([w, n]) => `${w} ×${n}`)
                        .join(' · ')
                    : 'Sauber & ohne erkannte Füllwörter'}
                </span>
              </div>
            </div>

            {/* Section Time Fidelity */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>Zeit-Treue pro Abschnitt</strong>
              {sections.map((sec) => {
                const targetSec = Math.max(1, sec.targetMin * 60);
                const ratio = sec.actualSec / targetSec;
                const status =
                  ratio > 1.15 ? 'überzogen' : ratio < 0.7 && sec.actualSec > 0 ? 'sehr kurz' : 'im Rahmen';
                return (
                  <div key={sec.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div className="pc-row" style={{ fontSize: 13 }}>
                      <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{sec.title}</span>
                      <span className="muted">
                        {formatSec(sec.actualSec)} / {formatSec(targetSec)} ({status})
                      </span>
                    </div>
                    <div className="pc-bar-track">
                      <div
                        className={`pc-bar-fill${ratio > 1.15 ? ' over' : ratio < 0.7 ? ' warn' : ' ok'}`}
                        style={{ width: `${Math.min(100, ratio * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Audio Player */}
            {audioUrl && audioBlob && (
              <div className="pc-panel pc-soft" style={{ padding: 11 }}>
                <div className="pc-row">
                  <strong style={{ fontSize: 13, color: 'var(--ink)' }}>Deine Probe-Aufnahme</strong>
                  <a
                    className="btn ghost sm"
                    href={audioUrl}
                    download={`${title.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 40) || 'vortrag'}.${audioExtFor(audioBlob.mime)}`}
                  >
                    <IconDownload size={13} />
                    <span>Audio herunterladen</span>
                  </a>
                </div>
                <audio controls src={audioUrl} style={{ width: '100%' }} />
              </div>
            )}

            {/* Transcript with highlighted filler words */}
            {transcript.trim() && (
              <div className="pc-panel pc-soft" style={{ padding: 11 }}>
                <strong style={{ fontSize: 13, color: 'var(--ink)' }}>
                  Transkript ({wordCount} Wörter · Füllwörter markiert)
                </strong>
                <div style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>
                  {renderHighlightedTranscript(transcript)}
                </div>
              </div>
            )}
          </div>

          {/* Examiner Q&A Round */}
          <div className="pc-panel">
            <div className="pc-row">
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <IconTarget size={16} style={{ color: 'var(--primary)' }} />
                  <span>Prüfer-Q&A-Runde (Kolloquiums-Training)</span>
                </strong>
                <div className="muted" style={{ fontSize: 12.5 }}>
                  Übe souveräne Rückfragen zu deinem Vortrag & schwachen Karten – Wissenslücken wandern per 1-Klick ins Deck.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {aiReady() && (
                  <button
                    type="button"
                    className="btn primary sm"
                    disabled={qaBusy}
                    onClick={() => void generateAiQuestions()}
                  >
                    <IconSparkle size={13} />
                    <span>{qaBusy ? 'Generiere …' : 'KI-Prüferfragen'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => setQuestions(buildOfflineQuestions(title, sections, weakCards))}
                >
                  <IconRefresh size={13} />
                  <span>Offline-Leitfragen</span>
                </button>
              </div>
            </div>

            {qaErr && <div style={{ fontSize: 12.5, color: 'var(--warn-ink)' }}>{qaErr}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {questions.map((q) => {
                const guideOpen = openGuideId === q.id;
                return (
                  <div key={q.id} className="pc-qa-card">
                    <div className="pc-row">
                      <span className="pc-badge">{q.category}</span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`btn ghost sm${q.confidence === 'sure' ? ' primary' : ''}`}
                          onClick={() =>
                            setQuestions((prev) =>
                              prev.map((item) => (item.id === q.id ? { ...item, confidence: 'sure' } : item)),
                            )
                          }
                        >
                          <IconCheck size={12} />
                          <span>Sicher</span>
                        </button>
                        <button
                          type="button"
                          className="btn ghost sm"
                          style={q.confidence === 'unsure' ? { color: 'var(--bad-ink)', fontWeight: 700 } : undefined}
                          onClick={() =>
                            setQuestions((prev) =>
                              prev.map((item) => (item.id === q.id ? { ...item, confidence: 'unsure' } : item)),
                            )
                          }
                        >
                          <span>Lücke</span>
                        </button>
                        <SaveCardButton
                          front={q.question}
                          back={
                            [q.userAnswer.trim() ? `Eigene Antwort:\n${q.userAnswer.trim()}` : '', `Prüfer-Fokus:\n${q.guide}`]
                              .filter(Boolean)
                              .join('\n\n')
                          }
                          hint={`Kolloquium: ${title} (${q.category})`}
                          defaultCourseId={selectedCourseId || undefined}
                          label="Lücke als Karte"
                          compact
                        />
                      </div>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--ink)', lineHeight: 1.45 }}>
                      {q.question}
                    </div>

                    <textarea
                      className="input"
                      rows={2}
                      placeholder="Stichpunkte für deine mündliche Antwort üben …"
                      value={q.userAnswer}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item) => (item.id === q.id ? { ...item, userAnswer: e.target.value } : item)),
                        )
                      }
                    />

                    <div>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => setOpenGuideId(guideOpen ? null : q.id)}
                      >
                        <IconBulb size={13} />
                        <span>{guideOpen ? 'Prüfer-Hinweis ausblenden' : 'Worauf Prüfer achten'}</span>
                      </button>
                      {guideOpen && (
                        <div
                          style={{
                            marginTop: 6,
                            padding: '8px 10px',
                            borderRadius: 'var(--r-sm)',
                            background: 'var(--tint)',
                            fontSize: 13,
                            color: 'var(--ink)',
                          }}
                        >
                          {q.guide}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
