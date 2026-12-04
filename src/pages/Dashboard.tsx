import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { GoalRing } from '../components/GoalRing';
import { HeroScene } from '../components/HeroScene';
import { DeckCoverOf } from '../components/DeckCover';
import { Plant } from '../components/Plant';
import { GREETING, timeOfDay } from '../lib/look';
import { Link, useNavigate } from 'react-router-dom';
import { ExamDialog } from '../components/ExamDialog';
import {
  IconCalendar,
  IconCards,
  IconChevron,
  IconChecklist,
  IconDoc,
  IconFlame,
  IconPlay,
  IconPlus,
  IconPractice,
  IconSparkle,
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
import { countdownText, dailyPlan, examAt, examCards, examForecast, forecastText, readiness, upcomingExams } from '../lib/exams';
import { pathProgress, playerLevel, totalXp, xpStreak, xpToday } from '../lib/path';
import { masteryPercent, streak } from '../lib/stats';
import { applyStreakProtection, deckUrl, dueCards, setSettings, useStore, type Deck } from '../lib/store';
import { notify } from '../lib/undo';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import { StudySession, type SessionItem } from '../components/StudySession';
import { dayKey } from '../lib/util';
import { shortName } from '../lib/deckNames';
import { WeekReview } from '../components/WeekReview';
import { HomeTodos } from '../components/HomeTodos';
import { buildDailyPlan, type DailyPlanBudget } from '../lib/dailyPlan';
import { useT } from '../lib/i18n';
import { useHomeworkDocs } from '../lib/useHomework';
import { PomodoroTool } from '../components/tools/PomodoroTool';
import { composeBlueprint, LEARNER_DOMAINS, type LearnerDomain } from '../lib/learnerBlueprints';
import { loadSolvedMissionIds, MISSION_KIND_META, pickDailyMission } from '../lib/labMissions';
import { CASE_DOMAIN_META, loadSolvedCaseIds, pickDailyCase } from '../lib/caseSim';
import { TOOL_CATALOG } from '../lib/toolsCatalog';
import { TOOL_ICONS } from '../components/tools/toolIcons';

/** Streak, today's XP and level as one quiet line under the greeting (goals are set in the settings). */
function HeroStats({ serie }: { serie: number }) {
  const data = useStore((s) => s.data);
  const today = xpToday(data);
  const goal = data.game.dailyGoal;
  const lvl = playerLevel(totalXp(data));
  const freezes = data.game.streakFreezes ?? 1;
  return (
    <p className="hero-stats">
      <span className={today > 0 ? 'lit' : ''} title="Tage in Folge gelernt">
        <IconFlame size={14} /> {serie} {serie === 1 ? 'Tag' : 'Tage'} Serie
      </span>
      <span className="streak-shield-pill" title={`${freezes} Streak-Schutz verfügbar (schützt automatisch bei 1 Pausentag)`}>
        🛡 {freezes} Schutz
      </span>
      <span title="XP heute – Ziel ändern unter Einstellungen › Lernen">
        <IconTarget size={14} /> {Math.min(today, goal)} / {goal} XP heute
        <i className="hero-stats-bar">
          <i style={{ width: `${Math.min(100, (today / Math.max(1, goal)) * 100)}%` }} />
        </i>
      </span>
      <span title={`${lvl.into} von ${lvl.need} XP bis Stufe ${lvl.level + 1}`}>
        <IconStar size={14} /> Stufe {lvl.level}
      </span>
    </p>
  );
}

function DeckRow({ deck }: { deck: Deck }) {
  const data = useStore((s) => s.data);
  const c = data.courses.find((x) => x.id === deck.courseId);
  const name = shortName(deck, data.decks.filter((x) => x.courseId === deck.courseId));
  const pct = masteryPercent(deck.cards);
  const n = dueCards(deck).length;
  return (
    <Link to={document.documentElement.classList.contains('phone') ? deckUrl(data, deck) : deckUrl(data, deck, n ? 'learn' : 'cards')} className="deck-row">
      <DeckCoverOf deck={deck} size={40} />
      <span className="deck-info">
        <b title={deck.name}>{name}</b>
        <small>
          {c?.name} · {deck.cards.length} Karten
        </small>
      </span>
      <span className="deck-progress">
        <span className="bar">
          <i style={{ width: `${pct}%` }} />
        </span>
        <small>{pct}%</small>
      </span>
      <Plant pct={pct} size={30} />
      {n > 0 ? <span className="pill-count">{n} fällig</span> : <span className="pill-ok">erledigt</span>}
    </Link>
  );
}

export default function Dashboard() {
  const data = useStore((s) => s.data);
  const { t } = useT();
  const apiKey = useStore((s) => s.apiKey);
  const navigate = useNavigate();
  // phone: only the essentials (due decks, to-dos, next exam)
  const phone = usePhone();
  const [exam, setExam] = useState(false);
  const [session, setSession] = useState<{ title: string; items: SessionItem[] } | null>(null);
  const [planBudget, setPlanBudget] = useState<DailyPlanBudget>(30);
  const { docs: hwDocs } = useHomeworkDocs();
  useEffect(() => {
    document.title = 'Start – Merkora';
    const froze = applyStreakProtection();
    if (froze) notify(`Streak-Schutz hat deine Serie für gestern (${froze}) gerettet!`);
  }, []);
  // Pip on the banner reacts to taps with a short move, then he is calm again
  const [poke, setPoke] = useState<{ n: number; move: PokeMove; active: boolean } | null>(null);
  const pokeTimer = useRef<number>();
  useEffect(() => () => clearTimeout(pokeTimer.current), []);

  const now = Date.now();
  const today = dayKey(now);
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const due = activeDecks.reduce((a, d) => a + dueCards(d).length, 0);
  const estDueMin = estimateStudyMinutes(due, data.reviews);
  const cardsToday = new Set(data.reviews.filter((r) => dayKey(r.at) === today).map((r) => r.cardId)).size;
  const minutesToday = Math.round(data.game.minutesByDay?.[today] ?? 0);
  const hour = new Date().getHours();
  const tod = timeOfDay(hour);
  const hello = GREETING[tod];
  const goalReached = xpToday(data) >= data.game.dailyGoal;
  const pipName = data.game.pipName?.trim() || 'Pip';
  const serie = Math.max(xpStreak(data), streak(data.reviews, now, { frozenDays: data.game.frozenDays }));
  const exams = upcomingExams(data);
  const dueDecks = activeDecks.filter((d) => dueCards(d).length > 0).sort((a, b) => dueCards(b).length - dueCards(a).length);
  // to-dos of today (and overdue ones) for the line on the start page
  const todayKey = dayKey(Date.now());
  const todosToday = (data.todos ?? []).filter((t) => !t.doneAt && t.due && t.due <= todayKey);
  const cardGoal = data.settings.cardGoal ?? 50;
  const minuteGoal = data.settings.minuteGoal ?? 60;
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

  const dailyPlaylist = useMemo(() => buildDailyPlan(data, hwDocs, planBudget, now), [data, hwDocs, planBudget, today]);
  const plannedSkillIds = useMemo(
    () => new Set(dailyPlaylist.steps.filter((s) => s.kind === 'skill').map((s) => s.skillId)),
    [dailyPlaylist],
  );
  // Prefer an active skill not already featured inside today's Daily Plan so tiles don't duplicate it
  const tileSkill = [...(data.skills ?? [])]
    .filter((s) => s.status === 'active' && !plannedSkillIds.has(s.id))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const skillNext = tileSkill ? { skill: tileSkill, lesson: nextLesson(tileSkill)?.lesson.title, prog: skillProgress(tileSkill) } : null;

  const [bpEditOpen, setBpEditOpen] = useState(false);
  const daySeed = Math.floor(now / 86_400_000);
  const blueprint = useMemo(
    () => composeBlueprint(data.settings.profile, data.settings.learnerDomains, data.settings.focusProfile),
    [data.settings.profile, data.settings.learnerDomains, data.settings.focusProfile],
  );
  const dailyMission = useMemo(() => pickDailyMission(blueprint.domains, daySeed), [blueprint.domains, daySeed]);
  const dailyCase = useMemo(() => pickDailyCase(blueprint.domains, daySeed), [blueprint.domains, daySeed]);
  const missionSolvedToday = useMemo(() => loadSolvedMissionIds().includes(dailyMission.id), [dailyMission.id]);
  const caseSolvedToday = useMemo(() => loadSolvedCaseIds().includes(dailyCase.id), [dailyCase.id]);
  const cockpitHidden = !!data.settings.cockpitHidden;
  const hideChallenges = !!data.settings.cockpitHideChallenges;
  const hideTools = !!data.settings.cockpitHideTools;
  const hiddenTools = data.settings.hiddenTools ?? [];
  const cockpitTools = useMemo(
    () => blueprint.featuredTools.filter((tid) => !hiddenTools.includes(tid)).slice(0, 6),
    [blueprint.featuredTools, hiddenTools],
  );

  const toggleDomain = (d: LearnerDomain) => {
    const cur = blueprint.domains;
    const has = cur.includes(d);
    let next: LearnerDomain[];
    if (has) {
      next = cur.length > 1 ? cur.filter((x) => x !== d) : cur;
    } else {
      next = cur.length >= 3 ? [...cur.slice(1), d] : [...cur, d];
    }
    setSettings({ learnerDomains: next });
  };

  if (session) {
    return (
      <div className="page">
        <StudySession title={session.title} items={session.items} onExit={() => setSession(null)} />
      </div>
    );
  }

  return (
    <div className="home">
      <div className="home-main">
        <section className={`hero-banner tod-${tod}`}>
          <HeroScene tod={tod} />
          <button type="button" className={`hero-pip ${poke?.active && poke.move === 'flip' ? 'poke-flip' : ''}`} aria-label={pipName} title={`${pipName} anstupsen`} onClick={pokePip}>
            <Mascot
              who="pip"
              mood={poke?.active ? (poke.move === 'flip' ? 'happy' : poke.move) : restMood}
              pulse={poke ? `${poke.n}${poke.active ? 'a' : 'r'}` : undefined}
              size={104}
              className="hero-mascot"
            />
          </button>
          <div>
            <h1>
              {hello}
              {tod === 'night' ? '' : '!'}
            </h1>
            <p>
              {goalReached
                ? `Tagesziel geschafft – ${pipName} ist stolz auf dich!`
                : due > 0
                  ? `Heute ${due === 1 ? 'ist 1 Karte' : `sind ${due} Karten`} fällig${estDueMin ? ` (${formatEstMinutes(estDueMin)})` : ''}. Bereit, wenn du es bist.`
                  : 'Alles wiederholt. Bereit, wenn du es bist.'}
            </p>
            <HeroStats serie={serie} />
          </div>
          <button type="button" className="hero-ring" title="Statistik ansehen" aria-label="Statistik ansehen" onClick={() => navigate('/stats')}>
            <GoalRing cards={cardsToday} cardGoal={cardGoal} minutes={minutesToday} minuteGoal={minuteGoal} hero />
          </button>
        </section>

        {!apiKey && data.settings.provider !== 'custom' && data.settings.provider !== 'local' && !data.settings.noKeyHintClosed && <NoKeyHint />}

        {!phone && <WeekReview />}

        <div className="home-panel">
            {!cockpitHidden && (
              <section className="bp-cockpit" aria-label="Dein Lern-Cockpit">
                <div className="bp-head">
                  <div className="min0">
                    <div className="bp-kicker">Lern-Cockpit · {blueprint.headline}</div>
                    <div className="bp-pills">
                      {blueprint.domains.map((id) => {
                        const meta = LEARNER_DOMAINS.find((d) => d.id === id);
                        if (!meta) return null;
                        return (
                          <span key={id} className="bp-pill" style={{ '--bp-c': meta.colorVar } as CSSProperties}>
                            <b>{meta.short}</b> · {meta.subtitle}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div className="bp-head-actions">
                    <button
                      type="button"
                      className={`btn outline sm ${bpEditOpen ? 'on' : ''}`}
                      onClick={() => setBpEditOpen((v) => !v)}
                      aria-expanded={bpEditOpen}
                    >
                      {bpEditOpen ? 'Fertig' : 'Fokus anpassen'}
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => {
                        setSettings({ cockpitHidden: true });
                        notify('Lern-Cockpit ausgeblendet – in den Einstellungen wieder aktivierbar.');
                      }}
                    >
                      Ausblenden
                    </button>
                  </div>
                </div>

                {bpEditOpen && (
                  <>
                    <div className="bp-domain-picker" role="group" aria-label="Schwerpunkte wählen (1 bis 3)">
                      {LEARNER_DOMAINS.map((dom) => {
                        const active = blueprint.domains.includes(dom.id);
                        return (
                          <button
                            key={dom.id}
                            type="button"
                            aria-pressed={active}
                            className={`bp-dom-opt ${active ? 'active' : ''}`}
                            style={{ '--bp-c': dom.colorVar } as CSSProperties}
                            onClick={() => toggleDomain(dom.id)}
                          >
                            <b>{dom.short}</b>
                            <small>{dom.subtitle}</small>
                          </button>
                        );
                      })}
                    </div>
                    <div className="bp-toggles">
                      <label className="check-row small">
                        <input
                          type="checkbox"
                          checked={!hideChallenges}
                          onChange={(e) => setSettings({ cockpitHideChallenges: !e.target.checked })}
                        />
                        <span>Tages-Mission &amp; Fall-Challenge anzeigen</span>
                      </label>
                      <label className="check-row small">
                        <input
                          type="checkbox"
                          checked={!hideTools}
                          onChange={(e) => setSettings({ cockpitHideTools: !e.target.checked })}
                        />
                        <span>Werkzeug-Schnellstart anzeigen</span>
                      </label>
                    </div>
                  </>
                )}

                {!hideTools && cockpitTools.length > 0 && (
                  <div className="bp-tools-row" aria-label="Empfohlene Werkzeuge">
                    {cockpitTools.map((tid) => {
                      const meta = TOOL_CATALOG.find((t) => t.id === tid);
                      const Ico = (TOOL_ICONS as Record<string, typeof IconSparkle>)[tid] ?? IconSparkle;
                      const label = meta?.label ?? (tid === 'missions' ? 'Praxis-Missionen' : tid === 'cases' ? 'Fall- & Entscheidungs-Studio' : tid);
                      return (
                        <Link key={tid} to={`/tools?tab=${tid}`} className="bp-tool-chip">
                          <span className="bp-tool-ico" aria-hidden="true"><Ico size={15} /></span>
                          <span>{label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {!hideChallenges && (
                  <div className="bp-daily-grid">
                    <Link
                      to={`/tools?tab=missions&m=${dailyMission.id}`}
                      className={`bp-daily-card kind-mission ${missionSolvedToday ? 'solved' : ''}`}
                    >
                      <div className="bp-daily-top">
                        <span className="bp-daily-badge" style={{ '--bp-c': MISSION_KIND_META[dailyMission.kind].colorVar } as CSSProperties}>
                          {MISSION_KIND_META[dailyMission.kind].label} · Praxis-Mission
                        </span>
                        <span className="bp-daily-xp">{missionSolvedToday ? 'Gelöst ✓' : '+25 XP'}</span>
                      </div>
                      <b>{dailyMission.title}</b>
                      <small className="muted">{dailyMission.brief}</small>
                    </Link>

                    <Link
                      to={`/tools?tab=cases&c=${dailyCase.id}`}
                      className={`bp-daily-card kind-case ${caseSolvedToday ? 'solved' : ''}`}
                    >
                      <div className="bp-daily-top">
                        <span className="bp-daily-badge" style={{ '--bp-c': CASE_DOMAIN_META[dailyCase.domain].colorVar } as CSSProperties}>
                          {CASE_DOMAIN_META[dailyCase.domain].label} · Fall-Challenge
                        </span>
                        <span className="bp-daily-xp">{caseSolvedToday ? 'Gelöst ✓' : '+25 XP'}</span>
                      </div>
                      <b>{dailyCase.title}</b>
                      <small className="muted">{dailyCase.setting}</small>
                    </Link>
                  </div>
                )}
              </section>
            )}

            {dailyPlaylist.steps.length > 0 && (
              <section className="daily-plan-card" aria-label={t('dash.dailyPlan')}>
                <div className="daily-plan-head">
                  <div>
                    <b>{t('dash.dailyPlan')}</b>
                    <small className="muted"> · ca. {dailyPlaylist.totalMinutes} Min. (Karten, Skills &amp; Aufgaben)</small>
                  </div>
                  <div className="seg compact" role="radiogroup" aria-label="Zeitbudget">
                    {([15, 30, 45] as const).map((m) => (
                      <button key={m} type="button" role="radio" aria-checked={planBudget === m} className={planBudget === m ? 'on' : ''} onClick={() => setPlanBudget(m)}>
                        {m} Min.
                      </button>
                    ))}
                  </div>
                </div>
                <div className="daily-plan-steps">
                  {dailyPlaylist.steps.map((step) => (
                    <div key={step.id} className={`daily-plan-step kind-${step.kind}`}>
                      <span className="daily-plan-ico" aria-hidden="true">
                        {step.kind === 'cards' ? <IconCards size={15} /> : step.kind === 'skill' ? <IconPractice size={15} /> : <IconDoc size={15} />}
                      </span>
                      <div className="grow min0">
                        <b>{step.title}</b>
                        <small className="muted">{step.subtitle} · ~{step.estMinutes} Min.</small>
                      </div>
                      {step.kind === 'cards' ? (
                        <button type="button" className="btn outline sm" onClick={() => setSession({ title: `Lernplan (${planBudget} Min.)`, items: step.cards })}>
                          <IconPlay size={12} /> Starten
                        </button>
                      ) : (
                        <Link to={step.to} className="btn outline sm">
                          <IconPlay size={12} /> Öffnen
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
            <div className="home-tiles">
              {pathDeck && (
                <Link to={deckUrl(data, pathDeck.deck, 'path') + '&play=1'} className="home-tile t-path" title={`Lernpfad: ${pathDeck.deck.name}`}>
                  <span className="home-tile-icon">
                    <IconStar size={18} />
                  </span>
                  <b>{t('dash.path')}</b>
                  <span className="home-tile-text">{pathDeck.deck.name}</span>
                  <small>
                    {pathDeck.p.done}/{pathDeck.p.total} Stationen · {pathDeck.p.stars} ★
                  </small>
                </Link>
              )}
              {phone && (
                <Link to="/tools?tab=todos" className="home-tile t-todo">
                  <span className="home-tile-icon">
                    <IconChecklist size={18} />
                  </span>
                  <b>To-dos</b>
                  <span className="home-tile-text">{todosToday.length ? todosToday.slice(0, 2).map((t) => t.text).join(' · ') : 'Nichts fällig'}</span>
                  <small>{todosToday.length ? `${todosToday.length} für heute` : 'Nächste Schritte planen'}</small>
                </Link>
              )}
              {skillNext && (
                <Link to={`/skills/${skillNext.skill.id}`} className="home-tile t-skill" title={skillNext.lesson ? `Lektion: ${skillNext.lesson}` : 'Stufentest wartet'}>
                  <span className="home-tile-icon">
                    <IconPractice size={18} />
                  </span>
                  <b>{t('dash.continue')}</b>
                  <span className="home-tile-text">{skillNext.skill.title}</span>
                  <span className="bar mini" aria-hidden="true" style={{ width: '100%', margin: '2px 0' }}>
                    <i style={{ width: `${Math.round(skillNext.prog.share * 100)}%` }} />
                  </span>
                  <small>
                    {skillNext.prog.done}/{skillNext.prog.total} Lektionen · heute {skillToday(skillNext.skill).done}/{skillToday(skillNext.skill).goal}
                    {skillStreak(skillNext.skill) > 0 && ` · Serie ${skillStreak(skillNext.skill)}`}
                  </small>
                </Link>
              )}
              {exams[0] ? (
                (() => {
                  const e = exams[0];
                  const r = readiness(data, e);
                  const p = dailyPlan(data, e);
                  const f = examForecast(examCards(data, e), data.reviews, examAt(e));
                  return (
                    <Link to="/tools?tab=exams" className="home-tile t-exam" title={r.total && (f.kind === 'ok' || f.kind === 'late') ? forecastText(f) : e.title}>
                      <span className="home-tile-icon">
                        <IconCalendar size={18} />
                      </span>
                      <b>Prüfung · {countdownText(e)}</b>
                      <span className="home-tile-text">{e.title}</span>
                      <small>
                        {r.total > 0 && (f.kind === 'ok' || f.kind === 'late') && <i className={'tile-dot ' + f.kind} />}
                        {r.total ? (p.left ? `heute ${p.left} ${p.left === 1 ? 'Karte' : 'Karten'}` : 'Tagesziel erreicht') : 'keine Decks'}
                        {exams.length > 1 ? ` · +${exams.length - 1} weitere` : ''}
                      </small>
                    </Link>
                  );
                })()
              ) : (
                <button type="button" className="home-tile t-exam" onClick={() => setExam(true)}>
                  <span className="home-tile-icon">
                    <IconPlus size={18} />
                  </span>
                  <b>Prüfung</b>
                  <span className="home-tile-text">Prüfung eintragen</span>
                  <small>Merkora plant bis zum Termin</small>
                </button>
              )}
            </div>
            {!phone && (
              <div className="home-widgets">
                <section className="home-widget" data-mode="pomodoro">
                  <div className="home-widget-head">
                    <div className="home-widget-title">
                      <span className="home-widget-ico" aria-hidden="true">
                        <IconTimer size={15} />
                      </span>
                      <h2>{t('dash.focus')}</h2>
                    </div>
                    <Link to="/tools?tab=pomodoro" className="small-link">
                      Großer Timer <IconChevron size={12} />
                    </Link>
                  </div>
                  <PomodoroTool compact skip={false} />
                </section>
                <section className="home-widget">
                  <div className="home-widget-head">
                    <div className="home-widget-title">
                      <span className="home-widget-ico nav-c5" aria-hidden="true">
                        <IconChecklist size={15} />
                      </span>
                      <h2>{t('dash.todos')}</h2>
                    </div>
                    <Link to="/tools?tab=todos" className="small-link">
                      Alle To-dos <IconChevron size={12} />
                    </Link>
                  </div>
                  <HomeTodos />
                </section>
              </div>
            )}
            {phone && dueDecks.length > 0 && (
              <FoldPanel
                className="home-due"
                title="Heute fällig"
                summary={`${dueDecks.length} ${dueDecks.length === 1 ? 'Deck' : 'Decks'} · ${due} Karten`}
                collapsed={!!data.settings.homeDueCollapsed}
                onToggle={() => setSettings({ homeDueCollapsed: !data.settings.homeDueCollapsed })}
              >
                <div className="deck-list">
                  {dueDecks.slice(0, 6).map((d) => (
                    <DeckRow key={d.id} deck={d} />
                  ))}
                </div>
              </FoldPanel>
            )}
        </div>
      </div>

      {exam && <ExamDialog onClose={() => setExam(false)} />}
    </div>
  );
}
