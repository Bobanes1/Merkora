import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { GoalRing } from '../components/GoalRing';
import { HeroScene } from '../components/HeroScene';
import { DeckCoverOf } from '../components/DeckCover';
import { Plant } from '../components/Plant';
import { timeOfDay } from '../lib/look';
import { personalGreeting, normalizeExperienceMode } from '../lib/learnerProfile';
import { Link, useNavigate } from 'react-router-dom';
import { ExamDialog } from '../components/ExamDialog';
import { AQUA_ART } from '../components/Aquarium';
import { PortalMenu } from '../components/PortalMenu';
import {
  aquaStats,
  BANNER_CREATURES,
  MAX_BANNER_CREATURES,
  PIP_ACCESSORIES,
  progressOf,
  resolveBannerCreatures,
  unlockedAccessories,
  type AquaItem,
  type AquaStats,
} from '../lib/aquarium';
import { playUi } from '../lib/uiSound';
import {
  IconCalendar,
  IconCards,
  IconCheck,
  IconChevron,
  IconChecklist,
  IconDoc,
  IconFlame,
  IconGrid,
  IconHeadphones,
  IconMoon,
  IconPlanner,
  IconPlay,
  IconPlus,
  IconPopout,
  IconPractice,
  IconStar,
  IconTarget,
  IconTimer,
} from '../components/Icons';
import { nextLesson, skillProgress, skillStreak, skillToday } from '../lib/skills';
import { FoldPanel } from '../components/FoldPanel';
import { Mascot } from '../components/Mascot';
import { usePhone } from '../lib/phone';
import { pokeMove, type PokeMove } from '../lib/pipLines';
import { NoKeyHint } from '../components/NoKey';
import { buildExamAutopilot, countdownText, dailyPlan, examAt, examCards, examForecast, forecastText, readiness, upcomingExams } from '../lib/exams';
import { pathProgress, playerLevel, totalXp, xpToday } from '../lib/path';
import { holisticStreak } from '../lib/holisticStats';
import { studyMinutesForDay } from '../lib/studyTime';
import { masteryPercent } from '../lib/stats';
import { applyStreakProtection, deckUrl, dueCards, setPipCustomization, setSettings, spreadOverdueCards, toggleBannerCreature, useStore, type Deck } from '../lib/store';
import { notify } from '../lib/undo';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import type { SessionItem } from '../components/StudySession';
const StudySession = lazy(() => import('../components/StudySession').then((m) => ({ default: m.StudySession })));
import { dayKey } from '../lib/util';
import { shortName } from '../lib/deckNames';
import { WeekReview } from '../components/WeekReview';
import { HomeTodos } from '../components/HomeTodos';
import { buildDailyPlan, dailyStepLiveProgress, type DailyPlanBudget } from '../lib/dailyPlan';
import { useT } from '../lib/i18n';
import { useHomeworkDocs } from '../lib/useHomework';
import { PomodoroTool } from '../components/tools/PomodoroTool';
import { SoundsTool } from '../components/tools/SoundsTool';
import { CockpitLauncher } from '../components/CockpitLauncher';
import { HomeQuickLinksWidget } from '../components/QuickLinks';
import { HomeCustomizeModal } from '../components/HomeCustomizeModal';
import { resolveHomeLayout, type HomeWidgetId } from '../lib/homeLayout';
import { nextPlannerEvent } from '../lib/planner';
import { fmtMin } from '../lib/timetable';
import { pomodoro } from '../lib/pomodoro';
import { toolWindows, useToolWindows } from '../lib/toolWindows';
import { useCountUp } from '../lib/useCountUp';
import { emitBurst } from '../lib/sparks';

/** Streak, today's XP and level as one quiet line under the greeting (goals are set in the settings). */
function HeroStats({ serie }: { serie: number }) {
  const data = useStore((s) => s.data);
  const { l } = useT();
  const today = xpToday(data);
  const goal = data.game.dailyGoal;
  const lvl = playerLevel(totalXp(data));
  const freezes = Math.max(0, Math.min(2, data.game.streakFreezes ?? 1));
  const MAX_SHIELDS = 2;
  const shownSerie = useCountUp(serie, 380);
  const shownToday = useCountUp(Math.min(today, goal), 440);
  return (
    <p className="hero-stats">
      <span className={today > 0 ? 'lit' : ''} title={l('Tage in Folge gelernt', 'Days studied in a row', 'Jours consécutifs')}>
        <IconFlame size={14} /> {shownSerie} {serie === 1 ? l('Tag', 'day', 'jour') : l('Tage', 'days', 'jours')} {l('Serie', 'streak', 'série')}
      </span>
      <span
        className="streak-shields"
        role="img"
        aria-label={l(`${freezes} von ${MAX_SHIELDS} Serien-Schutz aktiv`, `${freezes} of ${MAX_SHIELDS} streak shields active`, `${freezes} sur ${MAX_SHIELDS} boucliers de série`)}
        title={l(`${freezes}/${MAX_SHIELDS} Serien-Schutz verfügbar (schützt deine Serie automatisch bei 1 Pausentag)`, `${freezes}/${MAX_SHIELDS} streak shields available`, `${freezes}/${MAX_SHIELDS} boucliers de série disponibles`)}
      >
        {Array.from({ length: MAX_SHIELDS }, (_, idx) => {
          const filled = idx < freezes;
          return (
            <svg
              key={idx}
              viewBox="0 0 24 24"
              width="16"
              height="16"
              className={`shield-slot ${filled ? 'is-filled' : 'is-empty'}`}
              aria-hidden="true"
            >
              <path d="M12 3l8 4v5c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V7l8-4z" />
            </svg>
          );
        })}
      </span>
      <span title={l('XP heute – Ziel ändern unter Einstellungen › Lernen', 'XP today – change goal in Settings › Learning', 'XP aujourd’hui')}>
        <IconTarget size={14} /> {shownToday} / {goal} {l('XP heute', 'XP today', 'XP auj.')}
        <i className="hero-stats-bar">
          <i style={{ width: `${Math.min(100, (today / Math.max(1, goal)) * 100)}%` }} />
        </i>
      </span>
      <span title={l(`${lvl.into} von ${lvl.need} XP bis Stufe ${lvl.level + 1}`, `${lvl.into} of ${lvl.need} XP to Level ${lvl.level + 1}`, `${lvl.into} / ${lvl.need} XP niv. ${lvl.level + 1}`)}>
        <IconStar size={14} /> {l('Stufe', 'Level', 'Niv.')} {lvl.level}
      </span>
    </p>
  );
}

function DeckRow({
  deck,
  dueCount,
  courseName,
  displayName,
  to,
}: {
  deck: Deck;
  dueCount: number;
  courseName?: string;
  displayName: string;
  to: string;
}) {
  const { l } = useT();
  const pct = masteryPercent(deck.cards);
  return (
    <Link to={to} className="deck-row">
      <DeckCoverOf deck={deck} size={40} />
      <span className="deck-info">
        <b title={deck.name}>{displayName}</b>
        <small>
          {courseName} · {deck.cards.length} {l('Karten', 'cards', 'cartes')}
        </small>
      </span>
      <span className="deck-progress">
        <span className="bar">
          <i style={{ width: `${pct}%` }} />
        </span>
        <small>{pct}%</small>
      </span>
      <Plant pct={pct} size={30} />
      {dueCount > 0 ? <span className="pill-count">{dueCount} {l('fällig', 'due', 'à revoir')}</span> : <span className="pill-ok">{l('erledigt', 'done', 'fait')}</span>}
    </Link>
  );
}

export default function Dashboard() {
  const data = useStore((s) => s.data);
  const { lang, t, l } = useT();
  const apiKey = useStore((s) => s.apiKey);
  const navigate = useNavigate();
  // phone: only the essentials (due decks, to-dos, next exam)
  const phone = usePhone();
  const toolWins = useToolWindows();
  const [exam, setExam] = useState(false);
  const [homeCustOpen, setHomeCustOpen] = useState(false);
  const [aquaMenuOpen, setAquaMenuOpen] = useState(false);
  const [pipPulse, setPipPulse] = useState(0);
  const [session, setSession] = useState<{
    title: string;
    items: SessionItem[];
    stepId?: string;
    nextStep?: { label: string; to: string };
  } | null>(null);
  const planBudget: DailyPlanBudget = data.settings.dailyPlanBudget ?? 30;
  const updatePlanBudget = (m: DailyPlanBudget) => setSettings({ dailyPlanBudget: m });
  const [catchupDismissed, setCatchupDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('merkora.catchupDismissed') === dayKey(Date.now());
    } catch {
      return false;
    }
  });
  const dismissCatchup = () => {
    setCatchupDismissed(true);
    try {
      sessionStorage.setItem('merkora.catchupDismissed', dayKey(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };
  const [doneSteps, setDoneSteps] = useState<Record<string, boolean>>(() => {
    try {
      const k = dayKey(Date.now());
      const raw = JSON.parse(localStorage.getItem('merkora.dailyDone') || 'null') as { date?: string; done?: Record<string, boolean> } | null;
      return raw?.date === k && raw.done ? raw.done : {};
    } catch {
      return {};
    }
  });
  const markStepDone = (id: string, value = true) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [id]: value };
      try {
        localStorage.setItem('merkora.dailyDone', JSON.stringify({ date: dayKey(Date.now()), done: next }));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };
  const { docs: hwDocs } = useHomeworkDocs();
  useEffect(() => {
    document.title = `${t('nav.start')} – Merkora`;
    const froze = applyStreakProtection();
    if (froze) notify(`Streak-Schutz hat deine Serie für gestern (${froze}) gerettet!`);
  }, [t]);
  // Pip on the banner reacts to taps with a short move, then he is calm again
  const [poke, setPoke] = useState<{ n: number; move: PokeMove; active: boolean } | null>(null);
  const pokeTimer = useRef<number>();
  useEffect(() => () => {
    clearTimeout(pokeTimer.current);
  }, []);

  const now = Date.now();
  const today = dayKey(now);
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const dueById = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of activeDecks) m.set(d.id, dueCards(d).length);
    return m;
  }, [activeDecks]);
  const due = useMemo(() => {
    let sum = 0;
    for (const n of dueById.values()) sum += n;
    return sum;
  }, [dueById]);
  const estDueMin = estimateStudyMinutes(due, data.reviews);
  const cardsToday = new Set(data.reviews.filter((r) => dayKey(r.at) === today).map((r) => r.cardId)).size;
  const minutesToday = studyMinutesForDay(data, today);
  const hour = new Date().getHours();
  const tod = timeOfDay(hour);
  const hello = personalGreeting(tod, lang, data.settings.displayName);
  const goalReached = xpToday(data) >= data.game.dailyGoal;
  const pipName = data.game.pipName?.trim() || 'Pip';
  const serie = holisticStreak(data, now);
  const exams = upcomingExams(data);
  const dueDecks = useMemo(
    () =>
      activeDecks
        .filter((d) => (dueById.get(d.id) ?? 0) > 0)
        .sort((a, b) => (dueById.get(b.id) ?? 0) - (dueById.get(a.id) ?? 0)),
    [activeDecks, dueById],
  );
  // to-dos of today (and overdue ones) for the line on the start page
  const todayKey = dayKey(Date.now());
  const todosToday = (data.todos ?? []).filter((t) => !t.doneAt && t.due && t.due <= todayKey);
  const cardGoal = data.settings.cardGoal ?? 50;
  const minuteGoal = data.settings.minuteGoal ?? 60;
  const skillsToday = (data.skills ?? []).reduce((sum, s) => sum + (s.activity?.[today] ?? 0), 0);
  const skillDailyGoal = data.settings.skillDailyGoal ?? 6;
  const pokePip = () => {
    const n = (poke?.n ?? -1) + 1;
    const move = pokeMove(n);
    clearTimeout(pokeTimer.current);
    setPoke({ n, move, active: true });
    pokeTimer.current = window.setTimeout(() => setPoke((p) => (p && p.n === n ? { ...p, active: false } : p)), move === 'flip' ? 1000 : 1700);
  };
  const restMood = goalReached ? 'cheer' : tod === 'night' ? 'idle' : serie > 0 ? 'happy' : 'wave';
  const pathDeck = activeDecks
    .filter((d) => d.cards.length)
    .map((d) => ({ deck: d, p: pathProgress(d) }))
    .sort((a, b) => Math.max(0, ...Object.values(b.deck.path ?? {}).map((r) => r.at)) - Math.max(0, ...Object.values(a.deck.path ?? {}).map((r) => r.at)))
    .find((x) => x.p.done < x.p.total);

  const dailyPlaylist = useMemo(() => buildDailyPlan(data, hwDocs, planBudget, now, lang), [data, hwDocs, planBudget, today, lang]);
  const experienceMode = normalizeExperienceMode(data.settings.experienceMode);
  const isPlayful = experienceMode === 'playful';
  const bannerAqua = useMemo(() => {
    if (!isPlayful) return null;
    const have = data.game.aquarium ?? {};
    const stats = aquaStats(data, now);
    const activeList = resolveBannerCreatures(have, data.game.bannerCreatures, MAX_BANNER_CREATURES);
    const activeIds = new Set(activeList.map((i) => i.id));
    const unlocked = BANNER_CREATURES.filter((i) => Boolean(have[i.id]));
    const locked = BANNER_CREATURES.filter((i) => !have[i.id]).sort((a, b) => {
      const diff = progressOf(b, stats) - progressOf(a, stats);
      if (Math.abs(diff) > 0.0001) return diff;
      return a.need - b.need;
    });
    const nextCreature: AquaItem | null = locked[0] ?? null;
    const nextProgress = nextCreature ? progressOf(nextCreature, stats) : 1;
    const unlockedAccs = unlockedAccessories(stats);
    const activeAcc = data.game.pipAccessory ?? 'none';
    return { stats, activeList, activeIds, unlocked, nextCreature, nextProgress, unlockedAccs, activeAcc };
  }, [isPlayful, data, today]);
  const formatCreatureLeft = (item: AquaItem, stats: AquaStats): string => {
    const left = Math.max(1, item.need - stats[item.stat]);
    switch (item.stat) {
      case 'cards':
        return left === 1 ? l('Noch 1 Karte', '1 more card', 'Encore 1 carte') : l(`Noch ${left} Karten`, `${left} more cards`, `Encore ${left} cartes`);
      case 'streak':
        return left === 1 ? l('Noch 1 Tag Serie', '1 more streak day', 'Encore 1 jour de série') : l(`Noch ${left} Tage Serie`, `${left} more streak days`, `Encore ${left} jours de série`);
      case 'minutes':
        return l(`Noch ${left} Min. Lernzeit`, `${left} more min study`, `Encore ${left} min d’étude`);
      case 'todosDone':
        return left === 1 ? l('Noch 1 To-do', '1 more to-do', 'Encore 1 tâche') : l(`Noch ${left} To-dos`, `${left} more to-dos`, `Encore ${left} tâches`);
      case 'decksMastered':
        return left === 1 ? l('Noch 1 Deck meistern', 'Master 1 more deck', 'Maîtriser 1 paquet') : l(`Noch ${left} Decks meistern`, `Master ${left} more decks`, `Maîtriser ${left} paquets`);
      case 'pathStars':
        return left === 1 ? l('Noch 1 Lernpfad-Stern', '1 more path star', 'Encore 1 étoile') : l(`Noch ${left} Lernpfad-Sterne`, `${left} more path stars`, `Encore ${left} étoiles`);
      case 'skillLessons':
        return left === 1 ? l('Noch 1 Skill-Lektion', '1 more skill lesson', 'Encore 1 leçon') : l(`Noch ${left} Skill-Lektionen`, `${left} more skill lessons`, `Encore ${left} leçons`);
      case 'mockPassed':
        return l('Noch 1 Probeprüfung', 'Pass 1 mock exam', '1 examen blanc');
      case 'skillsCompleted':
        return l('Noch 1 Skill abschließen', 'Complete 1 skill', 'Terminer 1 compétence');
      default:
        return item.how;
    }
  };
  const stepLiveMap = useMemo(() => {
    const m = new Map<string, ReturnType<typeof dailyStepLiveProgress>>();
    for (const step of dailyPlaylist.steps) {
      m.set(step.id, dailyStepLiveProgress(step, data, today, now, hwDocs, lang));
    }
    return m;
  }, [dailyPlaylist.steps, data, today, hwDocs, lang]);
  const isStepDone = (id: string): boolean => {
    if (Object.prototype.hasOwnProperty.call(doneSteps, id)) return !!doneSteps[id];
    return !!stepLiveMap.get(id)?.done;
  };
  const plannedSkillIds = useMemo(
    () => new Set(dailyPlaylist.steps.filter((s) => s.kind === 'skill').map((s) => s.skillId)),
    [dailyPlaylist],
  );
  // Prefer an active skill not already featured inside today's Daily Plan so tiles don't duplicate it
  const tileSkill = [...(data.skills ?? [])]
    .filter((s) => s.status === 'active' && !plannedSkillIds.has(s.id))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const skillNext = tileSkill ? { skill: tileSkill, lesson: nextLesson(tileSkill)?.lesson.title, prog: skillProgress(tileSkill) } : null;
  const homeLayout = resolveHomeLayout(data.settings);

  if (session) {
    return (
      <div className="page">
        <Suspense
          fallback={
            <div className="page page-skel" aria-busy="true" aria-label="Lernsitzung wird geladen">
              <div className="skel-bar lg" />
              <div className="skel-bar md" />
            </div>
          }
        >
          <StudySession
            title={session.title}
            items={session.items}
            nextStep={session.nextStep}
            onFinish={() => {
              if (session.stepId) markStepDone(session.stepId, true);
            }}
            onExit={() => setSession(null)}
          />
        </Suspense>
      </div>
    );
  }

  const nextFollowStep = dailyPlaylist.steps.find((s) => s.kind !== 'cards' && !isStepDone(s.id));
  const nextFollowArg =
    nextFollowStep && nextFollowStep.kind !== 'cards'
      ? { label: `${l('Weiter', 'Next', 'Suivant')}: ${nextFollowStep.title}`, to: nextFollowStep.to }
      : undefined;
  const donePlanCount = dailyPlaylist.steps.filter((s) => isStepDone(s.id)).length;
  const planProgressPct = dailyPlaylist.steps.length
    ? Math.round(
        (dailyPlaylist.steps.reduce((acc, step) => {
          if (isStepDone(step.id)) return acc + 1;
          const live = stepLiveMap.get(step.id);
          if (live && live.doneCount && live.totalCount && live.totalCount > 0) {
            return acc + Math.min(0.95, live.doneCount / live.totalCount);
          }
          return acc;
        }, 0) /
          dailyPlaylist.steps.length) *
          100,
      )
    : 0;
  const startDailyRound = () => {
    const first = dailyPlaylist.steps.find((s) => !isStepDone(s.id)) ?? dailyPlaylist.steps[0];
    if (!first) return;
    if (first.kind === 'cards') {
      setSession({
        title: `${l('Tagesrunde', 'Daily Round', 'Session du jour')} (${planBudget} ${l('Min.', 'min', 'min')})`,
        items: first.cards,
        stepId: first.id,
        nextStep: nextFollowArg,
      });
    } else {
      navigate(first.to);
    }
  };

  return (
    <div className="home">
      <div className="home-main">
        <section className={`hero-banner tod-${tod}`}>
          <HeroScene tod={tod} />
          {isPlayful && bannerAqua && (
            <div className="hero-aqua-ctrl">
              <button
                type="button"
                className={`hero-aqua-btn${aquaMenuOpen ? ' on' : ''}`}
                aria-expanded={aquaMenuOpen}
                aria-haspopup="dialog"
                aria-label={l(
                  `Pip & Meerestiere anpassen (${bannerAqua.activeIds.size}/${MAX_BANNER_CREATURES} aktiv)`,
                  `Customize Pip & Sea Creatures (${bannerAqua.activeIds.size}/${MAX_BANNER_CREATURES} active)`,
                  `Personnaliser Pip et animaux marins (${bannerAqua.activeIds.size}/${MAX_BANNER_CREATURES})`,
                )}
                title={l('Pip & Meerestiere direkt im Banner anpassen', 'Customize Pip & sea creatures live in banner', 'Personnaliser Pip & animaux marins')}
                onClick={() => setAquaMenuOpen((v) => !v)}
              >
                <span aria-hidden="true">🐠</span>
                <span>{bannerAqua.activeIds.size}/{MAX_BANNER_CREATURES}</span>
              </button>
              {aquaMenuOpen && (
                <PortalMenu
                  className="hero-aqua-pop"
                  role="dialog"
                  ariaLabel={l('Pip & Meerestiere', 'Pip & Sea Creatures', 'Pip & Animaux marins')}
                  align="left"
                  onClose={() => setAquaMenuOpen(false)}
                >
                  <div className="hero-aqua-head">
                    <b>{l('Meerestiere im Banner', 'Banner Sea Creatures', 'Animaux dans la bannière')}</b>
                    <span className="pill">{bannerAqua.activeIds.size}/{MAX_BANNER_CREATURES}</span>
                  </div>
                  {bannerAqua.unlocked.length > 0 ? (
                    <div className="hero-aqua-grid">
                      {bannerAqua.unlocked.map((item) => {
                        const isActive = bannerAqua.activeIds.has(item.id);
                        const limited = !isActive && bannerAqua.activeIds.size >= MAX_BANNER_CREATURES;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`hero-aqua-item${isActive ? ' on' : ''}`}
                            aria-pressed={isActive}
                            disabled={limited}
                            title={
                              limited
                                ? l(`Max. ${MAX_BANNER_CREATURES} aktiv – deaktiviere erst ein Tier.`, `Max ${MAX_BANNER_CREATURES} active – disable one first.`, `Max. ${MAX_BANNER_CREATURES} actifs.`)
                                : item.name
                            }
                            onClick={() => {
                              const res = toggleBannerCreature(item.id, MAX_BANNER_CREATURES);
                              if (!res.limited) playUi('tick');
                            }}
                          >
                            <svg viewBox="0 0 60 40" className="hero-aqua-svg" aria-hidden="true">
                              {AQUA_ART[item.id]}
                            </svg>
                            <span>{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="muted small" style={{ margin: '4px 0' }}>
                      {l('Lerne deine erste Karte, um dein erstes Meerestier freizuschalten!', 'Study your first card to unlock your first sea creature!', 'Révisez votre première carte pour débloquer un animal marin !')}
                    </p>
                  )}

                  <div className="hero-aqua-sec">
                    <span className="hero-aqua-label">{l(`${pipName}-Accessoire`, `${pipName} accessory`, `Accessoire de ${pipName}`)}</span>
                    <div className="chips">
                      {PIP_ACCESSORIES.map((acc) => {
                        const ok = bannerAqua.unlockedAccs.includes(acc.id);
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            disabled={!ok}
                            className={`chip sm${bannerAqua.activeAcc === acc.id ? ' on' : ''}`}
                            title={ok ? acc.how : l(`Gesperrt: ${acc.how}`, `Locked: ${acc.how}`, `Verrouillé : ${acc.how}`)}
                            onClick={() => {
                              setPipCustomization({ pipAccessory: acc.id });
                              setPipPulse((p) => p + 1);
                              playUi('tick');
                            }}
                          >
                            {acc.label}
                            {!ok && ' 🔒'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {bannerAqua.nextCreature && (
                    <div className="hero-aqua-teaser">
                      <svg viewBox="0 0 60 40" className="hero-aqua-svg locked" aria-hidden="true">
                        {AQUA_ART[bannerAqua.nextCreature.id]}
                      </svg>
                      <div className="grow min0">
                        <div className="hero-aqua-teaser-title">
                          <b>{l('Nächstes Tier:', 'Next creature:', 'Prochain animal :')}</b>{' '}
                          <span>
                            {formatCreatureLeft(bannerAqua.nextCreature, bannerAqua.stats)} → {bannerAqua.nextCreature.name}
                          </span>
                        </div>
                        <span className="bar mini" aria-hidden="true">
                          <i style={{ width: `${Math.round(bannerAqua.nextProgress * 100)}%` }} />
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="hero-aqua-foot">
                    <Link to="/stats#meerestiere" className="small-link" onClick={() => setAquaMenuOpen(false)}>
                      {l(`Alle ${BANNER_CREATURES.length} Meerestiere ansehen →`, `View all ${BANNER_CREATURES.length} creatures →`, `Voir les ${BANNER_CREATURES.length} animaux →`)}
                    </Link>
                  </div>
                </PortalMenu>
              )}
            </div>
          )}
          <button type="button" className={`hero-pip ${poke?.active && poke.move === 'flip' ? 'poke-flip' : ''}`} aria-label={pipName} title={l(`${pipName} anstupsen`, `Nudge ${pipName}`, `Toucher ${pipName}`)} onClick={pokePip}>
            <Mascot
              who="pip"
              mood={poke?.active ? (poke.move === 'flip' ? 'happy' : poke.move) : restMood}
              pulse={poke ? `${poke.n}${poke.active ? 'a' : 'r'}-${pipPulse}` : pipPulse || undefined}
              size={104}
              className="hero-mascot"
            />
          </button>
          <div>
            <h1>{hello}</h1>
            <p>
              {goalReached
                ? l(`Tagesziel geschafft – ${pipName} ist stolz auf dich!`, `Daily goal reached – ${pipName} is proud of you!`, `Objectif du jour atteint – ${pipName} est fier de vous !`)
                : due > 0
                  ? l(
                      `Heute ${due === 1 ? 'ist 1 Karte' : `sind ${due} Karten`} fällig${estDueMin ? ` (${formatEstMinutes(estDueMin)})` : ''}. Bereit, wenn du es bist.`,
                      `${due === 1 ? '1 card is' : `${due} cards are`} due today${estDueMin ? ` (≈ ${estDueMin} min)` : ''}. Ready when you are.`,
                      `${due === 1 ? '1 carte est due' : `${due} cartes sont dues`} aujourd’hui${estDueMin ? ` (≈ ${estDueMin} min)` : ''}. Prêt quand vous l’êtes.`,
                    )
                  : l('Alles wiederholt. Bereit, wenn du es bist.', 'All caught up. Ready when you are.', 'Tout est révisé. Prêt quand vous l’êtes.')}
            </p>
            <HeroStats serie={serie} />
            <div className="hero-cta-row">
              {dailyPlaylist.steps.length > 0 && due > 0 ? (
                <button type="button" className="btn primary sm btn-glint" onClick={startDailyRound}>
                  <IconPlay size={13} /> {l(`Jetzt lernen · ${planBudget} Min.`, `Study now · ${planBudget} min`, `Étudier · ${planBudget} min`)}
                </button>
              ) : due > 0 ? (
                <button
                  type="button"
                  className="btn primary sm btn-glint"
                  onClick={() => {
                    const items: SessionItem[] = [];
                    for (const d of dueDecks) {
                      for (const c of dueCards(d)) items.push({ deckId: d.id, cardId: c.id });
                    }
                    if (items.length) {
                      setSession({
                        title: `${l('Tagesrunde', 'Daily Round', 'Session du jour')} (${planBudget} ${l('Min.', 'min', 'min')})`,
                        items,
                      });
                    }
                  }}
                >
                  <IconPlay size={13} /> {l(`Jetzt lernen · ${planBudget} Min.`, `Study now · ${planBudget} min`, `Étudier · ${planBudget} min`)}
                </button>
              ) : skillNext ? (
                <Link to={`/skills/${skillNext.skill.id}`} className="btn outline sm">
                  <IconPractice size={13} /> {l(`Weiter üben: ${skillNext.skill.title}`, `Practice: ${skillNext.skill.title}`, `Continuer : ${skillNext.skill.title}`)}
                </Link>
              ) : dailyPlaylist.steps.length > 0 ? (
                <button type="button" className="btn outline sm" onClick={startDailyRound}>
                  <IconPlay size={13} /> {l('Tagesrunde starten', 'Start daily round', 'Démarrer la session')}
                </button>
              ) : (
                <Link to="/library" className="btn outline sm">
                  <IconCards size={13} /> {l('Alle Karten erledigt · Bibliothek', 'All caught up · Library', 'Tout est fait · Bibliothèque')}
                </Link>
              )}
            </div>
          </div>
          <button type="button" className="hero-ring" title={l('Statistik ansehen', 'View statistics', 'Voir les statistiques')} aria-label={l('Statistik ansehen', 'View statistics', 'Voir les statistiques')} onClick={() => navigate('/stats')}>
            <GoalRing cards={cardsToday} cardGoal={cardGoal} minutes={minutesToday} minuteGoal={minuteGoal} skills={skillsToday} skillGoal={skillDailyGoal} hero />
          </button>
        </section>

        {!apiKey && data.settings.provider !== 'custom' && data.settings.provider !== 'local' && !data.settings.noKeyHintClosed && <NoKeyHint />}

        <div className="home-customize-bar">
          <button
            type="button"
            className="home-customize-btn"
            onClick={() => setHomeCustOpen(true)}
          >
            <IconGrid size={13} /> {l('Startseite anpassen', 'Customize Home', 'Personnaliser l’accueil')}
          </button>
        </div>

        <div className="home-panel">
            {(() => {
              const hidden = homeLayout.hidden;
              const isVisible = (id: HomeWidgetId) => !hidden.has(id);
              const showCatchupInDailyPlan = isVisible('dailyPlan') && dailyPlaylist.steps.length > 0;
              const catchupStrip =
                due >= 60 && !catchupDismissed ? (
                  <div className="daily-catchup-bar" role="region" aria-label={l('Aufhol-Plan', 'Catch-up plan', 'Plan de rattrapage')}>
                    <span className="daily-catchup-text">
                      {l(
                        `Rückstand (${due} fällig) – entspannt aufteilen:`,
                        `Backlog (${due} due) – spread gently:`,
                        `Retard (${due} dues) – répartir en douceur :`,
                      )}
                    </span>
                    <div className="daily-catchup-actions">
                      {([5, 7, 14] as const).map((days) => {
                        const perDay = Math.ceil(due / days);
                        return (
                          <button
                            key={days}
                            type="button"
                            className="daily-catchup-chip"
                            title={`~${perDay}/${l('Tag', 'day', 'jour')}`}
                            onClick={() => {
                              const moved = spreadOverdueCards(days);
                              notify(
                                l(
                                  `${moved} Karten entspannt auf ${days} Tage verteilt!`,
                                  `Spread ${moved} cards over ${days} days!`,
                                  `${moved} cartes réparties sur ${days} jours !`,
                                ),
                              );
                            }}
                          >
                            {days === 5
                              ? l(`5 Tage (~${perDay}/T.)`, `5 days (~${perDay}/d)`, `5 jours (~${perDay}/j)`)
                              : `${days} ${l('Tage', 'days', 'jours')}`}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        className="daily-catchup-close"
                        aria-label={l('Hinweis ausblenden', 'Dismiss notice', 'Masquer l’avis')}
                        title={l('Hinweis ausblenden', 'Dismiss notice', 'Masquer l’avis')}
                        onClick={dismissCatchup}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ) : null;

              const renderStandaloneWidget = (id: 'pomodoro' | 'todos') =>
                id === 'pomodoro' ? (
                  <section key="pomodoro" className="home-widget" data-mode="pomodoro">
                    <div className="home-widget-head">
                      <div className="home-widget-title">
                        <span className="home-widget-ico" aria-hidden="true">
                          <IconTimer size={15} />
                        </span>
                        <h2>{t('dash.focus')}</h2>
                      </div>
                      <div className="home-widget-acts">
                        <Link
                          to="/tools?tab=focus"
                          className="icon-btn sm"
                          aria-label={l('Deep-Focus-Raum öffnen', 'Open Deep Focus Room', 'Ouvrir Deep Focus')}
                          title={l('Deep-Focus-Raum öffnen', 'Open Deep Focus Room', 'Ouvrir Deep Focus')}
                        >
                          <IconMoon size={14} />
                        </Link>
                        <button
                          type="button"
                          className={`icon-btn sm${toolWins.pomodoro.open ? ' on' : ''}`}
                          aria-label={l('Pomodoro-Timer als Popup öffnen', 'Open Pomodoro timer as popup', 'Ouvrir le minuteur en fenêtre')}
                          title={l('Pomodoro-Timer als Popup öffnen', 'Open Pomodoro timer as popup', 'Ouvrir le minuteur en fenêtre')}
                          onClick={() => toolWindows.toggle('pomodoro')}
                        >
                          <IconPopout size={14} />
                        </button>
                        <Link to="/tools?tab=pomodoro" className="small-link">
                          {l('Großer Timer', 'Full Timer', 'Grand minuteur')} <IconChevron size={12} />
                        </Link>
                      </div>
                    </div>
                    <PomodoroTool home />
                  </section>
                ) : (
                  <section key="todos" className="home-widget">
                    <div className="home-widget-head">
                      <div className="home-widget-title">
                        <span className="home-widget-ico nav-c5" aria-hidden="true">
                          <IconChecklist size={15} />
                        </span>
                        <h2>{t('dash.todos')}</h2>
                      </div>
                      <div className="home-widget-acts">
                        <button
                          type="button"
                          className={`icon-btn sm${toolWins.todos.open ? ' on' : ''}`}
                          aria-label={l('To-dos als Popup öffnen', 'Open To-dos as popup', 'Ouvrir les tâches en fenêtre')}
                          title={l('To-dos als Popup öffnen', 'Open To-dos as popup', 'Ouvrir les tâches en fenêtre')}
                          onClick={() => toolWindows.toggle('todos')}
                        >
                          <IconPopout size={14} />
                        </button>
                        <Link to="/planner?tab=todos&view=all" className="small-link">
                          {l('Alle To-dos', 'All to-dos', 'Toutes les tâches')} <IconChevron size={12} />
                        </Link>
                      </div>
                    </div>
                    <HomeTodos />
                  </section>
                );

              const nodes: React.ReactNode[] = [];
              const baseOrder = homeLayout.order;
              // On phone, prioritize dueDecks at the very top so learners see due decks immediately
              const order = phone && baseOrder.includes('dueDecks')
                ? (['dueDecks', ...baseOrder.filter((x) => x !== 'dueDecks')] as HomeWidgetId[])
                : baseOrder;
              for (let i = 0; i < order.length; i++) {
                const id = order[i];
                if (!isVisible(id)) continue;

                if (id === 'dueDecks') {
                  if (dueDecks.length > 0) {
                    nodes.push(
                      <FoldPanel
                        key="dueDecks"
                        className="home-due"
                        title={l('Heute fällig', 'Due today', 'Dû aujourd’hui')}
                        summary={`${dueDecks.length} ${dueDecks.length === 1 ? 'Deck' : 'Decks'} · ${due} ${l('Karten', 'cards', 'cartes')}`}
                        collapsed={!!data.settings.homeDueCollapsed}
                        onToggle={() => setSettings({ homeDueCollapsed: !data.settings.homeDueCollapsed })}
                      >
                        {!showCatchupInDailyPlan && catchupStrip}
                        <div className="deck-list">
                          {dueDecks.slice(0, 6).map((d) => {
                            const n = dueById.get(d.id) ?? 0;
                            const c = data.courses.find((x) => x.id === d.courseId);
                            const displayName = shortName(d, data.decks.filter((x) => x.courseId === d.courseId));
                            const to = phone ? deckUrl(data, d) : deckUrl(data, d, n ? 'learn' : 'cards');
                            return <DeckRow key={d.id} deck={d} dueCount={n} courseName={c?.name} displayName={displayName} to={to} />;
                          })}
                        </div>
                      </FoldPanel>,
                    );
                  }
                  continue;
                }
                if (id === 'weekReview') {
                  if (!phone) nodes.push(<WeekReview key="weekReview" />);
                  continue;
                }
                if (id === 'cockpit') {
                  nodes.push(<CockpitLauncher key="cockpit" />);
                  continue;
                }
                if (id === 'dailyPlan') {
                  if (dailyPlaylist.steps.length > 0) {
                    nodes.push(
                      <section key="dailyPlan" className="daily-plan-card" aria-label={t('dash.dailyPlan')}>
                        <div className="daily-plan-head">
                          <div>
                            <b>{t('dash.dailyPlan')}</b>
                            <small className="muted">
                              {' '}
                              · ~{dailyPlaylist.totalMinutes} {l('Min.', 'min', 'min')}
                              {dailyPlaylist.shortfall ? ` (${l('alles Offene eingeplant', 'all open items planned', 'tout ce qui est ouvert')})` : ''} · {donePlanCount}/{dailyPlaylist.steps.length} {l('erledigt', 'done', 'fait')}
                            </small>
                          </div>
                          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                            <div className="seg compact" role="radiogroup" aria-label={l('Zeitbudget', 'Time budget', 'Budget temps')}>
                              {([15, 30, 45] as const).map((m) => (
                                <button key={m} type="button" role="radio" aria-checked={planBudget === m} className={planBudget === m ? 'on' : ''} onClick={() => updatePlanBudget(m)}>
                                  {m} {l('Min.', 'min', 'min')}
                                </button>
                              ))}
                            </div>
                            <button type="button" className="btn primary sm btn-glint" onClick={startDailyRound}>
                              <IconPlay size={12} /> {donePlanCount === dailyPlaylist.steps.length ? l('Nochmal starten', 'Restart', 'Recommencer') : l('Tagesrunde starten', 'Start daily round', 'Démarrer la session')}
                            </button>
                          </div>
                        </div>
                        <div className="daily-plan-progress" aria-hidden="true">
                          <i style={{ width: `${planProgressPct}%` }} />
                        </div>
                        {catchupStrip}
                        <div className="daily-plan-steps">
                          {dailyPlaylist.steps.map((step) => {
                            const live = stepLiveMap.get(step.id);
                            const isDone = isStepDone(step.id);
                            const hasPartial = !isDone && !!live?.label;
                            const stepIcon =
                              step.kind === 'cards' ? (
                                <IconCards size={15} />
                              ) : step.kind === 'skill' ? (
                                <IconPractice size={15} />
                              ) : step.kind === 'homework' ? (
                                <IconDoc size={15} />
                              ) : (
                                <IconPlanner size={15} />
                              );
                            return (
                              <div key={step.id} className={`daily-plan-step kind-${step.kind}${isDone ? ' is-done' : ''}${hasPartial ? ' is-partial' : ''}`}>
                                <button
                                  type="button"
                                  className={`daily-step-check${isDone ? ' checked' : ''}`}
                                  aria-label={isDone ? `${step.title} als offen markieren` : `${step.title} abhaken`}
                                  onClick={(e) => {
                                    if (!isDone && donePlanCount + 1 === dailyPlaylist.steps.length) {
                                      emitBurst(e, 'sparks');
                                    }
                                    markStepDone(step.id, !isDone);
                                  }}
                                >
                                  {isDone ? <IconCheck size={13} /> : null}
                                </button>
                                <span className="daily-plan-ico" aria-hidden="true">
                                  {stepIcon}
                                </span>
                                <div className="grow min0">
                                  <b>{step.title}</b>
                                  <small className="muted">
                                    {step.subtitle} · ~{step.estMinutes} {l('Min.', 'min', 'min')}
                                    {live?.label && (
                                      <>
                                        {' · '}
                                        <span className={isDone ? 'daily-step-live done' : 'daily-step-live'}>{live.label}</span>
                                      </>
                                    )}
                                  </small>
                                </div>
                                {step.kind === 'cards' ? (
                                  <button
                                    type="button"
                                    className="btn outline sm"
                                    onClick={() =>
                                      setSession({
                                        title: `${t('dash.dailyPlan')} (${planBudget} ${l('Min.', 'min', 'min')})`,
                                        items: step.cards,
                                        stepId: step.id,
                                        nextStep: nextFollowArg,
                                      })
                                    }
                                  >
                                    <IconPlay size={12} /> {hasPartial ? l('Fortsetzen', 'Continue', 'Continuer') : t('act.start')}
                                  </button>
                                ) : (
                                  <Link to={step.to} className="btn outline sm">
                                    <IconPlay size={12} /> {hasPartial ? l('Fortsetzen', 'Continue', 'Continuer') : t('act.open')}
                                  </Link>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </section>,
                    );
                  }
                  continue;
                }
                if (id === 'tiles') {
                  nodes.push(
                    <div key="tiles" className="home-tiles">
                      {pathDeck && (
                        <Link to={deckUrl(data, pathDeck.deck, 'path') + '&play=1'} className="home-tile t-path" title={`Lernpfad: ${pathDeck.deck.name}`}>
                          <span className="home-tile-icon">
                            <IconStar size={18} />
                          </span>
                          <b>{t('dash.path')}</b>
                          <span className="home-tile-text">{pathDeck.deck.name}</span>
                          <small>
                            {pathDeck.p.done}/{pathDeck.p.total} {l('Stationen', 'stations', 'étapes')} · {pathDeck.p.stars} ★
                          </small>
                        </Link>
                      )}
                      {phone && isVisible('todos') && (
                        <Link to="/planner?tab=todos" className="home-tile t-todo">
                          <span className="home-tile-icon">
                            <IconChecklist size={18} />
                          </span>
                          <b>{t('dash.todos')}</b>
                          <span className="home-tile-text">{todosToday.length ? todosToday.slice(0, 2).map((td) => td.text).join(' · ') : l('Nichts fällig', 'Nothing due', 'Rien de dû')}</span>
                          <small>{todosToday.length ? l(`${todosToday.length} für heute`, `${todosToday.length} due today`, `${todosToday.length} aujourd’hui`) : l('Nächste Schritte planen', 'Plan next steps', 'Planifier')}</small>
                        </Link>
                      )}
                      {skillNext && (
                        <Link to={`/skills/${skillNext.skill.id}`} className="home-tile t-skill" title={skillNext.lesson ? `${l('Lektion:', 'Lesson:', 'Leçon :')} ${skillNext.lesson}` : l('Stufentest wartet', 'Ready', 'Prêt')}>
                          <span className="home-tile-icon">
                            <IconPractice size={18} />
                          </span>
                          <b>{t('dash.continue')}</b>
                          <span className="home-tile-text">{skillNext.skill.title}</span>
                          <span className="bar mini" aria-hidden="true" style={{ width: '100%', margin: '2px 0' }}>
                            <i style={{ width: `${Math.round(skillNext.prog.share * 100)}%` }} />
                          </span>
                          <small>
                            {skillNext.prog.done}/{skillNext.prog.total} {l('Lektionen', 'lessons', 'leçons')} · {l('heute', 'today', 'auj.')} {skillToday(skillNext.skill).done}/{skillToday(skillNext.skill).goal}
                            {skillStreak(skillNext.skill) > 0 && ` · ${l('Serie', 'Streak', 'Série')} ${skillStreak(skillNext.skill)}`}
                          </small>
                        </Link>
                      )}
                      {exams[0] ? (
                        (() => {
                          const e = exams[0];
                          const r = readiness(data, e);
                          const p = dailyPlan(data, e);
                          const ap = buildExamAutopilot(data, e, now);
                          const f = examForecast(examCards(data, e), data.reviews, examAt(e));
                          const hasScope = r.total > 0 || ap.skillLessonsTotal > 0;
                          return (
                            <Link to="/planner?tab=calendar" className="home-tile t-exam" title={r.total && (f.kind === 'ok' || f.kind === 'late') ? forecastText(f) : e.title}>
                              <span className="home-tile-icon">
                                <IconCalendar size={18} />
                              </span>
                              <b>{t('dash.exam')} · {countdownText(e)}</b>
                              <span className="home-tile-text">{e.title}</span>
                              <small>
                                {hasScope && <i className={`tile-dot ${ap.status}`} />}
                                {hasScope ? (
                                  <>
                                    {ap.statusLabel}
                                    {p.left > 0 ? ` · ${p.left} ${l('Karten', 'cards', 'cartes')}` : r.total > 0 ? ` · ${l('Karten erledigt', 'Cards done', 'Cartes faites')}` : ''}
                                    {ap.skillLessonsOpen > 0 ? ` · ${ap.skillLessonsPerDay} ${l('Skill/Tag', 'Skill/day', 'Comp./jour')}` : ''}
                                  </>
                                ) : (
                                  l('keine Decks oder Skills', 'no decks or skills', 'aucun paquet ni skill')
                                )}
                                {exams.length > 1 ? ` · +${exams.length - 1}` : ''}
                              </small>
                            </Link>
                          );
                        })()
                      ) : (
                        <button type="button" className="home-tile t-exam" onClick={() => setExam(true)}>
                          <span className="home-tile-icon">
                            <IconPlus size={18} />
                          </span>
                          <b>{t('dash.exam')}</b>
                          <span className="home-tile-text">{l('Prüfung eintragen', 'Add exam', 'Ajouter un examen')}</span>
                          <small>{l('Merkora plant bis zum Termin', 'Merkora plans up to exam day', 'Planification jusqu’à l’examen')}</small>
                        </button>
                      )}
                    </div>,
                  );
                  continue;
                }
                if ((id === 'pomodoro' || id === 'todos') && !phone) {
                  const otherId: HomeWidgetId = id === 'pomodoro' ? 'todos' : 'pomodoro';
                  if (order[i + 1] === otherId && isVisible(otherId)) {
                    nodes.push(
                      <div key="home-widgets-pair" className="home-widgets">
                        {renderStandaloneWidget(id)}
                        {renderStandaloneWidget(otherId)}
                      </div>,
                    );
                    i++;
                  } else {
                    nodes.push(
                      <div key={`home-widget-${id}`} className="home-widgets">
                        {renderStandaloneWidget(id)}
                      </div>,
                    );
                  }
                  continue;
                }
                if (id === 'weekPlan') {
                  const nextEv = nextPlannerEvent(data, now);
                  nodes.push(
                    <section key="weekPlan" className="home-widget home-weekplan">
                      <div className="home-widget-head">
                        <div className="home-widget-title">
                          <span className="home-widget-ico" aria-hidden="true">
                            <IconPlanner size={15} />
                          </span>
                          <h2>{l('Nächster Termin & Lernblock', 'Next Slot & Study Block', 'Prochain créneau')}</h2>
                        </div>
                        <div className="home-widget-acts">
                          <Link to="/planner?tab=calendar" className="small-link">
                            {l('Kalender öffnen', 'Open Calendar', 'Ouvrir le calendrier')} <IconChevron size={12} />
                          </Link>
                        </div>
                      </div>
                      {nextEv ? (
                        <div className="home-weekplan-body">
                          <div className="grow">
                            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                              <span className={`pill${nextEv.activeNow ? ' on' : ''}`}>
                                {nextEv.activeNow
                                  ? l('Läuft gerade', 'In progress', 'En cours')
                                  : nextEv.dateYmd === today
                                    ? l('Heute', 'Today', 'Aujourd’hui')
                                    : nextEv.dateYmd}
                              </span>
                              <span className="small muted">{nextEv.subtitle}</span>
                            </div>
                            <b className="home-weekplan-title">{nextEv.title}</b>
                          </div>
                          {nextEv.kind === 'block' && nextEv.block && (() => {
                            const blk = nextEv.block!;
                            const dur = Math.max(15, blk.endMin - blk.startMin);
                            return (
                              <button
                                type="button"
                                className="btn primary sm"
                                onClick={() => {
                                  pomodoro.setActiveTodo(blk.todoId ?? null);
                                  pomodoro.startDuration(dur, blk.title);
                                  if (blk.deckId) {
                                    const dk = data.decks.find((x) => x.id === blk.deckId);
                                    if (dk) {
                                      navigate(deckUrl(data, dk, 'learn'));
                                      return;
                                    }
                                  }
                                  if (blk.skillId) {
                                    navigate(`/skills/${blk.skillId}`);
                                    return;
                                  }
                                  if (blk.homeworkId) {
                                    navigate(`/homework?doc=${encodeURIComponent(blk.homeworkId)}`);
                                    return;
                                  }
                                  if (blk.examId) {
                                    navigate(`/planner?tab=calendar&practiceExam=${encodeURIComponent(blk.examId)}`);
                                    return;
                                  }
                                  if (blk.courseId) {
                                    const c = data.courses.find((x) => x.id === blk.courseId);
                                    const w = c && data.workspaces.find((x) => x.id === c.workspaceId);
                                    if (c && w) {
                                      navigate(`/library/${w.slug}/${c.slug}`);
                                      return;
                                    }
                                  }
                                  navigate('/planner?tab=calendar');
                                }}
                              >
                                <IconPlay size={13} /> {l(`Starten · ${dur} Min.`, `Start · ${dur} min`, `Démarrer · ${dur} min`)}
                              </button>
                            );
                          })()}
                          {nextEv.kind === 'timetable' && (
                            <span className="pill">
                              {fmtMin(nextEv.startMin)}–{fmtMin(nextEv.endMin)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="home-weekplan-empty">
                          <span className="small muted">
                            {l(
                              'Noch kein Termin oder Lernblock für heute/morgen geplant.',
                              'No event or study block scheduled yet.',
                              'Aucun créneau planifié pour aujourd’hui/demain.',
                            )}
                          </span>
                          <Link to="/planner?tab=calendar" className="btn outline sm">
                            {l('Kalender öffnen', 'Open Calendar', 'Ouvrir le calendrier')}
                          </Link>
                        </div>
                      )}
                    </section>,
                  );
                  continue;
                }
                if (id === 'sounds') {
                  nodes.push(
                    <section key="sounds" className="home-widget home-widget-sounds" data-mode="sounds">
                      <div className="home-widget-head">
                        <div className="home-widget-title">
                          <span className="home-widget-ico" aria-hidden="true">
                            <IconHeadphones size={15} />
                          </span>
                          <h2>{l('Lern-Klänge', 'Study Sounds', 'Sons d’étude')}</h2>
                        </div>
                        <div className="home-widget-acts">
                          <button
                            type="button"
                            className={`icon-btn sm${toolWins.sounds.open ? ' on' : ''}`}
                            aria-label={l('Lern-Klänge als Popup öffnen', 'Open Study Sounds as popup', 'Ouvrir les sons en fenêtre')}
                            title={l('Lern-Klänge als Popup öffnen', 'Open Study Sounds as popup', 'Ouvrir les sons en fenêtre')}
                            onClick={() => toolWindows.toggle('sounds')}
                          >
                            <IconPopout size={14} />
                          </button>
                          <Link to="/tools?tab=sounds" className="small-link">
                            {l('Alle Klänge', 'All sounds', 'Tous les sons')} <IconChevron size={12} />
                          </Link>
                        </div>
                      </div>
                      <SoundsTool home />
                    </section>,
                  );
                  continue;
                }
                if (id === 'quickLinks') {
                  if ((data.quickLinks ?? []).length > 0) {
                    nodes.push(<HomeQuickLinksWidget key="quickLinks" />);
                  }
                }
              }

              if (nodes.length === 0) {
                return (
                  <div className="panel" style={{ textAlign: 'center', padding: 24 }}>
                    <p className="muted" style={{ marginTop: 0 }}>{l('Alle Startseiten-Bereiche sind ausgeblendet.', 'All home sections are hidden.', 'Toutes les sections sont masquées.')}</p>
                    <button type="button" className="btn primary sm" onClick={() => setHomeCustOpen(true)}>
                      {l('Startseite anpassen', 'Customize Home', 'Personnaliser l’accueil')}
                    </button>
                  </div>
                );
              }
              return nodes;
            })()}
        </div>
      </div>

      {exam && <ExamDialog onClose={() => setExam(false)} />}
      {homeCustOpen && <HomeCustomizeModal onClose={() => setHomeCustOpen(false)} />}
    </div>
  );
}
