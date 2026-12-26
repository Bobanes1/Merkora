import { useSyncExternalStore } from 'react';
import type { Skill } from './skills';
import type { PracticeSet } from './practice';
import { kvGet, kvSet, mediaDeleteMany, mediaKeys } from './db';
import { desktop, isDesktop } from './desktop';
import { capForExam, nextExamAt } from './exams';
import { masterySnapshot, withSnapshot } from './weekly';
import { DEFAULT_NEW_PER_DAY, newLeft, pickDue, planNewForCourse, withoutReview } from './newCards';
import { newSrs, schedule, setSchedulerOptions, shiftSrsDue, spreadDueTimestamps, type Rating, type Srs } from './srs';
import { DAY, dayKey, startOfDay, uid, uniqueSlug } from './util';
import type { Diagram } from './diagram';
import type { AskSide } from './askSide';
import { nextRecurringTodo, type Todo } from './todos';
import { moveCardsIn } from './moveCards';
import type { HomeworkDoc } from './homework';
import { normalizeStoredGrades, type StoredGrades } from './grades';
import { normalizeTradingState, type TradingState } from './tradingEngine';
import type { TimetableEntry } from './timetable';
import type { StudyBlock } from './planner';
import type { TimelineDoc } from './timelines';
import type { PdfAnnotationDoc } from './pdfAnnotations';
import type { CourseNote } from './courseNotes';
import type { FocusProfileId } from './focusProfiles';
import type { UiLang } from './i18n';
import type { CoverIcon } from './look';
import type { LearnerDomain } from './learnerBlueprints';
import type { HomeWidgetId } from './homeLayout';
import { resolveBannerCreatures, toggleBannerCreatureList } from './aquarium';
import {
  normalizeQuickLinks,
  normalizeQuickLinkTarget,
  quickLinkDefaultTitle,
  type QuickLink,
  type QuickLinkKind,
} from './quickLinks';

export type { QuickLink, QuickLinkKind };

export type Provider = 'openai' | 'anthropic' | 'gemini' | 'openrouter' | 'custom' | 'local';

/** Interactive hands-on practice module attached to a flashcard (FSRS Action-Card). */
export type CardAction =
  | { type: 'mission'; missionId: string }
  | { type: 'case'; caseId: string };

/** Link back to the exact PDF/script page & excerpt where a card came from. */
export type CardSourceRef = {
  fileId?: string;
  fileName?: string;
  page: number;
  excerpt?: string;
};

/** Cached transfer/application variant for mature cards (generated in batches on opt-in). */
export type CardTransferQ = {
  q: string;
  a: string;
  kind: 'apply' | 'spot_error';
};

/** A highlight saved directly on a PDF page inside Living Script Studio. */
export type PdfHighlight = {
  id: string;
  fileId: string;
  page: number;
  text: string;
  note?: string;
  color?: 'yellow' | 'green' | 'blue' | 'rose';
  createdAt: number;
};

/** A flashcard. With `html` the sides are (sanitised) HTML that may contain images and audio, like Anki cards. */
export type Card = {
  id: string;
  front: string;
  back: string;
  /** Optional hint / mnemonic revealed before flipping the card. */
  hint?: string;
  /** Temporarily excluded from scheduled reviews without deleting the card. */
  suspended?: boolean;
  /** Skipped for today (`YYYY-MM-DD`): automatically returns tomorrow. */
  buriedUntil?: string;
  /** Sibling group id (e.g. multi-cloze or image occlusion siblings) so related cards are spaced apart. */
  siblingGroup?: string;
  html?: boolean;
  /** Marked with ★ (Anki: tag "marked"). */
  marked?: boolean;
  /** Imported Anki cards: id of the note type look (CSS in `Deck.styles`) and the wrapping class (`card card1`). */
  styleId?: string;
  cardClass?: string;
  /** Free tags (also taken over from Anki notes). */
  tags?: string[];
  /** Only in older data: an automatic "reversed" twin card. Such cards are removed when the data is loaded
   *  (both directions are learned with "Definition zuerst" instead). */
  reverseOf?: string;
  createdAt: number;
  updatedAt?: number;
  srs: Srs;
  /** Made by one "Mit KI erstellen" (its parts know each other's questions). */
  run?: string;
  /** Exact source anchor back to a PDF page / excerpt in Living Script Studio. */
  sourceRef?: CardSourceRef;
  /** Cached transfer check variant for mature cards (opt-in, zero re-generation cost). */
  transferQ?: CardTransferQ;
  /** Timestamp when a mock exam / skill mistake flagged this card for priority retesting. */
  retestBoostAt?: number;
  /** Optional interactive FSRS Action-Card simulator/mission embedded into the card. */
  action?: CardAction;
};
export type QuizQuestion = { question: string; options: string[]; answer: number; explanation: string };
export type MockQuestion = {
  id: string;
  /** mc = multiple choice, short = short answer, open = longer written answer */
  type: 'mc' | 'short' | 'open';
  question: string;
  options?: string[];
  answer?: number;
  points: number;
  solution: string;
  criteria?: string;
};
export type MockResult = {
  perQuestion: Record<string, { points: number; feedback: string }>;
  total: number;
  max: number;
  percent: number;
  grade: string;
  passed: boolean;
  summary: string;
  strengths: string[];
  improve: string[];
};
/** A mock exam ("Probeprüfung") written by the AI for the learner's level. */
export type MockExam = {
  id: string;
  createdAt: number;
  status: 'generating' | 'ready' | 'running' | 'submitted' | 'grading' | 'graded' | 'error';
  error?: string;
  level: string;
  detail: string;
  minutes: number;
  scope: 'deck' | 'course';
  scale: 'ch' | 'de' | 'at' | 'pct';
  title: string;
  instructions: string;
  questions: MockQuestion[];
  answers: Record<string, string | number>;
  startedAt?: number;
  /** Pause: since when it is paused, and how long all earlier pauses took (the clock stops meanwhile). */
  pausedAt?: number;
  pausedMs?: number;
  pauses?: number;
  submittedAt?: number;
  result?: MockResult;
  /** Cards from the mistakes were already created. */
  mistakesLearned?: boolean;
  /** Shared by a friend: their name and (if sent) their result to compare with. */
  friend?: { name: string; grade?: string; percent?: number; passed?: boolean; scale?: string };
};
export type MockHistory = { at: number; title: string; level: string; percent: number; grade: string; passed: boolean; scale: string };
export type PodcastLine = { speaker: 'A' | 'B'; text: string; chapter?: string };
export type PodcastMeta = { title?: string; voiceA?: string; voiceB?: string; createdAt?: number; minutes?: number };
export type ChatMsg = { role: 'user' | 'assistant'; content: string; /** Pictures sent along (JPEG data addresses) – only for models that read images. */ images?: string[] };
export type PathResult = { stars: number; best: number; at: number };

export type Deck = {
  id: string;
  courseId: string;
  name: string;
  slug: string;
  createdAt: number;
  /** Last change (used to merge synced copies). */
  updatedAt?: number;
  cards: Card[];
  source: string;
  /** Original files of the material (PDF presentations), stored like pictures; shown under "Lernmaterial". */
  files?: DeckFile[];
  /** Saved highlights on PDF pages inside Living Script Studio. */
  highlights?: PdfHighlight[];
  summary?: string;
  /** Mind map of the material (Merkora graphic, drawn like the card graphics). */
  mindmap?: Diagram;
  /** Short explanations of mind map terms (made once by the AI, kept). */
  mindmapNotes?: Record<string, string>;
  /** Best time in the matching game (ms). */
  matchBest?: number;
  /** What is asked when learning: the term (front, default), the definition (back) or mixed. */
  askSide?: AskSide;
  /** Optional explicit TTS speech language for front / back (compatible with `SpeechLang`). */
  frontLang?: string;
  backLang?: string;
  /** Per-deck daily limits overriding global settings (optional). */
  newPerDay?: number;
  maxReviewsPerDay?: number;
  /** Pinned at top of course / library. */
  pinned?: boolean;
  /** Archived decks are hidden from active library & global due counts without deleting them. */
  archived?: boolean;
  /** Explicit drag-and-drop sort position within its course/folder. */
  order?: number;
  quiz?: QuizQuestion[];
  podcast?: PodcastLine[];
  podcastMeta?: PodcastMeta;
  chat: ChatMsg[];
  /** Cover: colour, pattern and icon (lib/look.ts); without it an automatic one. */
  cover?: import('./look').DeckCover;
  /** Learning path: result per level index. */
  path?: Record<string, PathResult>;
  /** CSS of imported Anki note types (colours, fonts, layout), by note type id. */
  styles?: Record<string, string>;
  /** Folder inside the course (see `Course.folders`); none = directly in the course. */
  folderId?: string;
  /** Extra new cards allowed today ("Heute mehr neue Karten"). */
  newBoost?: { day: string; n: number };
  /** Current mock exam and earlier results. */
  mockExam?: MockExam;
  /** Practice sets („Aufgaben“): math tasks, Java programming tasks, labs – with progress. */
  practice?: PracticeSet[];
  mockHistory?: MockHistory[];
};
/** A stored material file (media id = `id`). */
export type DeckFile = { id: string; name: string; size: number; addedAt: number; /** MIME type (missing on older entries = PDF) */ type?: string; /** Per-file extracted text so multi-file decks never clone combined source onto each document */ text?: string };
/** A file or text note stored directly in a course/module Materialbox (reusable for decks & skills without re-uploading). */
export type CourseMaterial = {
  id: string;
  name: string;
  size: number;
  addedAt: number;
  type?: string;
  /** Extracted text cached once at upload time so creating decks or skills is immediate. */
  text: string;
  /** True when the original binary file lives in the media store under `id`. */
  isFile?: boolean;
};
/** A folder inside a course that groups decks. */
export type Folder = { id: string; name: string };
export type CourseArchiveSummary = {
  archivedAt: number;
  cardsTotal: number;
  cardsLearned: number;
  mastery: number;
  studyMinutes: number;
  mocksPassed: number;
  grade?: number | null;
  note?: string;
};
export type Course = {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  folders?: Folder[];
  materials?: CourseMaterial[];
  pinned?: boolean;
  archived?: boolean;
  archiveSummary?: CourseArchiveSummary;
  color?: number;
  icon?: CoverIcon;
  ects?: number;
  semester?: string;
  moduleStatus?: 'active' | 'passed' | 'planned';
  targetGrade?: number;
};
export type Workspace = { id: string; name: string; slug: string };
export type Review = { deckId: string; cardId: string; at: number; rating: Rating };
/** An exam date linked to the decks it covers. */
export type Exam = {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM (optional) */
  time?: string;
  /** Single decks of the exam. */
  deckIds: string[];
  /** Whole courses / folders: every deck in them belongs to the exam, also decks added later. */
  courseIds?: string[];
  folderIds?: string[];
  /** Linked Skills for this exam (for combined exam autopilot & daily plan priority). */
  skillIds?: string[];
  note?: string;
  /** Optional achieved grade & weight synced with the Grade Calculator. */
  grade?: number | null;
  gradeWeight?: number;
  createdAt: number;
  updatedAt?: number;
};

export type JobKind = 'summary' | 'quiz' | 'cards' | 'practice' | 'podcast';
export type JobStatus = 'queued' | 'running' | 'done' | 'error' | 'cancelled';
export type Job = {
  id: string;
  kind: JobKind;
  deckId: string;
  title: string;
  status: JobStatus;
  createdAt: number;
  finishedAt?: number;
  error?: string;
  /** Where the work happens: on the provider's servers (survives closing the window) or in this tab. */
  mode?: 'openai-bg' | 'anthropic-batch' | 'tab';
  remoteId?: string;
  params: Record<string, unknown>;
  seen?: boolean;
  attempts?: number;
  /** Card jobs: how many cards were added, and how many of them with a graphic. */
  made?: number;
  graphics?: number;
  /** Card jobs: the topic list of the part (first answer) and the topic numbers its cards cover. */
  topics?: string[];
  hits?: number[];
};

export type PipAccessory = 'none' | 'gradcap' | 'goggles' | 'coffee' | 'headphones' | 'crown';

export type Game = {
  xpByDay: Record<string, number>;
  dailyGoal: number;
  /** Study minutes per day (YYYY-MM-DD). */
  minutesByDay?: Record<string, number>;
  /** Mastery per deck, one snapshot per day (for the weekly review). */
  masterySnaps?: Record<string, Record<string, number>>;
  /** Aquarium: unlocked inhabitants (id → time). */
  aquarium?: Record<string, number>;
  /** Sea creature IDs manually selected to appear in the Start-page hero banner (`undefined` = auto). */
  bannerCreatures?: string[];
  /** Week (its Sunday) whose review was closed. */
  weekSeen?: string;
  /** Streak protection: up to 2 freezes (earned every 7 streak days) and dates frozen YYYY-MM-DD. */
  streakFreezes?: number;
  frozenDays?: string[];
  /** Highest 7-day streak milestone that already granted a Streak-Schutz freeze. */
  lastFreezeAwardStreak?: number;
  /** Custom companion name (default Pip) and equipped aquarium milestone accessory. */
  pipName?: string;
  pipAccessory?: PipAccessory;
};

export type UserProfile = 'uni' | 'school' | 'work' | 'self';
export type Palette = 'ozean' | 'indigo' | 'wald' | 'sonne' | 'beere' | 'graphit' | 'bunt' | 'klassisch';
export type ExperienceMode = 'playful' | 'balanced' | 'calm';
export type AiStyle = 'balanced' | 'compact' | 'visual' | 'academic';
export type ReasoningEffort = 'auto' | 'low' | 'medium' | 'high';
export type SoundPlayerStyle = 'compact' | 'retro';
export type Settings = {
  provider: Provider;
  model: string;
  baseUrl: string;
  setupDone: boolean;
  /** Optional learner first name for greetings & tutor personalization. */
  displayName?: string;
  /** Learner role picked during onboarding (uni, school, work, self). */
  profile?: UserProfile;
  /** Gamification & animation mood: playful, balanced, or calm & focus. */
  experienceMode?: ExperienceMode;
  /** System-wide AI explanation preference. */
  aiStyle?: AiStyle;
  /** Thinking / reasoning depth for reasoning models ('auto' | 'low' | 'medium' | 'high'). */
  reasoningEffort?: ReasoningEffort;
  /** Optional personal interests / example domains used by AI explanations. */
  aiInterests?: string;
  /** Optional custom instruction appended to AI system prompts. */
  aiCustomPrompt?: string;
  /** Automatically read aloud flashcard fronts/answers during card sessions. */
  autoSpeakCards?: boolean;
  /** Tools Hub visibility preset ('all' | 'school' | 'uni_stem' | 'languages' | 'minimal'). */
  focusProfile?: FocusProfileId;
  /** Selected learner subject domains powering the adaptive Dashboard Cockpit & mission recommendations. */
  learnerDomains?: LearnerDomain[];
  /** Hides the entire Dashboard Lern-Cockpit when true. */
  cockpitHidden?: boolean;
  /** Dashboard widget IDs hidden by the user (`weekReview`, `cockpit`, `dailyPlan`, `tiles`, `pomodoro`, `todos`). */
  homeHidden?: HomeWidgetId[];
  /** Custom display order of Dashboard widgets. */
  homeOrder?: HomeWidgetId[];
  /** Hides the interactive FSRS coral reef zones and seafloor reef props in the Start banner when true. */
  hideHomeReef?: boolean;
  /** Custom ordered Quick-Launch items (`app:*`, `tool:*`, `course:*`, `skill:*`) shown in the Cockpit. */
  cockpitItems?: string[];
  /** @deprecated Legacy Cockpit flags kept optional for saved state compatibility. */
  cockpitHideChallenges?: boolean;
  cockpitHideTools?: boolean;
  /** Per-tool IDs manually hidden in the Tools Hub directory. */
  hiddenTools?: string[];
  /** UI language ('de' | 'en' | 'fr'). */
  uiLang?: UiLang;
  /** Desktop: global quick-capture shortcut enabled and accelerator string (default Alt+Shift+M). */
  globalShortcutOn?: boolean;
  globalShortcut?: string;
  /** Anthropic: use the Message Batches API so work continues after the window is closed. */
  claudeBatch: boolean;
  /** Characters and animations. */
  animations: boolean;
  /** Colour scheme. */
  theme: 'system' | 'light' | 'dark';
  /** Colour world: the main colour plus six accent colours ("bunt" by default). */
  palette?: Palette;
  /** Subtle sounds (checking off, right/wrong, level up) and their volume 0–1. */
  uiSounds?: boolean;
  soundVolume?: number;
  /** Pip shows a short tip per page now and then (on by default). */
  pipTips?: boolean;
  /** Floating "Markieren & Pip fragen" toolbar when selecting learning text (on by default). */
  selectionPipBar?: boolean;
  /** Glass look: sidebar, bars and windows slightly see-through (on by default). */
  glass?: boolean;
  /** Base text size preference ('normal' | 'large'). */
  fontScale?: 'normal' | 'large';
  /** Remembered daily plan time budget on Dashboard (15 | 30 | 45 minutes). */
  dailyPlanBudget?: 15 | 30 | 45;
  /** Vacation mode: protects streak without deducting freezes while `vacationUntil >= today` (YYYY-MM-DD). */
  vacationUntil?: string;
  /** Audio player visual style on Start & in Popup: practical Hi-Fi deck ('compact', default) or full FM dial ('retro'). */
  soundPlayerStyle?: SoundPlayerStyle;
  /** The short introduction with Pip was finished or skipped. */
  tourDone?: boolean;
  /** New cards per course and day, shared by its decks (the rest waits for the next days). */
  newPerDay: number;
  /** Planning: FSRS (like Anki 23+) instead of the classic intervals, with the desired chance to still know a card. */
  fsrs?: boolean;
  retention?: number;
  /** Mock exams: education level, subject/semester and grading scale (asked once, then prefilled). */
  eduLevel?: string;
  eduDetail?: string;
  /** „Mit KI erstellen“ → Automatisch: compact (default) or thorough. */
  cardDensity?: 'compact' | 'thorough';
  /** Skills: „Wo lernst du gerade?“ as typed there (free text). */
  skillLevel?: string;
  /** Skills onboarding: interests (topic categories), goal, done. */
  skillInterests?: import('./topicPool').TopicCat[];
  skillGoal?: 'exam' | 'job' | 'fun';
  skillOnboarded?: boolean;
  gradeScale?: 'ch' | 'de' | 'at' | 'pct';
  /** Name shown to friends when sharing a deck. */
  shareName?: string;
  /** The start page hint about the missing API key was closed (the app works without AI too). */
  noKeyHintClosed?: boolean;
  /** Show the estimated AI tokens and costs before a task (on by default). */
  showCosts?: boolean;
  /** Reading aloud: voice (voiceURI), speed, auto-read, offline Piper Neural-TTS, AI studio TTS, and auto language detection. */
  speechVoice?: string;
  speechRate?: number;
  speechAuto?: boolean;
  speechEngine?: 'neural' | 'system';
  speechNeuralVoice?: string;
  speechAutoLang?: boolean;
  speechAiMode?: 'off' | 'languages' | 'always';
  speechAiVoice?: string;
  /** Key words on AI cards in bold (on by default). */
  boldKeywords?: boolean;
  /** Start page: "Heute fällig" folded; statistics: what is open; library: tiles or list. */
  homeDueCollapsed?: boolean;
  homeTodosCollapsed?: boolean;
  statsOpen?: { section?: boolean; groups?: string[] };
  libraryView?: 'tiles' | 'list';
  /** Merkora Tools: pinned favorite tools and sidebar collapse state. */
  pinnedTools?: string[];
  toolsSidebarCollapsed?: boolean;
  /** Daily goals on the start page (cards learned, minutes, skill tasks). */
  cardGoal?: number;
  minuteGoal?: number;
  skillDailyGoal?: number;
  /** "Meine Decks" on the start page. */
  homeDeckSort?: 'due' | 'studied' | 'created';
  /** "Mit Grafiken" when creating cards with AI (default on). */
  cardGraphics?: boolean;
  /** The one-time tip on the deck page was closed. */
  seenDeckTip?: boolean;
  /** While learning, sometimes ask a hidden label of a card's graphic (default on). */
  quizGraphics?: boolean;
  /** Take models and figures from PDF slides onto AI cards (on by default). */
  slideFigures?: boolean;
  /** Send pictures of PDF slides with figures to the AI (default on, only for models that read images). */
  slideImages?: boolean;
  /** Own server ("custom"): the model reads images. */
  customVision?: boolean;
  /** Code of programming tasks may be run online (wandbox.org) – asked once. */
  onlineCodeOk?: boolean;
  /** Own price in US-$ per 1M tokens (input/output) – overrides the price list. */
  priceIn?: number;
  priceOut?: number;
  /** Daily reminder at a time of day (HH:MM). */
  reminderOn: boolean;
  reminderTime: string;
  /** Desktop: keep running in the tray when the window is closed. */
  trayOnClose: boolean;
  /** Pomodoro phases in minutes. */
  pomodoroWork: number;
  pomodoroBreak: number;
  /** Pomodoro: longer break after every 4th round (default 15 min). */
  pomodoroLongBreak?: number;
  /** Pomodoro: daily focus-round goal (default 4). */
  pomodoroGoal?: number;
  /** Pomodoro: automatically start next work round after break ends. */
  pomodoroAutoStart?: boolean;
  /** Pomodoro: automatically start/resume ambient sounds in focus phase and pause in break. */
  pomodoroAutoSound?: boolean;
  /** Pomodoro: chime at the end of a round (default on). */
  pomodoroSound?: boolean;
  /** Use a different AI model for the chat (tutor, explanations, grading) than for generating content. */
  chatSeparate: boolean;
  chatProvider: Provider;
  chatModel: string;
  chatBaseUrl: string;
};

export type ScratchNote = {
  id: string;
  title: string;
  body: string;
  courseId?: string;
  updatedAt: number;
};

export type Data = {
  version: 2;
  workspaces: Workspace[];
  courses: Course[];
  decks: Deck[];
  reviews: Review[];
  settings: Settings;
  game: Game;
  jobs: Job[];
  /** Exam dates (calendar). */
  exams: Exam[];
  /** To-dos on the start page. */
  todos?: Todo[];
  /** Skills: learning by doing, without decks (lib/skills.ts). */
  skills?: Skill[];
  /** Homework assignments and interactive worksheets (lib/homework.ts). */
  homework?: HomeworkDoc[];
  /** Grade calculator state & settings (lib/grades.ts). */
  grades?: StoredGrades;
  /** Trading simulator portfolio, trades and academy progress (lib/tradingEngine.ts). */
  trading?: TradingState;
  /** Weekly timetable & semester schedule entries (lib/timetable.ts). */
  timetable?: TimetableEntry[];
  /** Scheduled study blocks placed in the Weekly & Semester Planner (lib/planner.ts). */
  studyBlocks?: StudyBlock[];
  /** Custom user timelines (lib/timelines.ts). */
  timelines?: TimelineDoc[];
  /** Lightweight vector PDF annotations (strokes, highlights, margin notes). */
  pdfAnnotations?: PdfAnnotationDoc[];
  /** Structured Markdown / Cornell notes with [[Wiki-Links]] per course. */
  courseNotes?: CourseNote[];
  /** Scratchpad notes (Tools › Notizblock), synced & backed up across devices. */
  scratchNotes?: ScratchNote[];
  /** Custom user Quicklinks to external websites / study portals (lib/quickLinks.ts). */
  quickLinks?: QuickLink[];
  /** Deleted ids with time – so a sync doesn't bring them back. */
  deleted?: Record<string, number>;
  /** When this copy was last saved (to pick the newest copy on start). */
  savedAt?: number;
};

export type Consent = 'unset' | 'all' | 'none' | 'custom';
export type Privacy = { consent: Consent; keepData: boolean; keepKey: boolean };

const DATA_KEY = 'merkora.data';
const KEY_KEY = 'merkora.apikey';
const CHAT_KEY_KEY = 'merkora.chatkey';
const PRIVACY_KEY = 'merkora.privacy';
const OLD = { data: 'lernblitz.data', key: 'lernblitz.apikey', privacy: 'lernblitz.privacy' };

const localStore = (): Storage | undefined => (typeof localStorage !== 'undefined' ? localStorage : undefined);
const sessionStore = (): Storage | undefined => (typeof sessionStorage !== 'undefined' ? sessionStorage : undefined);

function safeGet(store: Storage | undefined, k: string): string | null {
  if (!store) return null;
  try {
    return store.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(store: Storage | undefined, k: string, v: string | null): boolean {
  if (!store) return false;
  try {
    if (v === null) store.removeItem(k);
    else store.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}

const defaultSettings = (): Settings => ({
  provider: 'openrouter',
  model: '',
  baseUrl: '',
  setupDone: false,
  claudeBatch: true,
  animations: true,
  theme: 'system',
  palette: 'ozean',
  experienceMode: 'playful',
  soundPlayerStyle: 'compact',
  aiStyle: 'balanced',
  newPerDay: DEFAULT_NEW_PER_DAY,
  fsrs: true,
  retention: 0.9,
  reminderOn: true,
  reminderTime: '18:00',
  trayOnClose: false,
  pomodoroWork: 25,
  pomodoroBreak: 5,
  chatSeparate: false,
  chatProvider: 'openrouter',
  chatModel: '',
  chatBaseUrl: '',
});

const defaultGame = (): Game => ({ xpByDay: {}, dailyGoal: 50 });

const SAMPLE_PAIRS: [string, string][] = [
  ['Was ist verteiltes Lernen (Spaced Repetition)?', 'Wiederholen in wachsenden Abständen, kurz bevor man etwas vergessen würde.'],
  ['Was beschreibt die Vergessenskurve?', 'Wie schnell Gelerntes ohne Wiederholung verloren geht – anfangs schnell, dann langsamer.'],
  ['Was ist aktives Erinnern (Active Recall)?', 'Wissen aus dem Gedächtnis abrufen, statt es nur noch einmal zu lesen.'],
  ['Warum helfen Karteikarten beim Lernen?', 'Sie zwingen zum aktiven Erinnern und lassen sich gezielt wiederholen.'],
  ['Was bedeutet „Interleaving“?', 'Verschiedene Themen oder Aufgabentypen beim Üben abwechseln.'],
  ['Was ist die Feynman-Methode?', 'Ein Thema so einfach erklären, als würde man es einem Kind beibringen – Lücken werden sichtbar.'],
  ['Wie lang sollte eine Lerneinheit nach der Pomodoro-Technik sein?', 'Etwa 25 Minuten konzentriert lernen, dann 5 Minuten Pause.'],
  ['Was ist der Testeffekt?', 'Sich selbst abzufragen festigt Wissen stärker als erneutes Lesen.'],
  ['Was ist Elaboration beim Lernen?', 'Neues Wissen mit Bekanntem verknüpfen, indem man sich fragt, wie und warum etwas zusammenhängt.'],
  ['Was ist die Loci-Methode?', 'Lernstoff gedanklich an bekannten Orten ablegen, z. B. entlang eines Wegs durch die eigene Wohnung.'],
];

function sampleData(): Data {
  const now = Date.now();
  const ws: Workspace = { id: uid(), name: 'Erster Workspace', slug: 'erster-workspace' };
  const course: Course = { id: uid(), workspaceId: ws.id, name: 'Erster Kurs', slug: 'erster-kurs' };
  // All sample cards start fresh: no learning progress.
  const cards: Card[] = SAMPLE_PAIRS.map(([front, back]) => ({ id: uid(), front, back, createdAt: now, srs: newSrs(now) }));
  const deck: Deck = {
    id: uid(),
    courseId: course.id,
    name: 'Mein erstes Deck',
    slug: 'mein-erstes-deck',
    createdAt: now,
    cards,
    source:
      'Lerntechniken im Überblick\n\nVerteiltes Lernen (Spaced Repetition) bedeutet, Lernstoff in wachsenden Abständen zu wiederholen. ' +
      'Die Vergessenskurve zeigt, dass wir Neues ohne Wiederholung schnell vergessen. Aktives Erinnern – also das Abrufen aus dem Gedächtnis – ' +
      'festigt Wissen stärker als erneutes Lesen (Testeffekt). Interleaving mischt verschiedene Themen beim Üben. Die Feynman-Methode deckt ' +
      'Wissenslücken auf, indem man ein Thema ganz einfach erklärt. Die Pomodoro-Technik teilt Lernzeit in 25-Minuten-Blöcke mit kurzen Pausen. ' +
      'Elaboration verknüpft Neues mit Bekanntem, die Loci-Methode legt Wissen gedanklich an vertrauten Orten ab.',
    chat: [],
  };
  return {
    version: 2,
    workspaces: [ws],
    courses: [course],
    decks: [deck],
    reviews: [],
    settings: defaultSettings(),
    game: defaultGame(),
    jobs: [],
    exams: [],
  };
}

/** Models that turned out unusable are replaced by their successor. */
const RETIRED_MODELS: Record<string, string> = { 'nvidia/nemotron-3-ultra-550b-a55b:free': 'nvidia/nemotron-3.5-super-vl:free' };
const migrateSettings = (s: Settings): Settings => {
  const mode = s.experienceMode === 'calm' ? 'calm' : 'playful';
  const migratedFromBalanced = s.experienceMode === 'balanced';
  return {
    ...s,
    experienceMode: mode,
    ...(migratedFromBalanced || !s.experienceMode ? { animations: true, pipTips: true } : {}),
    model: RETIRED_MODELS[s.model] ?? s.model,
    chatModel: RETIRED_MODELS[s.chatModel] ?? s.chatModel,
  };
};

/** Brings older saved data up to date. */
export function normalize(raw: unknown): Data | null {
  const d = raw as Partial<Data> & { version?: number };
  if (!d || typeof d !== 'object' || !Array.isArray(d.decks)) return null;
  let decks = d.decks as Deck[];
  let reviews = (d.reviews as Review[]) ?? [];
  if ((raw as { version?: number }).version === 1) {
    // Version 1 shipped the sample deck with made-up progress – start it fresh.
    const now = Date.now();
    const sample = decks.find((x) => x.slug === 'mein-erstes-deck');
    if (sample) {
      decks = decks.map((x) => (x === sample ? { ...x, cards: x.cards.map((c) => ({ ...c, srs: newSrs(now) })) } : x));
      reviews = reviews.filter((r) => r.deckId !== sample.id);
    }
  }
  // the reversed twin cards are gone (and marked deleted, so a synced copy does not bring them back)
  const twins = decks.flatMap((x) => (x.cards ?? []).filter((c) => c.reverseOf).map((c) => c.id));
  const deleted = { ...(d.deleted ?? {}) };
  if (twins.length) {
    const now = Date.now();
    for (const id of twins) deleted[id] = now;
    decks = decks.map((x) => ({ ...x, cards: (x.cards ?? []).filter((c) => !c.reverseOf) }));
  }
  const rawGame: Game = { ...defaultGame(), ...(d.game ?? {}) };
  if (rawGame.bannerCreatures !== undefined) {
    if (Array.isArray(rawGame.bannerCreatures)) {
      rawGame.bannerCreatures = rawGame.bannerCreatures.filter((id): id is string => typeof id === 'string');
    } else {
      delete rawGame.bannerCreatures;
    }
  }
  return {
    version: 2,
    workspaces: d.workspaces ?? [],
    courses: d.courses ?? [],
    decks: decks.map((x) => ({ ...x, chat: x.chat ?? [], source: x.source ?? '', cards: x.cards ?? [] })),
    reviews,
    settings: migrateSettings({ ...defaultSettings(), ...(d.settings ?? {}) }),
    game: rawGame,
    jobs: d.jobs ?? [],
    exams: d.exams ?? [],
    todos: d.todos ?? [],
    skills: d.skills ?? [],
    homework: Array.isArray(d.homework) ? d.homework : [],
    ...(normalizeStoredGrades(d.grades) ? { grades: normalizeStoredGrades(d.grades)! } : {}),
    ...(d.trading ? { trading: normalizeTradingState(d.trading) } : {}),
    ...(Array.isArray(d.timetable) ? { timetable: d.timetable } : {}),
    ...(Array.isArray(d.studyBlocks) ? { studyBlocks: d.studyBlocks } : {}),
    ...(Array.isArray(d.timelines) ? { timelines: d.timelines } : {}),
    ...(Array.isArray(d.pdfAnnotations) ? { pdfAnnotations: d.pdfAnnotations } : {}),
    ...(Array.isArray(d.courseNotes) ? { courseNotes: d.courseNotes } : {}),
    ...(Array.isArray(d.scratchNotes) ? { scratchNotes: d.scratchNotes } : {}),
    quickLinks: normalizeQuickLinks(d.quickLinks),
    deleted,
    savedAt: d.savedAt,
  };
}

// Desktop app (Tauri/Rust): learning data is also written to a save file with daily backups.
export { desktop, isAndroid, isDesktop } from './desktop';

function loadPrivacy(): Privacy {
  const raw = safeGet(localStore(), PRIVACY_KEY) ?? safeGet(localStore(), OLD.privacy);
  // The learning progress is always saved automatically on this device (the core of the app).
  if (isDesktop) return { consent: 'all', keepKey: true, ...(raw ? safeParse(raw) : {}), keepData: true } as Privacy;
  if (raw) {
    const p = safeParse(raw);
    if (p) return { consent: 'unset', keepKey: false, ...p, keepData: true };
  }
  return { consent: 'unset', keepData: true, keepKey: false };
}
function safeParse(raw: string): Partial<Privacy> | null {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

let privacy: Privacy = loadPrivacy();
let data: Data = sampleData();
let apiKey = '';
let chatKey = '';
let storageWarning = '';
let savedAt = 0;

type Snapshot = { data: Data; apiKey: string; chatKey: string; privacy: Privacy; storageWarning: string; savedAt: number };
let snapshot: Snapshot = { data, apiKey, chatKey, privacy, storageWarning, savedAt };
const listeners = new Set<() => void>();

/** Loads saved data (desktop save file, IndexedDB, then older browser-storage copies). Call once before rendering. */
export async function initStore() {
  apiKey =
    safeGet(localStore(), KEY_KEY) ?? safeGet(sessionStore(), KEY_KEY) ?? safeGet(localStore(), OLD.key) ?? safeGet(sessionStore(), OLD.key) ?? '';
  chatKey = safeGet(localStore(), CHAT_KEY_KEY) ?? safeGet(sessionStore(), CHAT_KEY_KEY) ?? '';
  let loaded: Data | null = null;
  if (desktop) {
    try {
      const raw = await desktop.loadData();
      loaded = raw ? normalize(JSON.parse(raw)) : null;
    } catch {
      loaded = null;
    }
    // Desktop app: the save file is the primary source of truth. Only fall back to IndexedDB
    // when no save file exists yet (e.g. migration from browser storage), avoiding cold-start IDB latency.
    if (!loaded) {
      try {
        loaded = normalize(await kvGet(DATA_KEY));
      } catch {
        /* IndexedDB blocked */
      }
    }
  } else {
    try {
      loaded = normalize(await kvGet(DATA_KEY));
    } catch {
      /* IndexedDB blocked */
    }
  }
  if (!loaded) {
    const raw = safeGet(sessionStore(), DATA_KEY) ?? safeGet(localStore(), OLD.data) ?? safeGet(sessionStore(), OLD.data);
    if (raw) {
      try {
        loaded = normalize(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    }
  }
  data = loaded ?? sampleData();
  safeSet(localStore(), OLD.data, null);
  safeSet(sessionStore(), OLD.data, null);
  safeSet(localStore(), OLD.key, null);
  safeSet(sessionStore(), OLD.key, null);
  safeSet(localStore(), OLD.privacy, null);
  lastSavedData = data;
  emit();
  if (privacy.keepData && !isPopupWindow) void collectMediaGarbage();
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastSavedData: Data | null = null;
/** Saves the learning data right away (automatic, a moment after every change). */
function persistNow(sync = false) {
  saveTimer = null;
  if (data === lastSavedData) return;
  const targetData = data;
  const stamped: Data = { ...targetData, savedAt: Date.now() };
  const done = () => {
    lastSavedData = targetData;
    setWarning('');
    setSaved(stamped.savedAt!);
  };
  const failed = () => setWarning('Dein Lernstand konnte gerade nicht gespeichert werden (Speicher voll oder blockiert). Lade zur Sicherheit eine Sicherung herunter.');
  let pending: Promise<unknown> = Promise.resolve();
  if (desktop) {
    const json = JSON.stringify(stamped);
    pending = (sync ? desktop.saveDataNow(json) : desktop.saveData(json)).then(done, failed);
  } else {
    // In the desktop app the save file (with daily backups) is the store; in Web/PWA use IndexedDB.
    pending = kvSet(DATA_KEY, stamped).then(done, failed);
  }
  safeSet(sessionStore(), DATA_KEY, null);
  return pending;
}
function setWarning(w: string) {
  if (w === storageWarning) return;
  storageWarning = w;
  snapshot = { ...snapshot, storageWarning };
  listeners.forEach((l) => l());
}
function setSaved(t: number) {
  savedAt = t;
  snapshot = { ...snapshot, savedAt };
  listeners.forEach((l) => l());
}
export function flush(): Promise<unknown> {
  if (isPopupWindow) return Promise.resolve();
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
    return persistNow(true) ?? Promise.resolve();
  }
  if (data !== lastSavedData) {
    return persistNow(true) ?? Promise.resolve();
  }
  return Promise.resolve();
}
// Safety net: save at least every 30 seconds while the app is open (main window only).
const isPopupWindow = typeof window !== 'undefined' && window.location.pathname.startsWith('/popup/');
if (typeof window !== 'undefined' && !isPopupWindow) setInterval(() => persistNow(), 30000);
if (typeof window !== 'undefined' && !isPopupWindow) {
  window.addEventListener('pagehide', () => void flush());
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && void flush());
  // Desktop app: the window waits for the last save before it closes.
  desktop?.onClose(() => flush().then(() => undefined));
}

function persistApiKey() {
  if (isPopupWindow) return;
  safeSet(privacy.keepKey ? localStore() : sessionStore(), KEY_KEY, apiKey || null);
  safeSet(privacy.keepKey ? sessionStore() : localStore(), KEY_KEY, null);
}
function persistChatKey() {
  if (isPopupWindow) return;
  safeSet(privacy.keepKey ? localStore() : sessionStore(), CHAT_KEY_KEY, chatKey || null);
  safeSet(privacy.keepKey ? sessionStore() : localStore(), CHAT_KEY_KEY, null);
}
function persistPrivacy() {
  if (isPopupWindow) return;
  if (privacy.consent !== 'unset') safeSet(localStore(), PRIVACY_KEY, JSON.stringify(privacy));
  persistApiKey();
  persistChatKey();
}

function persist() {
  if (isPopupWindow) return;
  if (typeof window !== 'undefined') {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(persistNow, 250);
  }
}

function emit() {
  setSchedulerOptions({ fsrs: !!data.settings.fsrs, retention: data.settings.retention ?? 0.9 });
  snapshot = { data, apiKey, chatKey, privacy, storageWarning, savedAt };
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const getState = () => snapshot;

export function useStore<T>(sel: (s: Snapshot) => T): T {
  return useSyncExternalStore(subscribe, () => sel(snapshot));
}
export const useData = () => useStore((s) => s.data);

type PopupPatch = Partial<Pick<Data, 'todos' | 'settings' | 'game' | 'deleted'>>;
type AddedDeckCards = { deckId: string; cards: Card[] }[];
type StoreChannelMsg =
  | {
      sender?: string;
      fromMain: true;
      todos?: Data['todos'];
      settings?: Data['settings'];
      game?: Data['game'];
      decks?: Data['decks'];
    }
  | {
      sender?: string;
      fromPopup: true;
      reqId: string;
      patch: PopupPatch;
      addedDeckCards?: AddedDeckCards;
    }
  | {
      sender?: string;
      type: 'ack';
      reqId: string;
    }
  | {
      sender?: string;
      type: 'popup-hello' | 'popup-bye' | 'main-ping';
    };

/** Only non-sensitive UI/tool settings may be patched from popup windows via BroadcastChannel (never provider/baseUrl/model/keys). */
const SAFE_POPUP_SETTINGS_KEYS = new Set<keyof Settings>([
  'pomodoroWork',
  'pomodoroBreak',
  'pomodoroLongBreak',
  'pomodoroGoal',
  'pomodoroAutoStart',
  'pomodoroAutoSound',
  'pomodoroSound',
  'soundPlayerStyle',
  'uiSounds',
  'soundVolume',
  'theme',
  'palette',
  'glass',
  'animations',
  'fontScale',
]);

function filterPopupSettings(raw: unknown): Partial<Settings> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const src = raw as Record<string, unknown>;
  const out: Partial<Settings> = {};
  let any = false;
  for (const key of SAFE_POPUP_SETTINGS_KEYS) {
    if (key in src) {
      (out as Record<string, unknown>)[key] = src[key];
      any = true;
    }
  }
  return any ? out : undefined;
}

const STORE_WIN_ID = Math.random().toString(36).slice(2, 10);
const storeChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('merkora-store-v1') : null;
const pendingPopupAcks = new Map<string, ReturnType<typeof setTimeout>>();
const activePopups = new Set<string>();

function mergePopupPatch(base: Data, patch: PopupPatch, addedDeckCards?: AddedDeckCards): Data {
  let decks = base.decks;
  if (Array.isArray(addedDeckCards) && addedDeckCards.length) {
    const byDeck = new Map(addedDeckCards.map((entry) => [entry.deckId, entry.cards]));
    decks = base.decks.map((dk) => {
      const extra = byDeck.get(dk.id);
      if (!Array.isArray(extra) || !extra.length) return dk;
      const existingIds = new Set(dk.cards.map((c) => c.id));
      const fresh = extra.filter((c) => c && typeof c.id === 'string' && !existingIds.has(c.id));
      return fresh.length ? { ...dk, cards: [...dk.cards, ...fresh] } : dk;
    });
  }
  const safeSettings = filterPopupSettings(patch.settings);
  const safeTodos = Array.isArray(patch.todos) ? patch.todos : undefined;
  const safeGame = patch.game && typeof patch.game === 'object' ? patch.game : undefined;
  const safeDeleted = patch.deleted && typeof patch.deleted === 'object' ? patch.deleted : undefined;
  return {
    ...base,
    ...(safeTodos !== undefined ? { todos: safeTodos } : {}),
    ...(safeSettings !== undefined ? { settings: { ...base.settings, ...safeSettings } } : {}),
    ...(safeGame !== undefined ? { game: safeGame } : {}),
    ...(safeDeleted !== undefined ? { deleted: { ...(base.deleted ?? {}), ...safeDeleted } } : {}),
    ...(decks !== base.decks ? { decks } : {}),
  };
}

async function persistPopupFallback(patch: PopupPatch, addedDeckCards?: AddedDeckCards) {
  try {
    let fresh: Data | null = null;
    if (desktop) {
      const raw = await desktop.loadData();
      fresh = raw ? normalize(JSON.parse(raw)) : null;
    } else {
      fresh = normalize(await kvGet(DATA_KEY));
    }
    const merged = mergePopupPatch(fresh ?? data, patch, addedDeckCards);
    const stamped: Data = { ...merged, savedAt: Date.now() };
    if (desktop) await desktop.saveDataNow(JSON.stringify(stamped));
    else await kvSet(DATA_KEY, stamped);
  } catch {
    /* ignore fallback persistence failures */
  }
}

if (storeChannel) {
  storeChannel.addEventListener('message', (ev) => {
    const msg = ev.data as StoreChannelMsg | null;
    if (!msg || typeof msg !== 'object' || msg.sender === STORE_WIN_ID) return;
    if ('type' in msg) {
      if (msg.type === 'ack') {
        const t = pendingPopupAcks.get(msg.reqId);
        if (t) {
          clearTimeout(t);
          pendingPopupAcks.delete(msg.reqId);
        }
        return;
      }
      if (msg.type === 'popup-hello' && !isPopupWindow && msg.sender) {
        activePopups.add(msg.sender);
        try {
          storeChannel.postMessage({
            sender: STORE_WIN_ID,
            fromMain: true,
            todos: data.todos,
            settings: data.settings,
            game: data.game,
            decks: data.decks,
          } satisfies StoreChannelMsg);
        } catch {
          /* ignore */
        }
        return;
      }
      if (msg.type === 'popup-bye' && !isPopupWindow && msg.sender) {
        activePopups.delete(msg.sender);
        return;
      }
      if (msg.type === 'main-ping' && isPopupWindow) {
        try {
          storeChannel.postMessage({ sender: STORE_WIN_ID, type: 'popup-hello' } satisfies StoreChannelMsg);
        } catch {
          /* ignore */
        }
        return;
      }
    }
    if ('fromPopup' in msg && msg.fromPopup && !isPopupWindow) {
      if (msg.sender) activePopups.add(msg.sender);
      data = mergePopupPatch(data, msg.patch ?? {}, msg.addedDeckCards);
      emit();
      try {
        storeChannel.postMessage({ sender: STORE_WIN_ID, type: 'ack', reqId: msg.reqId });
      } catch {
        /* ignore */
      }
      return;
    }
    if ('fromMain' in msg && msg.fromMain && isPopupWindow) {
      if (msg.todos === undefined && msg.settings === undefined && msg.game === undefined && msg.decks === undefined) return;
      data = {
        ...data,
        ...(msg.todos !== undefined ? { todos: msg.todos } : {}),
        ...(msg.settings !== undefined ? { settings: msg.settings } : {}),
        ...(msg.game !== undefined ? { game: msg.game } : {}),
        ...(msg.decks !== undefined ? { decks: msg.decks } : {}),
      };
      lastSavedData = data;
      setSchedulerOptions({ fsrs: !!data.settings.fsrs, retention: data.settings.retention ?? 0.9 });
      snapshot = { data, apiKey, chatKey, privacy, storageWarning, savedAt };
      listeners.forEach((l) => l());
    }
  });
  if (isPopupWindow) {
    try {
      storeChannel.postMessage({ sender: STORE_WIN_ID, type: 'popup-hello' } satisfies StoreChannelMsg);
    } catch {
      /* ignore */
    }
    if (typeof window !== 'undefined') {
      const bye = () => {
        try {
          storeChannel.postMessage({ sender: STORE_WIN_ID, type: 'popup-bye' } satisfies StoreChannelMsg);
        } catch {
          /* ignore */
        }
      };
      window.addEventListener('pagehide', bye);
      window.addEventListener('beforeunload', bye);
    }
  } else {
    try {
      storeChannel.postMessage({ sender: STORE_WIN_ID, type: 'main-ping' } satisfies StoreChannelMsg);
    } catch {
      /* ignore */
    }
  }
}

export function update(fn: (d: Data) => Data) {
  const prev = data;
  const next = fn(prev);
  data = next;
  if (isPopupWindow) {
    setSchedulerOptions({ fsrs: !!data.settings.fsrs, retention: data.settings.retention ?? 0.9 });
    snapshot = { data, apiKey, chatKey, privacy, storageWarning, savedAt };
    listeners.forEach((l) => l());

    const patch: PopupPatch = {};
    if (next.todos !== prev.todos) patch.todos = next.todos;
    if (next.settings !== prev.settings) {
      const safe = filterPopupSettings(next.settings);
      if (safe) patch.settings = safe as Settings;
    }
    if (next.game !== prev.game) patch.game = next.game;
    if (next.deleted !== prev.deleted) patch.deleted = next.deleted;

    let addedDeckCards: AddedDeckCards | undefined;
    if (next.decks !== prev.decks) {
      const prevByDeck = new Map(prev.decks.map((dk) => [dk.id, new Set(dk.cards.map((c) => c.id))]));
      const collected: AddedDeckCards = [];
      for (const dk of next.decks) {
        const known = prevByDeck.get(dk.id);
        if (!known) continue;
        const fresh = dk.cards.filter((c) => !known.has(c.id));
        if (fresh.length) collected.push({ deckId: dk.id, cards: fresh });
      }
      if (collected.length) addedDeckCards = collected;
    }

    if (Object.keys(patch).length > 0 || addedDeckCards?.length) {
      const reqId = uid();
      let sent = false;
      try {
        if (storeChannel) {
          storeChannel.postMessage({
            sender: STORE_WIN_ID,
            fromPopup: true,
            reqId,
            patch,
            addedDeckCards,
          } satisfies StoreChannelMsg);
          sent = true;
        }
      } catch {
        sent = false;
      }
      if (sent) {
        const timer = setTimeout(() => {
          pendingPopupAcks.delete(reqId);
          void persistPopupFallback(patch, addedDeckCards);
        }, 350);
        pendingPopupAcks.set(reqId, timer);
      } else {
        void persistPopupFallback(patch, addedDeckCards);
      }
    }
    return;
  }
  emit();
  if (storeChannel && activePopups.size > 0) {
    const msg: Extract<StoreChannelMsg, { fromMain: true }> = { sender: STORE_WIN_ID, fromMain: true };
    let changed = false;
    if (next.todos !== prev.todos) {
      msg.todos = next.todos;
      changed = true;
    }
    if (next.settings !== prev.settings) {
      msg.settings = next.settings;
      changed = true;
    }
    if (next.game !== prev.game) {
      msg.game = next.game;
      changed = true;
    }
    if (next.decks !== prev.decks) {
      msg.decks = next.decks;
      changed = true;
    }
    if (changed) {
      try {
        storeChannel.postMessage(msg);
      } catch {
        /* ignore */
      }
    }
  }
}

// ---------- privacy & key ----------
export function setPrivacy(p: Partial<Privacy>) {
  privacy = { ...privacy, ...p };
  persistPrivacy();
  emit();
}
export function setApiKey(k: string) {
  apiKey = k.trim();
  persistApiKey();
  emit();
}
/** Key for the chat model when it uses a different provider than the generation model. */
export function setChatKey(k: string) {
  chatKey = k.trim();
  persistChatKey();
  emit();
}
export function setSettings(s: Partial<Settings>) {
  update((d) => ({ ...d, settings: { ...d.settings, ...s } }));
}

function tomb(d: Data, ids: string[]) {
  const now = Date.now();
  const out = { ...(d.deleted ?? {}) };
  for (const id of ids) out[id] = now;
  return out;
}

/** Puts merged (synced) data in place, keeping this device's settings and running jobs. */
export function applySynced(next: Data) {
  update((d) => ({ ...next, settings: d.settings, jobs: d.jobs }));
}

// ---------- library ----------
export function addWorkspace(name: string): Workspace {
  const w: Workspace = { id: uid(), name, slug: uniqueSlug(name, data.workspaces.map((x) => x.slug)) };
  update((d) => ({ ...d, workspaces: [...d.workspaces, w] }));
  return w;
}
export function addCourse(workspaceId: string, name: string): Course {
  const taken = data.courses.filter((c) => c.workspaceId === workspaceId).map((c) => c.slug);
  const c: Course = { id: uid(), workspaceId, name, slug: uniqueSlug(name, taken) };
  update((d) => ({ ...d, courses: [...d.courses, c] }));
  return c;
}
export function addDeck(courseId: string, name: string, extra: Partial<Deck> = {}): Deck {
  const taken = data.decks.filter((x) => x.courseId === courseId).map((x) => x.slug);
  const deck: Deck = {
    id: uid(),
    courseId,
    name,
    slug: uniqueSlug(name, taken),
    createdAt: Date.now(),
    cards: [],
    source: '',
    chat: [],
    ...extra,
  };
  update((d) => ({ ...d, decks: [...d.decks, deck] }));
  return deck;
}
export function renameWorkspace(id: string, name: string) {
  update((d) => ({ ...d, workspaces: d.workspaces.map((w) => (w.id === id ? { ...w, name } : w)) }));
}
export function renameCourse(id: string, name: string) {
  update((d) => ({ ...d, courses: d.courses.map((c) => (c.id === id ? { ...c, name } : c)) }));
}
export function deleteWorkspace(id: string) {
  const courseIds = data.courses.filter((c) => c.workspaceId === id).map((c) => c.id);
  const deckIds = data.decks.filter((x) => courseIds.includes(x.courseId)).map((x) => x.id);
  update((d) => ({
    ...d,
    workspaces: d.workspaces.filter((w) => w.id !== id),
    courses: d.courses.filter((c) => c.workspaceId !== id),
    decks: d.decks.filter((x) => !courseIds.includes(x.courseId)),
    deleted: tomb(d, [id, ...courseIds, ...deckIds]),
  }));
}
// ---------- folders inside courses ----------
export function addFolder(courseId: string, name: string): Folder {
  const f: Folder = { id: uid(), name };
  update((d) => ({ ...d, courses: d.courses.map((c) => (c.id === courseId ? { ...c, folders: [...(c.folders ?? []), f] } : c)) }));
  return f;
}
export function renameFolder(courseId: string, folderId: string, name: string) {
  update((d) => ({
    ...d,
    courses: d.courses.map((c) => (c.id === courseId ? { ...c, folders: (c.folders ?? []).map((f) => (f.id === folderId ? { ...f, name } : f)) } : c)),
  }));
}
/** Removes the folder; its decks stay in the course. */
export function deleteFolder(courseId: string, folderId: string) {
  update((d) => ({
    ...d,
    exams: d.exams.map((e) =>
      e.folderIds?.includes(folderId)
        ? {
            ...e,
            folderIds: e.folderIds.filter((x) => x !== folderId),
            deckIds: [...new Set([...e.deckIds, ...d.decks.filter((x) => x.folderId === folderId).map((x) => x.id)])],
            updatedAt: Date.now(),
          }
        : e,
    ),
    courses: d.courses.map((c) => (c.id === courseId ? { ...c, folders: (c.folders ?? []).filter((f) => f.id !== folderId) } : c)),
    decks: d.decks.map((x) => (x.folderId === folderId ? { ...x, folderId: undefined, updatedAt: Date.now() } : x)),
    deleted: tomb(d, [folderId]),
  }));
}
/** Moves a deck into a folder (or to the course itself) – optionally into another course. */
export function moveDeck(deckId: string, folderId: string | undefined, courseId?: string) {
  update((d) => {
    const deck = d.decks.find((x) => x.id === deckId);
    if (!deck) return d;
    const target = courseId ?? deck.courseId;
    const taken = d.decks.filter((x) => x.courseId === target && x.id !== deckId).map((x) => x.slug);
    const slug = target === deck.courseId ? deck.slug : uniqueSlug(deck.name, taken);
    return { ...d, decks: d.decks.map((x) => (x.id === deckId ? { ...x, courseId: target, folderId, slug, updatedAt: Date.now() } : x)) };
  });
}
export function addCourseMaterials(courseId: string, items: CourseMaterial[]) {
  if (!items.length) return;
  update((d) => ({
    ...d,
    courses: d.courses.map((c) => {
      if (c.id !== courseId) return c;
      const keep = (c.materials ?? []).filter((x) => !items.some((a) => a.name === x.name));
      return { ...c, materials: [...keep, ...items] };
    }),
  }));
}
export function removeCourseMaterial(courseId: string, materialId: string) {
  update((d) => ({
    ...d,
    courses: d.courses.map((c) => (c.id === courseId ? { ...c, materials: (c.materials ?? []).filter((m) => m.id !== materialId) } : c)),
    deleted: tomb(d, [materialId]),
  }));
  void collectMediaGarbage();
}
export function deleteCourse(id: string) {
  const deckIds = data.decks.filter((x) => x.courseId === id).map((x) => x.id);
  const matIds = (data.courses.find((c) => c.id === id)?.materials ?? []).map((m) => m.id);
  update((d) => ({
    ...d,
    courses: d.courses.filter((c) => c.id !== id),
    decks: d.decks.filter((x) => x.courseId !== id),
    skills: (d.skills ?? []).map((s) => (s.courseId === id ? { ...s, courseId: undefined } : s)),
    quickLinks: (d.quickLinks ?? []).map((q) => (q.courseId === id ? { ...q, courseId: undefined, updatedAt: Date.now() } : q)),
    deleted: tomb(d, [id, ...deckIds, ...matIds]),
  }));
  void collectMediaGarbage();
}
// ---------- skills ----------
export function addSkill(skill: Skill) {
  update((d) => ({ ...d, skills: [skill, ...(d.skills ?? [])] }));
}
export function updateSkill(id: string, patch: Partial<Skill> | ((s: Skill) => Partial<Skill>)) {
  update((d) => ({
    ...d,
    skills: (d.skills ?? []).map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch), updatedAt: Date.now() } : x)),
  }));
}
export function deleteSkill(id: string) {
  update((d) => ({ ...d, skills: (d.skills ?? []).filter((x) => x.id !== id), deleted: tomb(d, [id]) }));
}

export function deleteDeck(id: string) {
  update((d) => ({
    ...d,
    decks: d.decks.filter((x) => x.id !== id),
    reviews: d.reviews.filter((r) => r.deckId !== id),
    jobs: d.jobs.filter((j) => j.deckId !== id || j.status === 'running'),
    exams: d.exams.map((e) => (e.deckIds.includes(id) ? { ...e, deckIds: e.deckIds.filter((x) => x !== id), updatedAt: Date.now() } : e)),
    deleted: tomb(d, [id]),
  }));
}
export function updateDeck(id: string, patch: Partial<Deck> | ((d: Deck) => Partial<Deck>)) {
  update((d) => ({
    ...d,
    decks: d.decks.map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch), updatedAt: Date.now() } : x)),
  }));
}
export function togglePinCourse(id: string) {
  update((d) => ({ ...d, courses: d.courses.map((c) => (c.id === id ? { ...c, pinned: c.pinned ? undefined : true } : c)) }));
}
export function updateCourseStyle(id: string, patch: { color?: number; icon?: CoverIcon }) {
  update((d) => ({
    ...d,
    courses: d.courses.map((c) => {
      if (c.id !== id) return c;
      const next = { ...c };
      if ('color' in patch) {
        if (patch.color && patch.color >= 1 && patch.color <= 6) next.color = patch.color;
        else delete next.color;
      }
      if ('icon' in patch) {
        if (patch.icon) next.icon = patch.icon;
        else delete next.icon;
      }
      return next;
    }),
  }));
}
export function updateCourseMeta(
  id: string,
  patch: Partial<Pick<Course, 'ects' | 'semester' | 'moduleStatus' | 'targetGrade'>>,
) {
  update((d) => ({
    ...d,
    courses: d.courses.map((c) => {
      if (c.id !== id) return c;
      const next = { ...c };
      if ('ects' in patch) {
        if (typeof patch.ects === 'number' && Number.isFinite(patch.ects) && patch.ects > 0) next.ects = patch.ects;
        else delete next.ects;
      }
      if ('semester' in patch) {
        if (patch.semester?.trim()) next.semester = patch.semester.trim();
        else delete next.semester;
      }
      if ('moduleStatus' in patch) {
        if (patch.moduleStatus) next.moduleStatus = patch.moduleStatus;
        else delete next.moduleStatus;
      }
      if ('targetGrade' in patch) {
        if (typeof patch.targetGrade === 'number' && Number.isFinite(patch.targetGrade)) next.targetGrade = patch.targetGrade;
        else delete next.targetGrade;
      }
      return next;
    }),
  }));
}
export function toggleArchiveCourse(id: string, summary?: CourseArchiveSummary) {
  update((d) => ({
    ...d,
    courses: d.courses.map((c) => {
      if (c.id !== id) return c;
      const nextArchived = c.archived ? undefined : true;
      return {
        ...c,
        archived: nextArchived,
        ...(nextArchived && summary ? { archiveSummary: summary } : {}),
      };
    }),
  }));
}

export function importBundledCourse(bundle: { course: Course; decks: Deck[]; exams: Exam[] }) {
  update((d) => ({
    ...d,
    courses: [...d.courses, bundle.course],
    decks: [...d.decks, ...bundle.decks],
    exams: [...d.exams, ...bundle.exams],
  }));
}
export function togglePinDeck(id: string) {
  updateDeck(id, (x) => ({ pinned: x.pinned ? undefined : true }));
}
export function toggleArchiveDeck(id: string) {
  updateDeck(id, (x) => ({ archived: x.archived ? undefined : true }));
}
export function reorderDecks(orderedIds: string[]) {
  const rank = new Map(orderedIds.map((id, i) => [id, i]));
  const now = Date.now();
  update((d) => ({
    ...d,
    decks: d.decks.map((x) => (rank.has(x.id) ? { ...x, order: rank.get(x.id)!, updatedAt: now } : x)),
  }));
}
/** Creates a copy of a deck (optionally keeping SRS progress). */
export function duplicateDeck(deckId: string, keepProgress = false): Deck | undefined {
  const src = data.decks.find((x) => x.id === deckId);
  if (!src) return undefined;
  const now = Date.now();
  const cards: Card[] = src.cards.map((c) => ({
    ...c,
    id: uid(),
    createdAt: now,
    updatedAt: now,
    srs: keepProgress ? { ...c.srs } : newSrs(now),
  }));
  return addDeck(src.courseId, `${src.name} (Kopie)`, {
    folderId: src.folderId,
    cards,
    source: src.source,
    summary: src.summary,
    askSide: src.askSide,
    frontLang: src.frontLang,
    backLang: src.backLang,
    newPerDay: src.newPerDay,
    maxReviewsPerDay: src.maxReviewsPerDay,
    cover: src.cover ? { ...src.cover } : undefined,
    styles: src.styles ? { ...src.styles } : undefined,
  });
}
/** Merges all cards (and their reviews) from `sourceDeckId` into `targetDeckId`, then removes the source deck. */
export function mergeDecks(sourceDeckId: string, targetDeckId: string): number {
  if (sourceDeckId === targetDeckId) return 0;
  const src = data.decks.find((x) => x.id === sourceDeckId);
  const dst = data.decks.find((x) => x.id === targetDeckId);
  if (!src || !dst) return 0;
  const cardIds = src.cards.map((c) => c.id);
  const moved = cardIds.length ? moveCards(sourceDeckId, cardIds, targetDeckId) : 0;
  if (src.styles) {
    updateDeck(targetDeckId, (x) => ({ styles: { ...src.styles, ...(x.styles ?? {}) } }));
  }
  deleteDeck(sourceDeckId);
  return moved;
}
export type NewCard = {
  front: string;
  back: string;
  hint?: string;
  suspended?: boolean;
  buriedUntil?: string;
  siblingGroup?: string;
  html?: boolean;
  styleId?: string;
  cardClass?: string;
  tags?: string[];
  marked?: boolean;
  srs?: Srs;
  run?: string;
  sourceRef?: CardSourceRef;
  action?: CardAction;
};
export function addCards(deckId: string, pairs: NewCard[]) {
  const now = Date.now();
  const cards: Card[] = pairs.map((p) => ({
    id: uid(),
    front: p.front,
    back: p.back,
    ...(p.hint?.trim() ? { hint: p.hint.trim() } : {}),
    ...(p.suspended ? { suspended: true } : {}),
    ...(p.buriedUntil ? { buriedUntil: p.buriedUntil } : {}),
    ...(p.siblingGroup ? { siblingGroup: p.siblingGroup } : {}),
    ...(p.html ? { html: true } : {}),
    ...(p.styleId ? { styleId: p.styleId } : {}),
    ...(p.cardClass ? { cardClass: p.cardClass } : {}),
    ...(p.tags?.length ? { tags: p.tags } : {}),
    ...(p.marked ? { marked: true } : {}),
    ...(p.run ? { run: p.run } : {}),
    ...(p.sourceRef ? { sourceRef: p.sourceRef } : {}),
    ...(p.action ? { action: p.action } : {}),
    createdAt: now,
    srs: p.srs ?? newSrs(now),
  }));
  updateDeck(deckId, (x) => ({ cards: [...x.cards, ...cards] }));
}

/** Adds a saved PDF highlight in Living Script Studio. */
export function addDeckHighlight(deckId: string, h: Omit<PdfHighlight, 'id' | 'createdAt'>): PdfHighlight {
  const item: PdfHighlight = { ...h, id: uid(), createdAt: Date.now() };
  updateDeck(deckId, (x) => ({ highlights: [...(x.highlights ?? []), item] }));
  return item;
}

/** Removes a saved PDF highlight from a deck. */
export function removeDeckHighlight(deckId: string, highlightId: string) {
  updateDeck(deckId, (x) => ({ highlights: (x.highlights ?? []).filter((h) => h.id !== highlightId) }));
}

/** Saves cached transfer questions onto mature cards so they are never regenerated twice. */
export function setCardTransferQuestions(deckId: string, byCardId: Record<string, CardTransferQ>) {
  const now = Date.now();
  updateDeck(deckId, (x) => ({
    cards: x.cards.map((c) => (byCardId[c.id] ? { ...c, transferQ: byCardId[c.id], updatedAt: now } : c)),
  }));
}

/** Closed-loop feedback: prioritizes cards linked to mock exam mistakes for near-term retesting. */
export function boostCardsForRetest(deckId: string, cardIds: string[]) {
  if (!cardIds.length) return;
  const set = new Set(cardIds);
  const now = Date.now();
  updateDeck(deckId, (x) => ({
    cards: x.cards.map((c) => {
      if (!set.has(c.id)) return c;
      // Gently pull due date to now if card was scheduled far out, without destroying its SRS history
      const due = c.srs.due > now ? now : c.srs.due;
      return { ...c, retestBoostAt: now, srs: { ...c.srs, due }, updatedAt: now };
    }),
  }));
}
/** Mark or unmark a card (★). */
export function toggleMark(deckId: string, cardId: string) {
  updateDeck(deckId, (x) => ({ cards: x.cards.map((c) => (c.id === cardId ? { ...c, marked: c.marked ? undefined : true, updatedAt: Date.now() } : c)) }));
}
/** Suspend or unsuspend a card (excluded from scheduled reviews while suspended). */
export function toggleSuspendCard(deckId: string, cardId: string) {
  updateDeck(deckId, (x) => ({ cards: x.cards.map((c) => (c.id === cardId ? { ...c, suspended: c.suspended ? undefined : true, updatedAt: Date.now() } : c)) }));
}
/** Skips a card for the rest of today; it returns automatically tomorrow. */
export function buryCardToday(deckId: string, cardId: string): void {
  const today = dayKey(Date.now());
  const now = Date.now();
  updateDeck(deckId, (x) => ({
    cards: x.cards.map((c) => (c.id === cardId ? { ...c, buriedUntil: today, updatedAt: now } : c)),
  }));
}
/** Buries sibling cards (same cloze note or image occlusion) for the rest of today so they are not shown back-to-back. */
export function burySiblingsToday(deckId: string, siblingGroup: string, excludeCardId: string): void {
  if (!siblingGroup) return;
  const today = dayKey(Date.now());
  const now = Date.now();
  updateDeck(deckId, (x) => {
    let changed = false;
    const cards = x.cards.map((c) => {
      if (c.siblingGroup === siblingGroup && c.id !== excludeCardId && c.buriedUntil !== today) {
        changed = true;
        return { ...c, buriedUntil: today, updatedAt: now };
      }
      return c;
    });
    return changed ? { cards } : {};
  });
}
/**
 * Gentle catch-up plan: evenly distributes all currently overdue / due active learned cards
 * across the next `days` days (bucket 0 stays due today, buckets 1..days-1 start tomorrow).
 * Shorter-interval cards come first so fragile memories are reviewed sooner.
 */
export function spreadOverdueCards(days: number): number {
  const span = Math.max(1, Math.min(60, Math.round(days)));
  if (!Number.isFinite(span)) return 0;
  const now = Date.now();
  const overdue: { deckId: string; cardId: string; interval: number; due: number }[] = [];
  for (const deck of data.decks) {
    if (deck.archived) continue;
    for (const c of deck.cards) {
      if (c.suspended || c.srs.last === undefined || c.srs.due > now) continue;
      overdue.push({ deckId: deck.id, cardId: c.id, interval: c.srs.interval, due: c.srs.due });
    }
  }
  if (!overdue.length) return 0;
  overdue.sort((a, b) => a.interval - b.interval || a.due - b.due);
  const targets = spreadDueTimestamps(overdue.length, span, now);
  const nextDue = new Map<string, number>();
  overdue.forEach((item, idx) => {
    nextDue.set(`${item.deckId}|${item.cardId}`, targets[idx]);
  });
  update((d) => ({
    ...d,
    decks: d.decks.map((dk) => {
      if (dk.archived) return dk;
      let touched = false;
      const cards = dk.cards.map((c) => {
        const due = nextDue.get(`${dk.id}|${c.id}`);
        if (due === undefined) return c;
        touched = true;
        return { ...c, srs: { ...c.srs, due }, updatedAt: now };
      });
      return touched ? { ...dk, cards, updatedAt: now } : dk;
    }),
  }));
  return overdue.length;
}
/**
 * Vacation shift: moves the due date of all active learned cards forward (or backward) by `days` days.
 * Returns the number of shifted cards.
 */
export function shiftDueByDays(days: number): number {
  const d = Math.round(days);
  if (!Number.isFinite(d) || d === 0) return 0;
  const now = Date.now();
  let count = 0;
  update((state) => ({
    ...state,
    decks: state.decks.map((dk) => {
      if (dk.archived) return dk;
      let touched = false;
      const cards = dk.cards.map((c) => {
        if (c.suspended || c.srs.last === undefined) return c;
        touched = true;
        count++;
        return { ...c, srs: shiftSrsDue(c.srs, d), updatedAt: now };
      });
      return touched ? { ...dk, cards, updatedAt: now } : dk;
    }),
  }));
  return count;
}
export function updateCard(deckId: string, cardId: string, patch: Partial<Card>) {
  updateDeck(deckId, (x) => ({ cards: x.cards.map((c) => (c.id === cardId ? { ...c, ...patch, updatedAt: Date.now() } : c)) }));
}
export function deleteCard(deckId: string, cardId: string) {
  updateDeck(deckId, (x) => ({ cards: x.cards.filter((c) => c.id !== cardId) }));
  update((d) => ({ ...d, deleted: tomb(d, [cardId]) }));
}
export function bulkUpdateCards(deckId: string, cardIds: string[], fn: (c: Card) => Partial<Card>) {
  const set = new Set(cardIds);
  const now = Date.now();
  updateDeck(deckId, (x) => ({ cards: x.cards.map((c) => (set.has(c.id) ? { ...c, ...fn(c), updatedAt: now } : c)) }));
}
export function bulkDeleteCards(deckId: string, cardIds: string[]) {
  const set = new Set(cardIds);
  updateDeck(deckId, (x) => ({ cards: x.cards.filter((c) => !set.has(c.id)) }));
  update((d) => ({ ...d, deleted: tomb(d, cardIds) }));
}
export function bulkResetCards(deckId: string, cardIds: string[]) {
  const set = new Set(cardIds);
  const now = Date.now();
  update((d) => ({
    ...d,
    decks: d.decks.map((x) => (x.id === deckId ? { ...x, cards: x.cards.map((c) => (set.has(c.id) ? { ...c, srs: newSrs(now), updatedAt: now } : c)) } : x)),
    reviews: d.reviews.filter((r) => !(r.deckId === deckId && set.has(r.cardId))),
  }));
}
/** Moves cards to another deck, with their learning state and history. Returns how many were moved. */
export function moveCards(fromDeckId: string, cardIds: string[], toDeckId: string): number {
  let n = 0;
  update((d) => {
    const r = moveCardsIn(d.decks, d.reviews, fromDeckId, cardIds, toDeckId, uid);
    n = r.moved;
    return r.moved ? { ...d, decks: r.decks, reviews: r.reviews, deleted: tomb(d, r.gone) } : d;
  });
  return n;
}
export function resetProgress(deckId: string) {
  const now = Date.now();
  update((d) => ({
    ...d,
    decks: d.decks.map((x) =>
      x.id === deckId ? { ...x, path: {}, updatedAt: now, cards: x.cards.map((c) => ({ ...c, srs: newSrs(now), updatedAt: now })) } : x,
    ),
    reviews: d.reviews.filter((r) => r.deckId !== deckId),
  }));
}
/** Rates a due card (moves its schedule); returns the time of the review (for "Rückgängig"). */
export function reviewCard(deckId: string, cardId: string, rating: Rating): number {
  const now = Date.now();
  update((d) => ({
    ...d,
    decks: d.decks.map((x) =>
      x.id === deckId
        ? {
            ...x,
            cards: x.cards.map((c) =>
              c.id === cardId
                ? {
                    ...c,
                    buriedUntil: undefined,
                    srs: {
                      ...capForExam(schedule(c.srs, rating, now), nextExamAt(d, deckId, now), now),
                      // first time studied: counts against today's limit of new cards
                      introduced: c.srs.introduced ?? (c.srs.last === undefined ? now : undefined),
                    },
                  }
                : c,
            ),
          }
        : x,
    ),
    reviews: [...d.reviews, { deckId, cardId, at: now, rating }],
  }));
  checkAndAwardStreakFreeze(now);
  return now;
}

/** Logs a practice answer without moving the schedule; returns its time. */
export function logReview(deckId: string, cardId: string, rating: Rating): number {
  const at = Date.now();
  update((d) => ({ ...d, reviews: [...d.reviews, { deckId, cardId, at, rating }] }));
  return at;
}

/** "Rückgängig": the card gets its learning state back, the review and its XP are taken away again. */
export function undoReview(deckId: string, cardId: string, prevSrs: Card['srs'], at: number, xp: number) {
  const k = dayKey(at);
  update((d) => ({
    ...d,
    decks: d.decks.map((x) => (x.id === deckId ? { ...x, cards: x.cards.map((c) => (c.id === cardId ? { ...c, srs: prevSrs } : c)) } : x)),
    reviews: withoutReview(d.reviews, deckId, cardId, at),
    game: { ...d.game, xpByDay: { ...d.game.xpByDay, [k]: Math.max(0, (d.game.xpByDay[k] ?? 0) - xp) } },
  }));
}

// ---------- exams ----------
export function addExam(e: Omit<Exam, 'id' | 'createdAt'>): Exam {
  const exam: Exam = { ...e, id: uid(), createdAt: Date.now() };
  update((d) => ({ ...d, exams: [...d.exams, exam] }));
  return exam;
}
export function updateExam(id: string, patch: Partial<Exam>) {
  update((d) => ({ ...d, exams: d.exams.map((e) => (e.id === id ? { ...e, ...patch, updatedAt: Date.now() } : e)) }));
}
export function deleteExam(id: string) {
  update((d) => ({ ...d, exams: d.exams.filter((e) => e.id !== id), deleted: tomb(d, [id]) }));
}

// ---------- to-dos ----------
export function addTodo(t: Omit<Todo, 'id' | 'createdAt'>): Todo {
  const todo: Todo = { ...t, id: uid(), createdAt: Date.now() };
  update((d) => ({ ...d, todos: [...(d.todos ?? []), todo] }));
  return todo;
}
export function updateTodo(id: string, patch: Partial<Todo>) {
  update((d) => ({ ...d, todos: (d.todos ?? []).map((t) => (t.id === id ? { ...t, ...patch, updatedAt: Date.now() } : t)) }));
}
/** Checks a to-do off (or opens it again). A repeating one gets its next copy; returns that copy's id. */
export function toggleTodo(id: string): string | undefined {
  const t = getState().data.todos?.find((x) => x.id === id);
  if (!t) return;
  updateTodo(id, { doneAt: t.doneAt ? undefined : Date.now() });
  if (!t.doneAt && t.repeat) {
    return addTodo(nextRecurringTodo(t)).id;
  }
}
export function deleteTodo(id: string) {
  update((d) => ({ ...d, todos: (d.todos ?? []).filter((t) => t.id !== id), deleted: tomb(d, [id]) }));
}
/** Moves todo `fromId` before `toId` inside the same list by updating explicit `order` values. */
export function reorderTodos(orderedIds: string[]) {
  const rank = new Map(orderedIds.map((id, i) => [id, i]));
  const now = Date.now();
  update((d) => ({
    ...d,
    todos: (d.todos ?? []).map((t) => (rank.has(t.id) ? { ...t, order: rank.get(t.id)!, updatedAt: now } : t)),
  }));
}

// ---------- homework & grades ----------
export function setHomeworkDocs(next: HomeworkDoc[] | ((prev: HomeworkDoc[]) => HomeworkDoc[])) {
  update((d) => {
    const prev = d.homework ?? [];
    const val = typeof next === 'function' ? next(prev) : next;
    const nextIds = new Set(val.map((x) => x.id));
    const removed = prev.filter((x) => !nextIds.has(x.id)).map((x) => x.id);
    return {
      ...d,
      homework: val,
      ...(removed.length ? { deleted: tomb(d, removed) } : {}),
    };
  });
}
export function deleteHomeworkDoc(id: string) {
  update((d) => ({
    ...d,
    homework: (d.homework ?? []).filter((h) => h.id !== id),
    deleted: tomb(d, [id]),
  }));
}
export function setGrades(next: StoredGrades | ((prev: StoredGrades | undefined) => StoredGrades)) {
  update((d) => {
    const val = typeof next === 'function' ? next(d.grades) : next;
    return { ...d, grades: { ...val, updatedAt: Date.now() } };
  });
}
export function setTradingState(next: TradingState | ((prev: TradingState | undefined) => TradingState)) {
  update((d) => {
    const val = typeof next === 'function' ? next(d.trading) : next;
    return { ...d, trading: { ...val, updatedAt: Date.now() } };
  });
}
export function setTimetable(next: TimetableEntry[] | ((prev: TimetableEntry[]) => TimetableEntry[])) {
  update((d) => {
    const prev = d.timetable ?? [];
    const val = typeof next === 'function' ? next(prev) : next;
    const nextIds = new Set(val.map((x) => x.id));
    const removed = prev.filter((x) => !nextIds.has(x.id)).map((x) => x.id);
    return {
      ...d,
      timetable: val,
      ...(removed.length ? { deleted: tomb(d, removed) } : {}),
    };
  });
}
export function setStudyBlocks(next: StudyBlock[] | ((prev: StudyBlock[]) => StudyBlock[])) {
  update((d) => {
    const prev = d.studyBlocks ?? [];
    const val = typeof next === 'function' ? next(prev) : next;
    const nextIds = new Set(val.map((x) => x.id));
    const removed = prev.filter((x) => !nextIds.has(x.id)).map((x) => x.id);
    return {
      ...d,
      studyBlocks: val,
      ...(removed.length ? { deleted: tomb(d, removed) } : {}),
    };
  });
}
export function addStudyBlock(block: Omit<StudyBlock, 'id' | 'updatedAt'> & { id?: string }): StudyBlock {
  const full: StudyBlock = { ...block, id: block.id ?? `sb_${uid()}`, updatedAt: Date.now() };
  update((d) => ({ ...d, studyBlocks: [...(d.studyBlocks ?? []), full] }));
  return full;
}
export function addStudyBlocks(blocks: (Omit<StudyBlock, 'id' | 'updatedAt'> & { id?: string })[]): StudyBlock[] {
  const now = Date.now();
  const full = blocks.map((b) => ({ ...b, id: b.id ?? `sb_${uid()}`, updatedAt: now }));
  if (!full.length) return [];
  update((d) => ({ ...d, studyBlocks: [...(d.studyBlocks ?? []), ...full] }));
  return full;
}
export function updateStudyBlock(id: string, patch: Partial<StudyBlock>) {
  const now = Date.now();
  update((d) => ({
    ...d,
    studyBlocks: (d.studyBlocks ?? []).map((b) => (b.id === id ? { ...b, ...patch, updatedAt: now } : b)),
  }));
}
export function updateStudyBlockSeries(seriesId: string, patch: Partial<Omit<StudyBlock, 'id' | 'date' | 'seriesId'>>) {
  const now = Date.now();
  update((d) => ({
    ...d,
    studyBlocks: (d.studyBlocks ?? []).map((b) => (b.seriesId === seriesId ? { ...b, ...patch, updatedAt: now } : b)),
  }));
}
export function deleteStudyBlockSeries(seriesId: string) {
  update((d) => {
    const prev = d.studyBlocks ?? [];
    const removed = prev.filter((b) => b.seriesId === seriesId).map((b) => b.id);
    if (!removed.length) return d;
    return {
      ...d,
      studyBlocks: prev.filter((b) => b.seriesId !== seriesId),
      deleted: tomb(d, removed),
    };
  });
}
export function toggleStudyBlockDone(id: string) {
  const now = Date.now();
  update((d) => ({
    ...d,
    studyBlocks: (d.studyBlocks ?? []).map((b) =>
      b.id === id ? { ...b, doneAt: b.doneAt ? undefined : now, updatedAt: now } : b,
    ),
  }));
}
export function deleteStudyBlock(id: string) {
  update((d) => ({
    ...d,
    studyBlocks: (d.studyBlocks ?? []).filter((b) => b.id !== id),
    deleted: tomb(d, [id]),
  }));
}
export function clearAutoStudyBlocks(dates?: string[]) {
  const set = dates ? new Set(dates) : null;
  update((d) => {
    const prev = d.studyBlocks ?? [];
    const kept = prev.filter((b) => !(b.auto && (!set || set.has(b.date))));
    const removed = prev.filter((b) => b.auto && (!set || set.has(b.date))).map((b) => b.id);
    return {
      ...d,
      studyBlocks: kept,
      ...(removed.length ? { deleted: tomb(d, removed) } : {}),
    };
  });
}
export function setTimelines(next: TimelineDoc[] | ((prev: TimelineDoc[]) => TimelineDoc[])) {
  update((d) => {
    const prev = d.timelines ?? [];
    const val = typeof next === 'function' ? next(prev) : next;
    const nextIds = new Set(val.map((x) => x.id));
    const removed = prev.filter((x) => !nextIds.has(x.id)).map((x) => x.id);
    return {
      ...d,
      timelines: val,
      ...(removed.length ? { deleted: tomb(d, removed) } : {}),
    };
  });
}

export function setPdfAnnotations(doc: PdfAnnotationDoc) {
  const stamped: PdfAnnotationDoc = { ...doc, updatedAt: Date.now() };
  update((d) => {
    const list = d.pdfAnnotations ?? [];
    const exists = list.some((x) => x.id === stamped.id);
    return {
      ...d,
      pdfAnnotations: exists ? list.map((x) => (x.id === stamped.id ? stamped : x)) : [...list, stamped],
    };
  });
}

export function addCourseNote(courseId: string, partial: Partial<CourseNote> = {}): CourseNote {
  const now = Date.now();
  const note: CourseNote = {
    id: partial.id ?? uid(),
    courseId,
    title: partial.title?.trim() || 'Neue Notiz',
    mode: partial.mode ?? 'markdown',
    body: partial.body ?? '',
    cues: partial.cues ?? '',
    summary: partial.summary ?? '',
    ...(partial.tags?.length ? { tags: partial.tags } : {}),
    ...(partial.pinned ? { pinned: true } : {}),
    createdAt: partial.createdAt ?? now,
    updatedAt: now,
  };
  update((d) => ({ ...d, courseNotes: [note, ...(d.courseNotes ?? [])] }));
  return note;
}

export function updateCourseNote(id: string, patch: Partial<CourseNote>) {
  update((d) => ({
    ...d,
    courseNotes: (d.courseNotes ?? []).map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
  }));
}

export function deleteCourseNote(id: string) {
  update((d) => ({
    ...d,
    courseNotes: (d.courseNotes ?? []).filter((n) => n.id !== id),
    deleted: tomb(d, [id]),
  }));
}

export function setScratchNotes(
  next: ScratchNote[] | ((prev: ScratchNote[]) => ScratchNote[]),
  deletedIds?: string[],
) {
  update((d) => {
    const prev = d.scratchNotes ?? [];
    const scratchNotes = typeof next === 'function' ? next(prev) : next;
    return {
      ...d,
      scratchNotes,
      ...(deletedIds?.length ? { deleted: tomb(d, deletedIds) } : {}),
    };
  });
}

// ---------- quicklinks ----------
export function addQuickLink(input: {
  kind?: QuickLinkKind;
  title: string;
  url: string;
  color?: number;
  courseId?: string;
}): QuickLink | null {
  const kind: QuickLinkKind = input.kind === 'app' ? 'app' : 'web';
  const url = normalizeQuickLinkTarget(input.url, kind);
  if (!url) return null;
  const now = Date.now();
  const title = input.title.trim() || quickLinkDefaultTitle(url, kind);
  const rawColor = input.color !== undefined && Number.isFinite(input.color) ? Math.round(input.color) : 1;
  const color = Math.max(1, Math.min(6, rawColor));
  const courseId = input.courseId?.trim() || undefined;
  const link: QuickLink = {
    id: uid(),
    ...(kind === 'app' ? { kind: 'app' } : {}),
    title,
    url,
    color,
    ...(courseId ? { courseId } : {}),
    createdAt: now,
    updatedAt: now,
  };
  update((d) => ({ ...d, quickLinks: [...(d.quickLinks ?? []), link] }));
  return link;
}

export function updateQuickLink(
  id: string,
  patch: Partial<Pick<QuickLink, 'kind' | 'title' | 'url' | 'color' | 'courseId'>>,
): boolean {
  const existing = data.quickLinks?.find((q) => q.id === id);
  const nextKind: QuickLinkKind =
    patch.kind !== undefined ? (patch.kind === 'app' ? 'app' : 'web') : existing?.kind === 'app' ? 'app' : 'web';
  const rawTarget = patch.url ?? existing?.url;
  const validatedTarget = rawTarget !== undefined ? normalizeQuickLinkTarget(rawTarget, nextKind) : undefined;
  if (patch.url !== undefined || (patch.kind !== undefined && existing)) {
    if (!validatedTarget) return false;
  }
  update((d) => ({
    ...d,
    quickLinks: (d.quickLinks ?? []).map((q) => {
      if (q.id !== id) return q;
      const url = validatedTarget ?? q.url;
      const title = patch.title !== undefined ? patch.title.trim() || quickLinkDefaultTitle(url, nextKind) : q.title;
      const color =
        patch.color !== undefined && Number.isFinite(patch.color)
          ? Math.max(1, Math.min(6, Math.round(patch.color)))
          : q.color;
      const courseId = 'courseId' in patch ? patch.courseId?.trim() || undefined : q.courseId;
      return {
        ...q,
        ...(nextKind === 'app' ? { kind: 'app' as const } : { kind: undefined }),
        title,
        url,
        color,
        courseId,
        updatedAt: Date.now(),
      };
    }),
  }));
  return true;
}

export function deleteQuickLink(id: string) {
  const cockpitKey = `link:${id}`;
  update((d) => ({
    ...d,
    quickLinks: (d.quickLinks ?? []).filter((q) => q.id !== id),
    deleted: tomb(d, [id]),
    ...(d.settings.cockpitItems?.includes(cockpitKey)
      ? { settings: { ...d.settings, cockpitItems: d.settings.cockpitItems.filter((x) => x !== cockpitKey) } }
      : {}),
  }));
}

// ---------- gamification ----------
export function addXp(n: number) {
  if (n <= 0) return;
  const now = Date.now();
  const k = dayKey(now);
  update((d) => ({ ...d, game: { ...d.game, xpByDay: { ...d.game.xpByDay, [k]: (d.game.xpByDay[k] ?? 0) + n } } }));
  checkAndAwardStreakFreeze(now);
}
/**
 * Checks the learner's active day streak and automatically awards a Streak-Schutz freeze (up to 2)
 * whenever a new 7-day multiple (7, 14, 21, …) is reached. Returns the new freeze count if awarded, else `null`.
 */
export function checkAndAwardStreakFreeze(now = Date.now()): number | null {
  const g = data.game;
  const activeDays = new Set<string>();
  for (const [k, v] of Object.entries(g.xpByDay ?? {})) if (v > 0) activeDays.add(k);
  for (const [k, v] of Object.entries(g.minutesByDay ?? {})) if (v >= 0.5) activeDays.add(k);
  for (const k of g.frozenDays ?? []) activeDays.add(k);
  for (const r of data.reviews) activeDays.add(dayKey(r.at));
  for (const sk of data.skills ?? []) {
    for (const [k, v] of Object.entries(sk.activity ?? {})) if (v > 0) activeDays.add(k);
  }
  const prevDay = (t: number) => startOfDay(t - DAY / 2);
  let day = startOfDay(now);
  if (!activeDays.has(dayKey(day))) day = prevDay(day);
  let currentStreak = 0;
  let guard = 0;
  while (activeDays.has(dayKey(day)) && guard < 3650) {
    currentStreak++;
    day = prevDay(day);
    guard++;
  }
  const lastAward = g.lastFreezeAwardStreak ?? 0;
  if (currentStreak < 7) {
    if (lastAward > currentStreak) {
      update((d) => ({ ...d, game: { ...d.game, lastFreezeAwardStreak: 0 } }));
    }
    return null;
  }
  const milestone = Math.floor(currentStreak / 7) * 7;
  if (milestone <= lastAward) return null;
  const curFreezes = g.streakFreezes ?? 1;
  if (curFreezes < 2) {
    const nextFreezes = Math.min(2, curFreezes + 1);
    update((d) => ({
      ...d,
      game: { ...d.game, streakFreezes: nextFreezes, lastFreezeAwardStreak: milestone },
    }));
    if (typeof window !== 'undefined') {
      void import('./undo').then(({ notify }) =>
        notify(`Streak-Schutz verdient! ${milestone} Tage in Folge – jetzt ${nextFreezes}/2 aktiv.`, 5000),
      );
    }
    return nextFreezes;
  }
  update((d) => ({ ...d, game: { ...d.game, lastFreezeAwardStreak: milestone } }));
  return null;
}
export function addStudyMinutes(n: number) {
  if (n <= 0) return;
  const k = dayKey(Date.now());
  update((d) => ({ ...d, game: { ...d.game, minutesByDay: { ...(d.game.minutesByDay ?? {}), [k]: Math.round(((d.game.minutesByDay?.[k] ?? 0) + n) * 100) / 100 } } }));
}
export function setDailyGoal(n: number) {
  update((d) => ({ ...d, game: { ...d.game, dailyGoal: n } }));
}
export function setPipCustomization(patch: { pipName?: string; pipAccessory?: PipAccessory }) {
  update((d) => ({ ...d, game: { ...d.game, ...patch } }));
}
/** Persists the user's explicit sea creature selection for the Start-page banner. */
export function setBannerCreatures(ids: string[]) {
  const clean = [...new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))];
  update((d) => ({ ...d, game: { ...d.game, bannerCreatures: clean } }));
}
/** Toggles an unlocked sea creature on/off for the Start-page banner (capped at `maxActive`). */
export function toggleBannerCreature(id: string, maxActive = 5): { active: boolean; limited: boolean; list: string[] } {
  const prevBase = resolveBannerCreatures(data.game.aquarium, data.game.bannerCreatures, maxActive).map((i) => i.id);
  const res = toggleBannerCreatureList(data.game.bannerCreatures, data.game.aquarium, id, maxActive);
  if (!res.limited && (res.active || prevBase.includes(id))) {
    update((d) => ({ ...d, game: { ...d.game, bannerCreatures: res.list } }));
  }
  return res;
}
/**
 * Protects missed days automatically:
 * - While vacation mode is active (`vacationUntil >= today` or covering yesterday), bridges the gap without deducting freezes.
 * - Otherwise protects yesterday's missed day if `streakFreezes > 0` and the day before yesterday was active.
 * Returns the frozen date string (`YYYY-MM-DD`) if protection was applied, else `null`.
 */
export function applyStreakProtection(now = Date.now()): string | null {
  const today = dayKey(now);
  const yesterday = dayKey(now - DAY);
  const twoDaysAgo = dayKey(now - 2 * DAY);
  const g = data.game;
  const freezes = g.streakFreezes ?? 1;
  const frozen = g.frozenDays ?? [];
  const hasDay = (k: string) =>
    (g.xpByDay[k] ?? 0) > 0 ||
    (g.minutesByDay?.[k] ?? 0) >= 0.5 ||
    frozen.includes(k) ||
    data.reviews.some((r) => dayKey(r.at) === k) ||
    (data.skills ?? []).some((sk) => (sk.activity?.[k] ?? 0) > 0);
  const vac = data.settings.vacationUntil;
  if (vac && (vac >= today || vac >= yesterday) && !hasDay(yesterday)) {
    const gap: string[] = [];
    let hitActive = false;
    for (let i = 1; i <= 30; i++) {
      const k = dayKey(now - i * DAY);
      if (hasDay(k)) {
        hitActive = true;
        break;
      }
      if (k <= vac) gap.push(k);
      else break;
    }
    if (hitActive && gap.length > 0) {
      update((d) => ({
        ...d,
        game: {
          ...d.game,
          frozenDays: [...new Set([...(d.game.frozenDays ?? []), ...gap])].slice(-45),
        },
      }));
      return yesterday;
    }
  }
  if (freezes > 0 && !hasDay(today) && !hasDay(yesterday) && hasDay(twoDaysAgo)) {
    update((d) => ({
      ...d,
      game: {
        ...d.game,
        streakFreezes: Math.max(0, (d.game.streakFreezes ?? 1) - 1),
        frozenDays: [...(d.game.frozenDays ?? []), yesterday].slice(-30),
      },
    }));
    return yesterday;
  }
  return null;
}
export function savePathResult(deckId: string, level: string, stars: number, score: number) {
  updateDeck(deckId, (x) => {
    const prev = x.path?.[level];
    const next: PathResult = { stars: Math.max(stars, prev?.stars ?? 0), best: Math.max(score, prev?.best ?? 0), at: Date.now() };
    return { path: { ...(x.path ?? {}), [level]: next } };
  });
}

// ---------- background jobs ----------
export function addJob(j: Omit<Job, 'id' | 'createdAt' | 'status'>): Job {
  const job: Job = { ...j, id: uid(), createdAt: Date.now(), status: 'queued' };
  update((d) => ({ ...d, jobs: [...d.jobs.filter((x) => x.status !== 'done' || Date.now() - (x.finishedAt ?? 0) < 7 * 86400000), job] }));
  return job;
}
export function patchJob(id: string, patch: Partial<Job>) {
  update((d) => ({ ...d, jobs: d.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) }));
}
export function removeJob(id: string) {
  update((d) => ({ ...d, jobs: d.jobs.filter((j) => j.id !== id) }));
}

// ---------- whole data ----------
export function replaceAll(next: unknown): boolean {
  const n = normalize(next);
  if (!n) return false;
  data = n;
  emit();
  return true;
}
/** Returns a copy of `d` safe for cloud/LAN sync or portable backup export (strips device-local API keys). */
export function stripExportSecrets(d: Data): Data {
  if (!d.trading?.finnhubKey) return d;
  const { finnhubKey: _drop, ...safeTrading } = d.trading;
  return { ...d, trading: safeTrading };
}

export function resetAll() {
  data = sampleData();
  apiKey = '';
  chatKey = '';
  persistApiKey();
  persistChatKey();
  emit();
  void collectMediaGarbage();
}

/** Deletes stored images/audio that no card references any more. */
export async function collectMediaGarbage() {
  try {
    const used = new Set<string>();
    const re = /data-media="([^"]+)"/g;
    for (const d of data.decks)
      for (const c of d.cards) {
        if (!c.html) continue;
        for (const s of [c.front, c.back]) for (const m of s.matchAll(re)) used.add(m[1]);
      }
    for (const d of data.decks) for (const f of d.files ?? []) used.add(f.id);
    // module-level materials are kept too (shared cleanly across decks & skills)
    for (const c of data.courses) for (const m of c.materials ?? []) if (m.isFile) used.add(m.id);
    // material files & screenshot hotspot images of skills are kept too
    for (const s of data.skills ?? []) {
      for (const f of s.files ?? []) used.add(f.id);
      for (const h of s.uiHotspots ?? []) if (h.mediaId) used.add(h.mediaId);
    }
    // attached PDFs / images of homework are kept too
    for (const h of data.homework ?? []) if (h.mediaId) used.add(h.mediaId);
    const keys = (await mediaKeys()).map(String);
    const unused = keys.filter((k) => !used.has(k));
    if (unused.length) await mediaDeleteMany(unused);
  } catch {
    /* ignore */
  }
}

// ---------- lookups ----------
export function findPath(d: Data, ws?: string, course?: string, deck?: string) {
  const w = d.workspaces.find((x) => x.slug === ws);
  const c = w ? d.courses.find((x) => x.workspaceId === w.id && x.slug === course) : undefined;
  const k = c ? d.decks.find((x) => x.courseId === c.id && x.slug === deck) : undefined;
  return { workspace: w, course: c, deck: k };
}
export function deckUrl(d: Data, deck: Deck, tab?: string) {
  const c = d.courses.find((x) => x.id === deck.courseId);
  const w = c ? d.workspaces.find((x) => x.id === c.workspaceId) : undefined;
  return `/library/${w?.slug}/${c?.slug}/${deck.slug}${tab ? `?tab=${tab}` : ''}`;
}
/** Due cards: active learned cards whose time has come plus today's share of new cards (respects archived & per-deck limits). */
export function dueCards(deck: Deck, now = Date.now()) {
  if (deck.archived) return [];
  const picked = pickDue(deck.cards, now, newCardsLeft(deck, now));
  if (deck.maxReviewsPerDay !== undefined && deck.maxReviewsPerDay >= 0) {
    const today = dayKey(now);
    const doneToday = data.reviews.filter((r) => r.deckId === deck.id && dayKey(r.at) === today).length;
    const revLeft = Math.max(0, deck.maxReviewsPerDay - doneToday);
    const learned = picked.filter((c) => c.srs.last !== undefined).slice(0, revLeft);
    const fresh = picked.filter((c) => c.srs.last === undefined);
    return [...learned, ...fresh];
  }
  return picked;
}
/** New cards this deck may still introduce today – uses per-deck override if set, otherwise shared course limit. */
const planCache = new WeakMap<Data, Map<string, Map<string, number>>>();
export function newCardsLeft(deck: Deck, now = Date.now()) {
  if (deck.archived) return 0;
  const today = dayKey(now);
  const boost = deck.newBoost?.day === today ? deck.newBoost.n : 0;
  if (deck.newPerDay !== undefined && deck.newPerDay >= 0) {
    return newLeft(deck.cards, now, deck.newPerDay, boost);
  }
  let byCourse = planCache.get(data);
  if (!byCourse) planCache.set(data, (byCourse = new Map()));
  const key = deck.courseId + '|' + today;
  let plan = byCourse.get(key);
  if (!plan) {
    const decks = data.decks
      .filter((d) => d.courseId === deck.courseId && !d.archived && d.newPerDay === undefined)
      .map((d) => ({ id: d.id, cards: d.cards, boost: d.newBoost?.day === today ? d.newBoost.n : 0 }));
    plan = planNewForCourse(decks, now, data.settings.newPerDay ?? DEFAULT_NEW_PER_DAY);
    byCourse.set(key, plan);
  }
  // a deck that is not (yet) in the saved data, e.g. while rendering an import, gets nothing extra
  return plan.get(deck.id) ?? 0;
}
/** "Heute mehr neue Karten": raises today's limit for this deck. */
export function boostNewCards(deckId: string, n: number) {
  const day = dayKey(Date.now());
  updateDeck(deckId, (x) => ({ newBoost: { day, n: (x.newBoost?.day === day ? x.newBoost.n : 0) + n } }));
}

/** Once a day: remember the mastery per deck (the weekly review compares with it). */
export function recordMasterySnapshot(now = Date.now()) {
  const day = dayKey(now);
  if (data.game.masterySnaps?.[day]) return;
  update((d) => ({ ...d, game: { ...d.game, masterySnaps: withSnapshot(d.game.masterySnaps, day, masterySnapshot(d), now) } }));
}
