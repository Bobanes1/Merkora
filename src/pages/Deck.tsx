import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { CoverDialog, DeckCoverTile } from '../components/DeckCover';
import { DeckSettingsModal } from '../components/DeckSettingsModal';
import { coverOf } from '../lib/look';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ExamDialog } from '../components/ExamDialog';
import { countdownText, daysUntil, nextExamForDeck } from '../lib/exams';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import { IconBulb, IconCalendar, IconCards, IconChart, IconChat, IconChevronDown, IconDoc, IconDownload, IconFlame, IconGrid, IconHeadphones, IconMatch, IconMic, IconMindmap, IconNote, IconPath, IconPlay, IconPractice, IconQuiz, IconSettings, IconTarget, IconTrash } from '../components/Icons';
import { Modal } from '../components/Modal';
import { hasKey, type TutorFocus } from '../lib/ai';
import { mediaPutMany } from '../lib/db';
import { inTauri } from '../lib/desktop';
import { addCards, deckUrl, dueCards, findPath, setSettings, useData } from '../lib/store';
import { onLanSnapReceived, type LanSnap } from '../lib/sync';
import { notify } from '../lib/undo';
import { uid } from '../lib/util';
import { shortName } from '../lib/deckNames';
import { masteryPercent } from '../lib/stats';
import { useT } from '../lib/i18n';
import { useGoBack } from '../lib/navHistory';
import { recordRecentItem } from '../lib/recentActivity';
import { usePhone } from '../lib/phone';
import { Sheet } from '../components/Sheet';
import { Mascot } from '../components/Mascot';
import { PortalMenu } from '../components/PortalMenu';
import CardsTab from './tabs/CardsTab';
import LearnTab from './tabs/LearnTab';
import {
  buildExamEveMixtape,
  deleteVoiceCapsule,
  listDeckVoiceCapsules,
  subscribeVoiceCapsules,
  type ExamEveMixtape,
} from '../lib/voiceCapsules';

const BossRushModal = lazy(() => import('../components/BossRushModal').then((m) => ({ default: m.BossRushModal })));
const EscapeRoomModal = lazy(() => import('../components/EscapeRoomModal').then((m) => ({ default: m.EscapeRoomModal })));
const CheatSheetModal = lazy(() => import('../components/CheatSheetModal').then((m) => ({ default: m.CheatSheetModal })));
const ConfusionMatrixModal = lazy(() => import('../components/ConfusionMatrixModal').then((m) => ({ default: m.ConfusionMatrixModal })));
const PresentationCoachTool = lazy(() => import('../components/tools/PresentationCoachTool').then((m) => ({ default: m.PresentationCoachTool })));
const ChatPanel = lazy(() => import('../components/ChatPanel').then((m) => ({ default: m.ChatPanel })));
const MatchTab = lazy(() => import('./tabs/MatchTab'));
const PathTab = lazy(() => import('./tabs/PathTab'));
const MasteryTab = lazy(() => import('./tabs/MasteryTab'));
const QuizTab = lazy(() => import('./tabs/QuizTab'));
const PracticeTab = lazy(() => import('./tabs/PracticeTab'));
const ExamTab = lazy(() => import('./tabs/ExamTab'));
const SourceTab = lazy(() => import('./tabs/SourceTab'));
const SummaryTab = lazy(() => import('./tabs/SummaryTab'));
const MindmapTab = lazy(() => import('./tabs/MindmapTab'));
const OverviewTab = lazy(() => import('./tabs/OverviewTab'));
const FeynmanTab = lazy(() => import('./tabs/FeynmanTab'));
const PodcastTab = lazy(() => import('./tabs/PodcastTab'));

const TABS = [
  { id: 'cards', label: 'Karten', icon: IconCards, group: 'Lernen', sub: '' },
  { id: 'learn', label: 'Lernen', icon: IconPlay, group: 'Lernen', sub: '' },
  { id: 'path', label: 'Lernpfad', icon: IconPath, group: 'Üben', sub: 'Stationen Schritt für Schritt' },
  { id: 'match', label: 'Zuordnen', icon: IconMatch, group: 'Üben', sub: 'Paare auf Zeit' },
  { id: 'quiz', label: 'Quiz', icon: IconQuiz, group: 'Üben', sub: 'Multiple Choice' },
  { id: 'practice', label: 'Aufgaben', icon: IconPractice, group: 'Üben', sub: 'Mathe, Java & Labore' },
  { id: 'feynman', label: 'Erklären', icon: IconBulb, group: 'Üben', sub: 'Erklär es Pip' },
  { id: 'exam', label: 'Prüfung üben', icon: IconTarget, group: 'Üben', sub: 'Probeprüfung mit Timer' },
  { id: 'summary', label: 'Zusammenfassung', icon: IconDoc, group: 'Verstehen', sub: 'Kompakt zum Nachlesen' },
  { id: 'podcast', label: 'Podcast', icon: IconHeadphones, group: 'Verstehen', sub: '2-Stimmen-Audio' },
  { id: 'mindmap', label: 'Mindmap', icon: IconMindmap, group: 'Verstehen', sub: 'Begriffe als Überblick' },
  { id: 'source', label: 'Material', icon: IconNote, group: 'Verstehen', sub: '' },
] as const;
const PRACTICE_TABS = ['path', 'match', 'quiz', 'practice', 'feynman', 'exam'] as const;
const UNDERSTAND_TABS = ['summary', 'podcast', 'mindmap'] as const;
const AI_TABS = new Set<string>(['feynman', 'exam', 'summary', 'podcast', 'mindmap']);
/** Phone: "Übersicht" plus these two tabs stay visible, everything else is under "Mehr". */
const PHONE_TABS = ['cards', 'learn'] as const;
/** Progress lives inside "Lernen" (switch on top) – and is reachable from the header ring. */
const LEARN_VIEWS = [
  { id: 'learn', label: 'Lernen', icon: IconPlay },
  { id: 'mastery', label: 'Fortschritt', icon: IconChart },
] as const;
type TabId = (typeof TABS)[number]['id'] | 'mastery' | 'overview';
const VALID: string[] = [...TABS.map((t) => t.id), 'mastery', 'overview'];

export default function DeckPage() {
  const { ws, course, deck: deckSlug } = useParams();
  const data = useData();
  const { l } = useT();
  const [params, setParams] = useSearchParams();
  const [chat, setChat] = useState(
    () => hasKey('chat') && typeof window !== 'undefined' && window.innerWidth >= 1280 && !document.documentElement.classList.contains('phone'),
  );
  const { workspace, course: crs, deck } = findPath(data, ws, course, deckSlug);
  const goBack = useGoBack(workspace && crs ? `/library/${workspace.slug}/${crs.slug}` : '/library');
  const tabParam = params.get('tab') as TabId | null;
  // phone: a deck opens on its overview with all modes; on the PC directly on 'learn' if cards are due
  const phone = usePhone();
  const due = deck ? dueCards(deck).length : 0;
  const tab: TabId =
    tabParam && VALID.includes(tabParam) && !(tabParam === 'overview' && !phone)
      ? tabParam
      : phone
        ? 'overview'
        : due > 0
          ? 'learn'
          : 'cards';
  const barTab = tab === 'mastery' ? 'learn' : tab;
  const setTab = (t: TabId) => {
    setOpenGroup(null);
    setDeckMenu(false);
    if (t === tab) return;
    setParams({ tab: t });
  };
  const [examDialog, setExamDialog] = useState(false);
  const [moreTabs, setMoreTabs] = useState(false);
  const [openGroup, setOpenGroup] = useState<'practice' | 'understand' | null>(null);
  const [deckMenu, setDeckMenu] = useState(false);
  const [menu, setMenu] = useState(false);
  const [coverDialog, setCoverDialog] = useState(false);
  const [deckSettings, setDeckSettings] = useState(false);
  const [bossOpen, setBossOpen] = useState(false);
  const [escapeOpen, setEscapeOpen] = useState(false);
  const [mixtapeOpen, setMixtapeOpen] = useState(false);
  const [pendingSnap, setPendingSnap] = useState<{
    mediaId: string;
    previewUrl: string;
    caption: string;
    receivedAt: number;
  } | null>(null);
  const pendingSnapUrlRef = useRef<string | null>(null);
  const [capsuleRev, setCapsuleRev] = useState(0);
  const [deckTool, setDeckTool] = useState<'cheatsheet' | 'confusion' | 'presentation' | null>(null);
  const [customRound, setCustomRound] = useState<{ ids: string[]; label: string } | null>(null);
  const [chatFocus, setChatFocus] = useState<TutorFocus | undefined>(undefined);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabBodyRef = useRef<HTMLDivElement>(null);
  const checkTabs = useCallback(() => undefined, []);

  useEffect(() => subscribeVoiceCapsules(() => setCapsuleRev((n) => n + 1)), []);

  useEffect(() => {
    return () => {
      if (pendingSnapUrlRef.current) {
        URL.revokeObjectURL(pendingSnapUrlRef.current);
        pendingSnapUrlRef.current = null;
      }
    };
  }, []);

  // Listen to Snap-to-Desktop photos arriving over local LAN while this deck is open on PC
  useEffect(() => {
    if (phone || !inTauri || !deck?.id) return;
    let active = true;
    let unsub: (() => void) | null = null;
    const currentDeckId = deck.id;

    const handleSnap = async (snap: LanSnap) => {
      if (!active) return;
      if (snap.deckId && snap.deckId !== currentDeckId) return;
      try {
        const cleanB64 = snap.dataBase64.includes(',')
          ? snap.dataBase64.slice(snap.dataBase64.indexOf(',') + 1)
          : snap.dataBase64;
        const bin = atob(cleanB64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const mime = snap.mime || 'image/jpeg';
        const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
        const blob = new Blob([bytes], { type: mime });
        const mediaId = `snap-${uid()}`;
        await mediaPutMany([{ id: mediaId, rec: { blob, name: `snap-${snap.id || mediaId}.${ext}`, type: mime } }]);
        if (!active) return;
        if (pendingSnapUrlRef.current) URL.revokeObjectURL(pendingSnapUrlRef.current);
        const previewUrl = URL.createObjectURL(blob);
        pendingSnapUrlRef.current = previewUrl;
        setPendingSnap({
          mediaId,
          previewUrl,
          caption: (snap.caption ?? '').trim(),
          receivedAt: snap.receivedAt || Date.now(),
        });
      } catch {
        /* ignore malformed incoming snap payload */
      }
    };

    void onLanSnapReceived((snap) => {
      void handleSnap(snap);
    }).then((fn) => {
      if (!active) fn();
      else unsub = fn;
    });

    return () => {
      active = false;
      unsub?.();
    };
  }, [phone, deck?.id]);

  useEffect(() => {
    if (deck) {
      document.title = `${deck.name} – Merkora`;
      if (workspace && crs) {
        recordRecentItem({
          kind: 'deck',
          id: deck.id,
          title: deck.name,
          sub: `${crs.name} · ${deck.cards.length} ${l('Karten', 'cards', 'cartes')}`,
          to: deckUrl(data, deck),
        });
      }
    }
  }, [deck, workspace, crs]); // eslint-disable-line react-hooks/exhaustive-deps

  const tabLabel = (id: string, fallback: string) => {
    const map: Record<string, [string, string, string]> = {
      cards: ['Karten', 'Cards', 'Cartes'],
      learn: ['Lernen', 'Study', 'Réviser'],
      path: ['Lernpfad', 'Path', 'Parcours'],
      match: ['Zuordnen', 'Match', 'Associer'],
      quiz: ['Quiz', 'Quiz', 'Quiz'],
      practice: ['Aufgaben', 'Practice', 'Exercices'],
      feynman: ['Erklären', 'Explain', 'Expliquer'],
      exam: ['Prüfung üben', 'Mock Exam', 'Examen blanc'],
      summary: ['Zusammenfassung', 'Summary', 'Résumé'],
      podcast: ['Podcast', 'Podcast', 'Podcast'],
      mindmap: ['Mindmap', 'Mind Map', 'Carte mentale'],
      source: ['Material', 'Materials', 'Documents'],
      mastery: ['Fortschritt', 'Progress', 'Progrès'],
      overview: ['Übersicht', 'Overview', 'Aperçu'],
    };
    const row = map[id];
    return row ? l(row[0], row[1], row[2]) : fallback;
  };

  // Keep Tutor Pip aware of the currently visible flashcard, quiz question, or active tab context
  useEffect(() => {
    if (!chat || !deck) {
      setChatFocus(undefined);
      return;
    }
    const cleanText = (el: Element | null | undefined, max = 380) =>
      (el?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

    const computeFocus = (): TutorFocus | undefined => {
      const root = tabBodyRef.current;
      if (tab === 'learn' && root) {
        const fc = root.querySelector('.flashcard');
        if (fc) {
          const front = cleanText(fc.querySelector('.fc-front'), 320);
          const flipped = fc.classList.contains('flipped');
          const back = flipped ? cleanText(fc.querySelector('.fc-back'), 420) : '';
          if (front) {
            return {
              label: `Karte: ${front.slice(0, 56)}${front.length > 56 ? '…' : ''}`,
              context: flipped
                ? `Aktuelle Lernkarte (aufgedeckt):\nFrage: ${front}${back ? `\nAntwort: ${back}` : ''}`
                : `Aktuelle Lernkarte (noch verdeckt):\nFrage: ${front}`,
              noSpoiler: !flipped,
            };
          }
        }
        return {
          label: customRound ? `Lernen · ${customRound.label}` : `Lernen (${due} fällig)`,
          context: customRound
            ? `Der Lernende übt gerade eine gezielte Auswahl („${customRound.label}“, ${customRound.ids.length} Karten).`
            : `Der Lernende befindet sich im Lern-Tab (${due} fällige Karten von ${deck.cards.length} insgesamt).`,
        };
      }
      if (tab === 'quiz' && root) {
        const qc = root.querySelector('.quiz-card');
        if (qc) {
          const qText = cleanText(qc.querySelector('h3'), 320);
          const opts = Array.from(qc.querySelectorAll('.options .option'))
            .map((o) => cleanText(o, 140))
            .filter(Boolean);
          const grade = cleanText(qc.querySelector('.grade'), 260);
          if (qText) {
            return {
              label: `Quiz: ${qText.slice(0, 56)}${qText.length > 56 ? '…' : ''}`,
              context: `Aktuelle Quizfrage:\n${qText}${opts.length ? `\nAntwortoptionen:\n- ${opts.join('\n- ')}` : ''}${grade ? `\nBereits beantwortet: ${grade}` : ''}`,
              noSpoiler: !grade,
            };
          }
        }
      }
      if (tab === 'cards') {
        const q = params.get('q')?.trim();
        const filter = params.get('filter')?.trim();
        const detail = [q ? `Suche „${q}“` : '', filter ? `Filter: ${filter}` : ''].filter(Boolean).join(' · ');
        return {
          label: detail ? `Karten · ${detail}` : `Karten (${deck.cards.length})`,
          context: `Der Lernende betrachtet die Kartenliste des Decks (${deck.cards.length} Karten${detail ? `, ${detail}` : ''}).`,
        };
      }
      if (tab === 'summary' && deck.summary) {
        return {
          label: 'Zusammenfassung',
          context: `Der Lernende liest gerade die Deck-Zusammenfassung:\n${deck.summary.slice(0, 700)}`,
        };
      }
      if (tab === 'source') {
        const names = (deck.files ?? []).map((f) => f.name).slice(0, 5).join(', ');
        return {
          label: names ? `Material · ${names}` : 'Material',
          context: `Der Lernende arbeitet im Material-/Skript-Tab${names ? ` (Dateien: ${names})` : ''}.`,
        };
      }
      const niceTab = tabLabel(tab, tab);
      return {
        label: niceTab,
        context: `Der Lernende befindet sich aktuell im Bereich „${niceTab}“ des Decks „${deck.name}“.`,
      };
    };

    const sync = () => {
      const next = computeFocus();
      setChatFocus((prev) =>
        prev?.label === next?.label && prev?.context === next?.context && prev?.noSpoiler === next?.noSpoiler ? prev : next,
      );
    };

    sync();
    const root = tabBodyRef.current;
    if (!root || typeof MutationObserver === 'undefined') return;
    let raf: number | null = null;
    const obs = new MutationObserver(() => {
      if (raf !== null) return;
      raf = window.requestAnimationFrame(() => {
        raf = null;
        sync();
      });
    });
    obs.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    return () => {
      obs.disconnect();
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, [chat, deck, tab, due, customRound, params]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!deck || !workspace || !crs)
    return (
      <div className="page">
        <h1>{l('Deck nicht gefunden', 'Deck not found', 'Paquet introuvable')}</h1>
        <p className="muted">{l('Dieses Deck gibt es auf diesem Gerät nicht (mehr).', 'This deck does not exist on this device.', 'Ce paquet n’existe plus sur cet appareil.')}</p>
        <Link className="btn primary" to="/library">
          {l('Zur Bibliothek', 'Back to Library', 'Retour à la bibliothèque')}
        </Link>
      </div>
    );

  const deckReviews = data.reviews.filter((r) => r.deckId === deck.id);
  const est = due > 0 ? formatEstMinutes(estimateStudyMinutes(due, deckReviews)) : '';
  const exam = nextExamForDeck(data, deck.id);
  const canBossDeck = deck.cards.filter((c) => !c.suspended).length >= 2;
  const examSoon = !!exam && daysUntil(exam) <= 14;
  const deckCapsules = (void capsuleRev, listDeckVoiceCapsules(deck.id));
  const aiAvailable = hasKey();
  const chatAvailable = hasKey('chat');

  const launchCustom = (ids: string[], label: string) => {
    setCustomRound({ ids, label });
    setTab('learn');
  };

  const dismissPendingSnap = () => {
    if (pendingSnapUrlRef.current) {
      URL.revokeObjectURL(pendingSnapUrlRef.current);
      pendingSnapUrlRef.current = null;
    }
    setPendingSnap(null);
  };

  const addPendingSnapAsCard = () => {
    if (!pendingSnap) return;
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const title = pendingSnap.caption || l('Foto vom Handy', 'Phone photo', 'Photo du téléphone');
    addCards(deck.id, [
      {
        front: esc(title),
        back: `<div class="card-img"><img data-media="${pendingSnap.mediaId}" alt="${esc(title)}"></div>`,
        html: true,
      },
    ]);
    dismissPendingSnap();
    notify(l('Foto als neue Karte hinzugefügt.', 'Photo added as a new card.', 'Photo ajoutée comme nouvelle carte.'));
  };

  return (
    <div className={`deck-layout ${chat ? 'with-chat' : ''}`} data-mode={tab === 'overview' ? undefined : tab}>
      <div className="deck-main">
        {phone ? (
          <div className="deck-top phone-deck-top">
            <button type="button" className="icon-btn" aria-label={l('Zurück', 'Back', 'Retour')} onClick={goBack}>
              ‹
            </button>
            <DeckCoverTile cover={coverOf(deck)} size={26} onClick={() => setCoverDialog(true)} />
            <b className="phone-deck-name" title={deck.name}>
              {shortName(deck, data.decks.filter((d) => d.courseId === deck.courseId))}
            </b>
            <button type="button" className="icon-btn" aria-label="Weitere Aktionen" onClick={() => setMenu(true)}>
              ⋮
            </button>
          </div>
        ) : (
        <div className="deck-top">
          <nav className="crumbs" aria-label="Pfad">
            <button type="button" className="btn ghost sm deck-back-btn" onClick={goBack}>
              ‹ {l('Zurück', 'Back', 'Retour')}
            </button>
            <Link to={`/library/${workspace.slug}/${crs.slug}`} title={`${workspace.name} › ${crs.name}`}>
              <span className="crumb-course">{crs.name}</span>
            </Link>
            <span className="crumb-sep">›</span>
            <DeckCoverTile cover={coverOf(deck)} size={26} onClick={() => setCoverDialog(true)} />
            <span className="crumb-current" title={deck.name}>
              {shortName(deck, data.decks.filter((d) => d.courseId === deck.courseId))}
            </span>
            {deck.archived && <span className="badge">Archiviert</span>}
          </nav>
          <div className="deck-actions">
            {exam && (
              <Link to="/planner?tab=calendar" className="exam-chip" title={`${exam.title} · zu den Prüfungen`}>
                <IconCalendar size={14} /> {countdownText(exam)}
              </Link>
            )}
            {examSoon && canBossDeck && (
              <button
                type="button"
                className="exam-chip"
                title={l('Prüfungs-Bosskampf starten (5-Minuten-Sprint)', 'Start Exam Boss Rush (5-minute sprint)', 'Lancer le défi Boss')}
                onClick={() => setBossOpen(true)}
              >
                <IconFlame size={14} /> {l('Bosskampf', 'Boss Rush', 'Défi Boss')}
              </button>
            )}
            <button
              type="button"
              className="btn ghost sm"
              title={l('Prüfungs-Ausbruch (Escape Room) für dieses Deck starten', 'Start Exam Escape Room for this deck', 'Lancer l’Escape Room pour ce paquet')}
              onClick={() => setEscapeOpen(true)}
            >
              <span aria-hidden="true">🤿</span> <span className="act-label">{l('Prüfungs-Ausbruch', 'Escape Room', 'Escape Room')}</span>
            </button>
            {deckCapsules.length >= 1 && (
              <button
                type="button"
                className="exam-chip"
                title={l(
                  `Prüfungsabend-Mixtape aus deinen ${deckCapsules.length} Aha!-Zeitkapseln abspielen & herunterladen`,
                  `Play & download Exam-Eve Mixtape from your ${deckCapsules.length} voice capsules`,
                  `Écouter & télécharger le mixtape de veille d’examen (${deckCapsules.length} capsules)`,
                )}
                onClick={() => setMixtapeOpen(true)}
              >
                <IconHeadphones size={14} /> 🎧 {l('Prüfungsabend-Mixtape', 'Exam-Eve Mixtape', 'Mixtape d’examen')} ({deckCapsules.length})
              </button>
            )}
            <button type="button" className={`btn ${chat ? 'soft' : 'ghost'} sm`} aria-pressed={chat} aria-label="Tutor" title="Tutor Pip" onClick={() => setChat(!chat)}>
              <IconChat size={15} /> <span className="act-label">Tutor</span>
              {!chatAvailable && <span className="tab-badge" style={{ marginLeft: 2, fontSize: 10 }}>KI</span>}
            </button>
            <div className="deck-more-wrap">
              <button
                type="button"
                className={`icon-btn deck-more-btn${deckMenu ? ' on' : ''}`}
                aria-label="Weitere Deck-Aktionen"
                aria-expanded={deckMenu}
                aria-haspopup="menu"
                title="Deck-Optionen"
                onClick={() => (setOpenGroup(null), setDeckMenu((v) => !v))}
              >
                ⋯
              </button>
              {deckMenu && (
                <PortalMenu className="deck-more-menu" align="right" onClose={() => setDeckMenu(false)}>
                  <button
                    type="button"
                    role="menuitem"
                    className={tab === 'mastery' ? 'on' : undefined}
                    onClick={() => setTab('mastery')}
                  >
                    <IconChart size={15} />
                    <span className="grow">{l('Deck-Statistik', 'Deck stats', 'Statistiques')}</span>
                    <span className="tab-badge">{masteryPercent(deck.cards)} %</span>
                  </button>
                  <div className="tab-menu-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => (setDeckMenu(false), setDeckTool('cheatsheet'))}
                  >
                    <IconDoc size={15} /> {l('A4-Spickzettel', 'A4 Cheat Sheet', 'Fiche A4')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => (setDeckMenu(false), setDeckTool('confusion'))}
                  >
                    <IconGrid size={15} /> {l('Verwechslungs-Matrix', 'Confusion Matrix', 'Matrice de confusion')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => (setDeckMenu(false), setDeckTool('presentation'))}
                  >
                    <IconMic size={15} /> {l('Vortrags-Coach', 'Presentation Coach', 'Coach exposé')}
                  </button>
                  <div className="tab-menu-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => (setDeckMenu(false), setDeckSettings(true))}
                  >
                    <IconSettings size={15} /> {l('Deck-Einstellungen', 'Deck settings', 'Paramètres')}
                  </button>
                  {!exam && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => (setDeckMenu(false), setExamDialog(true))}
                    >
                      <IconCalendar size={15} /> {l('Prüfung verknüpfen', 'Link exam', 'Lier un examen')}
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => (setDeckMenu(false), setCoverDialog(true))}
                  >
                    <DeckCoverTile cover={coverOf(deck)} size={16} /> {l('Cover ändern', 'Change cover', 'Modifier couverture')}
                  </button>
                </PortalMenu>
              )}
            </div>
          </div>
        </div>
        )}
        {phone ? (
          <div className="tabs phone-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'overview'} className={`tab ${tab === 'overview' ? 'on' : ''}`} onClick={() => setTab('overview')}>
              <span>{tabLabel('overview', 'Übersicht')}</span>
            </button>
            {TABS.filter((t) => (PHONE_TABS as readonly string[]).includes(t.id)).map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={barTab === t.id} className={`tab mode-${t.id} ${barTab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
                <span>{tabLabel(t.id, t.label)}</span>
              </button>
            ))}
            {(() => {
              const other = [...TABS.filter((t) => !(PHONE_TABS as readonly string[]).includes(t.id)), ...LEARN_VIEWS.filter((v) => v.id !== 'learn')].find((t) => t.id === tab);
              return (
                <button type="button" className={`tab ${other ? 'on' : ''}`} aria-expanded={moreTabs} onClick={() => setMoreTabs(true)}>
                  <span>{other ? tabLabel(other.id, other.label) : l('Mehr', 'More', 'Plus')} ▾</span>
                </button>
              );
            })()}
          </div>
        ) : (
        <div className="tabs tab-compact" role="tablist" ref={tabsRef} onScroll={checkTabs}>
          <button
            type="button"
            role="tab"
            aria-selected={barTab === 'learn'}
            className={`tab mode-learn ${barTab === 'learn' ? 'on' : ''}`}
            title={est ? `${l('Geschätzte Lernzeit:', 'Estimated study time:', 'Temps estimé :')} ${est}` : undefined}
            onClick={() => (setCustomRound(null), setTab('learn'))}
          >
            <IconPlay size={14} />
            <span>{tabLabel('learn', 'Lernen')}</span>
            {due > 0 && <span className="tab-badge">{due}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={barTab === 'cards'}
            className={`tab mode-cards ${barTab === 'cards' ? 'on' : ''}`}
            onClick={() => setTab('cards')}
          >
            <IconCards size={14} />
            <span>{tabLabel('cards', 'Karten')}</span>
            <span className="tab-badge">{deck.cards.length}</span>
          </button>
          {(
            [
              { key: 'practice' as const, label: l('Üben', 'Practice', 'Pratiquer'), icon: IconPractice, ids: PRACTICE_TABS as readonly string[] },
              { key: 'understand' as const, label: l('Verstehen', 'Understand', 'Comprendre'), icon: IconDoc, ids: UNDERSTAND_TABS as readonly string[] },
            ] as const
          ).map((grp) => {
            const items = TABS.filter((t) => grp.ids.includes(t.id));
            const activeSub = items.find((t) => t.id === barTab);
            const hasContent = (id: string) =>
              (id === 'summary' && !!deck.summary) ||
              (id === 'podcast' && (deck.podcast?.length ?? 0) > 0) ||
              (id === 'mindmap' && !!deck.mindmap) ||
              (id === 'quiz' && (deck.quiz?.length ?? 0) > 0) ||
              (id === 'practice' && (deck.practice?.length ?? 0) > 0) ||
              (id === 'exam' && !!deck.mockExam) ||
              (id === 'path' && Object.keys(deck.path ?? {}).length > 0);
            const groupReadyCount = items.filter((t) => hasContent(t.id)).length;
            const isOpen = openGroup === grp.key;
            const canBoss = grp.key === 'practice' && deck.cards.filter((c) => !c.suspended).length >= 2;
            return (
              <div key={grp.key} className="tab-dropdown">
                <button
                  type="button"
                  role="tab"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  aria-selected={!!activeSub}
                  className={`tab ${activeSub ? `mode-${activeSub.id} on` : ''}`}
                  onClick={() => (setDeckMenu(false), setOpenGroup(isOpen ? null : grp.key))}
                >
                  {activeSub ? <activeSub.icon size={14} /> : <grp.icon size={14} className="tab-ico" />}
                  <span>{activeSub ? tabLabel(activeSub.id, activeSub.label) : grp.label}</span>
                  {groupReadyCount > 0 && !activeSub && <i className="tab-presence-dot" title={`${groupReadyCount} ${l('vorbereitet', 'ready', 'prêts')}`} />}
                  <IconChevronDown size={13} className="tab-chev" />
                </button>
                {isOpen && (
                  <PortalMenu className="tab-dropdown-menu" align="left" onClose={() => setOpenGroup(null)}>
                    {items.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="menuitem"
                        className={`mode-${t.id}${barTab === t.id ? ' on' : ''}`}
                        onClick={() => setTab(t.id)}
                      >
                        <span className="tab-menu-ico">
                          <t.icon size={15} />
                        </span>
                        <span className="tab-menu-copy">
                          <b>{tabLabel(t.id, t.label)}</b>
                          {t.sub && <small>{t.sub}</small>}
                        </span>
                        {!aiAvailable && AI_TABS.has(t.id) && (
                          <span className="tab-badge" title={l('Nutzt KI-Funktionen', 'Uses AI features', 'Utilise l’IA')} style={{ fontSize: 10 }}>
                            KI
                          </span>
                        )}
                        {hasContent(t.id) && <i className="tab-presence-dot" title="Inhalt vorhanden" />}
                      </button>
                    ))}
                    {grp.key === 'practice' && (
                      <>
                        <div className="tab-menu-sep" />
                        {canBoss && (
                          <button
                            type="button"
                            role="menuitem"
                            className="mode-exam"
                            onClick={() => (setOpenGroup(null), setBossOpen(true))}
                          >
                            <span className="tab-menu-ico">
                              <IconFlame size={15} />
                            </span>
                            <span className="tab-menu-copy">
                              <b>Prüfungs-Bosskampf</b>
                              <small>5-Minuten-Sprint mit Pip</small>
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => (setOpenGroup(null), setEscapeOpen(true))}
                        >
                          <span className="tab-menu-ico" aria-hidden="true">
                            🤿
                          </span>
                          <span className="tab-menu-copy">
                            <b>{l('Prüfungs-Ausbruch', 'Escape Room', 'Escape Room')}</b>
                            <small>{l('4-Kammern Tiefsee-Spiel zu diesem Deck', '4-chamber deep-sea game for this deck', 'Jeu d’évasion en 4 chambres')}</small>
                          </span>
                        </button>
                      </>
                    )}
                    {grp.key === 'understand' && (
                      <>
                        <div className="tab-menu-sep" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => (setOpenGroup(null), setDeckTool('cheatsheet'))}
                        >
                          <span className="tab-menu-ico">
                            <IconDoc size={15} />
                          </span>
                          <span className="tab-menu-copy">
                            <b>{l('A4-Spickzettel', 'A4 Cheat Sheet', 'Fiche A4')}</b>
                            <small>{l('Kompakt zusammenstellen & drucken', 'Compile & print on A4', 'Composer et imprimer en A4')}</small>
                          </span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => (setOpenGroup(null), setDeckTool('confusion'))}
                        >
                          <span className="tab-menu-ico">
                            <IconGrid size={15} />
                          </span>
                          <span className="tab-menu-copy">
                            <b>{l('Verwechslungs-Matrix', 'Confusion Matrix', 'Matrice de confusion')}</b>
                            <small>{l('Ähnliche Begriffe direkt abgrenzen', 'Compare easily confused terms', 'Distinguer les notions proches')}</small>
                          </span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => (setOpenGroup(null), setDeckTool('presentation'))}
                        >
                          <span className="tab-menu-ico">
                            <IconMic size={15} />
                          </span>
                          <span className="tab-menu-copy">
                            <b>{l('Vortrags-Coach', 'Presentation Coach', 'Coach exposé')}</b>
                            <small>{l('Referat proben & Prüfungsfragen', 'Rehearse talk & examiner Q&A', 'Répéter exposé & questions')}</small>
                          </span>
                        </button>
                      </>
                    )}
                  </PortalMenu>
                )}
              </div>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={barTab === 'source'}
            className={`tab mode-source ${barTab === 'source' ? 'on' : ''}`}
            onClick={() => setTab('source')}
          >
            <IconNote size={14} />
            <span>Material</span>
            {(deck.files?.length ?? 0) > 0 && <span className="tab-badge">{deck.files!.length}</span>}
          </button>
        </div>
        )}
        {barTab === 'learn' && !phone && (
          <div className="seg compact learn-switch" role="radiogroup" aria-label="Ansicht">
            {LEARN_VIEWS.map((v) => (
              <button key={v.id} type="button" role="radio" aria-checked={tab === v.id} className={`mode-${v.id} ${tab === v.id ? 'on' : ''}`} onClick={() => setTab(v.id)}>
                <v.icon size={13} /> {v.label}
              </button>
            ))}
          </div>
        )}
        {pendingSnap && (
          <div
            className="deck-tip"
            role="status"
            style={{ alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
          >
            <img
              src={pendingSnap.previewUrl}
              alt={pendingSnap.caption || 'Foto vom Handy'}
              style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
            />
            <span className="grow">
              <b>📷 {l('Foto vom Handy empfangen', 'Photo received from phone', 'Photo reçue du téléphone')}</b>
              {pendingSnap.caption ? <> · {pendingSnap.caption}</> : null}
            </span>
            <div className="row-gap">
              <button type="button" className="btn primary sm" onClick={addPendingSnapAsCard}>
                {l('Als Karte hinzufügen', 'Add as card', 'Ajouter comme carte')}
              </button>
              <button type="button" className="btn ghost sm" onClick={dismissPendingSnap}>
                {l('Verwerfen', 'Dismiss', 'Ignorer')}
              </button>
            </div>
          </div>
        )}
        {!data.settings.seenDeckTip && (
          <div className="deck-tip" role="status">
            <Mascot who="pip" mood="wave" size={44} />
            <span className="grow">
              {phone
                ? 'Hier findest du alle Modi: Lernen, Karten, Lernpfad, Quiz, Prüfung üben, Zusammenfassung, Mindmap und deine Dateien unter „Material“.'
                : 'Oben findest du alle Modi: Lernen und Üben (Lernpfad, Zuordnen, Quiz, Prüfung üben) und Verstehen (Zusammenfassung, Mindmap, Material mit deinen Dateien).'}
            </span>
            <button type="button" className="btn ghost sm" onClick={() => setSettings({ seenDeckTip: true })}>
              Verstanden
            </button>
          </div>
        )}
        <div className="tab-body" ref={tabBodyRef}>
          <Suspense fallback={<div className="tool-skeleton" aria-busy="true" />}>
            {tab === 'overview' && <OverviewTab deck={deck} onOpen={(t) => setTab(t as TabId)} onBoss={canBossDeck ? () => setBossOpen(true) : undefined} />}
            {tab === 'cards' && <CardsTab deck={deck} onLearn={() => (setCustomRound(null), setTab('learn'))} onPracticeIds={launchCustom} />}
            {tab === 'learn' && <LearnTab deck={deck} onDone={() => setTab('mastery')} customRound={customRound} onClearCustom={() => setCustomRound(null)} />}
            {tab === 'path' && <PathTab key={deck.id} deck={deck} />}
            {tab === 'match' && <MatchTab key={deck.id} deck={deck} />}
            {tab === 'mastery' && (
              <MasteryTab
                deck={deck}
                reviews={deckReviews}
                onLearn={() => (setCustomRound(null), setTab('learn'))}
                onProblems={() => setParams({ tab: 'cards', filter: 'leech' })}
                onPracticeIds={launchCustom}
              />
            )}
            {tab === 'summary' && <SummaryTab deck={deck} />}
            {tab === 'podcast' && <PodcastTab key={deck.id} deck={deck} />}
            {tab === 'mindmap' && <MindmapTab deck={deck} onCards={(term) => setParams({ tab: 'cards', q: term })} />}
            {tab === 'quiz' && <QuizTab deck={deck} />}
            {tab === 'feynman' && <FeynmanTab key={deck.id} deck={deck} />}
            {tab === 'exam' && <ExamTab deck={deck} />}
            {tab === 'practice' && <PracticeTab deck={deck} />}
            {tab === 'source' && <SourceTab deck={deck} onStudyCards={launchCustom} />}
          </Suspense>
        </div>
      </div>
      {phone && tab !== 'learn' && tab !== 'overview' && (
        <button type="button" className="btn primary phone-learn" onClick={() => (setCustomRound(null), setTab('learn'))}>
          <IconPlay size={14} /> Lernen{due > 0 ? ` (${due})` : ''}
        </button>
      )}
      {phone && moreTabs && (
        <Sheet title="Weitere Ansichten" onClose={() => setMoreTabs(false)}>
          <div className="sheet-list">
            {[...TABS.filter((t) => !(PHONE_TABS as readonly string[]).includes(t.id)), ...LEARN_VIEWS.filter((v) => v.id !== 'learn')].map((t) => (
              <button key={t.id} type="button" className={`mode-${t.id} ${tab === t.id ? 'on' : ''}`} onClick={() => (setMoreTabs(false), setTab(t.id as TabId))}>
                <t.icon size={20} /> {t.label}
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {phone && menu && (
        <Sheet title={deck.name} onClose={() => setMenu(false)}>
          <div className="sheet-list">
            <button type="button" onClick={() => (setMenu(false), setChat(true))}>
              <IconChat size={20} /> Tutor Pip fragen
            </button>
            {deck.cards.filter((c) => !c.suspended).length >= 2 && (
              <button type="button" onClick={() => (setMenu(false), setBossOpen(true))}>
                <IconFlame size={20} /> Prüfungs-Bosskampf
              </button>
            )}
            <button type="button" onClick={() => (setMenu(false), setEscapeOpen(true))}>
              <span style={{ fontSize: 18 }} aria-hidden="true">🤿</span> {l('Prüfungs-Ausbruch', 'Escape Room', 'Escape Room')}
            </button>
            {deckCapsules.length >= 1 && (
              <button type="button" onClick={() => (setMenu(false), setMixtapeOpen(true))}>
                <IconHeadphones size={20} /> 🎧 Prüfungsabend-Mixtape ({deckCapsules.length})
              </button>
            )}
            <button type="button" onClick={() => (setMenu(false), setDeckTool('cheatsheet'))}>
              <IconDoc size={20} /> A4-Spickzettel
            </button>
            <button type="button" onClick={() => (setMenu(false), setDeckTool('confusion'))}>
              <IconGrid size={20} /> Verwechslungs-Matrix
            </button>
            <button type="button" onClick={() => (setMenu(false), setDeckTool('presentation'))}>
              <IconMic size={20} /> Vortrags-Coach
            </button>
            <button type="button" onClick={() => (setMenu(false), setDeckSettings(true))}>
              <IconSettings size={20} /> Deck-Einstellungen
            </button>
            <button type="button" onClick={() => (setMenu(false), setCoverDialog(true))}>
              <DeckCoverTile cover={coverOf(deck)} size={22} /> Cover ändern
            </button>
            {exam ? (
              <Link to="/planner?tab=calendar" onClick={() => setMenu(false)}>
                <IconCalendar size={20} /> {exam.title} · {countdownText(exam)}
              </Link>
            ) : (
              <button type="button" onClick={() => (setMenu(false), setExamDialog(true))}>
                <IconCalendar size={20} /> Prüfung verknüpfen
              </button>
            )}
          </div>
        </Sheet>
      )}
      {chat && (
        <Suspense fallback={null}>
          <ChatPanel deck={deck} focus={chatFocus} onClose={() => setChat(false)} />
        </Suspense>
      )}
      {examDialog && <ExamDialog presetDeckId={deck.id} onClose={() => setExamDialog(false)} />}
      {coverDialog && <CoverDialog deck={deck} onClose={() => setCoverDialog(false)} />}
      {deckSettings && <DeckSettingsModal deck={deck} onClose={() => setDeckSettings(false)} />}
      {bossOpen && (
        <Suspense fallback={null}>
          <BossRushModal
            deck={deck}
            onClose={() => setBossOpen(false)}
            onReviewMissed={(ids) => launchCustom(ids, 'Bosskampf-Lücken')}
          />
        </Suspense>
      )}
      {escapeOpen && (
        <Suspense fallback={null}>
          <EscapeRoomModal initialDeckId={deck.id} onClose={() => setEscapeOpen(false)} />
        </Suspense>
      )}
      {deckTool === 'cheatsheet' && (
        <Suspense fallback={null}>
          <CheatSheetModal initialDeckId={deck.id} onClose={() => setDeckTool(null)} />
        </Suspense>
      )}
      {deckTool === 'confusion' && (
        <Suspense fallback={null}>
          <ConfusionMatrixModal deckId={deck.id} initialTitle={deck.name} onClose={() => setDeckTool(null)} />
        </Suspense>
      )}
      {deckTool === 'presentation' && (
        <Modal title={`${l('Vortrags-Coach', 'Presentation Coach', 'Coach exposé')} · ${deck.name}`} wide onClose={() => setDeckTool(null)}>
          <Suspense fallback={<div className="tool-skeleton" aria-busy="true" />}>
            <PresentationCoachTool deckId={deck.id} />
          </Suspense>
        </Modal>
      )}
      {mixtapeOpen && (
        <ExamEveMixtapeModal
          deckId={deck.id}
          deckName={deck.name}
          deckSlug={deck.slug}
          cards={deck.cards}
          onClose={() => setMixtapeOpen(false)}
        />
      )}
    </div>
  );
}

function fmtMixTime(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function ExamEveMixtapeModal({
  deckId,
  deckName,
  deckSlug,
  cards,
  onClose,
}: {
  deckId: string;
  deckName: string;
  deckSlug: string;
  cards: import('../lib/store').Card[];
  onClose: () => void;
}) {
  const [mixtape, setMixtape] = useState<ExamEveMixtape | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [buildTick, setBuildTick] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let active = true;
    let built: ExamEveMixtape | null = null;
    setLoading(true);
    setErr('');
    void buildExamEveMixtape([deckId], cards)
      .then((res) => {
        if (!active) {
          res?.revoke();
          return;
        }
        built = res;
        setMixtape(res);
      })
      .catch((e) => {
        if (active) setErr((e as Error).message || 'Mixtape konnte nicht erstellt werden.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      built?.revoke();
    };
  }, [deckId, cards, buildTick]);

  const jumpToTrack = (startSec: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, startSec);
    void el.play().catch(() => undefined);
  };

  const removeTrack = async (cardId: string) => {
    await deleteVoiceCapsule(cardId);
    setBuildTick((n) => n + 1);
  };

  return (
    <Modal
      wide
      title={`🎧 Prüfungsabend-Mixtape · ${deckName}`}
      onClose={onClose}
      footer={
        <div className="row-gap" style={{ justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
          {mixtape ? (
            <a
              className="btn primary"
              href={mixtape.url}
              download={`Pruefungsabend-Mixtape-${deckSlug || 'deck'}.wav`}
            >
              <IconDownload size={14} /> Mixtape als WAV herunterladen
            </a>
          ) : (
            <span />
          )}
          <button type="button" className="btn ghost" onClick={onClose}>
            Schließen
          </button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p className="muted small" style={{ margin: 0 }}>
          Deine persönlichen „Liebes Zukunfts-Ich“-Aha!-Zeitkapseln aus diesem Deck – mit sanftem Klangübergang zu einer
          einzigen Audio-Spur für den Abend vor der Prüfung zusammengeschnitten.
        </p>

        {loading && <p className="muted small">Mixtape wird lokal zusammengeschnitten …</p>}
        {err && <p className="err small">{err}</p>}

        {!loading && !err && !mixtape && (
          <p className="muted small">Keine spielbaren Zeitkapseln in diesem Deck vorhanden.</p>
        )}

        {mixtape && (
          <>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--r-md, 12px)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div className="row-between" style={{ gap: 8 }}>
                <b>
                  {mixtape.tracks.length} {mixtape.tracks.length === 1 ? 'Zeitkapsel' : 'Zeitkapseln'} · Gesamtdauer{' '}
                  {fmtMixTime(mixtape.totalDurationSec)}
                </b>
                <small className="muted">100 % offline · WAV</small>
              </div>
              <audio ref={audioRef} controls src={mixtape.url} style={{ width: '100%' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <small className="muted" style={{ fontWeight: 700 }}>
                Track-Liste (klicken zum direkt Anspringen):
              </small>
              {mixtape.tracks.map((tr, i) => (
                <div
                  key={`${tr.cardId}-${tr.createdAt}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '7px 10px',
                    borderRadius: 'var(--r-sm, 8px)',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ minWidth: 58, justifyContent: 'flex-start' }}
                    onClick={() => jumpToTrack(tr.startSec)}
                    title={`Ab ${fmtMixTime(tr.startSec)} abspielen`}
                  >
                    <IconPlay size={12} /> {fmtMixTime(tr.startSec)}
                  </button>
                  <div className="min0 grow">
                    <div className="ellipsis-line" style={{ fontSize: 13, fontWeight: 600 }}>
                      {i + 1}. {tr.label}
                    </div>
                    <small className="muted">
                      {fmtMixTime(tr.durationSec)} · aufgenommen am{' '}
                      {new Date(tr.createdAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="icon-btn sm"
                    title="Diese Zeitkapsel entfernen"
                    aria-label="Zeitkapsel entfernen"
                    onClick={() => void removeTrack(tr.cardId)}
                  >
                    <IconTrash size={13} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
