import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DatePicker, formatPickerDate } from '../components/DatePicker';
import { SkillCelebration, SkillGoal } from '../components/SkillSchedule';
import { SkillChallengeRunner } from '../components/SkillChallengeRunner';
import { CompetenceStrip, SkillCompetence } from '../components/SkillCompetence';
import { playUi } from '../lib/uiSound';
import { ProjectView, SheetView } from '../components/SkillStageExtras';
import { SkillMaterial } from '../components/SkillMaterial';
import { ScreenshotHotspotModal } from '../components/ScreenshotHotspotModal';
const CheatSheetModal = lazy(() => import('../components/CheatSheetModal').then((m) => ({ default: m.CheatSheetModal })));
import { buildSkillBundle } from '../lib/shareBundles';
import { printSkillHandbook } from '../lib/skillPrint';
import { notify, undoable } from '../lib/undo';
import { dayKey, download } from '../lib/util';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CardContent } from '../components/CardContent';
import { Markdown } from '../components/Markdown';
import { ConfirmModal, Modal } from '../components/Modal';
import { CostHint } from '../components/CostHint';
import { SelectMenu } from '../components/SelectMenu';
import { SkillEmblem, SkillEmblemPicker } from '../components/SkillEmblem';
import { resolveSkillEmblem } from '../lib/skillIcons';
import {
  IconArrowDown,
  IconArrowUp,
  IconBulb,
  IconCalendar,
  IconCards,
  IconCheck,
  IconChecklist,
  IconChevronDown,
  IconClock,
  IconClose,
  IconDoc,
  IconDownload,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconGrid,
  IconImage,
  IconList,
  IconLock,
  IconMore,
  IconNote,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconSkip,
  IconSparkle,
  IconStar,
  IconTools,
  IconTrash,
  IconTrophy,
} from '../components/Icons';
import { BiomeEdge, FloorDecor, NodeDecor, PATH_OFFSETS, PathLink, SandFloor, SwimmingFish, themeFor, Waves } from '../components/PathDecor';
import { Mascot } from '../components/Mascot';
import { AiProgress } from '../components/AiProgress';
import { hasKey } from '../lib/ai';
import { useT } from '../lib/i18n';
import { canGoBackNow, previousPathNow, useGoBack, useNavHistory } from '../lib/navHistory';
import { recordRecentItem } from '../lib/recentActivity';
import { pokeMove, type PokeMove } from '../lib/pipLines';
import type { AiKind } from '../lib/aiTiming';
import { PracticeSetView, type SetHost } from '../components/practice/PracticeSetView';
import { enrichDuolingoSet, type PriorVocabItem } from '../lib/duolingoFlow';
import { buildLessonTimeline } from '../lib/lessonTimeline';
import { installVoiceForPlatform, useLangVoiceQuality } from '../lib/speech';
import { LANG_LABELS, type SpeechLang } from '../lib/speechLang';
import type { TtsProgress } from '../lib/desktop';
import { formatShortcutKey } from '../lib/tasks';
import { composeBlueprint } from '../lib/learnerBlueprints';
import { computeSessionStats, computeTaskXpDelta } from '../lib/practiceFlow';
import {
  checkKey,
  cancelSkillTask,
  clearSkillTaskError,
  buildMini,
  completeProposal,
  makeNextIdeas,
  preloadLesson,
  preloadNextLesson,
  startMiniSkill,
  startSkill,
  askQuestions,
  ensureLesson,
  insertTopicLessons,
  redoLesson,
  makeProposal,
  makeReview,
  makeStageTest,
  reviseProposal,
  useSkillTask,
} from '../lib/skillRun';
import {
  hydrateStarterSkillContent,
  installStarterSkill,
  resetStarterSkillToLatest,
  STARTER_SKILLS,
} from '../lib/starterSkills';
import {
  addLesson,
  buildOfflineReviewSet,
  buildSkillNotesMarkdown,
  buildWarmupTasks,
  canReview,
  collectSkillHandbook,
  collectSkillReferences,
  collectWeakSkillTasks,
  detectTargetLang,
  effectiveStartLevel,
  effectiveTargetDate,
  extractSkillFlashcards,
  lessonDone,
  lessonFreshness,
  lessonStars,
  markLessonReviewed,
  mastered,
  minutesPerLesson,
  nextStep,
  moveLesson,
  nextLesson,
  openLessons,
  planLessons,
  proposalCacheKey,
  proposalGaps,
  proposalSummary,
  reachedStage,
  recordSolved,
  remainingText,
  removeLesson,
  renameLesson,
  resetMistakeTasks,
  setStageKnown,
  skillToday,
  skillDepth,
  skillComplete,
  skillCompletionProgress,
  skillProgress,
  switchProposalLevel,
  wantsNextIdeas,
  stageReady,
  toggleKnown,
  type Lesson,
  type Skill,
  type Stage,
} from '../lib/skills';
import { cleanSolve, DOMAIN_LABEL, LESSON_FORMAT_META, problemCount, settledCount, solvedCount, type PracticeSet, type ProblemProgress, type Task } from '../lib/practice';
import { noteStudyActivity, useTrackStudyTime } from '../lib/studyTime';
import {
  addCards,
  addCourse,
  addCourseNote,
  addDeck,
  addSkill,
  addTodo,
  addWorkspace,
  addXp,
  deleteSkill,
  getState,
  setSettings,
  updateCourseNote,
  updateSkill,
  useData,
  useStore,
} from '../lib/store';

function resolveSkillTargetLang(skill: Skill): SpeechLang | undefined {
  if (skill.targetLang) return skill.targetLang;
  for (const st of skill.stages) {
    for (const l of st.lessons) {
      if (l.set?.targetLang) return l.set.targetLang;
    }
  }
  return detectTargetLang(skill.title);
}

/** Non-intrusive 1-click offline neural voice banner shown in language skill headers when Piper/Neural isn't installed yet. */
function SkillVoiceBanner({ lang }: { lang: SpeechLang }) {
  const q = useLangVoiceQuality(lang);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState<TtsProgress | null>(null);
  const [err, setErr] = useState('');

  if (dismissed || q.tier === 'neural' || q.tier === 'ai') return null;
  if (!q.canInstallNeural && !q.canEnableAi) return null;

  const langName = LANG_LABELS[lang] ?? lang;

  const install = async () => {
    if (!q.recommendedVoiceId || busy) return;
    setErr('');
    setBusy({ voiceId: q.recommendedVoiceId, progress: 0.02, stage: 'voice' });
    try {
      await installVoiceForPlatform(q.recommendedVoiceId, (p) => setBusy(p));
      setSettings({ speechEngine: 'neural', speechNeuralVoice: q.recommendedVoiceId });
      notify(`Offline-Stimme „${q.recommendedVoiceName}“ für ${langName} installiert!`);
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="lang-voice-hint duo-voice-banner" role="note" aria-label={`${langName}-Aussprache`}>
      <div className="lang-voice-hint-top">
        <small className="muted">
          {q.tier === 'missing'
            ? `Für natürliche ${langName}-Aussprache (100 % offline) fehlt noch eine Offline-Stimme auf diesem Gerät.`
            : q.tier === 'system-basic'
              ? `Aktuell nutzt Merkora eine einfache Systemstimme für ${langName} — lade für glasklare Aussprache:`
              : `Natürliche Offline-Stimme „${q.recommendedVoiceName}“ für ${langName} verfügbar:`}
        </small>
        <button
          type="button"
          className="icon-btn"
          aria-label="Hinweis schließen"
          title="Später erinnern"
          onClick={() => setDismissed(true)}
        >
          <IconClose size={13} />
        </button>
      </div>
      {busy && (
        <div>
          <small className="muted" style={{ display: 'block', marginBottom: 4 }}>
            {busy.stage === 'engine'
              ? `Sprach-Engine wird geladen … ${Math.round(busy.progress * 100)} %`
              : `${q.recommendedVoiceName} wird geladen … ${Math.round(busy.progress * 100)} %`}
          </small>
          <span className="lang-voice-bar" aria-hidden="true">
            <i style={{ width: `${Math.max(4, Math.round(busy.progress * 100))}%` }} />
          </span>
        </div>
      )}
      {err && <small className="err-msg">{err}</small>}
      {!busy && (
        <div className="lang-voice-hint-actions">
          {q.canInstallNeural && q.recommendedVoiceId && (
            <button type="button" className="btn primary sm" onClick={() => void install()}>
              <IconDownload size={13} /> Offline-Stimme „{q.recommendedVoiceName}“ laden (~{q.recommendedSizeMb} MB)
            </button>
          )}
          {q.canEnableAi && (
            <button
              type="button"
              className="btn outline sm"
              onClick={() => setSettings({ speechAiMode: 'languages' })}
            >
              KI-Studio-Stimme aktivieren
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function daysCountdown(dateIso: string): string {
  const today = dayKey(Date.now());
  const d1 = new Date(`${dateIso}T00:00:00`).getTime();
  const d0 = new Date(`${today}T00:00:00`).getTime();
  const diff = Math.round((d1 - d0) / 86_400_000);
  if (diff < 0) return 'vorbei';
  if (diff === 0) return 'heute';
  if (diff === 1) return 'morgen';
  return `in ${diff} T.`;
}

function ensureSkillCourseAndDeck(skill: Skill) {
  const d = getState().data;
  const name = `${skill.title} – Karten`;
  let deck = d.decks.find((x) => x.name === name);
  if (!deck) {
    let course =
      (skill.courseId ? d.courses.find((c) => c.id === skill.courseId) : undefined) ??
      d.courses.find((c) => c.name === 'Skills') ??
      d.courses[0];
    if (!course) course = addCourse((d.workspaces[0] ?? addWorkspace('Erster Workspace')).id, 'Skills');
    deck = addDeck(course.id, name);
  }
  return { deck, existingFronts: new Set(deck.cards.map((c) => c.front.trim().toLowerCase())) };
}

function exportFlashcardsFromSkill(skill: Skill, opts?: { silent?: boolean }): number {
  const cards = extractSkillFlashcards(skill);
  if (!cards.length) {
    if (!opts?.silent) notify('Noch keine Merksätze oder Checks vorhanden – öffne zuerst eine Lektion.');
    return 0;
  }
  const { deck, existingFronts } = ensureSkillCourseAndDeck(skill);
  const fresh = cards.filter((c) => !existingFronts.has(c.front.trim().toLowerCase()));
  if (!fresh.length) {
    if (!opts?.silent) notify(`Alle ${cards.length} Merksätze sind schon in „${deck.name}“`);
    return 0;
  }
  addCards(deck.id, fresh);
  if (!opts?.silent) notify(`${fresh.length} neue ${fresh.length === 1 ? 'Karte' : 'Karten'} in „${deck.name}“ gespeichert`);
  return fresh.length;
}

function exportSkillToNotebook(skill: Skill) {
  const md = buildSkillNotesMarkdown(skill);
  if (!md.trim()) {
    notify('Noch keine Spickzettel, Merksätze oder Notizen vorhanden.');
    return;
  }
  const d = getState().data;
  let course =
    (skill.courseId ? d.courses.find((c) => c.id === skill.courseId) : undefined) ??
    d.courses.find((c) => c.name === 'Skills') ??
    d.courses[0];
  if (!course) course = addCourse((d.workspaces[0] ?? addWorkspace('Erster Workspace')).id, 'Skills');
  const title = `Skill: ${skill.title}`;
  const existing = (d.courseNotes ?? []).find((n) => n.courseId === course.id && n.title === title);
  if (existing) {
    updateCourseNote(existing.id, { body: md });
    notify(`Kurs-Notiz „${title}“ in „${course.name}“ aktualisiert`);
  } else {
    addCourseNote(course.id, { title, mode: 'markdown', body: md, tags: ['skill'] });
    notify(`Spickzettel & Notizen in „${course.name}“ gespeichert`);
  }
}

function planSkillTodos(skill: Skill, targetIso: string) {
  const open = openLessons(skill);
  if (!targetIso || !open.length) {
    notify(!open.length ? 'Keine offenen Lektionen mehr vorhanden.' : 'Bitte zuerst ein Zieldatum wählen.');
    return;
  }
  const today = dayKey(Date.now());
  const days = planLessons(open.length, today, targetIso < today ? today : targetIso, 3);
  const existing = new Set((getState().data.todos ?? []).filter((t) => !t.doneAt).map((t) => t.text));
  let n = 0;
  open.forEach((l, k) => {
    const text = `${skill.title}: ${l.title}`;
    if (existing.has(text)) return;
    addTodo({ text, due: days[k], minutes: minutesPerLesson(skill), note: `Skill-Lektion · ${skill.title}` });
    n++;
  });
  notify(n ? `${n} ${n === 1 ? 'Lektion' : 'Lektionen'} in deine To-dos eingeplant` : 'Alle Lektionen stehen schon in deinen To-dos');
}

const SKILL_VIEW_KEY = 'merkora.skillView';
type SkillViewMode = 'list' | 'path';
const readSkillView = (): SkillViewMode => {
  try {
    return localStorage.getItem(SKILL_VIEW_KEY) === 'path' ? 'path' : 'list';
  } catch {
    return 'list';
  }
};
const saveSkillView = (m: SkillViewMode) => {
  try {
    localStorage.setItem(SKILL_VIEW_KEY, m);
  } catch {
    /* ignore */
  }
};

type SetPatch = Partial<PracticeSet> | ((cur: PracticeSet) => Partial<PracticeSet>);
const applySetPatch = (cur: PracticeSet, patch: SetPatch): PracticeSet => ({
  ...cur,
  ...(typeof patch === 'function' ? patch(cur) : patch),
});

/** Returns true when a preloaded lesson set has zero user interaction so it can safely be regenerated. */
function isLessonSetUnstarted(set?: PracticeSet): boolean {
  if (!set) return false;
  if ((set.step ?? 0) > 0) return false;
  if ((set.seenSteps?.length ?? 0) > 0) return false;
  if ((set.chat?.length ?? 0) > 0) return false;
  return !set.progress.some((p) => p.solved || (p.tries ?? 0) > 0 || (p.hints ?? 0) > 0 || p.shown || p.dunno || p.guessed);
}

/**
 * Updates `paceOverride` and invalidates any unstarted preloaded next lesson(s) so the new pace
 * actually applies instead of serving an already-preloaded set built under the old pace.
 */
function applySkillPaceOverride(
  skill: Skill,
  pace: Skill['paceOverride'],
  targetLessonId?: string,
) {
  const canRegen = hasKey() && !STARTER_SKILLS.some((m) => m.id === skill.id);
  const toCancel: string[] = [];
  if (canRegen) {
    if (targetLessonId) {
      toCancel.push(targetLessonId);
    } else {
      for (const st of skill.stages) {
        for (const l of st.lessons) {
          if (!l.doneAt && !l.known && (!l.set || isLessonSetUnstarted(l.set))) {
            toCancel.push(l.id);
          }
        }
      }
    }
  }
  for (const lid of toCancel) {
    cancelSkillTask(`${skill.id}:${lid}`);
    clearSkillTaskError(`${skill.id}:${lid}`);
  }
  updateSkill(skill.id, (s) => {
    if (!canRegen) return { paceOverride: pace };
    const invalidateSet = new Set(toCancel);
    return {
      paceOverride: pace,
      stages: s.stages.map((st) => ({
        ...st,
        lessons: st.lessons.map((l) =>
          invalidateSet.has(l.id) && !l.doneAt && l.set && isLessonSetUnstarted(l.set)
            ? { ...l, set: undefined }
            : l,
        ),
      })),
    };
  });
  if (canRegen && targetLessonId) {
    preloadLesson(skill.id, targetLessonId);
  }
}

/** Saves a task as a flashcard into the deck „{Skill} – Karten“ (made the first time). */
function cardHost(skill: Skill, progress: SetHost['progress'], updateSet?: (patch: SetPatch) => void): SetHost {
  const settings = getState().data.settings;
  const tutorStyleHint = composeBlueprint(settings.profile, settings.learnerDomains, settings.focusProfile).tutorStyleHint;
  return {
    progress,
    updateSet: updateSet as SetHost['updateSet'],
    level: skill.level,
    skillTitle: skill.title,
    depth: skillDepth(skill),
    tutorStyleHint,
    saveCard: (front, back, html) => {
      const name = `${skill.title} – Karten`;
      const d = getState().data;
      let deck = d.decks.find((x) => x.name === name);
      if (!deck) {
        let course =
          (skill.courseId ? d.courses.find((c) => c.id === skill.courseId) : undefined) ??
          d.courses.find((c) => c.name === 'Skills') ??
          d.courses[0];
        if (!course) course = addCourse((d.workspaces[0] ?? addWorkspace('Erster Workspace')).id, 'Skills');
        deck = addDeck(course.id, name);
      }
      addCards(deck.id, [{ front, back, ...(html ? { html: true } : {}) }]);
      return `Gespeichert in „${name}“`;
    },
  };
}

/** Updates the progress of one task inside a set that sits somewhere in the skill. */
const patchSet = (set: PracticeSet, i: number, patch: Partial<ProblemProgress>): PracticeSet => ({ ...set, progress: set.progress.map((p, k) => (k === i ? { ...p, ...patch } : p)) });

/**
 * Wraps a progress update: a newly solved task counts for today's goal and the streak of the skill,
 * credits XP aligned with `computeSessionStats` (base +5, clean +3, Boss +10, 3× streak +5),
 * and reaching the daily goal plays a little fanfare.
 */
function tracked(skillId: string, setIn: (s: Skill) => PracticeSet | undefined, progress: SetHost['progress']): SetHost['progress'] {
  return (i, patch) => {
    noteStudyActivity();
    const s = getState().data.skills?.find((x) => x.id === skillId);
    const prevSet = s ? setIn(s) : undefined;
    const rec = s ? recordSolved(s, prevSet, i, patch) : {};
    progress(i, patch);
    if (!s || !rec.activity) return;
    const before = skillToday(s);
    updateSkill(skillId, { activity: rec.activity });
    const afterSkill = getState().data.skills?.find((x) => x.id === skillId);
    const nextSet = afterSkill ? setIn(afterSkill) : undefined;
    const xpDelta = prevSet && nextSet ? computeTaskXpDelta(prevSet, nextSet, i) : 5;
    if (xpDelta > 0) addXp(xpDelta);
    if (!before.reached && before.done + 1 >= before.goal) playUi('level');
  };
}

export default function SkillPage() {
  const { id = '' } = useParams();
  const data = useData();
  const { l } = useT();
  const skill = data.skills?.find((s) => s.id === id);
  useEffect(() => {
    document.title = skill ? `${skill.title} – Merkora` : 'Skills – Merkora';
    if (skill) {
      recordRecentItem({
        kind: 'skill',
        id: skill.id,
        title: skill.title,
        sub: 'Skill',
        to: `/skills/${skill.id}`,
      });
    }
  }, [skill?.id, skill?.title]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!skill)
    return (
      <div className="page">
        <p>{l('Diesen Skill gibt es nicht (mehr).', 'This skill no longer exists.', 'Cette compétence n’existe plus.')}</p>
        <Link to="/skills" className="btn outline">
          {l('Zu den Skills', 'Back to Skills', 'Retour aux compétences')}
        </Link>
      </div>
    );
  return <div className="page skill-page" data-domain={skill.domain}>{skill.status === 'planning' ? skill.mini ? <MiniBuilder skill={skill} /> : <Planner skill={skill} /> : <Path skill={skill} />}</div>;
}

/** A mini skill is being built (one AI call) – then it opens as a path right away. */
function MiniBuilder({ skill }: { skill: Skill }) {
  const goBack = useGoBack('/skills');
  const { canGoBack, previousPath } = useNavHistory();
  const t = useSkillTask(skill.id + ':mini');
  const aiOk = hasKey();
  useEffect(() => {
    if (aiOk && skill.status === 'planning' && !t.busy && !t.error) void buildMini(skill.id);
  }, [aiOk, skill.id, skill.status, t.busy, t.error]);
  return (
    <>
      <button type="button" className="btn ghost sm" onClick={goBack}>
        ‹ {!canGoBack || previousPath === '/skills' ? 'Skills' : 'Zurück'}
      </button>
      <header className="page-head">
        <h1>{skill.title}</h1>
        <p className="muted">Mini-Skill: drei kurze Lektionen zum Ausprobieren.</p>
      </header>
      {t.busy && <Busy kind="mini" task={t} text="Pip baut deinen Mini-Skill …" bgHint onCancel={() => cancelSkillTask(skill.id + ':mini')} />}
      {!t.busy && !t.error && (
        <section className="panel">
          <p className="muted">
            {aiOk
              ? 'Dieser Mini-Skill wurde noch nicht fertiggestellt.'
              : 'Für KI-Mini-Skills wird ein API-Key oder eine lokale KI benötigt.'}
          </p>
          <div className="row-gap">
            {aiOk ? (
              <button type="button" className="btn primary sm" onClick={() => void buildMini(skill.id)}>
                Mini-Skill jetzt bauen
              </button>
            ) : (
              <Link to="/settings" className="btn primary sm">
                KI einrichten
              </Link>
            )}
          </div>
        </section>
      )}
      <Failed error={t.error} retry={() => void buildMini(skill.id)} />
    </>
  );
}

/** „Wie geht's weiter?“ – near the end of a skill: three ideas for what to learn next, one click starts them. */
function NextIdeas({ skill }: { skill: Skill }) {
  const navigate = useNavigate();
  const t = useSkillTask(skill.id + ':next');
  const aiOk = hasKey();
  useEffect(() => {
    if (aiOk && !skill.nextIdeas?.length) void makeNextIdeas(skill.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skill.id, aiOk]);
  if (!skill.nextIdeas?.length && !aiOk) return null;
  const level = getState().data.settings.skillLevel ?? skill.level;
  const launchIdea = (n: { title: string; mini?: boolean }) => {
    const starter = STARTER_SKILLS.find((m) => m.title === n.title);
    if (starter) {
      const res = installStarterSkill(starter.id, getState().data.skills ?? []);
      if (res.skill) addSkill(res.skill);
      navigate(`/skills/${res.id}`);
      return;
    }
    if (!aiOk) return;
    navigate(`/skills/${n.mini ? startMiniSkill(n.title, level) : startSkill(n.title, level)}`);
  };
  return (
    <section className="panel next-ideas">
      <h2>Wie geht's weiter?</h2>
      <p className="muted small">{skillComplete(skill) ? 'Geschafft! Darauf kannst du aufbauen:' : 'Du bist fast durch. Darauf kannst du danach aufbauen:'}</p>
      {!skill.nextIdeas?.length && t.busy && <p className="muted">Pip überlegt, was gut passt …</p>}
      <Failed error={t.error} retry={() => void makeNextIdeas(skill.id)} />
      <div className="next-list">
        {(skill.nextIdeas ?? []).map((n) => {
          const isStarter = STARTER_SKILLS.some((m) => m.title === n.title);
          if (!isStarter && !aiOk) return null;
          return (
            <div key={n.title} className="next-idea">
              <span className="grow">
                <span className="next-title">
                  <b>{n.title}</b> {n.mini && <span className="badge mini-badge">Mini</span>}
                </span>
                <small className="muted">{n.why}</small>
              </span>
              <button type="button" className={'btn sm ' + (n.mini ? 'outline' : 'primary')} onClick={() => launchIdea(n)}>
                {isStarter ? 'Sofort starten' : n.mini ? 'Mini-Skill starten' : 'Lernpfad planen'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** The counter-check of new tasks: running („Pip prüft …“), and afterwards what it corrected. */
function CheckNote({ skillId, set }: { skillId: string; set?: PracticeSet }) {
  const t = useSkillTask(checkKey(skillId, set?.id ?? ''));
  if (!set) return null;
  if (t.busy)
    return (
      <small className="check-note busy" title="Pip prüft im Hintergrund, ob Lösungen stimmen und alle Angaben da sind">
        <IconSparkle size={12} /> Pip prüft die Aufgaben …
      </small>
    );
  if (!set.checked) return null;
  const n = set.checked.fixed + set.checked.dropped;
  return (
    <small className="check-note" title="Pip hat die Aufgaben vor dem Lösen gegengeprüft">
      <IconCheck size={12} /> {n ? `Geprüft – ${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'} verbessert` : 'Aufgaben geprüft'}
    </small>
  );
}

/** While the AI works: steps, a bar from the usual duration and the time so far (components/AiProgress). */
function Busy({
  text,
  kind,
  task,
  bgHint = false,
  onCancel,
}: {
  text: string;
  kind: AiKind;
  task?: { since?: number; note?: string; busy?: boolean };
  bgHint?: boolean;
  onCancel?: () => void;
}) {
  return (
    <>
      <AiProgress kind={kind} text={text} since={task?.since} note={task?.note} onCancel={task?.busy ? onCancel : undefined} />
      {bgHint && (
        <p className="muted small" style={{ marginTop: 8 }}>
          Läuft im Hintergrund weiter – du kannst dich frei in der App bewegen und jederzeit über „KI-Aufträge“ oder „Skills“ hierher zurückkehren.
        </p>
      )}
    </>
  );
}
function Failed({ error, retry }: { error?: string; retry: () => void }) {
  if (!error) return null;
  return (
    <div className="form-error" role="alert">
      {error}{' '}
      <button type="button" className="link-btn" onClick={retry}>
        Nochmal versuchen
      </button>
    </div>
  );
}

// ---------- planning ----------
function Planner({ skill }: { skill: Skill }) {
  const data = useData();
  const navigate = useNavigate();
  const goBack = useGoBack('/skills');
  const { canGoBack, previousPath } = useNavHistory();
  const q = useSkillTask(skill.id + ':questions');
  const pr = useSkillTask(skill.id + ':proposal');
  const [showDatePicker, setShowDatePicker] = useState(Boolean(skill.targetDate));
  const questions = skill.plan.questions ?? [];
  const linkedCourse = skill.courseId ? data.courses.find((c) => c.id === skill.courseId) : undefined;
  const linkedWs = linkedCourse ? data.workspaces.find((w) => w.id === linkedCourse.workspaceId) : undefined;
  const answeredCount = questions.filter((_, i) => Boolean(skill.plan.answers?.[i]?.trim())).length;
  const answeredPct = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;
  const activeStepIdx = pr.busy ? 2 : 1;

  const aiOk = hasKey();

  // Auto-resume question generation if user navigated away/reloaded before questions finished
  useEffect(() => {
    if (aiOk && skill.status === 'planning' && !questions.length && !q.busy && !q.error) {
      void askQuestions(skill.id);
    }
  }, [aiOk, skill.id, skill.status, questions.length, q.busy, q.error]);

  const backToLibrary = Boolean(canGoBack && previousPath && previousPath.startsWith('/library/'));
  const handleBackToOverview = () => {
    if (backToLibrary || (canGoBack && previousPath === '/skills')) {
      goBack();
    } else {
      navigate('/skills');
    }
  };

  return (
    <>
      <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="btn ghost sm" onClick={handleBackToOverview}>
          ‹ {backToLibrary ? 'Zurück' : 'Skills'}
        </button>
        {linkedCourse && linkedWs && (
          <nav className="crumbs" aria-label="Pfad" style={{ margin: 0 }}>
            <Link to="/library">Bibliothek</Link>
            <span>›</span>
            <Link to={`/library/${linkedWs.slug}/${linkedCourse.slug}?tab=skills`}>{linkedCourse.name}</Link>
            <span>›</span>
            <span>Skills</span>
          </nav>
        )}
      </div>
      <header className="page-head planner-head">
        <div className="sk-detail-title-row">
          <SkillEmblem emblem={resolveSkillEmblem(skill)} size={48} />
          <div className="grow">
            <h1>{skill.title}</h1>
            <p className="muted" style={{ margin: '2px 0 0' }}>
              Pip plant mit dir den Lernpfad – beantworte ein paar Fragen, dann bekommst du einen Vorschlag, den du anpassen kannst.
            </p>
          </div>
        </div>
        <button type="button" className="btn ghost sm" title="Skill löschen" onClick={() => undoable(`Skill „${skill.title}“ gelöscht`, () => (deleteSkill(skill.id), navigate('/skills')))}>
          <IconTrash size={15} /> Löschen
        </button>
      </header>
      <SkillMaterial skill={skill} />

      {!questions.length && q.busy && (
        <Busy kind="questions" task={q} text="Pip überlegt sich Fragen zu deinem Ziel …" bgHint onCancel={() => cancelSkillTask(skill.id + ':questions')} />
      )}
      {!questions.length && !q.busy && !q.error && (
        <section className="panel">
          <p className="muted">
            {aiOk
              ? 'Die Planung für diesen Skill ist pausiert.'
              : 'Für die KI-Lernpfad-Planung wird ein API-Key oder eine lokale KI benötigt.'}
          </p>
          <div className="row-gap">
            {aiOk ? (
              <button type="button" className="btn primary sm" onClick={() => void askQuestions(skill.id)}>
                Planung starten
              </button>
            ) : (
              <Link to="/settings" className="btn primary sm">
                KI einrichten
              </Link>
            )}
          </div>
        </section>
      )}
      <Failed error={q.error} retry={() => void askQuestions(skill.id)} />

      {questions.length > 0 && !skill.stages.length && (
        <ol className="planner-stepper" aria-label="Schritte der Lernpfad-Planung">
          {[
            { n: 1, label: 'Ziel & Kontext' },
            { n: 2, label: 'Lernpfad' },
          ].map((st, idx) => {
            const cls = st.n < activeStepIdx ? 'done' : st.n === activeStepIdx ? 'on' : '';
            return (
              <li key={st.n} className={cls}>
                {idx > 0 && <span className={'planner-step-line' + (st.n <= activeStepIdx ? ' done' : '')} aria-hidden="true" />}
                <span className="planner-step-label">
                  <span className="planner-step-dot">{st.n < activeStepIdx ? <IconCheck size={11} /> : st.n}</span>
                  <span>{st.label}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {questions.length > 0 && !skill.stages.length && (
        <section className={`panel planner-panel${pr.busy ? ' is-planning' : ''}`}>
          {pr.busy ? (
            <div className="planner-busy-view">
              <div className="planner-target-summary">
                <small className="muted">Ausgewähltes Niveau:</small>
                <span className="planner-target-badge">
                  {effectiveStartLevel(skill) > 0 ? `${effectiveStartLevel(skill) + 1}. ${skill.levels[effectiveStartLevel(skill)] ?? ''} → ` : ''}
                  {skill.targetLevel + 1}. {skill.levels[skill.targetLevel] ?? ''}
                </span>
              </div>
              <Busy kind="proposal" task={pr} text="Pip plant deinen Lernpfad …" bgHint onCancel={() => cancelSkillTask(skill.id + ':proposal')} />
            </div>
          ) : (
            <>
              <div className="planner-panel-head">
                <div>
                  <h2>Ein paar Fragen</h2>
                  <small className="muted">Je genauer deine Antworten, desto individueller werden Aufgaben &amp; Tempo.</small>
                </div>
                <div className="planner-progress-pill" aria-live="polite">
                  <span>
                    {answeredCount} / {questions.length} beantwortet
                  </span>
                  <span className="planner-progress-bar" aria-hidden="true">
                    <i style={{ width: `${answeredPct}%` }} />
                  </span>
                </div>
              </div>
              <div className="planner-q-list">
                {questions.map((qq, k) => (
                  <Question key={k} skill={skill} index={k} />
                ))}
                <div className="plan-q plan-q-card plan-q-goal">
                  <div className="plan-q-head">
                    <span className="plan-q-num goal">Niveau</span>
                    <b>Wo startest du – und wohin willst du?</b>
                  </div>
                  <small className="goal-row-label">Aktuelles Niveau (Einstieg)</small>
                  <div className="goal-ladder" role="group" aria-label="Aktuelles Niveau (Einstieg) wählen">
                    {skill.levels.map((l, k) => {
                      const curStart = effectiveStartLevel(skill);
                      const on = curStart === k;
                      return (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={on}
                          className={'goal-step' + (on ? ' is-start' : '')}
                          onClick={() => updateSkill(skill.id, { startLevel: k, targetLevel: Math.max(skill.targetLevel, k) })}
                        >
                          <span className="goal-step-idx">{k + 1}</span>
                          <span>{l}</span>
                        </button>
                      );
                    })}
                  </div>
                  <small className="goal-row-label">Zielniveau</small>
                  <div className="goal-ladder" role="group" aria-label="Zielniveau wählen">
                    {skill.levels.map((l, k) => {
                      const curStart = effectiveStartLevel(skill);
                      const disabled = k < curStart;
                      return (
                        <button
                          key={l}
                          type="button"
                          disabled={disabled}
                          aria-pressed={skill.targetLevel === k}
                          className={
                            'goal-step' +
                            (!disabled && k >= curStart && k < skill.targetLevel ? ' in-range' : '') +
                            (skill.targetLevel === k ? ' is-target' : '')
                          }
                          onClick={() => updateSkill(skill.id, { targetLevel: k })}
                        >
                          <span className="goal-step-idx">{k + 1}</span>
                          <span>{l}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="planner-goal-footer">
                    {(() => {
                      const curStart = effectiveStartLevel(skill);
                      const startLabel = skill.levels[curStart] ?? '';
                      const targetLabel = skill.levels[skill.targetLevel] ?? '';
                      return curStart > 0 ? (
                        <small className="muted">
                          Einstieg auf <b>{startLabel || `Stufe ${curStart + 1}`}</b> → Ziel <b>{targetLabel || `Stufe ${skill.targetLevel + 1}`}</b>: der gesamte Lernpfad startet direkt auf diesem höheren Niveau.
                        </small>
                      ) : (
                        <small className="muted">
                          Dein Pfad: <b>{skill.targetLevel === 0 ? 'Stufe 1' : `Stufe 1 bis ${skill.targetLevel + 1}`}</b>
                          {targetLabel ? ` (${targetLabel})` : ''}
                        </small>
                      );
                    })()}
                    {skill.targetDate || showDatePicker ? (
                      <DatePicker
                        value={skill.targetDate ?? ''}
                        min={dayKey(Date.now())}
                        placeholder="Prüfungs-/Zieldatum"
                        compact
                        ariaLabel="Prüfungs- oder Zieldatum"
                        onChange={(v) => {
                          updateSkill(skill.id, { targetDate: v || undefined });
                          if (!v) setShowDatePicker(false);
                        }}
                      />
                    ) : (
                      <button type="button" className="chip chip-custom-trigger" onClick={() => setShowDatePicker(true)}>
                        <IconCalendar size={12} /> Prüfungs-/Zieldatum (optional)
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="planner-actions-bar">
                <div className="planner-actions">
                  <button type="button" className="btn primary" onClick={() => void makeProposal(skill.id)} disabled={pr.busy}>
                    <IconSparkle size={15} /> Lernpfad vorschlagen
                  </button>
                </div>
                <p className="muted small planner-note">
                  Pip erstellt anhand deiner Angaben einen passenden Lernpfad, den du danach noch anpassen kannst.
                </p>
              </div>
            </>
          )}
          <Failed error={pr.error} retry={() => void makeProposal(skill.id)} />
        </section>
      )}

      {skill.stages.length > 0 && <Proposal skill={skill} />}
    </>
  );
}

function Question({ skill, index }: { skill: Skill; index: number }) {
  const qq = skill.plan.questions![index];
  const answer = skill.plan.answers?.[index] ?? '';
  const parts = answer ? answer.split(' · ') : [];
  const selectedOptions = qq.multi ? parts.filter((c) => qq.options.includes(c)) : qq.options.includes(answer) ? [answer] : [];
  const own = qq.multi ? (parts.find((c) => !qq.options.includes(c)) ?? '') : answer && !qq.options.includes(answer) ? answer : '';
  const answered = Boolean(answer.trim());
  const [customOpen, setCustomOpen] = useState(Boolean(own));
  const inputRef = useRef<HTMLInputElement>(null);

  const set = (v: string) => updateSkill(skill.id, (s) => ({ plan: { ...s.plan, answers: { ...(s.plan.answers ?? {}), [index]: v } } }));
  const toggle = (o: string) => {
    if (qq.multi) {
      const next = selectedOptions.includes(o) ? selectedOptions.filter((x) => x !== o) : [...selectedOptions, o];
      set([...next, ...(own ? [own] : [])].join(' · '));
    } else {
      set(answer === o ? '' : o);
      setCustomOpen(false);
    }
  };
  const onCustomChange = (val: string) => {
    if (qq.multi) {
      set([...selectedOptions, ...(val ? [val] : [])].join(' · '));
    } else {
      set(val);
    }
  };
  const clearCustom = () => {
    set(qq.multi ? selectedOptions.join(' · ') : '');
    setCustomOpen(false);
  };

  return (
    <div className={'plan-q plan-q-card' + (answered ? ' is-answered' : '')}>
      <div className="plan-q-head">
        <span className={'plan-q-num' + (answered ? ' done' : '')}>{answered ? <IconCheck size={12} /> : String(index + 1).padStart(2, '0')}</span>
        <b>{qq.q}</b>
        {qq.multi && <span className="plan-q-multi-tag">Mehrfachauswahl</span>}
      </div>
      <div className="chips">
        {qq.options.map((o) => {
          const on = selectedOptions.includes(o);
          return (
            <button key={o} type="button" aria-pressed={on} className={'chip' + (on ? ' on' : '')} onClick={() => toggle(o)}>
              {on && <IconCheck size={12} />}
              <span>{o}</span>
            </button>
          );
        })}
        {!customOpen && !own && (
          <button
            type="button"
            className="chip chip-custom-trigger"
            onClick={() => {
              setCustomOpen(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
          >
            <IconPlus size={12} /> Eigene Antwort
          </button>
        )}
      </div>
      {(customOpen || Boolean(own)) && (
        <div className="plan-q-custom-row">
          <input
            ref={inputRef}
            className="input sm"
            placeholder="Eigene Antwort eingeben …"
            value={own}
            onChange={(e) => onCustomChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !own.trim()) setCustomOpen(false);
            }}
          />
          <button type="button" className="icon-btn sm" aria-label="Eigene Antwort entfernen" onClick={clearCustom}>
            <IconClose size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

type ProposalFilter = 'all' | 'learn' | 'known';

function Proposal({ skill }: { skill: Skill }) {
  const pr = useSkillTask(skill.id + ':proposal');
  const [editMode, setEditMode] = useState(false);
  const [filter, setFilter] = useState<ProposalFilter>('all');
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [addingOpen, setAddingOpen] = useState<Record<string, boolean>>({});
  const [adding, setAdding] = useState<Record<string, string>>({});
  const [wish, setWish] = useState('');
  const setStages = (stages: Stage[]) => updateSkill(skill.id, { stages });

  const summary = proposalSummary(skill.stages, minutesPerLesson(skill));
  const gaps = skill.mini ? null : proposalGaps({ stages: skill.stages }, skill);
  const activeFilter: ProposalFilter = summary.known === 0 ? 'all' : filter;
  const emblem = resolveSkillEmblem(skill);

  const toggleCollapse = (sid: string) =>
    setCollapsed((cur) => {
      const next = new Set(cur);
      if (next.has(sid)) next.delete(sid);
      else next.add(sid);
      return next;
    });

  const submitNewLesson = (stageId: string) => {
    const val = (adding[stageId] ?? '').trim();
    if (!val) return;
    setStages(addLesson(skill.stages, stageId, val));
    setAdding((prev) => ({ ...prev, [stageId]: '' }));
    setAddingOpen((prev) => ({ ...prev, [stageId]: false }));
  };

  return (
    <section className="panel sk-prop">
      <div className="sk-prop-head">
        <div className="sk-prop-head-main">
          <SkillEmblem emblem={emblem} size={44} />
          <div className="sk-prop-head-copy">
            <h2>Dein Lernpfad</h2>
            <p className="muted small" style={{ margin: 0 }}>
              Klicke Themen an, die du schon kannst – wir überspringen sie direkt für dich.
            </p>
          </div>
        </div>
        <button
          type="button"
          className={editMode ? 'btn soft sm' : 'btn ghost sm'}
          aria-pressed={editMode}
          onClick={() => setEditMode((e) => !e)}
        >
          {editMode ? <IconCheck size={14} /> : <IconEdit size={14} />}
          {editMode ? 'Fertig' : 'Plan bearbeiten'}
        </button>
      </div>

      {skill.plan.approach && (
        <div className="skill-approach">
          <b>So meisterst du den Skill</b>
          <CardContent text={skill.plan.approach} />
          {skill.plan.duration && <small className="muted">{skill.plan.duration}</small>}
        </div>
      )}

      <div className="sk-prop-levels">
        <div className="plan-q">
          <b>Aktuelles Niveau (Einstieg)</b>
          <div className="chips">
            {skill.levels.map((l, k) => {
              const curStart = effectiveStartLevel(skill);
              const nextTarget = Math.max(k, skill.targetLevel);
              const key = proposalCacheKey(k, nextTarget);
              const isCached = k !== curStart && Boolean(skill.plan.proposals?.[key]?.stages?.length ?? (k === 0 ? skill.plan.proposals?.[String(nextTarget)]?.stages?.length : false));
              return (
                <button
                  key={l}
                  type="button"
                  className={'chip' + (curStart === k ? ' on' : '')}
                  title={isCached ? 'Bereits vorbereitet – sofort wechselbar' : undefined}
                  disabled={pr.busy}
                  onClick={() => {
                    if (k === curStart) return;
                    const { patch, hit } = switchProposalLevel(skill, nextTarget, k);
                    updateSkill(skill.id, patch);
                    if (hit) {
                      clearSkillTaskError(skill.id + ':proposal');
                    } else {
                      const targetName = skill.levels[nextTarget] ?? l;
                      void reviseProposal(
                        skill.id,
                        k === 0
                          ? `Baue den Lernpfad ab Einstieg „${l}“ bis Ziel „${targetName}“ neu auf.`
                          : `Der Lernende beherrscht alles vor „${l}“ bereits sicher. Baue den gesamten Lernpfad ab Einstiegsniveau „${l}“ bis Ziel „${targetName}“ neu auf – starte direkt auf diesem höheren Niveau mit anspruchsvoller Theorie und Aufgaben, ohne Anfänger-Stufen zu streichen oder als bekannt zu markieren.`,
                        nextTarget,
                        k,
                      );
                    }
                  }}
                >
                  {k + 1}. {l}
                  {isCached && (
                    <>
                      {' '}
                      <IconCheck size={11} />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="plan-q">
          <b>Zielniveau</b>
          <div className="chips">
            {skill.levels.map((l, k) => {
              const curStart = effectiveStartLevel(skill);
              const disabled = pr.busy || k < curStart;
              const key = proposalCacheKey(curStart, k);
              const isCached = k !== skill.targetLevel && !disabled && Boolean(skill.plan.proposals?.[key]?.stages?.length ?? (curStart === 0 ? skill.plan.proposals?.[String(k)]?.stages?.length : false));
              return (
                <button
                  key={l}
                  type="button"
                  className={'chip' + (skill.targetLevel === k ? ' on' : '')}
                  title={isCached ? 'Bereits vorbereitet – sofort wechselbar' : undefined}
                  disabled={disabled}
                  onClick={() => {
                    if (k === skill.targetLevel || k < curStart) return;
                    const { patch, hit } = switchProposalLevel(skill, k, curStart);
                    updateSkill(skill.id, patch);
                    if (hit) {
                      clearSkillTaskError(skill.id + ':proposal');
                    } else {
                      const startName = skill.levels[curStart] ?? l;
                      void reviseProposal(
                        skill.id,
                        `Passe den Lernpfad ab Einstiegsniveau „${startName}“ an das neue Zielniveau „${l}“ an (vollwertige Stufen direkt ab „${startName}“ bis „${l}“).`,
                        k,
                        curStart,
                      );
                    }
                  }}
                >
                  {k + 1}. {l}
                  {isCached && (
                    <>
                      {' '}
                      <IconCheck size={11} />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="sk-prop-bar">
        <div className="sk-prop-stats">
          <span className="sk-prop-stat learn">
            <b>{summary.toLearn}</b> zu lernen
          </span>
          {summary.known > 0 && (
            <span className="sk-prop-stat known">
              <b>{summary.known}</b> schon bekannt
            </span>
          )}
          {summary.toLearn > 0 && (
            <span className="sk-prop-stat time">
              <IconClock size={13} /> {summary.estLabel}
            </span>
          )}
        </div>

        {summary.known > 0 && (
          <div className="sk-prop-filter" role="group" aria-label="Lektionen filtern">
            {(
              [
                ['all', `Alle (${summary.total})`],
                ['learn', `Zu lernen (${summary.toLearn})`],
                ['known', `Bekannt (${summary.known})`],
              ] as [ProposalFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={activeFilter === id ? 'on' : ''}
                aria-pressed={activeFilter === id}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {gaps?.incomplete && !pr.busy && (
        <div className="sk-prop-incomplete" role="status">
          <span className="small muted">
            Lernpfad noch unvollständig ({skill.stages.length} von {gaps.bounds.targetStageCount} Stufen · {gaps.totalLessons}{' '}
            {gaps.totalLessons === 1 ? 'Lektion' : 'Lektionen'}). Fehlende Stufen und Lektionen lassen sich direkt ergänzen.
          </span>
          <button type="button" className="btn outline sm" onClick={() => void completeProposal(skill.id)}>
            <IconSparkle size={13} /> Fehlende Stufen ergänzen
          </button>
        </div>
      )}

      <div className="sk-prop-stages">
        {skill.stages.map((st, si) => {
          const stageToLearn = st.lessons.filter((l) => !l.known).length;
          const allKnown = stageToLearn === 0 && st.lessons.length > 0;
          const isCollapsed = collapsed.has(st.id);
          const visibleLessons = st.lessons.filter((l) =>
            activeFilter === 'learn' ? !l.known : activeFilter === 'known' ? !!l.known : true,
          );

          return (
            <div key={st.id} className={`sk-prop-stage${allKnown ? ' all-known' : ''}`}>
              <div className="sk-prop-stage-head">
                <button
                  type="button"
                  className="sk-prop-stage-toggle"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleCollapse(st.id)}
                >
                  <span className={`sk-stage-num${allKnown ? ' ok' : ''}`}>
                    {allKnown ? <IconCheck size={14} /> : si + 1}
                  </span>
                  <div className="sk-prop-stage-title">
                    <div className="sk-stage-row">
                      <h3>{st.name}</h3>
                      <span className="sk-prop-stage-count">
                        {allKnown ? 'Komplett bekannt' : `${stageToLearn} von ${st.lessons.length} zu lernen`}
                      </span>
                    </div>
                    {st.goal && <p className="muted small" style={{ margin: 0 }}>{st.goal}</p>}
                  </div>
                  <IconChevronDown size={15} className={`sk-stage-chev${!isCollapsed ? ' open' : ''}`} />
                </button>

                <button
                  type="button"
                  className={`sk-prop-bulk-btn${allKnown ? ' restore' : ''}`}
                  onClick={() => setStages(setStageKnown(skill.stages, st.id, stageToLearn > 0))}
                >
                  {stageToLearn > 0 ? 'Stufe bekannt' : 'Alle lernen'}
                </button>
              </div>

              {!isCollapsed && (
                <div className="sk-prop-stage-body">
                  {visibleLessons.length === 0 ? (
                    <p className="muted small sk-prop-empty-stage">
                      {activeFilter === 'learn'
                        ? 'Alle Themen dieser Stufe sind schon als bekannt markiert.'
                        : 'Noch keine bekannten Themen in dieser Stufe.'}
                    </p>
                  ) : (
                    <div className="sk-prop-list">
                      {visibleLessons.map((l) => {
                        const idx = st.lessons.findIndex((x) => x.id === l.id);
                        if (editMode) {
                          return (
                            <div key={l.id} className={`sk-prop-edit-row${l.known ? ' known' : ''}`}>
                              <span className="sk-prop-edit-num">{idx + 1}.</span>
                              <input
                                key={`${l.id}-${l.title}`}
                                type="text"
                                className="input sm sk-prop-title-input"
                                defaultValue={l.title}
                                aria-label={`Titel für ${l.title}`}
                                onBlur={(e) => {
                                  if (e.target.value.trim() && e.target.value.trim() !== l.title) {
                                    setStages(renameLesson(skill.stages, l.id, e.target.value));
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') e.currentTarget.blur();
                                }}
                              />
                              <div className="sk-prop-edit-actions">
                                <button
                                  type="button"
                                  className="icon-btn sm"
                                  aria-label="Nach oben"
                                  disabled={idx <= 0}
                                  onClick={() => setStages(moveLesson(skill.stages, l.id, -1))}
                                >
                                  <IconArrowUp size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn sm"
                                  aria-label="Nach unten"
                                  disabled={idx < 0 || idx === st.lessons.length - 1}
                                  onClick={() => setStages(moveLesson(skill.stages, l.id, 1))}
                                >
                                  <IconArrowDown size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn sm"
                                  aria-label="Lektion entfernen"
                                  onClick={() => setStages(removeLesson(skill.stages, l.id))}
                                >
                                  <IconTrash size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={l.id}
                            type="button"
                            className={`sk-prop-card${l.known ? ' known' : ''}`}
                            aria-pressed={!!l.known}
                            onClick={() => setStages(toggleKnown(skill.stages, l.id))}
                          >
                            <span className="sk-prop-check" aria-hidden="true">
                              {l.known ? <IconCheck size={12} /> : <span className="sk-prop-dot" />}
                            </span>
                            <span className="sk-prop-copy">
                              <b>{l.title}</b>
                              {l.goal && <small className="muted">{l.goal}</small>}
                            </span>
                            <span className={`sk-prop-pill${l.known ? ' known' : ' learn'}`}>
                              {l.known ? 'Kann ich schon' : 'Lernen'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {addingOpen[st.id] ? (
                    <div className="input-row sk-prop-add-row">
                      <input
                        className="input sm"
                        autoFocus
                        value={adding[st.id] ?? ''}
                        onChange={(e) => setAdding({ ...adding, [st.id]: e.target.value })}
                        placeholder="Titel deiner eigenen Lektion …"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            submitNewLesson(st.id);
                          } else if (e.key === 'Escape') {
                            setAddingOpen((prev) => ({ ...prev, [st.id]: false }));
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="btn outline sm"
                        disabled={!adding[st.id]?.trim()}
                        onClick={() => submitNewLesson(st.id)}
                      >
                        Hinzufügen
                      </button>
                      <button
                        type="button"
                        className="icon-btn sm"
                        aria-label="Abbrechen"
                        onClick={() => setAddingOpen((prev) => ({ ...prev, [st.id]: false }))}
                      >
                        <IconClose size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn ghost sm sk-prop-add-trigger"
                      onClick={() => setAddingOpen((prev) => ({ ...prev, [st.id]: true }))}
                    >
                      <IconPlus size={13} /> Eigene Lektion hinzufügen
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <details className="sk-prop-wish" open={pr.busy || undefined}>
        <summary>
          <IconSparkle size={14} /> Lernpfad mit Pip anpassen (Wünsche oder Schwerpunkte)
        </summary>
        <div className="input-row" style={{ marginTop: 8 }}>
          <input
            className="input"
            value={wish}
            onChange={(e) => setWish(e.target.value)}
            placeholder="z. B. mehr Praxis zu Gutachtenstil, weniger Theorie, Klausurfälle am Ende"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && wish.trim() && !pr.busy) {
                e.preventDefault();
                void reviseProposal(skill.id, wish);
                setWish('');
              }
            }}
          />
          <button
            type="button"
            className="btn outline"
            disabled={!wish.trim() || pr.busy}
            onClick={() => (void reviseProposal(skill.id, wish), setWish(''))}
          >
            Anpassen
          </button>
        </div>
      </details>

      {pr.busy && <Busy kind="proposal" task={pr} text="Pip passt den Lernpfad an …" onCancel={() => cancelSkillTask(skill.id + ':proposal')} />}
      <Failed error={pr.error} retry={() => void makeProposal(skill.id)} />

      <div className="sk-prop-sticky">
        <div className="sk-prop-sticky-info">
          {summary.toLearn > 0 ? (
            <>
              <b>
                {summary.toLearn} {summary.toLearn === 1 ? 'Lektion' : 'Lektionen'} · {summary.estLabel}
              </b>
              <CostHint label="pro Lektion" est={{ input: 3000, output: 4000 }} />
            </>
          ) : (
            <span className="muted small">Wähle mindestens eine Lektion zum Lernen aus.</span>
          )}
        </div>
        <button
          type="button"
          className="btn primary"
          disabled={pr.busy || summary.toLearn === 0}
          onClick={() => {
            updateSkill(skill.id, (s) => ({ status: 'active', plan: { ...s.plan, proposals: undefined, proposalKey: undefined } }));
            const firstLesson = skill.stages.flatMap((st) => st.lessons).find((l) => !l.known && !l.set);
            if (hasKey() && firstLesson) preloadLesson(skill.id, firstLesson.id);
          }}
        >
          Lernpfad starten ›
        </button>
      </div>
    </section>
  );
}

// ---------- learning ----------
/** A review started by the smart „Weiter“: its focus lessons and number of tasks. */
type ReviewPlan = { focus?: string[]; count?: number };
type View =
  | { kind: 'lesson'; id: string }
  | { kind: 'challenge'; stageId: string }
  | { kind: 'test'; stageId: string }
  | { kind: 'project'; stageId: string }
  | { kind: 'sheet'; stageId: string }
  | { kind: 'review'; plan?: ReviewPlan }
  | { kind: 'weakness' }
  | { kind: 'handbook' }
  | null;

/** Inline bar to weave 1–3 custom focus lessons into any stage without touching existing progress. */
function InlineTopicInsert({
  skillId,
  stageId,
  afterLessonId,
  stageName,
  aiOk,
}: {
  skillId: string;
  stageId: string;
  afterLessonId: string | null;
  stageName: string;
  aiOk: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    const clean = topic.trim();
    if (!clean || busy) return;
    setBusy(true);
    setErr('');
    try {
      const inserted = await insertTopicLessons(
        skillId,
        stageId,
        afterLessonId,
        clean,
        aiOk ? undefined : { offlineTitle: clean },
      );
      if (inserted.length > 0) {
        notify(
          inserted.length === 1
            ? `1 Fokus-Lektion zu „${clean}“ eingefügt`
            : `${inserted.length} Fokus-Lektionen zu „${clean}“ eingefügt`,
        );
        setTopic('');
        setOpen(false);
      } else {
        setErr('Keine passenden Lektionen erstellt – bitte anders formulieren.');
      }
    } catch (e) {
      setErr((e as Error)?.message || 'Einfügen fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`sk-insert-bar${open ? ' open' : ''}`}>
      {!open ? (
        <button
          type="button"
          className="btn ghost sm sk-insert-trigger"
          onClick={() => setOpen(true)}
          title={`Fokus-Thema in „${stageName}“ einfügen`}
        >
          <IconPlus size={13} /> Fokus-Thema einfügen
        </button>
      ) : (
        <form
          className="sk-insert-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <input
            className="input sm"
            autoFocus
            value={topic}
            disabled={busy}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !busy) {
                setOpen(false);
                setErr('');
              }
            }}
            placeholder={`Wunsch-Thema für „${stageName}“ …`}
            aria-label={`Fokus-Thema in ${stageName} einfügen`}
          />
          <button type="submit" className="btn primary sm" disabled={busy || !topic.trim()}>
            {busy ? 'Wird eingefügt …' : aiOk ? 'Einfügen' : 'Anlegen'}
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label="Abbrechen"
            disabled={busy}
            onClick={() => {
              setOpen(false);
              setErr('');
            }}
          >
            <IconClose size={14} />
          </button>
          {err && (
            <small className="sk-insert-err" role="alert">
              {err}
            </small>
          )}
        </form>
      )}
    </div>
  );
}

/** Compact structured Chapter List view for fast orientation & uni/school study workflows. */
function ChapterList({
  skill,
  nextLessonId,
  aiOk,
  hideSkipped,
  onOpen,
}: {
  skill: Skill;
  nextLessonId?: string;
  aiOk: boolean;
  hideSkipped?: boolean;
  onOpen: (v: Exclude<View, null>) => void;
}) {
  const [closedStages, setClosedStages] = useState<Set<string>>(() => {
    const init = new Set<string>();
    if (skill.stages.length > 2) {
      for (const st of skill.stages) {
        if (st.passed && !st.lessons.some((l) => l.id === nextLessonId)) init.add(st.id);
      }
    }
    return init;
  });
  const perLesson = minutesPerLesson(skill);

  const toggleStage = (sid: string) =>
    setClosedStages((cur) => {
      const n = new Set(cur);
      if (n.has(sid)) n.delete(sid);
      else n.add(sid);
      return n;
    });

  return (
    <div className="sk-chapters">
      {skill.stages.map((st, si) => {
        const toLearn = st.lessons.filter((l) => !l.known);
        const doneCount = toLearn.filter(lessonDone).length;
        const openCount = toLearn.length - doneCount;
        const stageMins = openCount * perLesson;
        const pct = toLearn.length ? Math.round((doneCount / toLearn.length) * 100) : 100;
        const ready = stageReady(st);
        const isOpen = !closedStages.has(st.id);
        const canTest = aiOk || Boolean(st.test);
        const canSheet = Boolean(st.passed && (aiOk || st.sheet));
        const canProject = aiOk || Boolean(st.project);
        const visibleLessons = hideSkipped ? st.lessons.filter((l) => !l.known) : st.lessons;

        return (
          <section key={st.id} className={`panel sk-stage-card${st.passed ? ' passed' : ''}`}>
            <button
              type="button"
              className="sk-stage-head"
              aria-expanded={isOpen}
              onClick={() => toggleStage(st.id)}
            >
              <span className={`sk-stage-num${st.passed ? ' ok' : ''}`}>
                {st.passed ? <IconTrophy size={15} /> : si + 1}
              </span>
              <div className="sk-stage-title">
                <div className="sk-stage-row">
                  <b>{st.name}</b>
                  {st.passed && <span className="badge ok">Bestanden</span>}
                </div>
                {st.goal && <small className="muted">{st.goal}</small>}
              </div>
              <div className="sk-stage-meta">
                {stageMins > 0 && <span className="small muted">~{stageMins} Min.</span>}
                <span className="small muted">
                  {doneCount}/{toLearn.length}
                </span>
                <span className="sk-stage-bar" aria-hidden="true">
                  <i style={{ width: `${pct}%` }} />
                </span>
                <IconChevronDown size={15} className={`sk-stage-chev${isOpen ? ' open' : ''}`} />
              </div>
            </button>

            {isOpen && (
              <div className="sk-stage-body">
                {visibleLessons.length > 0 ? (
                  <ul className="sk-lesson-list">
                    {visibleLessons.map((l) => {
                      const done = lessonDone(l);
                      const isNext = nextLessonId === l.id;
                      const stars = lessonStars(l);
                      const fresh = done && !l.known ? lessonFreshness(l) : null;
                      const solved = l.set ? solvedCount(l.set) : 0;
                      const total = l.set ? problemCount(l.set) : 0;
                      return (
                        <li key={l.id} className={`sk-lesson-row${isNext ? ' current' : ''}${done ? ' done' : ''}${l.known ? ' skipped' : ''}`}>
                          <span className={`sk-lesson-ico${done ? ' ok' : isNext ? ' cur' : ''}`}>
                            {done ? <IconCheck size={13} /> : isNext ? <IconPlay size={12} /> : l.known ? <IconSkip size={12} /> : <span className="sk-dot" />}
                          </span>
                          <div className="sk-lesson-copy">
                            <b>{l.title}</b>
                            <small className="muted">
                              {l.known ? 'Als bekannt übersprungen' : total > 0 ? `${solved}/${total} Aufgaben gelöst` : l.goal || 'Bereit zum Üben'}
                            </small>
                          </div>
                          {fresh && fresh.state !== 'none' && (
                            <span
                              className={`sk-fresh-pill ${fresh.state}`}
                              title={
                                fresh.state === 'due'
                                  ? `Seit ${fresh.daysSince} Tagen nicht wiederholt (Intervall: ${fresh.intervalDays} Tage)`
                                  : fresh.state === 'fading'
                                    ? `Vor ${fresh.daysSince} Tagen gelernt · bald auffrischen (${fresh.intervalDays}-Tage-Intervall)`
                                    : `Frisch gelernt (nächste Auffrischung in ${Math.max(1, fresh.intervalDays - fresh.daysSince)} Tagen)`
                              }
                            >
                              {fresh.label}
                            </span>
                          )}
                          {done && (
                            <span className="node-stars sk-stars" aria-label={`${stars} von 3 Sternen`}>
                              {[1, 2, 3].map((s) => (
                                <IconStar key={s} size={13} className={s <= stars ? 'on' : ''} />
                              ))}
                            </span>
                          )}
                          {!done && l.known && (
                            <button
                              type="button"
                              className="sk-skip-pill on"
                              title="Wieder in den Lernpfad aufnehmen"
                              aria-pressed
                              onClick={() => updateSkill(skill.id, (s) => ({ stages: toggleKnown(s.stages, l.id) }))}
                            >
                              Wieder lernen
                            </button>
                          )}
                          <button
                            type="button"
                            className={`btn sm ${isNext ? 'primary' : l.known ? 'ghost' : 'outline'}`}
                            onClick={() => onOpen({ kind: 'lesson', id: l.id })}
                          >
                            {done ? 'Wiederholen' : isNext ? 'Lernen' : l.known ? 'Öffnen' : 'Üben'}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="muted small" style={{ margin: '10px 0 0' }}>
                    Alle Lektionen dieser Stufe sind übersprungen.
                  </p>
                )}

                <InlineTopicInsert
                  skillId={skill.id}
                  stageId={st.id}
                  afterLessonId={st.lessons[st.lessons.length - 1]?.id ?? null}
                  stageName={st.name}
                  aiOk={aiOk}
                />

                {st.challenge && (() => {
                  const ch = st.challenge;
                  const doneCh = (skill.completedChallenges ?? []).includes(ch.id);
                  return (
                    <div className={`sk-challenge-card${doneCh ? ' done' : ''}`}>
                      <div className="sk-challenge-top">
                        <div className="sk-challenge-copy">
                          <span className="sk-challenge-badge">Labor-Challenge · Automatisch geprüft</span>
                          <b>{ch.title}</b>
                          <small className="muted">
                            {doneCh ? 'Abgeschlossen · +25 XP erhalten' : 'Interaktive Praxis-Aufgabe zu dieser Stufe'}
                          </small>
                        </div>
                        <button
                          type="button"
                          className={`btn sm ${doneCh ? 'soft' : 'primary'}`}
                          onClick={() => onOpen({ kind: 'challenge', stageId: st.id })}
                        >
                          <IconTools size={13} /> {doneCh ? 'Nochmal üben' : 'Challenge starten (+25 XP)'}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {!skill.mini && (
                  <div className="sk-stage-actions">
                    {canTest && (() => {
                      const canJumpLang = skill.domain === 'language' && !ready && !st.passed;
                      const testEnabled = ready || st.passed || canJumpLang;
                      return (
                        <button
                          type="button"
                          className={`btn sm ${st.passed ? 'outline' : ready ? 'primary' : canJumpLang ? 'outline' : 'ghost'}`}
                          disabled={!testEnabled}
                          title={
                            canJumpLang
                              ? 'Du beherrschst diese Stufe schon? Bestehe den Stufentest, um direkt weiterzuspringen!'
                              : undefined
                          }
                          onClick={() => onOpen({ kind: 'test', stageId: st.id })}
                        >
                          {!testEnabled ? <IconLock size={13} /> : <IconTrophy size={13} />}
                          {st.passed
                            ? 'Stufentest ansehen'
                            : ready
                              ? 'Stufentest starten'
                              : canJumpLang
                                ? 'Stufentest · Stufe überspringen'
                                : 'Stufentest (erst Lektionen lösen)'}
                        </button>
                      );
                    })()}
                    {canSheet && (
                      <button type="button" className="btn outline sm" onClick={() => onOpen({ kind: 'sheet', stageId: st.id })}>
                        Spickzettel
                      </button>
                    )}
                    {canProject && (
                      <button
                        type="button"
                        className={`btn sm ${st.project?.done ? 'outline' : 'ghost'}`}
                        disabled={!st.passed && !st.project}
                        onClick={() => onOpen({ kind: 'project', stageId: st.id })}
                      >
                        <IconTools size={13} />
                        {st.project?.done ? 'Mini-Projekt (fertig)' : st.passed ? 'Mini-Projekt anwenden' : 'Mini-Projekt (nach Test)'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Path({ skill }: { skill: Skill }) {
  const data = useData();
  const { l } = useT();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const goBack = useGoBack('/skills');
  const { canGoBack, previousPath } = useNavHistory();
  const aiOk = hasKey();
  const view: View = (() => {
    const v = searchParams.get('v') ?? searchParams.get('view');
    if (v === 'weakness') return { kind: 'weakness' };
    if (v === 'handbook') return { kind: 'handbook' };
    if (v === 'lesson') {
      const id = searchParams.get('id');
      if (id) return { kind: 'lesson', id };
    } else if (v === 'challenge' || v === 'test' || v === 'project' || v === 'sheet') {
      const stageId = searchParams.get('stage');
      if (stageId) return { kind: 'test' === v ? 'test' : v, stageId };
    } else if (v === 'review') {
      const focusRaw = searchParams.get('focus');
      const countRaw = searchParams.get('count');
      const plan: ReviewPlan | undefined =
        focusRaw || countRaw
          ? {
              ...(focusRaw ? { focus: focusRaw.split(',').filter(Boolean) } : {}),
              ...(countRaw && Number.isFinite(Number(countRaw)) ? { count: Number(countRaw) } : {}),
            }
          : undefined;
      return { kind: 'review', ...(plan ? { plan } : {}) };
    }
    return null;
  })();
  const setView = useCallback(
    (next: View) => {
      const inSubView = searchParams.has('v') || searchParams.has('view');
      if (next === null) {
        if (!inSubView) return;
        if (canGoBackNow() && previousPathNow() === `/skills/${skill.id}`) {
          navigate(-1);
        } else {
          setSearchParams({}, { replace: true });
        }
        return;
      }
      const p = new URLSearchParams();
      p.set('v', next.kind);
      if (next.kind === 'lesson') {
        p.set('id', next.id);
      } else if (next.kind === 'review') {
        if (next.plan?.focus?.length) p.set('focus', next.plan.focus.join(','));
        if (next.plan?.count) p.set('count', String(next.plan.count));
      } else if (next.kind !== 'weakness' && next.kind !== 'handbook') {
        p.set('stage', next.stageId);
      }
      if (p.toString() === searchParams.toString()) return;
      setSearchParams(p, { replace: inSubView });
    },
    [searchParams, setSearchParams, navigate, skill.id],
  );
  const weakTasks = useMemo(() => collectWeakSkillTasks(skill), [skill]);
  const handbookEntries = useMemo(() => collectSkillHandbook(skill), [skill]);
  const skillRefs = useMemo(() => collectSkillReferences(skill), [skill]);
  const masterworks = useMemo(() => {
    const items: {
      key: string;
      kind: 'challenge' | 'project';
      stageId: string;
      stageName: string;
      title: string;
      meta: string;
    }[] = [];
    const doneChIds = new Set(skill.completedChallenges ?? []);
    for (const st of skill.stages) {
      if (st.challenge && doneChIds.has(st.challenge.id)) {
        items.push({
          key: `ch:${st.id}:${st.challenge.id}`,
          kind: 'challenge',
          stageId: st.id,
          stageName: st.name,
          title: st.challenge.title,
          meta: 'Verifiziert ✓ · +25 XP',
        });
      }
      if (st.project?.done) {
        const g = st.project.grade;
        items.push({
          key: `pr:${st.id}`,
          kind: 'project',
          stageId: st.id,
          stageName: st.name,
          title: st.project.title,
          meta: g ? `${g.total}/${g.max} Pkt. · Bestanden ✓` : 'Abgeschlossen ✓',
        });
      }
    }
    return items;
  }, [skill.stages, skill.completedChallenges]);
  const [viewMode, setViewMode] = useState<SkillViewMode>(readSkillView);
  const [hideSkipped, setHideSkipped] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [hotspotOpen, setHotspotOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const emblem = resolveSkillEmblem(skill);
  const linkedCourse = skill.courseId ? data.courses.find((c) => c.id === skill.courseId) : undefined;
  const linkedWs = linkedCourse ? data.workspaces.find((w) => w.id === linkedCourse.workspaceId) : undefined;
  const p = skillProgress(skill);
  const next = nextLesson(skill);
  // the smart „Weiter“: a short review, a weak spot or the next lesson – whatever is best now
  const step = nextStep(skill);
  const reached = reachedStage(skill);
  const stars = skill.stages.reduce((sum, st) => sum + st.lessons.reduce((a, l) => a + lessonStars(l), 0), 0);
  const currentRef = useRef<HTMLButtonElement>(null);
  const headerPipRef = useRef<HTMLDivElement>(null);
  const pathPipRef = useRef<HTMLButtonElement>(null);
  const [headerPipVisible, setHeaderPipVisible] = useState(true);
  const headerWasVisibleRef = useRef(true);
  // the lesson just finished: back on the path its station tips over, the stars pop in and Pip hops on
  const [justDone, setJustDone] = useState<string | null>(null);
  const [poke, setPoke] = useState<{ move: PokeMove; n: number; active: boolean } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [morePos, setMorePos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const moreRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const pokeTimer = useRef<number | null>(null);
  useEffect(() => () => { if (pokeTimer.current) window.clearTimeout(pokeTimer.current); }, []);
  const updateMorePos = useCallback(() => {
    const btn = moreBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(296, vw - 16);
    const menuH = moreMenuRef.current?.offsetHeight ?? 360;
    const spaceBelow = vh - rect.bottom - 8;
    const top =
      spaceBelow >= menuH || spaceBelow >= rect.top - 8
        ? Math.min(rect.bottom + 6, vh - menuH - 8)
        : Math.max(8, rect.top - menuH - 6);
    const left = Math.max(8, Math.min(rect.right - width, vw - width - 8));
    setMorePos({ left, top: Math.max(8, top) });
  }, []);
  useLayoutEffect(() => {
    if (!moreOpen) return;
    updateMorePos();
  }, [moreOpen, updateMorePos]);
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (moreRef.current?.contains(target) || moreMenuRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest('.mk-select-menu')) return;
      setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };
    const onReposition = (e: Event) => {
      if (e.type === 'scroll' && moreMenuRef.current?.contains(e.target as Node)) return;
      updateMorePos();
    };
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [moreOpen, updateMorePos]);
  const pokePip = () => {
    const n = (poke?.n ?? 0) + 1;
    const move = pokeMove(n);
    setPoke({ move, n, active: true });
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => setPoke((px) => (px && px.n === n ? { ...px, active: false } : px)), 1500);
  };
  useEffect(() => {
    const enriched = hydrateStarterSkillContent(skill);
    if (enriched) {
      updateSkill(skill.id, {
        stages: enriched.stages,
        starterVersion: enriched.starterVersion,
        plan: enriched.plan,
        nextIdeas: enriched.nextIdeas,
      });
    }
  }, [skill.id]);
  useEffect(() => {
    if (!view) currentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [view]);
  useEffect(() => {
    if (viewMode !== 'path' || view !== null) {
      setHeaderPipVisible(true);
      headerWasVisibleRef.current = true;
      return;
    }
    const el = headerPipRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const vis = entry.isIntersecting;
        headerWasVisibleRef.current = vis;
        setHeaderPipVisible(vis);
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [viewMode, view, skill.id]);
  useEffect(() => {
    if (!justDone) return;
    const t = window.setTimeout(() => setJustDone(null), 3200);
    return () => {
      window.clearTimeout(t);
    };
  }, [justDone]);
  let offIndex = 0;

  if (view?.kind === 'lesson')
    return (
      <LessonView
        key={view.id}
        skill={skill}
        lessonId={view.id}
        onBack={() => setView(null)}
        onPath={(lid) => (setJustDone(lid), setView(null))}
        onOpen={(lid) => setView({ kind: 'lesson', id: lid })}
        onStageTest={(stageId) => setView({ kind: 'test', stageId })}
      />
    );
  if (view?.kind === 'test')
    return (
      <StageTestView
        skill={skill}
        stageId={view.stageId}
        onBack={() => setView(null)}
        onProject={() => setView({ kind: 'project', stageId: view.stageId })}
        onSheet={() => setView({ kind: 'sheet', stageId: view.stageId })}
        onOpenLesson={(lid) => setView({ kind: 'lesson', id: lid })}
      />
    );
  if (view?.kind === 'review') return <ReviewView skill={skill} plan={view.plan} onBack={() => setView(null)} />;
  if (view?.kind === 'weakness') return <WeaknessView skill={skill} onBack={() => setView(null)} />;
  if (view?.kind === 'handbook')
    return (
      <>
        <HandbookView
          skill={skill}
          onBack={() => setView(null)}
          onExportCards={() => exportFlashcardsFromSkill(skill)}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
        />
        {cheatSheetOpen && (
          <Suspense fallback={null}>
            <CheatSheetModal initialSkillId={skill.id} onClose={() => setCheatSheetOpen(false)} />
          </Suspense>
        )}
      </>
    );
  if (view?.kind === 'project') return <ProjectView skill={skill} stageId={view.stageId} onBack={() => setView(null)} />;
  if (view?.kind === 'challenge') return <ChallengeView skill={skill} stageId={view.stageId} onBack={() => setView(null)} />;
  if (view?.kind === 'sheet') return <SheetView skill={skill} stageId={view.stageId} onBack={() => setView(null)} />;

  const exams = data.exams ?? [];
  const linkedExam = skill.examId ? exams.find((e) => e.id === skill.examId) : undefined;
  const dueDate = effectiveTargetDate(skill, exams);
  const currentPace = skill.paceOverride ?? 'auto';
  const doneAll = skillComplete(skill, aiOk);
  const cp = skillCompletionProgress(skill, aiOk);

  const backToLibrary = Boolean(canGoBack && previousPath && previousPath.startsWith('/library/'));
  const handleBackToOverview = () => {
    if (backToLibrary || (canGoBack && previousPath === '/skills')) {
      goBack();
    } else {
      navigate('/skills');
    }
  };

  return (
    <>
      <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="btn ghost sm" onClick={handleBackToOverview}>
          ‹ {backToLibrary ? 'Zurück' : 'Skills'}
        </button>
        {linkedCourse && linkedWs && (
          <nav className="crumbs" aria-label="Pfad" style={{ margin: 0 }}>
            <Link to="/library">Bibliothek</Link>
            <span>›</span>
            <Link to={`/library/${linkedWs.slug}/${linkedCourse.slug}?tab=skills`}>{linkedCourse.name}</Link>
            <span>›</span>
            <span>Skills</span>
          </nav>
        )}
      </div>
      <header className="page-head skill-head">
        <div className="skill-head-top">
          <div className="sk-detail-title-row">
            <button
              type="button"
              className="sk-emblem-btn"
              title="Skill-Symbol ändern"
              aria-label="Skill-Symbol ändern"
              onClick={() => setIconPickerOpen(true)}
            >
              <SkillEmblem emblem={emblem} size={52} />
            </button>
            <div className="skill-head-copy">
              <div className="row-gap" style={{ gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span className={'badge ' + skill.domain} data-domain={skill.domain}>{DOMAIN_LABEL[skill.domain]}</span>
                {skill.domain === 'language' && (
                  <span
                    className="duo-mode-badge"
                    title="Sprachmodus: Erst neue Wörter anhören, dann direkt hören, sprechen & anwenden — echte B2-Sicherheit entsteht durch tägliches Wiederholen."
                  >
                    Sprachmodus · A0 → B2
                  </span>
                )}
                {linkedExam && (
                  <span className="sk-exam-pill" title={`Verknüpfte Prüfung am ${formatPickerDate(linkedExam.date, dayKey(Date.now()))}`}>
                    <IconCalendar size={12} /> {linkedExam.title} · {daysCountdown(linkedExam.date)}
                  </span>
                )}
              </div>
              <h1>{skill.title}</h1>
              <div className="sk-head-stats">
                <span className="sk-stat-chip">
                  <b>{p.done}/{p.total}</b> Lektionen
                  {p.skipped > 0 && ` · ${p.skipped} übersprungen`}
                </span>
                {reached >= 0 && <span className="sk-stat-chip ok">Erreicht: {skill.stages[reached].name}</span>}
                <span className="sk-stat-chip">
                  {effectiveStartLevel(skill) > 0
                    ? `Niveau: ${skill.levels[effectiveStartLevel(skill)] ?? '–'} → ${skill.levels[skill.targetLevel] ?? '–'}`
                    : `Ziel: ${skill.levels[skill.targetLevel] ?? '–'}`}
                </span>
              </div>
            </div>
          </div>
          <div ref={headerPipRef} className="sk-skill-pip">
            <button
              type="button"
              className={`skills-pip-btn${poke?.active && poke.move === 'flip' ? ' poke-flip' : ''}`}
              aria-label="Pip anstupsen"
              title="Pip anstupsen"
              onClick={() => {
                pokePip();
              }}
            >
              <Mascot
                who="pip"
                mood={poke?.active ? (poke.move === 'flip' ? 'happy' : poke.move) : doneAll ? 'cheer' : 'wave'}
                pulse={poke ? `${poke.n}${poke.active ? 'a' : 'r'}` : undefined}
                size={64}
              />
            </button>
            <span className="skills-pip-bubble">
              {doneAll
                ? 'Alles gemeistert — stark!'
                : next
                  ? `Als Nächstes wartet „${next.lesson.title}“.`
                  : step?.kind === 'test'
                    ? `Bereit für den Stufentest „${step.stage.name}“!`
                    : step?.kind === 'project'
                      ? `Zeit für das Mini-Projekt „${step.stage.name}“!`
                      : `Schon ${Math.round(cp.share * 100)} % geschafft – weiter so!`}
            </span>
          </div>
        </div>

        <div className="sk-meta-bar">
          <span className="skill-remaining">{remainingText(skill, aiOk)}</span>
          <SkillGoal skill={skill} compact />
          {openLessons(skill).length > 0 && !linkedExam && (
            <DatePicker
              value={skill.targetDate ?? ''}
              min={dayKey(Date.now())}
              placeholder="Zieldatum wählen"
              compact
              ariaLabel="Zieldatum"
              onChange={(v) => updateSkill(skill.id, { targetDate: v || undefined })}
            />
          )}
        </div>

        <div className="sk-progress-row">
          <span className="bar skill-bar" aria-hidden="true">
            <i style={{ width: `${Math.round(cp.share * 100)}%` }} />
          </span>
          <span className="sk-progress-pct">{Math.round(cp.share * 100)} %</span>
        </div>

        {skill.domain === 'language' && (() => {
          const tLang = resolveSkillTargetLang(skill);
          return tLang ? <SkillVoiceBanner lang={tLang} /> : null;
        })()}

        <div className="row-gap" style={{ alignItems: 'center' }}>
          {step?.kind === 'project' && (aiOk || step.stage.project) ? (
            <span className="skill-next-row">
              <button type="button" className="btn primary" onClick={() => setView({ kind: 'project', stageId: step.stage.id })}>
                Weiter: Mini-Projekt „{step.stage.name}“ ›
              </button>
              <small className="muted skill-next-why">{step.reason}</small>
              <button type="button" className="link-btn small" onClick={() => updateSkill(skill.id, (s) => ({ stages: s.stages.map((st) => (st.id === step.stage.id ? { ...st, projectSkipped: true } : st)) }))}>
                Projekt überspringen
              </button>
            </span>
          ) : step?.kind === 'test' && (aiOk || step.stage.test) ? (
            <span className="skill-next-row">
              <button type="button" className="btn primary" onClick={() => setView({ kind: 'test', stageId: step.stage.id })}>
                Weiter: Stufentest „{step.stage.name}“ ›
              </button>
              <small className="muted skill-next-why">{step.reason}</small>
            </span>
          ) : step && step.kind !== 'lesson' && step.kind !== 'project' && step.kind !== 'test' ? (
            <span className="skill-next-row">
              <button
                type="button"
                className="btn primary"
                onClick={() =>
                  setView({
                    kind: 'review',
                    plan:
                      step.kind === 'weak'
                        ? { focus: [step.lesson.id], count: 4 }
                        : step.focusIds?.length
                          ? { focus: step.focusIds, count: 4 }
                          : { count: 4 },
                  })
                }
              >
                {step.kind === 'review' ? 'Weiter: Kurze Wiederholung ›' : `Weiter: „${step.lesson.title}“ festigen ›`}
              </button>
              <small className="muted skill-next-why">{step.reason}</small>
              {next && (
                <button type="button" className="link-btn small" onClick={() => setView({ kind: 'lesson', id: next.lesson.id })}>
                  Lieber neue Lektion
                </button>
              )}
            </span>
          ) : next ? (
            <button type="button" className="btn primary" onClick={() => setView({ kind: 'lesson', id: next.lesson.id })}>
              Weiter: {next.lesson.title} ›
            </button>
          ) : doneAll ? (
            <p className="form-ok">{skill.mini ? 'Mini-Skill geschafft!' : 'Skill komplett abgeschlossen!'}</p>
          ) : (
            <p className="form-ok">Alle Lektionen geschafft! Mach die offenen Stufentests oder Mini-Projekte.</p>
          )}
          {skill.domain === 'language' && p.done > 0 ? (
            <button
              type="button"
              className="btn outline"
              title="Wiederhole gelernte Wörter & Sätze aus deinen abgeschlossenen Lektionen (Spaced Repetition)"
              onClick={() => setView({ kind: 'review' })}
            >
              🎧 Gelernte Wörter wiederholen
            </button>
          ) : (
            canReview(skill) && step?.kind !== 'review' && step?.kind !== 'weak' && (
              <button type="button" className="btn outline" onClick={() => setView({ kind: 'review' })}>
                {l('Wiederholen', 'Review', 'Réviser')}
              </button>
            )
          )}
          {weakTasks.tasks.length > 0 && (
            <button type="button" className="btn outline" onClick={() => setView({ kind: 'weakness' })}>
              {l(`Schwachstellen üben (${weakTasks.tasks.length})`, `Practice weak spots (${weakTasks.tasks.length})`, `Points faibles (${weakTasks.tasks.length})`)}
            </button>
          )}
          {(handbookEntries.length > 0 || skillRefs.length > 0) && (
            <button type="button" className="btn ghost sm" onClick={() => setView({ kind: 'handbook' })}>
              <IconNote size={14} /> {l('Gesamt-Spickzettel', 'Full cheat sheet', 'Mémo complet')}
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm"
            title={l('Kompakten A4-Spickzettel aus diesem Skill zusammenstellen & drucken', 'Compile & print a compact A4 cheat sheet from this skill', 'Composer une fiche A4')}
            onClick={() => setCheatSheetOpen(true)}
          >
            <IconDoc size={14} /> {l('A4-Spickzettel', 'A4 Cheat Sheet', 'Fiche A4')}
          </button>
          {(skill.domain === 'software' || (skill.uiHotspots?.length ?? 0) > 0) && (
            <button type="button" className="btn ghost sm" onClick={() => setHotspotOpen(true)}>
              <IconImage size={14} /> {l('Screenshot-Hotspots', 'Screenshot hotspots', 'Zones capture')}
              {(skill.uiHotspots?.length ?? 0) > 0 ? ` (${skill.uiHotspots!.length})` : ''}
            </button>
          )}
          <div ref={moreRef} className="sk-more-wrap">
            <button
              ref={moreBtnRef}
              type="button"
              className="btn ghost sm"
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              aria-label="Weitere Skill-Aktionen"
              onClick={() => setMoreOpen((o) => !o)}
            >
              <IconMore size={16} /> Mehr
            </button>
            {moreOpen &&
              createPortal(
                <div
                  ref={moreMenuRef}
                  className="sk-more-menu"
                  role="menu"
                  style={{ left: `${morePos.left}px`, top: `${morePos.top}px` }}
                >
                <div className="sk-more-group">
                  <span className="sk-more-label">Erklärungstiefe</span>
                  <div className="sk-more-seg" role="group" aria-label="Erklärungstiefe">
                    {([
                      ['auto', 'Auto', 'Passt Erklärungstiefe und Aufgabenzahl (3–5) automatisch an Vorwissen & Tempo an'],
                      ['gentle', 'Ausführlich', 'Mehr Erklär-Häppchen, kleinere Schritte & 5 Aufgaben pro Lektion'],
                      ['normal', 'Normal', 'Ausgewogener Rhythmus: kompakte Theorie & 4 abwechslungsreiche Aufgaben'],
                      ['fast', 'Kompakt', 'Direkt zur neuen Theorie mit 3 knackigen Transfer-Aufgaben pro Lektion'],
                    ] as const).map(([val, label, tip]) => (
                      <button
                        key={val}
                        type="button"
                        className={currentPace === val ? 'on' : ''}
                        title={tip}
                        onClick={() => applySkillPaceOverride(skill, val)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {exams.length > 0 && (
                  <div className="sk-more-group">
                    <span className="sk-more-label">Prüfung verknüpfen</span>
                    <SelectMenu
                      compact
                      ariaLabel="Prüfung verknüpfen"
                      value={skill.examId ?? ''}
                      options={[
                        { value: '', label: 'Keine Prüfung verknüpft' },
                        ...exams.map((ex) => ({ value: ex.id, label: ex.title, sub: ex.date })),
                      ]}
                      onChange={(val) => {
                        const eid = val || undefined;
                        const ex = eid ? exams.find((x) => x.id === eid) : undefined;
                        updateSkill(skill.id, { examId: eid, ...(ex ? { targetDate: ex.date } : {}) });
                        notify(ex ? `Mit „${ex.title}“ verknüpft` : 'Prüfungs-Verknüpfung gelöst');
                      }}
                    />
                  </div>
                )}

                <div className="sk-more-sep" />

                {dueDate && openLessons(skill).length > 0 && (
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item"
                    onClick={() => (planSkillTodos(skill, dueDate), setMoreOpen(false))}
                  >
                    <IconChecklist size={14} /> In To-dos planen
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  className="sk-more-item"
                  onClick={() => (exportFlashcardsFromSkill(skill), setMoreOpen(false))}
                >
                  <IconCards size={14} /> Merksätze → Karteikarten
                </button>
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={Boolean(skill.autoSyncCards)}
                  className={`sk-more-item sk-more-toggle${skill.autoSyncCards ? ' on' : ''}`}
                  onClick={() => {
                    const nextVal = !skill.autoSyncCards;
                    updateSkill(skill.id, { autoSyncCards: nextVal });
                    notify(
                      nextVal
                        ? 'Merksätze werden nach abgeschlossenen Lektionen automatisch als Karteikarten gespeichert'
                        : 'Automatisches Speichern als Karteikarten deaktiviert',
                    );
                  }}
                >
                  <IconSparkle size={14} />
                  <span className="grow">Merksätze automatisch als Karteikarten speichern</span>
                  <span className={`sk-more-switch${skill.autoSyncCards ? ' on' : ''}`} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="sk-more-item"
                  onClick={() => (exportSkillToNotebook(skill), setMoreOpen(false))}
                >
                  <IconNote size={14} /> Spickzettel &amp; Notizen → Kurs-Notizbuch
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="sk-more-item"
                  onClick={() => (printSkillHandbook(skill), setMoreOpen(false))}
                >
                  <IconDoc size={14} /> Handbuch / PDF drucken
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="sk-more-item"
                  onClick={() => (setCheatSheetOpen(true), setMoreOpen(false))}
                >
                  <IconDoc size={14} /> A4-Spickzettel
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="sk-more-item"
                  onClick={() => {
                    const bundle = buildSkillBundle(skill, false);
                    const slug = skill.title.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 48) || 'skill';
                    download(`${slug}.merkora-skill`, JSON.stringify(bundle, null, 2));
                    notify(`Skill-Paket „${skill.title}.merkora-skill“ erstellt`);
                    setMoreOpen(false);
                  }}
                >
                  <IconDownload size={14} /> Teilen (.merkora-skill)
                </button>
                {aiOk && (
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item"
                    onClick={() => (setMoreOpen(false), updateSkill(skill.id, { status: 'planning' }))}
                  >
                    <IconSparkle size={14} /> Lernpfad ändern
                  </button>
                )}
                {STARTER_SKILLS.some((m) => m.id === skill.id) && (
                  <button
                    type="button"
                    role="menuitem"
                    className="sk-more-item"
                    onClick={() => {
                      setMoreOpen(false);
                      setConfirmReset(true);
                    }}
                  >
                    <IconRefresh size={14} /> Skill-Inhalte zurücksetzen (Neu starten)
                  </button>
                )}

                <div className="sk-more-sep" />

                <button
                  type="button"
                  role="menuitem"
                  className="sk-more-item danger"
                  onClick={() => {
                    setMoreOpen(false);
                    undoable(`Skill „${skill.title}“ gelöscht`, () => (deleteSkill(skill.id), navigate('/skills')));
                  }}
                >
                  <IconTrash size={14} /> Skill löschen
                </button>
              </div>,
                document.body,
              )}
          </div>
        </div>
      </header>
      {(() => {
        const totalStages = Math.max(1, skill.stages.length);
        const passedCount = skill.stages.filter((st) => st.passed).length;
        const startIdx = effectiveStartLevel(skill);
        const rankNum = skill.mini ? (doneAll ? 1 : 0) : Math.min(totalStages, passedCount + 1);
        const rankLabel = skill.mini
          ? doneAll
            ? 'Mini-Skill gemeistert'
            : `${p.done}/${p.total} Lektionen`
          : passedCount >= totalStages
            ? `${skill.levels[Math.min(skill.levels.length - 1, startIdx + totalStages - 1)] ?? 'Meister'} · Gemeistert`
            : skill.levels[Math.min(skill.levels.length - 1, startIdx + passedCount)] ??
              skill.stages[Math.min(skill.stages.length - 1, passedCount)]?.name ??
              `Stufe ${rankNum}`;
        return (
          <section className="sk-mastery-bar" aria-label="Meisterschafts-Rang & Kompetenz">
            <div className="sk-mastery-rank">
              <span className="sk-mastery-rank-badge">
                <IconTrophy size={14} />
                {skill.mini ? (doneAll ? 'Gemeistert' : 'Mini-Skill') : `Rang ${rankNum}/${totalStages}`}
              </span>
              <div className="sk-mastery-rank-copy">
                <b>{rankLabel}</b>
                {!skill.mini && (
                  <small className="muted">
                    {passedCount >= totalStages
                      ? 'Alle Stufen bestanden'
                      : `${passedCount} von ${totalStages} ${totalStages === 1 ? 'Stufe' : 'Stufen'} bestanden`}
                  </small>
                )}
              </div>
              {!skill.mini && skill.stages.length > 1 && (
                <div className="sk-mastery-rank-pips" aria-hidden="true">
                  {skill.stages.map((st, idx) => (
                    <span
                      key={st.id}
                      className={`sk-mastery-pip${st.passed ? ' done' : idx === passedCount ? ' cur' : ''}`}
                      title={st.name}
                    />
                  ))}
                </div>
              )}
            </div>
            <CompetenceStrip
              skill={skill}
              onOpen={(lid) => setView({ kind: 'lesson', id: lid })}
              onTrain={(ids) => setView({ kind: 'review', plan: { focus: ids, count: 6 } })}
            />
          </section>
        );
      })()}
      {masterworks.length > 0 && (
        <section className="panel sk-showcase sk-trophy-showcase" aria-label="Meisterstücke-Vitrine">
          <div className="sk-trophy-head">
            <div className="row-gap" style={{ gap: 8, alignItems: 'center' }}>
              <IconTrophy size={16} />
              <h2>Meisterstücke-Vitrine</h2>
            </div>
            <span className="badge ok">
              {masterworks.length} {masterworks.length === 1 ? 'Meisterstück' : 'Meisterstücke'}
            </span>
          </div>
          <div className="sk-trophy-grid">
            {masterworks.map((mw) => (
              <button
                key={mw.key}
                type="button"
                className={`sk-trophy-card ${mw.kind}`}
                onClick={() => setView({ kind: mw.kind, stageId: mw.stageId })}
              >
                <span className="sk-trophy-kind">{mw.kind === 'challenge' ? 'Labor-Challenge' : 'Mini-Projekt'}</span>
                <b>{mw.title}</b>
                <small className="sk-trophy-meta">
                  {mw.stageName} · {mw.meta}
                </small>
              </button>
            ))}
          </div>
        </section>
      )}
      <SkillCelebration skill={skill} />
      {wantsNextIdeas(skill) && <NextIdeas skill={skill} />}
      <div className="sk-view-bar">
        <div className="row-gap" style={{ gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="path-stars">
            <IconStar size={16} /> {stars} / {p.total * 3} Sterne
          </span>
          {viewMode === 'list' && p.skipped > 0 && (
            <button
              type="button"
              className={`tag${hideSkipped ? ' on' : ''}`}
              aria-pressed={hideSkipped}
              onClick={() => setHideSkipped((h) => !h)}
            >
              Übersprungene ausblenden ({p.skipped})
            </button>
          )}
        </div>
        <div className="sk-view-seg" role="group" aria-label="Darstellung wählen">
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => (setViewMode('list'), saveSkillView('list'))}
            >
              <IconList size={13} /> Kapitel-Liste
            </button>
            <button
              type="button"
              className={viewMode === 'path' ? 'active' : ''}
              onClick={() => (setViewMode('path'), saveSkillView('path'))}
            >
              <IconGrid size={13} /> Pfad-Ansicht
            </button>
        </div>
      </div>
      {viewMode === 'list' ? (
        <ChapterList
          skill={skill}
          nextLessonId={next?.lesson.id}
          aiOk={aiOk}
          hideSkipped={hideSkipped}
          onOpen={(v) => setView(v)}
        />
      ) : (
      (() => {
        const turtleStageIdx = (() => {
          if (next) {
            const idx = skill.stages.findIndex((s) => s.lessons.some((l) => l.id === next.lesson.id));
            if (idx >= 0) return idx;
          }
          const testIdx = skill.stages.findIndex((s) => stageReady(s) && !s.passed);
          return testIdx >= 0 ? testIdx : 0;
        })();
        return (
      <>
      {skill.stages.length >= 2 && (
        <nav className="sk-stage-jump-bar" aria-label={l('Stufen-Navigation', 'Stage navigation', 'Navigation des étapes')}>
          <div className="sk-stage-pills">
            {skill.stages.map((st, idx) => {
              const isCur = idx === turtleStageIdx;
              const cleanName = st.name.replace(/^(Stufe|Stage|Étape)\s*\d+\s*[:–-]\s*/i, '');
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`sk-stage-pill${st.passed ? ' done' : isCur ? ' cur' : ''}`}
                  onClick={() => document.getElementById(`stage-${st.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                  {st.passed ? '✓ ' : ''}{l('Stufe', 'Stage', 'Étape')} {idx + 1}: {cleanName}
                </button>
              );
            })}
          </div>
          {currentRef.current !== null || next ? (
            <button
              type="button"
              className="btn outline sm sk-cur-jump"
              onClick={() => currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            >
              {l('Aktuelle Station', 'Current station', 'Station actuelle')}
            </button>
          ) : null}
        </nav>
      )}
      <div className="path skill-path">
        {skill.stages.map((st, si) => {
          const theme = themeFor(si);
          const toLearn = st.lessons.filter((l) => !l.known);
          const doneHere = toLearn.filter(lessonDone).length;
          const skippedHere = st.lessons.length - toLearn.length;
          const ready = stageReady(st);
          // the stage test is the trophy at the end; Pip waits there once all lessons of the stage are done
          const testCurrent = ready && !st.passed && !next;
          // the lesson just finished was the last one of this stage: the stage test glows
          const unlocked = !!justDone && ready && !st.passed && st.lessons.some((l) => l.id === justDone);
          let prevOff: number | null = null;
          type PathNode =
            | { key: string; kind: 'lesson'; lesson: Lesson }
            | { key: string; kind: 'challenge'; challenge: NonNullable<Stage['challenge']> }
            | { key: string; kind: 'test' }
            | { key: string; kind: 'project' };
          const nodes: PathNode[] = [
            ...st.lessons.map((l) => ({ key: l.id, kind: 'lesson' as const, lesson: l })),
            ...(st.challenge ? [{ key: st.id + ':challenge', kind: 'challenge' as const, challenge: st.challenge }] : []),
            // a mini skill ends with its lessons – no stage test, no project
            ...(skill.mini
              ? []
              : [
                  { key: st.id + ':test', kind: 'test' as const },
                  // the mini project: apply the whole stage once (after the stage test)
                  { key: st.id + ':project', kind: 'project' as const },
                ]),
          ];
          const isFirstStage = si === 0;
          const isLastStage = si === skill.stages.length - 1;
          return (
            <section
              key={st.id}
              id={`stage-${st.id}`}
              className={`path-unit scene biome-${theme.id}${isFirstStage ? ' has-waves' : ''}${isLastStage ? ' has-floor' : ''}`}
              style={{
                ['--scene-top' as string]: theme.top,
                ['--scene-bottom' as string]: theme.bottom,
                ['--scene-dark-top' as string]: theme.darkTop,
                ['--scene-dark-bottom' as string]: theme.darkBottom,
                ['--scene-accent' as string]: theme.accent,
              }}
            >
              {isFirstStage && <Waves />}
              <span className="scene-bubbles" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <header className={'unit-banner' + (st.passed ? ' passed' : '') + (unlocked ? ' unlocked' : '')}>
                <span className="unit-no">{st.passed ? <IconTrophy size={18} /> : si + 1}</span>
                <span className="grow">
                  <b>
                    {st.name} {st.passed && <span className="badge ok">erreicht</span>}
                  </b>
                  {st.passed && (
                    <button type="button" className="btn ghost sm sheet-btn" onClick={() => setView({ kind: 'sheet', stageId: st.id })}>
                      Spickzettel
                    </button>
                  )}
                  {skill.domain === 'language' && !skill.mini && !st.passed && (aiOk || Boolean(st.test)) && (
                    <button
                      type="button"
                      className="btn ghost sm sheet-btn"
                      title={ready ? 'Stufentest starten' : 'Stufe per Stufentest direkt überspringen'}
                      onClick={() => setView({ kind: 'test', stageId: st.id })}
                    >
                      <IconTrophy size={13} /> {ready ? 'Stufentest' : 'Überspringen per Test'}
                    </button>
                  )}
                  {st.goal && <span className="unit-goal">{st.passed ? 'Das kannst du jetzt: ' : 'Danach kannst du: '}{st.goal}</span>}
                  <small>
                    {skippedHere ? `${skippedHere} übersprungen · ` : ''}
                    {doneHere} von {toLearn.length} geschafft{ready && !st.passed ? ' · Stufentest freigeschaltet' : ''}
                  </small>
                  <span className="unit-progress">
                    <i style={{ width: `${toLearn.length ? (doneHere / toLearn.length) * 100 : 100}%` }} />
                  </span>
                </span>
              </header>
              <div className="unit-nodes">
                {nodes.map((n, k) => {
                  const l = n.kind === 'lesson' ? n.lesson : null;
                  const isChallenge = n.kind === 'challenge';
                  const isProject = n.kind === 'project';
                  const doneCh = isChallenge ? (skill.completedChallenges ?? []).includes(n.challenge.id) : false;
                  const state = isChallenge
                    ? doneCh
                      ? 'done'
                      : 'open'
                    : isProject
                    ? st.project?.done
                      ? 'done'
                      : st.passed
                        ? 'open'
                        : 'locked'
                    : l
                    ? l.known
                      ? 'skipped'
                      : lessonDone(l)
                      ? 'done'
                      : next?.lesson.id === l.id
                        ? 'current'
                        : 'open'
                    : st.passed
                      ? 'done'
                      : testCurrent
                        ? 'current'
                        : ready || (skill.domain === 'language' && (aiOk || Boolean(st.test)))
                          ? 'open'
                          : 'locked';
                  const off = PATH_OFFSETS[offIndex++ % PATH_OFFSETS.length];
                  const dx = prevOff === null ? null : prevOff - off;
                  prevOff = off;
                  const mascotSide = off > 0 ? 'left' : 'right';
                  let decoSide: 'left' | 'right' = off > 0 ? 'left' : off < 0 ? 'right' : k % 2 ? 'left' : 'right';
                  if (state === 'current') decoSide = mascotSide === 'left' ? 'right' : 'left';
                  const Icon = isChallenge
                    ? doneCh
                      ? IconCheck
                      : IconTools
                    : isProject
                      ? state === 'locked'
                        ? IconLock
                        : state === 'done'
                          ? IconCheck
                          : IconTools
                      : !l
                        ? state === 'locked'
                          ? IconLock
                          : IconTrophy
                        : state === 'skipped'
                          ? IconSkip
                          : state === 'done'
                            ? IconCheck
                            : IconStar;
                  const nStars = l ? lessonStars(l) : 0;
                  const nFresh = l && state === 'done' && !l.known ? lessonFreshness(l) : null;
                  const sub = isChallenge
                    ? doneCh
                      ? 'Labor-Challenge gelöst ✓'
                      : 'Labor-Challenge (+25 XP)'
                    : isProject
                      ? st.project?.done
                        ? 'geschafft'
                        : st.passed
                          ? 'jetzt anwenden'
                          : 'nach dem Stufentest'
                      : l
                        ? l.known
                          ? 'übersprungen – kannst du schon'
                          : l.set
                            ? `${solvedCount(l.set)}/${problemCount(l.set)} gelöst`
                            : ''
                        : st.passed
                          ? 'bestanden'
                          : ready
                            ? 'Stufentest'
                            : skill.domain === 'language' && (aiOk || Boolean(st.test))
                              ? 'Überspringen per Test'
                              : 'erst alle Lektionen';
                  return (
                    <div
                      key={n.key}
                      className={`path-node-wrap ${state}${nFresh?.state === 'due' ? ' is-due' : ''}${l && l.id === justDone && lessonDone(l) ? ' just-done' : ''}${justDone && state === 'current' ? ' arrived' : ''}`}
                      style={{ transform: `translateX(${off}px)`, animationDelay: `${Math.min(offIndex, 8) * 14}ms`, zIndex: 200 - k }}
                    >
                      {dx !== null && <PathLink dx={dx} height={state === 'current' ? 88 : 58} done={state === 'done' || state === 'current'} fill={!!justDone && state === 'current'} />}
                      <NodeDecor theme={theme} index={k + si * 2} side={decoSide} />
                      {state === 'current' && <span className="node-bubble">{l ? 'Start' : 'Test!'}</span>}
                      {state === 'current' && (
                        <button
                          ref={pathPipRef}
                          type="button"
                          className={`node-mascot node-mascot-btn ${mascotSide}${headerPipVisible ? ' is-submerged' : ' is-emerged'}${poke?.active && poke.move === 'flip' ? ' poke-flip' : ''}`}
                          aria-label="Pip anstupsen"
                          aria-hidden={headerPipVisible}
                          tabIndex={headerPipVisible ? -1 : 0}
                          onClick={() => {
                            pokePip();
                          }}
                        >
                          <Mascot
                            who="pip"
                            mood={poke?.active ? (poke.move === 'flip' ? 'happy' : poke.move) : 'wave'}
                            pulse={poke ? `${poke.n}${poke.active ? 'a' : 'r'}` : headerPipVisible ? 'hide' : 'dive'}
                            size={64}
                          />
                        </button>
                      )}
                      <button
                        ref={state === 'current' ? currentRef : undefined}
                        type="button"
                        className={`path-node ${l ? 'lesson' : 'final'} ${isChallenge ? 'challenge' : ''} ${isProject ? 'project' : ''} ${state}`}
                        disabled={state === 'locked'}
                        onClick={() =>
                          setView(
                            isChallenge
                              ? { kind: 'challenge', stageId: st.id }
                              : isProject
                                ? { kind: 'project', stageId: st.id }
                                : l
                                  ? { kind: 'lesson', id: l.id }
                                  : { kind: 'test', stageId: st.id },
                          )
                        }
                        aria-label={`${isChallenge ? 'Labor-Challenge ' + n.challenge.title : isProject ? 'Mini-Projekt ' + st.name : l ? l.title : 'Stufentest ' + st.name}${state === 'locked' ? ' (gesperrt)' : state === 'done' && l ? ` (${nStars} Sterne)` : ''}`}
                      >
                        <Icon size={l ? 28 : 30} />
                      </button>
                      <span className="node-label">
                        <span className="node-title">
                          {isChallenge ? n.challenge.title : isProject ? 'Mini-Projekt' : l ? l.title : `Stufentest`}
                        </span>
                        {((state === 'done' && l) || sub) && (
                          <span className="node-meta">
                            {state === 'done' && l && (
                              <span className="node-stars" aria-hidden="true">
                                {[1, 2, 3].map((s) => (
                                  <IconStar key={s} size={12} className={s <= nStars ? 'on' : ''} />
                                ))}
                              </span>
                            )}
                            {nFresh && nFresh.state === 'due' && (
                              <span className="sk-fresh-pill due" title={`Seit ${nFresh.daysSince} Tagen nicht wiederholt`}>
                                Auffrischen
                              </span>
                            )}
                            {sub && <small className="node-sub">{sub}</small>}
                          </span>
                        )}
                        {l && !lessonDone(l) && l.known && (
                          <span className="sk-node-actions">
                            <button
                              type="button"
                              className="sk-skip-pill sk-node-skip-btn on"
                              aria-pressed
                              title="Wieder in den Lernpfad aufnehmen"
                              onClick={() => updateSkill(skill.id, (s) => ({ stages: toggleKnown(s.stages, l.id) }))}
                            >
                              Wieder lernen
                            </button>
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
              <InlineTopicInsert
                skillId={skill.id}
                stageId={st.id}
                afterLessonId={st.lessons[st.lessons.length - 1]?.id ?? null}
                stageName={st.name}
                aiOk={aiOk}
              />
              <SwimmingFish seed={si} showTurtle={si === turtleStageIdx} />
              {!isLastStage && <BiomeEdge biome={theme.id} />}
              {isLastStage && (
                <>
                  <SandFloor completed={doneAll} />
                  <FloorDecor completed={doneAll} />
                </>
              )}
            </section>
          );
        })}
      </div>
      </>
        );
      })()
      )}
      <div className="skill-below">
        <SkillCompetence
          skill={skill}
          onOpen={(lid) => setView({ kind: 'lesson', id: lid })}
          onTrain={(ids) => setView({ kind: 'review', plan: { focus: ids, count: 6 } })}
        />
        {skill.plan.approach && (
          <details className="panel skill-approach">
            <summary>So meisterst du den Skill</summary>
            <CardContent text={skill.plan.approach} />
          </details>
        )}
        <SkillMaterial skill={skill} />
      </div>
      {iconPickerOpen && (
        <Modal title={`Symbol für „${skill.title}“`} onClose={() => setIconPickerOpen(false)}>
          <SkillEmblemPicker
            value={emblem.id}
            onSelect={(id) => {
              updateSkill(skill.id, { icon: id });
              setIconPickerOpen(false);
              notify('Skill-Symbol geändert');
            }}
          />
        </Modal>
      )}
      {hotspotOpen && (
        <ScreenshotHotspotModal
          skill={skill}
          tour={skill.uiHotspots?.[0]}
          initialMode={(skill.uiHotspots?.length ?? 0) > 0 ? 'play' : 'edit'}
          onClose={() => setHotspotOpen(false)}
        />
      )}
      {cheatSheetOpen && (
        <Suspense fallback={null}>
          <CheatSheetModal initialSkillId={skill.id} onClose={() => setCheatSheetOpen(false)} />
        </Suspense>
      )}
      {confirm && (
        <ConfirmModal
          title="Skill löschen?"
          text={`„${skill.title}“ mit allen Lektionen und deinem Fortschritt wird gelöscht.`}
          onConfirm={() => (deleteSkill(skill.id), navigate('/skills'))}
          onClose={() => setConfirm(false)}
        />
      )}
      {confirmReset && (
        <ConfirmModal
          title="Starter-Skill neu starten?"
          text={`„${skill.title}“ wird auf alle aktuellen Lektionen & Aufgaben zurückgesetzt. Dein bisheriger Lektions-Fortschritt dieses Skills geht dabei verloren.`}
          confirm="Neu starten"
          onConfirm={() => {
            const fresh = resetStarterSkillToLatest(skill);
            if (fresh) {
              updateSkill(skill.id, fresh);
              notify('Starter-Skill auf die neueste Version zurückgesetzt.');
            }
          }}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}

function findLesson(skill: Skill, lessonId: string): { stage: Stage; lesson: Lesson } | null {
  for (const stage of skill.stages) for (const lesson of stage.lessons) if (lesson.id === lessonId) return { stage, lesson };
  return null;
}

function ChallengeView({ skill, stageId, onBack }: { skill: Skill; stageId: string; onBack: () => void }) {
  const stage = skill.stages.find((s) => s.id === stageId);
  const challenge = stage?.challenge;
  useTrackStudyTime(Boolean(challenge));
  if (!stage || !challenge) {
    return (
      <div className="practice">
        <button type="button" className="btn ghost sm" onClick={onBack}>
          ‹ {skill.title}
        </button>
        <p className="muted">Diese Labor-Challenge wurde nicht gefunden.</p>
      </div>
    );
  }
  const doneCh = (skill.completedChallenges ?? []).includes(challenge.id);
  return (
    <div className="practice sk-challenge-page">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      <section className="panel sk-challenge-page-head">
        <div className="sk-challenge-page-top">
          <span className="sk-challenge-badge">Labor-Challenge · {stage.name}</span>
          <span className={`badge ${doneCh ? 'ok' : ''}`}>{doneCh ? 'Gelöst ✓' : '+25 XP'}</span>
        </div>
        <h1>{challenge.title}</h1>
        <p className="muted" style={{ margin: 0 }}>
          <CardContent text={challenge.goal} className="inline" />
        </p>
        <div className="sk-challenge-page-instr">
          <CardContent text={challenge.instructions} />
        </div>
      </section>
      <section className="panel">
        <SkillChallengeRunner
          challenge={challenge}
          alreadyDone={doneCh}
          onComplete={() => {
            noteStudyActivity();
            const cur = skill.completedChallenges ?? [];
            if (!cur.includes(challenge.id)) {
              const k = dayKey(Date.now());
              updateSkill(skill.id, (s) => ({
                completedChallenges: [...(s.completedChallenges ?? []), challenge.id],
                activity: { ...(s.activity ?? {}), [k]: (s.activity?.[k] ?? 0) + 1 },
              }));
              addXp(25);
              notify('Labor-Challenge verifiziert & abgeschlossen (+25 XP)');
            }
          }}
        />
      </section>
      {doneCh && (
        <div className="row-gap">
          <button type="button" className="btn primary" onClick={onBack}>
            Zurück zum Lernpfad ›
          </button>
        </div>
      )}
    </div>
  );
}

/** Optional 45-second 0-token recall warmup from fading earlier lessons before entering a new lesson. */
function WarmupCard({
  skill,
  tasks,
  sourceTitles,
  lessonTitle,
  onReviewed,
  onComplete,
  onSkip,
}: {
  skill: Skill;
  tasks: Task[];
  sourceTitles: string[];
  lessonTitle: string;
  onReviewed: () => void;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const [warmupSet, setWarmupSet] = useState<PracticeSet>(() => ({
    id: `warmup-${skill.id}-${Date.now()}`,
    createdAt: Date.now(),
    kind: skill.domain,
    topic: `Blitz-Rückblick · ${skill.title}`,
    intro: '',
    tasks,
    labs: [],
    checked: { at: Date.now(), fixed: 0, dropped: 0 },
    progress: tasks.map(() => ({ tries: 0, hints: 0 })),
  }));
  const warmupSetRef = useRef(warmupSet);
  warmupSetRef.current = warmupSet;
  const reviewedRef = useRef(false);

  const host = cardHost(
    skill,
    tracked(
      skill.id,
      () => warmupSetRef.current,
      (idx, patch) => {
        setWarmupSet((prev) => {
          const next = patchSet(prev, idx, patch);
          warmupSetRef.current = next;
          if (!reviewedRef.current && problemCount(next) > 0 && settledCount(next) >= problemCount(next)) {
            reviewedRef.current = true;
            queueMicrotask(onReviewed);
          }
          return next;
        });
      },
    ),
    (patch) => {
      setWarmupSet((prev) => {
        const next = applySetPatch(prev, patch);
        warmupSetRef.current = next;
        return next;
      });
    },
  );

  return (
    <section className="panel sk-warmup-card" aria-label="45-Sekunden-Blitz-Rückblick">
      <div className="sk-warmup-head">
        <div className="grow">
          <span className="sk-warmup-badge">
            <IconRefresh size={12} /> 45-Sek.-Blitz-Rückblick · 0 KI-Tokens
          </span>
          <h2>Kurz aufwärmen vor „{lessonTitle}“</h2>
          {sourceTitles.length > 0 && (
            <small className="sk-warmup-meta muted">Aus früheren Lektionen: {sourceTitles.join(' · ')}</small>
          )}
        </div>
        <button type="button" className="btn ghost sm" onClick={onSkip}>
          Überspringen ›
        </button>
      </div>
      <div className="sk-warmup-body">
        <PracticeSetView
          key={warmupSet.id}
          set={warmupSet}
          host={host}
          onDone={
            <div className="sk-warmup-done">
              <p className="form-ok grow">Aufgefrischt – direkt rein in „{lessonTitle}“!</p>
              <button type="button" className="btn primary" data-primary onClick={onComplete}>
                Weiter zur Lektion ›
              </button>
            </div>
          }
        />
      </div>
    </section>
  );
}

function LessonView({
  skill,
  lessonId,
  onBack,
  onPath,
  onOpen,
  onStageTest,
}: {
  skill: Skill;
  lessonId: string;
  onBack: () => void;
  onPath: (lessonId: string) => void;
  onOpen: (id: string) => void;
  onStageTest: (stageId: string) => void;
}) {
  const found = findLesson(skill, lessonId);
  const t = useSkillTask(skill.id + ':' + lessonId);
  const aiOk = hasKey();
  const [noteOpen, setNoteOpen] = useState(false);
  const [autoSynced, setAutoSynced] = useState(false);
  const preloadedRef = useRef<string | null>(null);
  const duoEnrichedRef = useRef<Set<string>>(new Set());
  const warmupStorageKey = `merkora.warmupDone.${skill.id}`;
  const [activeWarmup, setActiveWarmup] = useState<ReturnType<typeof buildWarmupTasks> | null>(() => {
    try {
      if (localStorage.getItem(warmupStorageKey) === dayKey(Date.now())) return null;
    } catch {
      /* ignore */
    }
    const cur = findLesson(skill, lessonId);
    if (!cur || lessonDone(cur.lesson)) return null;
    const built = buildWarmupTasks(skill, lessonId, 2);
    return built.tasks.length > 0 ? built : null;
  });
  const warmupReviewedRef = useRef(false);
  const markWarmupDoneToday = useCallback(() => {
    try {
      localStorage.setItem(warmupStorageKey, dayKey(Date.now()));
    } catch {
      /* ignore */
    }
  }, [warmupStorageKey]);
  const applyWarmupReviewed = useCallback(() => {
    if (warmupReviewedRef.current || !activeWarmup?.sourceLessonIds.length) return;
    warmupReviewedRef.current = true;
    markWarmupDoneToday();
    const idSet = new Set(activeWarmup.sourceLessonIds);
    const now = Date.now();
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => ({
        ...st,
        lessons: st.lessons.map((l) => (idSet.has(l.id) ? markLessonReviewed(l, now) : l)),
      })),
    }));
  }, [activeWarmup, markWarmupDoneToday, skill.id]);
  useEffect(() => {
    setAutoSynced(false);
    preloadedRef.current = null;
  }, [lessonId]);
  useEffect(() => {
    if (found?.lesson.set || !aiOk) return;
    void ensureLesson(skill.id, lessonId);
  }, [skill.id, lessonId, found?.lesson.set, aiOk]);

  // Gently enrich older unstarted language lessons that have vocab but weren't enriched with Duolingo rounds yet
  useEffect(() => {
    const cur = found?.lesson.set;
    if (!cur || cur.kind !== 'language' || cur.streamingPartial || cur.tasksPending) return;
    if (duoEnrichedRef.current.has(cur.id)) return;
    if ((cur.vocab?.length ?? 0) < 3) return;
    const hasProgress = cur.progress.some((p) => p.solved || (p.tries ?? 0) > 0 || p.dunno || p.shown);
    if (hasProgress) return;
    const existingTasks = cur.tasks ?? [];
    const hasDuoModes = existingTasks.some((tk) => tk.type === 'lang' && (tk.mode === 'pairs' || tk.mode === 'hearChoice'));
    if (existingTasks.length >= 6 && hasDuoModes) return;
    duoEnrichedRef.current.add(cur.id);

    const priorVocab: PriorVocabItem[] = [];
    outer: for (const st of skill.stages) {
      for (const l of st.lessons) {
        if (l.id === lessonId) break outer;
        for (const v of l.set?.vocab ?? []) {
          if (v.term && v.translation) priorVocab.push({ term: v.term, translation: v.translation });
        }
      }
    }
    const enriched = enrichDuolingoSet(cur, priorVocab);
    if ((enriched.tasks?.length ?? 0) !== existingTasks.length) {
      updateSkill(skill.id, (s) => ({
        stages: s.stages.map((st) => ({
          ...st,
          lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set: enriched } : l)),
        })),
      }));
    }
  }, [found?.lesson.set, lessonId, skill.id, skill.stages]);

  // Smart background preload: start preloading the next lesson (or stage test if last in stage)
  // as soon as the learner enters the practice phase or makes progress on >= 1 task
  const curSet = found?.lesson.set;
  const curStage = found?.stage;
  const settled = curSet ? settledCount(curSet) : 0;
  const coreTotal = curSet ? problemCount(curSet) : 0;
  const firstTaskStep = useMemo(() => {
    if (!curSet) return 0;
    const hasEx = Boolean(curSet.example || curSet.score || curSet.sketch || curSet.syntax?.length || curSet.tables?.length || curSet.program);
    const tl = buildLessonTimeline(curSet, { hasExample: hasEx, labCount: curSet.labs?.length ?? 0 });
    const idx = tl.findIndex((s) => s.kind === 'task');
    return idx >= 0 ? idx : Math.max(1, (curSet.hook ? 1 : 0) + (curSet.bites?.length ?? 0));
  }, [curSet]);
  const enteredPractice = useMemo(() => {
    if (!curSet || curSet.tasksPending || curSet.streamingPartial) return false;
    if (settled >= 1) return true;
    if (curSet.progress.some((p) => !p.extra && ((p.tries ?? 0) > 0 || p.solved || p.dunno || p.shown))) return true;
    if ((curSet.seenSteps ?? []).some((id) => id.startsWith('task-'))) return true;
    if (typeof curSet.step === 'number' && firstTaskStep > 0 && curSet.step >= firstTaskStep) return true;
    return false;
  }, [curSet, settled, firstTaskStep]);
  useEffect(() => {
    if (!curSet || !curStage || !coreTotal || curSet.tasksPending || curSet.streamingPartial || !hasKey() || !enteredPractice) return;
    const preloadKey = `${skill.id}:${lessonId}`;
    if (preloadedRef.current === preloadKey) return;
    preloadedRef.current = preloadKey;
    const stageToLearn = curStage.lessons.filter((l) => !l.known);
    const idxInStage = stageToLearn.findIndex((l) => l.id === lessonId);
    const isLastInStage =
      idxInStage >= 0 &&
      (idxInStage === stageToLearn.length - 1 ||
        stageToLearn.every((l) => l.id === lessonId || lessonDone(l)));
    if (isLastInStage && !skill.mini && !curStage.test && !curStage.passed) {
      void makeStageTest(skill.id, curStage.id);
    } else {
      preloadNextLesson(skill.id, lessonId);
    }
  }, [skill.id, skill.mini, lessonId, curSet, curStage, coreTotal, enteredPractice]);

  // the time spent in the lesson (for „noch ca. … Std.“) – at most an hour per visit
  useTrackStudyTime(Boolean(curSet), (m) => {
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, minutes: Math.round(((l.minutes ?? 0) + m) * 10) / 10 } : l)) })),
    }));
  });
  if (!found) return null;
  const { lesson } = found;
  const all = skill.stages.flatMap((st) => st.lessons);
  const curIdx = all.findIndex((l) => l.id === lessonId);
  const after = all.slice(curIdx + 1).find((l) => !l.known) ?? all[curIdx + 1];
  const stageTestReady =
    !skill.mini && curStage && stageReady(curStage) && !curStage.passed && (aiOk || Boolean(curStage.test))
      ? { stageName: curStage.name, onStart: () => onStageTest(curStage.id) }
      : undefined;
  const nextTeaser = (() => {
    if (!after) return undefined;
    const estMins = minutesPerLesson(skill);
    const parts: string[] = [`~${estMins} Min.`];
    if (curStage && !skill.mini && !curStage.passed && curStage.lessons.some((l) => l.id === after.id)) {
      const rem = curStage.lessons.filter((l) => !l.known && !lessonDone(l)).length;
      if (rem > 0) {
        parts.push(rem === 1 ? 'noch 1 Lektion bis zum Stufentest' : `noch ${rem} Lektionen bis zum Stufentest`);
      }
    }
    if (after.goal) parts.push(after.goal);
    return parts.join(' · ');
  })();
  const retryMistakes = () => {
    if (!lesson.set) return;
    const { set, resetCount } = resetMistakeTasks(lesson.set);
    if (!resetCount) return;
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => ({
        ...st,
        lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set } : l)),
      })),
    }));
  };
  const host = cardHost(skill, tracked(skill.id, (s) => s.stages.flatMap((st) => st.lessons).find((l) => l.id === lessonId)?.set, (i, patch) => {
    let completedFirstTime = false;
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => ({
        ...st,
        lessons: st.lessons.map((l) => {
          if (l.id !== lessonId || !l.set) return l;
          const set = patchSet(l.set, i, patch);
          const now = Date.now();
          const nowDone = lessonDone({ ...l, set });
          // when finished for the first time, record doneAt; when re-practiced later, refresh lastReviewedAt
          if (!l.doneAt && nowDone) {
            completedFirstTime = true;
            return { ...l, set, doneAt: now, lastReviewedAt: now };
          }
          if (l.doneAt && patch.solved) return { ...l, set, lastReviewedAt: now };
          return { ...l, set };
        }),
      })),
    }));
    if (completedFirstTime) {
      const latest = getState().data.skills?.find((x) => x.id === skill.id);
      if (latest?.autoSyncCards) {
        exportFlashcardsFromSkill(latest, { silent: true });
        setAutoSynced(true);
      }
    }
  }),
    (patch) =>
      updateSkill(skill.id, (s) => ({
        stages: s.stages.map((st) => ({
          ...st,
          lessons: st.lessons.map((l) => (l.id === lessonId && l.set ? { ...l, set: applySetPatch(l.set, patch) } : l)),
        })),
      })),
  );
  const hasNote = Boolean(lesson.note?.trim());
  const isLiveOrPending = Boolean(lesson.set && (lesson.set.streamingPartial || lesson.set.tasksPending));
  if (activeWarmup) {
    return (
      <div className="practice">
        <button type="button" className="btn ghost sm" onClick={onBack}>
          ‹ {skill.title}
        </button>
        <WarmupCard
          skill={skill}
          tasks={activeWarmup.tasks}
          sourceTitles={activeWarmup.sourceTitles}
          lessonTitle={lesson.title}
          onReviewed={applyWarmupReviewed}
          onComplete={() => {
            applyWarmupReviewed();
            setActiveWarmup(null);
            notify('Blitz-Rückblick geschafft – Erinnerungen aufgefrischt!');
          }}
          onSkip={() => {
            markWarmupDoneToday();
            setActiveWarmup(null);
          }}
        />
      </div>
    );
  }
  return (
    <div className="practice">
      {!lesson.set && (
        <button type="button" className="btn ghost sm" onClick={onBack}>
          ‹ {skill.title}
        </button>
      )}
      {!lesson.set && t.busy && (
        <Busy kind="lesson" task={t} text={`Pip bereitet die Lektion „${lesson.title}“ vor …`} onCancel={() => cancelSkillTask(skill.id + ':' + lessonId)} />
      )}
      {!lesson.set && !t.busy && !t.error && (
        <section className="panel">
          <p className="muted">
            {aiOk
              ? `Die Lektion „${lesson.title}“ wurde noch nicht erstellt.`
              : 'Für das Erstellen dieser KI-Lektion wird ein API-Key oder eine lokale KI benötigt.'}
          </p>
          <div className="row-gap">
            {aiOk ? (
              <button type="button" className="btn primary sm" onClick={() => void ensureLesson(skill.id, lessonId)}>
                Lektion jetzt erstellen
              </button>
            ) : (
              <Link to="/settings" className="btn primary sm">
                KI einrichten
              </Link>
            )}
            <button type="button" className="btn ghost sm" onClick={onBack}>
              Zurück zum Lernpfad
            </button>
          </div>
        </section>
      )}
      <Failed error={t.error} retry={() => void ensureLesson(skill.id, lessonId)} />
      {isLiveOrPending && (
        <div className="sk-bg-pill" role="status" aria-live="polite">
          <span className="sk-bg-dot" aria-hidden="true" />
          <IconSparkle size={13} />
          <span>
            {lesson.set?.streamingPartial
              ? 'Pip schreibt die Erklärung live weiter …'
              : 'Pip erstellt & prüft deine Aufgaben im Hintergrund …'}
          </span>
        </div>
      )}
      {lesson.set && (
        <PracticeSetView
          key={lesson.set.id}
          set={lesson.set}
          host={host}
          guided
          onBack={onBack}
          backLabel={skill.title}
          lessonTitle={lesson.title}
          lessonNote={lesson.note ?? ''}
          onLessonNote={(val) =>
            updateSkill(skill.id, (s) => ({
              stages: s.stages.map((st) => ({
                ...st,
                lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, note: val || undefined } : l)),
              })),
            }))
          }
          head={
            <>
              <div className="lesson-head">
                <p className="muted small grow">Lektion: {lesson.title}</p>
                <button
                  type="button"
                  className={`btn ghost sm lesson-note-btn${hasNote ? ' has-note' : ''}`}
                  aria-expanded={noteOpen}
                  onClick={() => setNoteOpen((o) => !o)}
                  title="Eigene Lektions-Notiz / Schmierzettel"
                >
                  <IconNote size={13} /> Notiz{hasNote ? ' •' : ''}
                </button>
                <CheckNote skillId={skill.id} set={lesson.set} />
                {aiOk && lessonDone(lesson) && (
                  <button
                    type="button"
                    className="btn ghost sm"
                    disabled={t.busy}
                    onClick={() => void redoLesson(skill.id, lessonId)}
                    title="Erstellt eine frische Variante dieser Lektion mit neuen Aufgaben"
                  >
                    <IconSparkle size={13} /> Mit frischen Aufgaben neu üben
                  </button>
                )}
                <SkillGoal skill={skill} compact />
              </div>
              {noteOpen && (
                <div className="lesson-note-box">
                  <textarea
                    className="input sm"
                    rows={3}
                    value={lesson.note ?? ''}
                    placeholder="Eigene Merksätze, Formeln oder Eselsbrücken zu dieser Lektion … (landet auch im Handbuch-PDF)"
                    aria-label="Persönliche Lektions-Notiz"
                    onChange={(e) => {
                      const val = e.target.value;
                      updateSkill(skill.id, (s) => ({
                        stages: s.stages.map((st) => ({
                          ...st,
                          lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, note: val || undefined } : l)),
                        })),
                      }));
                    }}
                  />
                </div>
              )}
            </>
          }
          onDone={(doneStats) => (
            <LessonEnd
              lesson={lesson}
              after={after}
              stageTestReady={stageTestReady}
              nextTeaser={nextTeaser}
              bestStreak={doneStats?.bestStreak}
              autoSynced={autoSynced}
              onPath={() => onPath(lessonId)}
              onNext={() => after && onOpen(after.id)}
              onRetryMistakes={retryMistakes}
              onRedoFresh={aiOk ? () => void redoLesson(skill.id, lessonId) : undefined}
              redoBusy={t.busy}
              paceOverride={skill.paceOverride}
              onPaceFeedback={(pace) => applySkillPaceOverride(skill, pace, after?.id)}
              onSaveTakeaways={() => {
                const bites = (lesson.set?.bites ?? []).filter((b) => !!b.takeaway?.trim());
                if (!bites.length) return null;
                let note = '';
                for (const b of bites) {
                  note = host.saveCard(`${lesson.title} – ${b.title || 'Merksatz'}`, b.takeaway!.trim());
                }
                return `${bites.length} Merksätze · ${note}`;
              }}
            />
          )}
        />
      )}
      {lesson.set && !isLiveOrPending && !lesson.set.theory && !lesson.set.bites?.length && (
        <p className="muted small redo-lesson">
          Zu schwer zum Einstieg?{' '}
          <button type="button" className="link-btn" onClick={() => void redoLesson(skill.id, lessonId)} disabled={t.busy}>
            Lektion neu erstellen – mit Grundlagen zuerst
          </button>{' '}
          (dein Fortschritt in dieser Lektion beginnt neu)
        </p>
      )}
    </div>
  );
}

/** Local count-up animation for LessonEnd KPIs; respects prefers-reduced-motion, no-anim, and calmMode. */
function useCountUp(target: number, durationMs = 520, instant = false): number {
  const cleanTarget = Math.round(Number.isFinite(target) ? target : 0);
  const skipAnim = () => {
    if (instant || typeof document === 'undefined') return true;
    if (document.documentElement.classList.contains('no-anim')) return true;
    return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  };
  const [val, setVal] = useState(() => (skipAnim() || cleanTarget <= 0 ? cleanTarget : 0));
  const valRef = useRef(val);
  valRef.current = val;

  useEffect(() => {
    if (skipAnim() || typeof requestAnimationFrame === 'undefined' || cleanTarget === valRef.current) {
      setVal(cleanTarget);
      return;
    }
    const from = valRef.current;
    const delta = cleanTarget - from;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (skipAnim()) {
        setVal(cleanTarget);
        return;
      }
      const p = Math.min(1, (now - t0) / Math.max(1, durationMs));
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(p >= 1 ? cleanTarget : Math.round(from + delta * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanTarget, durationMs, instant]);

  return val;
}

/** The end of a lesson: what went well, what you can do now – and back onto the path, where you see yourself move on. */
function LessonEnd({
  lesson,
  after,
  stageTestReady,
  nextTeaser,
  bestStreak,
  autoSynced,
  onPath,
  onNext,
  onRetryMistakes,
  onRedoFresh,
  redoBusy,
  paceOverride,
  onPaceFeedback,
  onSaveTakeaways,
}: {
  lesson: Lesson;
  after?: Lesson;
  stageTestReady?: { stageName: string; onStart: () => void };
  nextTeaser?: string;
  bestStreak?: number;
  autoSynced?: boolean;
  onPath: () => void;
  onNext: () => void;
  onRetryMistakes: () => void;
  onRedoFresh?: () => void;
  redoBusy?: boolean;
  paceOverride?: Skill['paceOverride'];
  onPaceFeedback?: (pace: 'fast' | 'normal' | 'gentle') => void;
  onSaveTakeaways?: () => string | null;
}) {
  const calmMode = useStore((s) => s.data.settings.experienceMode === 'calm');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [pickedPace, setPickedPace] = useState<'fast' | 'normal' | 'gentle' | null>(() =>
    paceOverride && paceOverride !== 'auto' ? paceOverride : null,
  );
  const progress = lesson.set?.progress ?? [];
  const stats = computeSessionStats(lesson.set, bestStreak ?? 0);
  const animAccuracy = useCountUp(stats.accuracyPct, 520, calmMode);
  const animXp = useCountUp(stats.earnedXp, 560, calmMode);
  const animStreak = useCountUp(stats.bestStreak >= 2 ? stats.bestStreak : 0, 460, calmMode);
  const mistakeCount = progress.filter((p) => !p.extra && !cleanSolve(p)).length;
  // with „Weiß nicht“ you still finish the lesson and Pip moves on to the next level
  const full = mastered(lesson.set);
  const fmtMeta = lesson.set?.format ? LESSON_FORMAT_META[lesson.set.format] : null;
  const takeaways = (lesson.set?.bites ?? [])
    .map((b) => b.takeaway?.trim())
    .filter((t): t is string => !!t)
    .slice(0, 4);
  return (
    <div className="lesson-end-card">
      <div className="lesson-end-hero">
        <Mascot mood={full ? 'cheer' : 'happy'} size={76} />
        <div className="min0 grow">
          {lesson.set?.mission && (
            <div className="lesson-end-mission">
              <span>{fmtMeta ? fmtMeta.label : 'Mission'}</span> · <b>{lesson.set.mission.title}</b>
            </div>
          )}
          <b className="lesson-end-title">
            {full ? (fmtMeta ? fmtMeta.doneTitle : 'Lektion geschafft!') : 'Lektion durchgearbeitet!'}
          </b>
          {lesson.goal && (
            <p className="lesson-end-goal">
              <b>Das kannst du jetzt:</b> <CardContent text={lesson.goal} className="inline" />
            </p>
          )}
        </div>
      </div>

      <div className="lesson-end-stats">
        <div className="lesson-stat-tile">
          <small>Ohne Hilfe</small>
          <b>
            {stats.cleanCount}/{stats.coreCount}
          </b>
          <span>{animAccuracy} %</span>
        </div>
        <div className="lesson-stat-tile xp">
          <small>Verdiente XP</small>
          <b>+{animXp} XP</b>
          <span>{stats.skippedCount ? `${stats.skippedCount} übersprungen` : 'Komplett'}</span>
        </div>
        <div className={`lesson-stat-tile${stats.bestStreak >= 2 ? ' streak' : ''}`}>
          <small>Beste Serie</small>
          <b>
            {stats.bestStreak >= 2 ? '🔥 ' : ''}
            {stats.bestStreak >= 2 ? animStreak : stats.bestStreak}×
          </b>
          <span>in Folge</span>
        </div>
      </div>

      {autoSynced && (
        <p className="lesson-end-autosync" role="status">
          <IconCheck size={13} /> Merksätze als Karteikarten gesichert
        </p>
      )}

      {!full && stats.skippedCount > 0 && (
        <p className="muted small">
          Weiter geht’s zum nächsten Level – übersprungene Aufgaben kannst du oben jederzeit nochmal aufrufen.
        </p>
      )}
      {takeaways.length > 0 && (
        <div className="lesson-end-takeaways">
          <div className="let-head">
            <b>Merksätze zum Mitnehmen</b>
            {onSaveTakeaways && !autoSynced && (
              <button
                type="button"
                className="btn outline sm"
                disabled={!!savedMsg}
                onClick={() => {
                  const res = onSaveTakeaways();
                  if (res) setSavedMsg(res);
                }}
              >
                <IconCards size={13} /> {savedMsg ?? 'Als FSRS-Karten sichern'}
              </button>
            )}
          </div>
          <ul>
            {takeaways.map((tk, idx) => (
              <li key={idx}>
                <CardContent text={tk} className="inline" />
              </li>
            ))}
          </ul>
        </div>
      )}
      {onPaceFeedback && (
        <div className="lesson-pace-feedback" role="group" aria-label="Schwierigkeits-Feedback">
          <span className="muted small">War diese Lektion:</span>
          <div className="lesson-pace-pills">
            {([
              ['fast', 'Zu leicht', 'Nächste Lektionen kompakter und zügiger gestalten'],
              ['normal', 'Genau richtig', 'Ausgewogenes Tempo beibehalten'],
              ['gentle', 'Zu schwer', 'Nächste Lektionen in kleineren Schritten und ausführlicher erklären'],
            ] as const).map(([val, label, tip]) => (
              <button
                key={val}
                type="button"
                className={`chip${pickedPace === val ? ' on' : ''}`}
                aria-pressed={pickedPace === val}
                title={tip}
                onClick={() => {
                  setPickedPace(val);
                  onPaceFeedback(val);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {pickedPace && (
            <small className="lesson-pace-note">
              {pickedPace === 'fast'
                ? 'Tempo auf „Kompakt“ gestellt – nächste Lektionen gehen zügiger voran.'
                : pickedPace === 'gentle'
                  ? 'Tempo auf „Ausführlich“ gestellt – nächste Lektionen gehen in kleineren Schritten.'
                  : 'Tempo auf „Normal“ gestellt – ausgewogener Rhythmus bleibt.'}
            </small>
          )}
        </div>
      )}
      {stageTestReady ? (
        <div className="lesson-next-teaser is-stage-test">
          <IconTrophy size={14} />
          <span>
            Alle Lektionen von <b>„{stageTestReady.stageName}“</b> geschafft – hol dir jetzt deinen Stufen-Aufstieg (+50 XP)!
          </span>
        </div>
      ) : after && nextTeaser ? (
        <div className="lesson-next-teaser">
          <IconClock size={13} />
          <span>
            <b>Nächste Mission:</b> {nextTeaser}
          </span>
        </div>
      ) : null}
      <div className="row-gap" style={{ flexWrap: 'wrap' }}>
        {stageTestReady ? (
          <>
            <button type="button" className="btn primary" data-primary onClick={stageTestReady.onStart}>
              <IconTrophy size={15} /> Stufentest „{stageTestReady.stageName}“ starten ›
            </button>
            <button type="button" className="btn outline" onClick={onPath}>
              Zurück zum Lernpfad
            </button>
          </>
        ) : after ? (
          <>
            <button type="button" className="btn primary" data-primary onClick={onNext}>
              Weiter: {after.title} ›
            </button>
            <button type="button" className="btn outline" onClick={onPath}>
              Zurück zum Lernpfad
            </button>
          </>
        ) : (
          <button type="button" className="btn primary" data-primary onClick={onPath}>
            Zurück zum Lernpfad
          </button>
        )}
        {mistakeCount > 0 && (
          <button type="button" className="btn outline" onClick={onRetryMistakes}>
            <IconRefresh size={14} /> Fehler &amp; Geraten nochmal üben ({mistakeCount})
          </button>
        )}
        {onRedoFresh && (
          <button type="button" className="btn ghost" onClick={onRedoFresh} disabled={redoBusy}>
            <IconSparkle size={14} /> Mit frischen Aufgaben neu üben
          </button>
        )}
      </div>
    </div>
  );
}

/** Crisp celebration modal right after passing a stage test: before → after, +50 XP, unlocked next stage & cheat sheet. */
function StageLevelUpModal({
  skill,
  stage,
  stageIdx,
  nextStage,
  nextStageLesson,
  showProjectTeaser,
  canSheet,
  onClose,
  onOpenNext,
  onProject,
  onSheet,
}: {
  skill: Skill;
  stage: Stage;
  stageIdx: number;
  nextStage?: Stage;
  nextStageLesson?: Lesson;
  showProjectTeaser: boolean;
  canSheet: boolean;
  onClose: () => void;
  onOpenNext: () => void;
  onProject: () => void;
  onSheet: () => void;
}) {
  const startIdx = effectiveStartLevel(skill);
  const beforeLabel =
    skill.levels[Math.max(0, Math.min(skill.levels.length - 1, startIdx + stageIdx))] ??
    (stageIdx === 0 ? 'Einstieg' : skill.stages[stageIdx - 1]?.name ?? `Stufe ${stageIdx}`);
  const afterLevel = skill.levels[Math.min(skill.levels.length - 1, startIdx + stageIdx + 1)];
  const nowCan =
    stage.goal ||
    (afterLevel ? `Niveau „${afterLevel}“ sicher erreicht` : `Alle Inhalte aus „${stage.name}“ anwenden`);

  return (
    <Modal
      title="Stufe gemeistert!"
      className="sk-levelup-modal"
      onClose={onClose}
      footer={
        <>
          {canSheet && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                onClose();
                onSheet();
              }}
            >
              Spickzettel
            </button>
          )}
          {showProjectTeaser && (
            <button
              type="button"
              className="btn outline sm"
              onClick={() => {
                onClose();
                onProject();
              }}
            >
              <IconTools size={13} /> Mini-Projekt
            </button>
          )}
          {nextStageLesson ? (
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                onClose();
                onOpenNext();
              }}
            >
              Weiter: {nextStageLesson.title} ›
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={onClose}>
              Weiter zum Lernpfad
            </button>
          )}
        </>
      }
    >
      <div className="sk-levelup-hero">
        <Mascot who="pip" mood="cheer" size={76} />
        <div className="min0 grow">
          <span className="sk-levelup-xp">
            <IconTrophy size={13} /> +50 XP
          </span>
          <h4>{stage.name}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            Stark durchgezogen – du bist sichtbar aufgestiegen!
          </p>
        </div>
      </div>

      <div className="sk-levelup-delta">
        <div className="sk-levelup-before">
          <small>Vorher</small>
          <b>{beforeLabel}</b>
        </div>
        <span className="sk-levelup-arrow" aria-hidden="true">
          →
        </span>
        <div className="sk-levelup-after">
          <small>Jetzt kannst du</small>
          <b>
            <CardContent text={nowCan} className="inline" />
          </b>
        </div>
      </div>

      {(nextStage || canSheet || showProjectTeaser) && (
        <ul className="sk-levelup-unlocks">
          {nextStage && (
            <li>
              <IconCheck size={14} /> Nächste Stufe freigeschaltet: <b>{nextStage.name}</b>
            </li>
          )}
          {canSheet && (
            <li>
              <IconCheck size={14} /> Spickzettel für „{stage.name}“ freigeschaltet
            </li>
          )}
          {showProjectTeaser && (
            <li>
              <IconCheck size={14} /> Praxis-Mini-Projekt zu dieser Stufe verfügbar
            </li>
          )}
        </ul>
      )}
    </Modal>
  );
}

function StageTestView({
  skill,
  stageId,
  onBack,
  onProject,
  onSheet,
  onOpenLesson,
}: {
  skill: Skill;
  stageId: string;
  onBack: () => void;
  onProject: () => void;
  onSheet: () => void;
  onOpenLesson: (lessonId: string) => void;
}) {
  const stageIdx = skill.stages.findIndex((st) => st.id === stageId);
  const stage = stageIdx >= 0 ? skill.stages[stageIdx] : undefined;
  const aiOk = hasKey();
  const t = useSkillTask(skill.id + ':test:' + stageId);
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  useEffect(() => {
    if (aiOk && stage && !stage.test) void makeStageTest(skill.id, stageId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId, aiOk]);
  useTrackStudyTime(Boolean(stage?.test));
  if (!stage) return null;
  const nextStageLesson = skill.stages[stageIdx + 1]?.lessons[0];
  const showProjectTeaser = !skill.mini && !stage.project?.done && (aiOk || !!stage.project);
  const retryMistakes = () => {
    updateSkill(skill.id, (s) => ({
      stages: s.stages.map((st) => {
        if (st.id !== stageId || !st.test) return st;
        const { set, resetCount } = resetMistakeTasks(st.test);
        return resetCount > 0 ? { ...st, test: set } : st;
      }),
    }));
  };
  const host = cardHost(
    skill,
    tracked(
      skill.id,
      (s) => s.stages.find((st) => st.id === stageId)?.test,
      (i, patch) => {
        let justPassed = false;
        updateSkill(skill.id, (s) => ({
          stages: s.stages.map((st) => {
            if (st.id !== stageId || !st.test) return st;
            const test = patchSet(st.test, i, patch);
            const now = mastered(test);
            if (now && !st.passed) justPassed = true;
            // For language skills: passing a Stage Test to jump ahead marks still-unfinished lessons in this stage as known
            const lessons =
              now && s.domain === 'language'
                ? st.lessons.map((l) => (lessonDone(l) ? l : { ...l, known: true }))
                : st.lessons;
            return { ...st, lessons, test, ...(now ? { passed: true } : {}) };
          }),
        }));
        if (justPassed) {
          addXp(50);
          playUi('level');
          setLevelUpOpen(true);
        }
      },
    ),
  );
  return (
    <div className="practice">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {!stage.test && t.busy && (
        <Busy kind="test" task={t} text={`Pip stellt den Stufentest „${stage.name}“ zusammen …`} onCancel={() => cancelSkillTask(skill.id + ':test:' + stageId)} />
      )}
      {!stage.test && !t.busy && !t.error && (
        <section className="panel">
          <p className="muted">
            {aiOk
              ? `Der Stufentest für „${stage.name}“ wurde noch nicht erstellt.`
              : 'Für KI-Stufentests wird ein API-Key oder eine lokale KI benötigt.'}
          </p>
          <div className="row-gap">
            {aiOk ? (
              <button type="button" className="btn primary sm" onClick={() => void makeStageTest(skill.id, stageId)}>
                Stufentest erstellen
              </button>
            ) : (
              <Link to="/settings" className="btn primary sm">
                KI einrichten
              </Link>
            )}
            <button type="button" className="btn ghost sm" onClick={onBack}>
              Zurück zum Lernpfad
            </button>
          </div>
        </section>
      )}
      <Failed error={t.error} retry={() => void makeStageTest(skill.id, stageId)} />
      {stage.test && (
        <>
          <PracticeSetView key={stage.test.id} set={stage.test} host={host} focus head={
                <div className="lesson-head">
                  <p className="muted small grow">Stufentest: {stage.name} – ab 80 % richtig ist die Stufe erreicht.</p>
                  <CheckNote skillId={skill.id} set={stage.test} />
                  <SkillGoal skill={skill} compact />
                </div>
              } onDone={
                <div className="test-done">
                  {stage.passed ? (
                    <>
                      <p className="form-ok">Stufe „{stage.name}“ erreicht! +50 XP</p>
                      {showProjectTeaser && (
                        <div className="project-teaser">
                          <IconTools size={22} />
                          <span className="grow">
                            <b>Jetzt anwenden: das Mini-Projekt</b>
                            <small>Eine praktische Aufgabe, die alles aus „{stage.name}“ verbindet – etwa 30–60 Minuten, mit Bewertung nach Kriterien.</small>
                          </span>
                          <button type="button" className="btn primary sm" data-primary onClick={onProject}>
                            Projekt starten
                          </button>
                        </div>
                      )}
                      <div className="row-gap">
                        <button
                          type="button"
                          className={showProjectTeaser ? 'btn outline' : 'btn primary'}
                          data-primary={!showProjectTeaser || undefined}
                          onClick={onBack}
                        >
                          Zurück zum Lernpfad
                        </button>
                        {nextStageLesson && (
                          <button type="button" className="btn outline" onClick={() => onOpenLesson(nextStageLesson.id)}>
                            Weiter: {nextStageLesson.title} ›
                          </button>
                        )}
                        {(stage.sheet || aiOk) && (
                          <button type="button" className="btn ghost" onClick={onSheet}>
                            Spickzettel
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="form-err">Noch nicht bestanden (ab 80 % richtig) – wiederhole die falschen oder übersprungenen Aufgaben.</p>
                      <div className="row-gap">
                        <button type="button" className="btn primary" data-primary onClick={retryMistakes}>
                          <IconRefresh size={14} /> Fehler nochmal üben
                        </button>
                        <button type="button" className="btn ghost" onClick={onBack}>
                          Zurück zum Lernpfad
                        </button>
                      </div>
                    </>
                  )}
                </div>
              } />
          {aiOk && (
            <button type="button" className="btn ghost sm" onClick={() => void makeStageTest(skill.id, stageId)} disabled={t.busy}>
              Neuen Stufentest erstellen
            </button>
          )}
        </>
      )}
      {levelUpOpen && stage.passed && (
        <StageLevelUpModal
          skill={skill}
          stage={stage}
          stageIdx={stageIdx}
          nextStage={skill.stages[stageIdx + 1]}
          nextStageLesson={nextStageLesson}
          showProjectTeaser={showProjectTeaser}
          canSheet={Boolean(stage.sheet || aiOk)}
          onClose={() => setLevelUpOpen(false)}
          onOpenNext={() => nextStageLesson && onOpenLesson(nextStageLesson.id)}
          onProject={onProject}
          onSheet={onSheet}
        />
      )}
    </div>
  );
}

function ReviewView({ skill, plan, onBack }: { skill: Skill; plan?: ReviewPlan; onBack: () => void }) {
  const aiOk = hasKey();
  const t = useSkillTask(skill.id + ':review');
  const [noOffline, setNoOffline] = useState(false);
  useTrackStudyTime(Boolean(skill.review && !t.busy));
  useEffect(() => {
    if (!t.busy && (plan || !skill.review || skill.review.progress.every((p) => p.solved))) {
      const built = buildOfflineReviewSet(skill, { focusIds: plan?.focus, count: plan?.count ?? 6 });
      if (built) {
        updateSkill(skill.id, {
          review: built.set,
          reviewFocus: built.focusTitles.length ? built.focusTitles : undefined,
          ...(plan?.focus?.length ? { lastWeakAt: Date.now() } : { lastReviewAt: Date.now() }),
        });
      } else if (aiOk) {
        void makeReview(skill.id, plan?.focus, plan?.count);
      } else {
        setNoOffline(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const host = cardHost(
    skill,
    tracked(skill.id, (s) => s.review, (i, patch) =>
      updateSkill(skill.id, (s) => {
        const nextReview = s.review && patchSet(s.review, i, patch);
        if (!nextReview) return { review: nextReview };
        const finishedNow = problemCount(nextReview) > 0 && settledCount(nextReview) >= problemCount(nextReview);
        if (!finishedNow) return { review: nextReview };
        const now = Date.now();
        const focusSet = plan?.focus?.length ? new Set(plan.focus) : null;
        return {
          review: nextReview,
          stages: s.stages.map((st) => ({
            ...st,
            lessons: st.lessons.map((l) => {
              if (l.known || !lessonDone(l)) return l;
              if (focusSet ? focusSet.has(l.id) : lessonFreshness(l, now).state !== 'fresh') {
                return markLessonReviewed(l, now);
              }
              return l;
            }),
          })),
        };
      }),
    ),
    (patch) => updateSkill(skill.id, (s) => ({ review: s.review && applySetPatch(s.review, patch) })),
  );
  return (
    <div className="practice">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {t.busy && <Busy kind="review" task={t} text="Pip mischt frische Aufgaben aus deinen Lektionen …" onCancel={() => cancelSkillTask(skill.id + ':review')} />}
      <Failed error={t.error} retry={() => void makeReview(skill.id, plan?.focus, plan?.count)} />
      {noOffline && !skill.review && !t.busy && (
        <section className="panel">
          <p className="muted">Bearbeite zuerst mindestens eine Lektion, damit eine Wiederholung zusammengestellt werden kann.</p>
          <button type="button" className="btn outline sm" onClick={onBack}>
            Zurück zum Lernpfad
          </button>
        </section>
      )}
      {skill.review && !t.busy && (
        <PracticeSetView
          key={skill.review.id}
          set={skill.review}
          host={host}
          focus
          head={
            <div className="lesson-head">
              <p className="muted small grow">{skill.reviewFocus?.length ? `Schwachstellen-Training: ${skill.reviewFocus.join(', ')}` : 'Gemischte Wiederholung'}</p>
              {aiOk && (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => void makeReview(skill.id, plan?.focus, plan?.count)}
                  title="Neue Aufgaben-Varianten mit KI generieren"
                >
                  <IconSparkle size={13} /> Frische KI-Aufgaben
                </button>
              )}
              <CheckNote skillId={skill.id} set={skill.review} />
              <SkillGoal skill={skill} compact />
            </div>
          }
          onDone={
            <div className="row-gap">
              <p className="form-ok grow">{skill.reviewFocus?.length ? 'Gefestigt – stark!' : 'Wiederholung geschafft – das sitzt!'}</p>
              <button type="button" className="btn primary" data-primary onClick={onBack}>
                Zurück zum Weg
              </button>
            </div>
          }
        />
      )}
    </div>
  );
}

/** Offline 0-token drill collecting all tasks across the skill where the learner struggled or needed hints. Solved tasks heal their source lesson progress directly. */
function WeaknessView({ skill, onBack }: { skill: Skill; onBack: () => void }) {
  const { l } = useT();
  const [snapshot] = useState(() => {
    const col = collectWeakSkillTasks(skill);
    const tasks = col.tasks.slice(0, 10);
    const sources = col.sources.slice(0, 10);
    return { tasks, sources, lessonTitles: col.lessonTitles };
  });
  const [weakSet, setWeakSet] = useState<PracticeSet>(() => ({
    id: `weak-${skill.id}-${Date.now()}`,
    createdAt: Date.now(),
    kind: skill.domain,
    topic: `Schwachstellen · ${skill.title}`,
    intro: '',
    tasks: snapshot.tasks,
    labs: [],
    checked: { at: Date.now(), fixed: 0, dropped: 0 },
    progress: snapshot.tasks.map(() => ({ tries: 0, hints: 0 })),
  }));
  const weakSetRef = useRef(weakSet);
  weakSetRef.current = weakSet;
  useTrackStudyTime((weakSet.tasks ?? []).length > 0);
  const host = cardHost(
    skill,
    tracked(
      skill.id,
      () => weakSetRef.current,
      (index, patch) => {
        setWeakSet((prev) => {
          const next = patchSet(prev, index, patch);
          weakSetRef.current = next;
          return next;
        });
        const src = snapshot.sources[index];
        if (!src) return;
        const healSolved = Boolean(patch.solved && !patch.shown && !patch.dunno && !patch.guessed);
        const syncGuessed = patch.guessed !== undefined;
        if (!healSolved && !syncGuessed) return;
        const now = Date.now();
        updateSkill(skill.id, (s) => ({
          stages: s.stages.map((st) =>
            st.id !== src.stageId
              ? st
              : {
                  ...st,
                  lessons: st.lessons.map((les) => {
                    if (les.id !== src.lessonId || !les.set) return les;
                    const nextProgress = les.set.progress.map((p, k) => {
                      if (k !== src.taskIndex) return p;
                      if (healSolved) {
                        return {
                          ...p,
                          tries: 1,
                          hints: 0,
                          solved: true,
                          dunno: false,
                          shown: false,
                          guessed: false,
                          last: undefined,
                          mistake: undefined,
                          mistakeFor: undefined,
                        };
                      }
                      return { ...p, guessed: patch.guessed };
                    });
                    const nextSet: PracticeSet = { ...les.set, progress: nextProgress };
                    const nowDone = lessonDone({ ...les, set: nextSet });
                    return {
                      ...les,
                      set: nextSet,
                      ...(!les.doneAt && nowDone ? { doneAt: now } : {}),
                      lastReviewedAt: now,
                    };
                  }),
                },
          ),
        }));
      },
    ),
    (patch) => {
      setWeakSet((prev) => {
        const next = applySetPatch(prev, patch);
        weakSetRef.current = next;
        return next;
      });
    },
  );
  return (
    <div className="practice">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {(weakSet.tasks ?? []).length === 0 ? (
        <section className="panel">
          <p className="muted">{l('Keine Schwachstellen gefunden – alles sitzt bisher sehr sicher!', 'No weak spots found – looking solid so far!', 'Aucun point faible détecté !')}</p>
          <button type="button" className="btn outline sm" onClick={onBack}>
            {l('Zurück zum Lernpfad', 'Back to learning path', 'Retour au parcours')}
          </button>
        </section>
      ) : (
        <PracticeSetView
          key={weakSet.id}
          set={weakSet}
          host={host}
          focus
          head={
            <div className="lesson-head">
              <p className="muted small grow">
                {l('Schwachstellen-Training', 'Weak-spot training', 'Entraînement ciblé')} · {snapshot.lessonTitles.slice(0, 3).join(', ')}
                {snapshot.lessonTitles.length > 3 ? ` +${snapshot.lessonTitles.length - 3}` : ''}
              </p>
              <SkillGoal skill={skill} compact />
            </div>
          }
          onDone={
            <div className="row-gap">
              <p className="form-ok grow">{l('Schwachstellen gefestigt – stark!', 'Weak spots mastered – great job!', 'Points faibles consolidés !')}</p>
              <button type="button" className="btn primary" data-primary onClick={onBack}>
                {l('Zurück zum Weg', 'Back to path', 'Retour au parcours')}
              </button>
            </div>
          }
        />
      )}
    </div>
  );
}

/** Searchable consolidated cheat sheet across all unlocked lessons, notes, and stage sheets of a skill. */
const IS_MAC_HB = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);

type HandbookCat = 'all' | 'takeaways' | 'pitfalls' | 'analogies' | 'vocab' | 'sheet';

function HandbookView({
  skill,
  onBack,
  onExportCards,
  onOpenCheatSheet,
}: {
  skill: Skill;
  onBack: () => void;
  onExportCards: () => void;
  onOpenCheatSheet: () => void;
}) {
  const { l } = useT();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<HandbookCat>('all');
  const [maskMode, setMaskMode] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [refFilter, setRefFilter] = useState<'all' | 'shortcut' | 'command' | 'panel'>('all');
  const [mac, setMac] = useState(IS_MAC_HB);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const entries = useMemo(() => collectSkillHandbook(skill), [skill]);
  const refs = useMemo(() => collectSkillReferences(skill), [skill]);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const toggleReveal = (key: string) => {
    setRevealed((cur) => {
      const next = new Set(cur);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const renderSpoiler = (key: string, node: ReactNode, opts?: { inline?: boolean; hint?: string }) => {
    if (!maskMode) return node;
    const open = revealed.has(key);
    const Tag = opts?.inline ? 'span' : 'div';
    return (
      <Tag
        className={`handbook-spoiler${opts?.inline ? ' is-inline' : ''}${open ? ' is-revealed' : ' is-masked'}`}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={open ? 'Wieder verdecken' : (opts?.hint ?? 'Tippen zum Aufdecken')}
        onClick={() => toggleReveal(key)}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            toggleReveal(key);
          }
        }}
      >
        <span className="handbook-spoiler-body">{node}</span>
        {!open && <span className="handbook-spoiler-hint">{opts?.hint ?? 'Tippen zum Aufdecken'}</span>}
      </Tag>
    );
  };

  const counts = useMemo(() => {
    let takeaways = 0;
    let pitfalls = 0;
    let analogies = 0;
    let vocab = 0;
    let sheet = 0;
    for (const e of entries) {
      takeaways += e.takeaways.length;
      pitfalls += (e.pitfalls ?? []).length;
      analogies += (e.analogies ?? []).length;
      vocab += (e.vocab ?? []).length;
      if (e.sheet?.trim()) sheet += 1;
    }
    return { takeaways, pitfalls, analogies, vocab, sheet };
  }, [entries]);

  const filteredRefs = useMemo(() => {
    return refs.filter((r) => {
      if (refFilter !== 'all' && r.kind !== refFilter) return false;
      if (!words.length) return true;
      const hay = `${r.label} ${r.value} ${r.macValue ?? ''} ${r.note ?? ''} ${r.lessonTitle} ${r.stageName}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [refs, refFilter, words]);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      const pf = e.pitfalls ?? [];
      const an = e.analogies ?? [];
      const vc = e.vocab ?? [];
      if (cat === 'takeaways' && !e.takeaways.length) return false;
      if (cat === 'pitfalls' && !pf.length) return false;
      if (cat === 'analogies' && !an.length) return false;
      if (cat === 'vocab' && !vc.length) return false;
      if (cat === 'sheet' && !e.sheet?.trim()) return false;
      if (!words.length) return true;
      const vocabText = vc.map((v) => `${v.term} ${v.meaning}`).join(' ');
      const hay = `${e.stageName} ${e.lessonTitle} ${e.summary ?? ''} ${e.takeaways.join(' ')} ${pf.join(' ')} ${an.join(' ')} ${vocabText} ${e.note ?? ''} ${e.sheet ?? ''}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [entries, cat, words]);

  const formatKeysForDisplay = (raw: string) =>
    raw
      .split(/\s*\+\s*/)
      .map((tok) => formatShortcutKey(tok, mac))
      .join(' + ');

  const copyRef = (text: string, idx: number) => {
    try {
      void navigator.clipboard?.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1400);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="practice">
      <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn ghost sm" onClick={onBack}>
          ‹ {skill.title}
        </button>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn outline sm" onClick={onOpenCheatSheet}>
            <IconDoc size={14} /> {l('A4-Spickzettel', 'A4 Cheat Sheet', 'Fiche A4')}
          </button>
          <button type="button" className="btn outline sm" onClick={onExportCards}>
            <IconCards size={14} /> {l('Als Karteikarten übernehmen', 'Save as flashcards', 'Convertir en cartes')}
          </button>
        </div>
      </div>
      <section className="panel sk-handbook-panel">
        <div className="panel-head" style={{ gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2>{l('Gesamt-Spickzettel', 'Full Cheat Sheet', 'Mémo complet')} · {skill.title}</h2>
            <small className="muted">
              {entries.length + refs.length} {l('Einträge aus deinen freigeschalteten Lektionen & Stufen', 'entries from your unlocked lessons & stages', 'entrées débloquées')}
            </small>
          </div>
          <input
            type="search"
            className="input sm"
            style={{ maxWidth: 260 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={l('Spickzettel & Shortcuts suchen …', 'Search cheat sheet & shortcuts …', 'Rechercher …')}
            aria-label={l('Spickzettel durchsuchen', 'Search cheat sheet', 'Rechercher')}
          />
        </div>

        <div className="handbook-toolbar">
          <div className="handbook-filters" role="group" aria-label="Kategorien filtern">
            {(
              [
                ['all', 'Alle', entries.length],
                ['takeaways', 'Merksätze', counts.takeaways],
                ['pitfalls', 'Fallen', counts.pitfalls],
                ['analogies', 'Eselsbrücken', counts.analogies],
                ['vocab', 'Vokabeln', counts.vocab],
                ['sheet', 'Spickzettel', counts.sheet],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                className={`chip${cat === id ? ' on' : ''}`}
                aria-pressed={cat === id}
                disabled={id !== 'all' && count === 0}
                onClick={() => setCat(id)}
              >
                {label}
                {count > 0 ? <span className="handbook-chip-n">{count}</span> : null}
              </button>
            ))}
          </div>
          <div className="handbook-mask">
            <button
              type="button"
              className={`btn sm ${maskMode ? 'primary' : 'outline'}`}
              aria-pressed={maskMode}
              onClick={() => {
                setMaskMode((m) => !m);
                setRevealed(new Set());
              }}
              title="Verdeckt Merksätze, Erklärungen und Vokabel-Bedeutungen zum schnellen Selbstabfragen"
            >
              {maskMode ? <IconEyeOff size={14} /> : <IconEye size={14} />}
              Selbsttest-Blende
            </button>
            {maskMode && revealed.size > 0 && (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setRevealed(new Set())}
              >
                Alle verdecken
              </button>
            )}
          </div>
        </div>

        {refs.length > 0 && cat === 'all' && (
          <div className="sk-ref-section">
            <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0 }}>Shortcut- &amp; Befehls-Kompass</h3>
                <small className="muted">Kürzel, Menüpfade, Terminal-Befehle &amp; Bereiche aus deinen Lektionen</small>
              </div>
              <div className="row-gap" style={{ gap: 6, flexWrap: 'wrap' }}>
                {(
                  [
                    ['all', `Alle (${refs.length})`],
                    ['shortcut', `Shortcuts (${refs.filter((r) => r.kind === 'shortcut').length})`],
                    ['command', `Befehle (${refs.filter((r) => r.kind === 'command').length})`],
                    ['panel', `Oberfläche (${refs.filter((r) => r.kind === 'panel').length})`],
                  ] as const
                )
                  .filter(([, lbl]) => !lbl.endsWith('(0)'))
                  .map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      className={`btn sm ${refFilter === k ? 'primary' : 'ghost'}`}
                      onClick={() => setRefFilter(k)}
                    >
                      {lbl}
                    </button>
                  ))}
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => setMac((m) => !m)}
                  title="Tastaturlayout für Shortcuts umschalten"
                >
                  {mac ? 'macOS (⌘)' : 'Win/Linux (Strg)'}
                </button>
              </div>
            </div>
            {filteredRefs.length === 0 ? (
              <p className="muted small">Keine passenden Shortcuts oder Befehle gefunden.</p>
            ) : (
              <div className="sk-ref-grid">
                {filteredRefs.map((r, idx) => {
                  const rawVal = r.kind === 'shortcut' ? (mac && r.macValue ? r.macValue : r.value) : r.value;
                  const displayVal = r.kind === 'shortcut' ? formatKeysForDisplay(rawVal) : rawVal;
                  return (
                    <article key={`${r.kind}-${r.label}-${idx}`} className="sk-ref-card">
                      <div className="sk-ref-top">
                        <span className={`sk-ref-kind ${r.kind}`}>
                          {r.kind === 'shortcut' ? 'Shortcut' : r.kind === 'panel' ? 'Oberfläche' : 'Befehl'}
                        </span>
                        <button
                          type="button"
                          className="btn ghost sm sk-ref-copy"
                          onClick={() => copyRef(displayVal, idx)}
                          title="Kopieren"
                        >
                          {copiedIdx === idx ? 'Kopiert!' : 'Kopieren'}
                        </button>
                      </div>
                      <b className="sk-ref-label">{r.label}</b>
                      <code className="sk-ref-val">{displayVal}</code>
                      {r.note && <small className="muted">{r.note}</small>}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {filtered.length === 0 && (cat !== 'all' || filteredRefs.length === 0) ? (
          <p className="muted">{l('Keine passenden Einträge gefunden.', 'No matching entries found.', 'Aucun résultat.')}</p>
        ) : (
          <div className="sk-handbook-list">
            {filtered.map((e, idx) => {
              const entryKey = `${e.stageId}-${e.lessonId ?? 'sheet'}-${idx}`;
              const pitfalls = e.pitfalls ?? [];
              const analogies = e.analogies ?? [];
              const vocab = e.vocab ?? [];
              const showSummary = cat === 'all' && Boolean(e.summary);
              const showTakeaways = (cat === 'all' || cat === 'takeaways') && e.takeaways.length > 0;
              const showPitfalls = (cat === 'all' || cat === 'pitfalls') && pitfalls.length > 0;
              const showAnalogies = (cat === 'all' || cat === 'analogies') && analogies.length > 0;
              const showVocab = (cat === 'all' || cat === 'vocab') && vocab.length > 0;
              const showSheet = (cat === 'all' || cat === 'sheet') && Boolean(e.sheet);
              const showNote = cat === 'all' && Boolean(e.note);
              return (
                <article key={entryKey} className="sk-handbook-card">
                  <div className="sk-handbook-meta">
                    <small className="muted">{e.stageName}</small>
                    <b>{e.lessonTitle}</b>
                  </div>
                  {showSummary && e.summary && (
                    <div className="sk-handbook-summary">
                      <Markdown text={e.summary} />
                    </div>
                  )}
                  {showTakeaways && (
                    <ul className="sk-handbook-bullets">
                      {e.takeaways.map((tk, i) => (
                        <li key={i}>
                          {renderSpoiler(`${entryKey}-tk-${i}`, <CardContent text={tk} className="inline" />, {
                            inline: true,
                            hint: 'Merksatz aufdecken',
                          })}
                        </li>
                      ))}
                    </ul>
                  )}
                  {showPitfalls && (
                    <div className="handbook-pitfalls">
                      {pitfalls.map((pf, i) => (
                        <div key={i} className="handbook-pitfall">
                          <span className="handbook-box-tag">Typische Falle</span>
                          {renderSpoiler(`${entryKey}-pf-${i}`, <Markdown text={pf} />, {
                            hint: 'Falle aufdecken',
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                  {showAnalogies && (
                    <div className="handbook-analogies">
                      {analogies.map((an, i) => (
                        <div key={i} className="handbook-analogy">
                          <span className="handbook-box-tag">
                            <IconBulb size={12} /> Eselsbrücke
                          </span>
                          {renderSpoiler(`${entryKey}-an-${i}`, <Markdown text={an} />, {
                            hint: 'Eselsbrücke aufdecken',
                          })}
                        </div>
                      ))}
                    </div>
                  )}
                  {showVocab && (
                    <div className="handbook-vocab">
                      <span className="handbook-box-tag">Vokabeln &amp; Begriffe</span>
                      <dl className="handbook-vocab-list">
                        {vocab.map((v, i) => (
                          <div key={i} className="handbook-vocab-row">
                            <dt>
                              <CardContent text={v.term} className="inline" />
                            </dt>
                            <dd>
                              {renderSpoiler(`${entryKey}-vc-${i}`, <CardContent text={v.meaning} className="inline" />, {
                                inline: true,
                                hint: 'Bedeutung aufdecken',
                              })}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                  {showSheet && e.sheet && (
                    <div className="sk-handbook-sheet">
                      {renderSpoiler(`${entryKey}-sh`, <Markdown text={e.sheet} />, {
                        hint: 'Spickzettel aufdecken',
                      })}
                    </div>
                  )}
                  {showNote && e.note && (
                    <div className="small sk-handbook-note">
                      <b>{l('Eigene Notiz:', 'Your note:', 'Note :')}</b>{' '}
                      {renderSpoiler(`${entryKey}-nt`, <Markdown text={e.note} />, {
                        hint: 'Notiz aufdecken',
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
