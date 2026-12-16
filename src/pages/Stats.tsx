import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Aquarium } from '../components/Aquarium';
import { Link } from 'react-router-dom';
import { groupTotals, levelCounts, masteryPercent, statsTree, type DeckStat, type StatTotals } from '../lib/stats';
import { ratingBreakdown, statsToCsv, timeOfDayStats, weekdayStats } from '../lib/appExtras';
import { deckUrl, dueCards, setSettings, useData } from '../lib/store';
import { IconCards, IconChevronDown, IconDownload, IconFlame, IconFolder, IconPractice } from '../components/Icons';
import { bestStreakAll, skillDays } from '../lib/skills';
import {
  collectHolisticActivity,
  holisticBestStreak,
  holisticStreak,
  readAllStudioLogs,
  skillAccuracyStats,
  skillTasksInWindow,
  summarizeSkillsStats,
} from '../lib/holisticStats';
import { DAY, dayKey, download, startOfDay } from '../lib/util';
import { estimateReviewMinutesForDay, studyMinutesForDay } from '../lib/studyTime';
import { WeekReview } from '../components/WeekReview';
import { analyzeChronotype } from '../lib/chronotype';
import { useCountUp } from '../lib/useCountUp';
import { useT } from '../lib/i18n';

/** Small hover tooltip shared by the charts. */
function useTip() {
  const [tip, setTip] = useState<{ x: number; y: number; text: ReactNode } | null>(null);
  const show = (e: React.MouseEvent | React.FocusEvent, text: ReactNode) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTip({ x: r.left + r.width / 2, y: r.top, text });
  };
  const node = tip && (
    <div className="chart-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
      {tip.text}
    </div>
  );
  return { show, hide: () => setTip(null), node };
}

const fmtMinutes = (m: number) =>
  m > 0 && m < 1
    ? '< 1 Min.'
    : m < 60
      ? `${Math.round(m)} Min.`
      : `${Math.floor(m / 60)} Std. ${Math.round(m % 60)} Min.`;
const fmtDay = (t: number, locale = 'de-DE') => new Date(t).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });

export default function Stats() {
  const data = useData();
  const { locale, t, l } = useT();
  const [showArchived, setShowArchived] = useState(false);
  const [hmFilter, setHmFilter] = useState<'all' | 'cards' | 'skills'>('all');
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(7);
  const [selectedHmDay, setSelectedHmDay] = useState<number | null>(null);
  // /stats#aquarium (from the start page or a „new inhabitant“ message) jumps to the aquarium
  useEffect(() => {
    if (window.location.hash === '#aquarium') window.setTimeout(() => document.getElementById('aquarium')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  }, []);
  useEffect(() => {
    document.title = `${t('nav.stats')} – Merkora`;
  }, [t]);
  const now = Date.now();
  const today = startOfDay(now);
  const tip = useTip();

  // ---- summary (only active decks & active non-suspended cards)
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const archivedCount = data.decks.length - activeDecks.length;
  const cards = useMemo(() => activeDecks.flatMap((d) => d.cards.filter((c) => !c.suspended)), [activeDecks]);
  const counts = levelCounts(cards);
  const last30 = useMemo(() => data.reviews.filter((r) => r.at >= today - 29 * DAY), [data.reviews, today]);
  const cardKnown30 = useMemo(() => last30.filter((r) => r.rating >= 3).length, [last30]);
  const skillTasks30 = useMemo(() => skillTasksInWindow(data.skills ?? [], today - 29 * DAY), [data.skills, today]);
  const skillAcc = useMemo(() => skillAccuracyStats(data.skills ?? []), [data.skills]);
  const units30 = last30.length + skillTasks30;
  const combinedTotal = last30.length + skillAcc.settled;
  const correct30 = combinedTotal > 0 ? Math.round(((cardKnown30 + skillAcc.known) / combinedTotal) * 100) : null;
  const curStreak = useMemo(() => holisticStreak(data, now), [data, today]);
  const longestStreak = useMemo(() => holisticBestStreak(data), [data]);
  const ratings30 = useMemo(() => ratingBreakdown(last30), [last30]);
  const todStats = useMemo(() => timeOfDayStats(data.reviews), [data.reviews]);
  const wdStats = useMemo(() => weekdayStats(data.reviews), [data.reviews]);
  const bestTod = useMemo(() => {
    const valid = todStats.filter((x) => x.total >= 5 && x.percent !== null);
    if (!valid.length) return null;
    return [...valid].sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0];
  }, [todStats]);

  const studioLogs = useMemo(() => readAllStudioLogs(), []);
  const holisticMap = useMemo(() => collectHolisticActivity(data), [data]);
  const skillsSummary = useMemo(() => summarizeSkillsStats(data.skills ?? [], now), [data.skills, today]);

  // ---- year heatmap (53 weeks, Monday first) across cards + skills
  const weekday = (new Date(today).getDay() + 6) % 7;
  const start = today - (52 * 7 + weekday) * DAY;
  const days = Array.from({ length: 52 * 7 + weekday + 1 }, (_, i) => start + i * DAY);
  const hmCount = (d: number) => {
    const entry = holisticMap.get(dayKey(d));
    if (!entry) return 0;
    if (hmFilter === 'cards') return entry.cards;
    if (hmFilter === 'skills') return entry.skillTasks;
    return entry.total;
  };
  const maxDay = Math.max(1, ...days.map(hmCount));
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maxDay) * 4)));
  const activeDays = days.filter((d) => hmCount(d) > 0).length;

  // ---- forecast: active cards due per day, next 30 days (overdue counts today)
  const forecast = Array.from({ length: 30 }, (_, i) => {
    const from = today + i * DAY;
    const n = cards.filter((c) => c.srs.last !== undefined && (i === 0 ? c.srs.due < from + DAY : c.srs.due >= from && c.srs.due < from + DAY)).length;
    return { day: from, n };
  });
  const maxF = Math.max(1, ...forecast.map((f) => f.n));
  const total30 = forecast.reduce((a, f) => a + f.n, 0);

  // ---- study time (Pomodoro + learning), configurable 7 / 30 / 90 days
  const rangeSeries = useMemo(
    () =>
      Array.from({ length: rangeDays }, (_, i) => {
        const d = today - (rangeDays - 1 - i) * DAY;
        const dk = dayKey(d);
        const dayRev = data.reviews.filter((r) => dayKey(r.at) === dk);
        const min = studyMinutesForDay(data, dk);
        const cardsMin = Math.min(min, estimateReviewMinutesForDay(dayRev));
        return { day: d, dk, min, cardsMin };
      }),
    [data, today, rangeDays],
  );
  const maxW = Math.max(1, ...rangeSeries.map((w) => w.min));
  const totalRangeMin = useMemo(() => rangeSeries.reduce((a, w) => a + w.min, 0), [rangeSeries]);
  const splitStats = useMemo(() => {
    const cardsMin = rangeSeries.reduce((a, w) => a + w.cardsMin, 0);
    const skillCount = skillTasksInWindow(data.skills ?? [], today - (rangeDays - 1) * DAY);
    const skillsEstMin = Math.min(Math.max(0, totalRangeMin - cardsMin), skillCount * 1.2);
    const focusOtherMin = Math.max(0, totalRangeMin - cardsMin - skillsEstMin);
    const sum = Math.max(1, cardsMin + skillsEstMin + focusOtherMin);
    return { cardsMin, skillsEstMin, focusOtherMin, sum };
  }, [rangeSeries, totalRangeMin, data.skills, today, rangeDays]);
  const maturityTotal = Math.max(1, cards.length);
  const buildingCount = counts.learning + counts.familiar;
  const animStreak = useCountUp(curStreak, 380);
  const animUnits30 = useCountUp(units30, 440);
  const animMastered = useCountUp(counts.mastered, 440);

  // ---- per deck, grouped like the library (workspace → course → folder → deck)
  const visibleDecks = showArchived ? data.decks : activeDecks;
  const rows: DeckStat[] = visibleDecks.map((d) => {
    const rv = last30.filter((r) => r.deckId === d.id);
    const activeCards = d.cards.filter((c) => !c.suspended);
    return {
      deckId: d.id,
      name: d.name,
      cards: activeCards.length,
      mastery: masteryPercent(activeCards),
      due: dueCards(d, now).length,
      reviews: rv.length,
      known: rv.filter((r) => r.rating >= 3).length,
    };
  });
  const bottleneckRow = useMemo(() => {
    const candidates = rows.filter((r) => r.cards > 0 && (r.due > 0 || r.mastery < 85));
    if (!candidates.length) return null;
    return [...candidates].sort((a, b) => (b.due > 0 ? 1 : 0) - (a.due > 0 ? 1 : 0) || a.mastery - b.mastery)[0];
  }, [rows]);
  const bottleneckDeck = bottleneckRow ? data.decks.find((d) => d.id === bottleneckRow.deckId) : undefined;
  const tree = statsTree({ ...data, decks: visibleDecks }, rows);
  const allTotals = groupTotals(rows);
  const openIds = new Set(data.settings.statsOpen?.groups ?? []);
  const sectionOpen = data.settings.statsOpen?.section !== false;
  const groupIds = tree.flatMap((w) => w.courses.flatMap((c) => [c.id, ...c.folders.map((f) => f.id)]));
  const setOpen = (groups: string[], section = sectionOpen) => setSettings({ statsOpen: { section, groups } });
  const toggle = (id: string) => setOpen(openIds.has(id) ? [...openIds].filter((x) => x !== id) : [...openIds, id]);

  const exportCsv = () => {
    const courseById = new Map(data.courses.map((c) => [c.id, c.name]));
    const deckById = new Map(data.decks.map((d) => [d.id, d]));
    const enriched = rows.map((r) => {
      const d = deckById.get(r.deckId);
      return { ...r, course: d ? courseById.get(d.courseId) ?? '' : '' };
    });
    download(`merkora-statistik-${dayKey(now)}.csv`, statsToCsv(enriched), 'text/csv;charset=utf-8');
  };

  const cells = (t: StatTotals) => (
    <>
      <td>{t.cards}</td>
      <td>
        <span className="bar mini">
          <i style={{ width: `${t.mastery}%` }} />
        </span>{' '}
        {t.mastery}%
      </td>
      <td>{t.due}</td>
      <td>{t.reviews}</td>
      <td>{t.correct === null ? '–' : `${t.correct}%`}</td>
    </>
  );
  const deckLine = (r: DeckStat, depth: number) => {
    const deck = data.decks.find((d) => d.id === r.deckId)!;
    return (
      <tr key={r.deckId} className={`st-deck depth-${depth}`}>
        <td>
          <span className="st-name">
            <IconCards size={14} />
            <Link to={deckUrl(data, deck)} title={r.name}>
              {r.name}
            </Link>
            {deck.archived && <small className="muted"> (Archiv)</small>}
          </span>
        </td>
        {cells(groupTotals([r]))}
      </tr>
    );
  };
  const groupLine = (id: string, name: string, t: StatTotals, kind: 'course' | 'folder', depth: number) => (
    <tr key={id} className={`st-group st-${kind} depth-${depth}`}>
      <td>
        <button type="button" className="st-toggle" aria-expanded={openIds.has(id)} onClick={() => toggle(id)}>
          <IconChevronDown size={14} className="fold-chev" />
          <IconFolder size={15} />
          <b title={name}>{name}</b>
        </button>
      </td>
      {cells(t)}
    </tr>
  );

  return (
    <div className="page">
      <header className="page-head">
        <div className="page-title">
          <h1>{t('nav.stats')}</h1>
          <p className="page-intro">
            {l(
              'So läuft dein Lernen: gelernte Karten, Serie, Lernzeit und wie gut du deine Decks schon kannst.',
              'How your learning is going: reviewed cards, streak, study time and deck mastery.',
              'Vos progrès en un coup d’œil : cartes révisées, série, temps d’étude et maîtrise.',
            )}
          </p>
        </div>
      </header>

      <div className="stat-tiles">
        <div className="stat-tile">
          <small>{l('Lernserie', 'Study Streak', 'Série')}</small>
          <b>{animStreak}</b>
          <span>
            {l('Tage in Folge', 'days in a row', 'jours de suite')}{longestStreak > curStreak ? ` · ${l('Rekord:', 'Best:', 'Record :')} ${longestStreak}` : longestStreak > 0 ? ` · ${l('Rekord!', 'Record!', 'Record !')}` : ''}
          </span>
          <div className="stat-tile-meta">
            <span className="streak-shield-pill">🛡️ {l('Schutz:', 'Freeze:', 'Gel :')} {data.game?.streakFreezes ?? 1}/2</span>
          </div>
        </div>
        <div className="stat-tile">
          <small>{skillsSummary.totalSkills > 0 ? l('Lerneinheiten', 'Study Units', 'Unités') : l('Wiederholungen', 'Reviews', 'Révisions')}</small>
          <b>{animUnits30}</b>
          <span>
            {last30.length > 0 && skillTasks30 > 0
              ? `${last30.length} ${l('Karten', 'cards', 'cartes')} · ${skillTasks30} ${l('Skill-Aufgaben (30 T.)', 'skill tasks (30d)', 'exercices (30 j)')}`
              : skillTasks30 > 0
                ? l('Skill-Aufgaben (30 Tage)', 'skill tasks (30 days)', 'exercices (30 jours)')
                : l('in den letzten 30 Tagen', 'in the last 30 days', 'ces 30 derniers jours')}
          </span>
        </div>
        <div className="stat-tile">
          <small>{l('Gewusst', 'Recall Rate', 'Réussite')}</small>
          <b>{correct30 === null ? '–' : `${correct30}%`}</b>
          <span>
            {last30.length > 0 && skillAcc.settled > 0
              ? l('Karten & Skill-Aufgaben', 'Cards & Skill tasks', 'Cartes & Exercices')
              : skillAcc.settled > 0
                ? l('Skill-Aufgaben (ohne Hilfe)', 'Skill tasks (no hints)', 'Exercices (sans aide)')
                : l('„Gut“ oder „Einfach“ (30 Tage)', '“Good” or “Easy” (30 days)', '« Bien » ou « Facile » (30 j)')}
          </span>
        </div>
        <div className="stat-tile">
          <small>{l('Lernzeit', 'Study Time', 'Temps d’étude')}</small>
          <b>{fmtMinutes(totalRangeMin)}</b>
          <span>{l(`in den letzten ${rangeDays} Tagen`, `in the last ${rangeDays} days`, `ces ${rangeDays} derniers jours`)}</span>
        </div>
        <div className="stat-tile">
          <small>{l('Gemeistert', 'Mastered', 'Maîtrisées')}</small>
          <b>{animMastered}</b>
          <span>{l(`von ${cards.length} aktiven Karten`, `of ${cards.length} active cards`, `sur ${cards.length} cartes actives`)}</span>
          {skillsSummary.totalLessons > 0 && (
            <div className="stat-tile-meta">
              <small className="muted">
                {skillsSummary.masteredLessons}/{skillsSummary.totalLessons} {l('Skill-Lektionen', 'Skill lessons', 'leçons')}
              </small>
            </div>
          )}
        </div>
      </div>

      <WeekReview always />

      {(bestTod || bottleneckDeck || studioLogs.length > 0) && (
        <section className="panel stats-diag-card" aria-label={l('Lern-Diagnose', 'Learning Diagnosis', 'Diagnostic')}>
          <div className="panel-head">
            <h2>{l('Lern-Diagnose & nächster Hebel', 'Insights & Biggest Lever', 'Diagnostic & Levier')}</h2>
            <small className="muted">{l('Automatisch aus deinen Wiederholungen & Studios', 'Calculated from your reviews & studios', 'Calculé depuis vos révisions')}</small>
          </div>
          <div className="stats-diag-grid">
            {bestTod && (
              <div className="stats-diag-item">
                <small className="muted">{l('Stärkste Tageszeit', 'Best time of day', 'Meilleur créneau')}</small>
                <b>{bestTod.label} ({bestTod.percent} % {l('sicher', 'recall', 'réussi')})</b>
                <span className="muted small">{l(`Basierend auf ${bestTod.total} Wiederholungen`, `Based on ${bestTod.total} reviews`, `Basé sur ${bestTod.total} révisions`)}</span>
              </div>
            )}
            {bottleneckDeck && bottleneckRow && (
              <div className="stats-diag-item">
                <small className="muted">{l('Größter Lernhebel', 'Biggest opportunity', 'Priorité')}</small>
                <b>{bottleneckDeck.name}</b>
                <div className="row-gap" style={{ marginTop: 4 }}>
                  <span className="muted small">
                    {bottleneckRow.mastery}% {l('beherrscht', 'mastered', 'maîtrisé')} · {bottleneckRow.due} {l('fällig', 'due', 'à revoir')}
                  </span>
                  <Link to={deckUrl(data, bottleneckDeck, 'learn')} className="btn primary sm">
                    {l('Jetzt üben', 'Practice now', 'Réviser')}
                  </Link>
                </div>
              </div>
            )}
            {studioLogs.length > 0 && (
              <div className="stats-diag-item">
                <small className="muted">{l('Kreativ- & Praxis-Studios', 'Creative & Practice Studios', 'Studios pratiques')}</small>
                <b>{studioLogs.map((s) => `${s.label.replace(' Studio', '')}: ${s.metricText}`).join(' · ')}</b>
                <span className="muted small">{l('Lokal aus deinen Studio-Apps erfasst', 'Tracked locally from your Studio apps', 'Suivi local depuis vos Studios')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {(skillsSummary.totalSkills > 0 || studioLogs.length > 0) && (
        <section className="panel" aria-label={l('Skills und Studios', 'Skills & Studios', 'Compétences & Studios')}>
          <div className="panel-head">
            <h2>
              <IconPractice size={18} /> {l('Skills & Praxis-Studios', 'Skills & Practice Studios', 'Compétences & Studios')}
            </h2>
            <small className="muted">
              {skillsSummary.masteredLessons}/{skillsSummary.totalLessons} {l('Lektionen', 'lessons', 'leçons')} · {skillsSummary.solvedTasks} {l('Aufgaben gelöst', 'tasks solved', 'exercices résolus')}
              {skillsSummary.bestStreak > 0 ? ` · ${l('Top-Serie', 'Best streak', 'Meilleure série')} ${skillsSummary.bestStreak}${l('T', 'd', 'j')}` : ''}
            </small>
          </div>
          {skillsSummary.items.length > 0 && (
            <div className="stats-skills-grid">
              {skillsSummary.items.map((sk) => (
                <Link key={sk.id} to={`/skills/${sk.id}`} className="stats-skill-card">
                  <div className="row-between">
                    <b>{sk.title}</b>
                    <small className="muted">
                      {sk.done}/{sk.total} {l('Lektionen', 'lessons', 'leçons')}
                    </small>
                  </div>
                  <div className="lesson-progress-track">
                    <div className="lesson-progress-fill" style={{ width: `${Math.round(sk.share * 100)}%` }} />
                  </div>
                  <small className="muted">
                    {sk.streak > 0 ? `🔥 ${sk.streak} ${l('Tage Serie', 'day streak', 'j. de série')}` : l('Bereit zum Üben', 'Ready to practice', 'Prêt')}
                    {sk.weakCount > 0 ? ` · ${sk.weakCount} ${l('schwach', 'weak', 'fragile')}` : ''}
                  </small>
                </Link>
              ))}
            </div>
          )}
          {studioLogs.length > 0 && (
            <div className="stats-studio-chips">
              {studioLogs.map((st) => (
                <Link key={st.id} to={st.to} className="stats-studio-chip">
                  <b>{st.label}</b>
                  <span>{st.metricText}</span>
                  {st.streakDays > 0 && <small>{st.streakDays}{l('T Serie', 'd streak', 'j série')}</small>}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="panel aquarium-panel" id="aquarium">
        <div className="panel-head">
          <h2>{l('Dein Aquarium', 'Your Aquarium', 'Votre Aquarium')}</h2>
          <small className="muted">{l('für jeden Lernerfolg zieht jemand Neues ein', 'new sea creatures unlock as you study', 'de nouveaux habitants à chaque progrès')}</small>
        </div>
        <Aquarium />
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>{l('Lernaktivität im letzten Jahr', 'Past Year Activity', 'Activité sur un an')}</h2>
            <small className="muted">
              {activeDays} {l('Lerntage', 'active days', 'jours actifs')} · {hmFilter === 'all' ? l('Karten & Skills', 'Cards & Skills', 'Cartes & Compétences') : hmFilter === 'cards' ? l('nur Karten', 'Cards only', 'Cartes seules') : l('nur Skills', 'Skills only', 'Compétences seules')}
            </small>
          </div>
          <div className="hm-filters seg compact" role="radiogroup" aria-label={l('Aktivitätsfilter', 'Activity filter', 'Filtre d’activité')}>
            {(
              [
                ['all', l('Alle', 'All', 'Tout')],
                ['cards', l('Karten', 'Cards', 'Cartes')],
                ['skills', 'Skills'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={hmFilter === k} className={hmFilter === k ? 'on' : ''} onClick={() => setHmFilter(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="heatmap-scroll">
          <div key={hmFilter} className="heatmap" role="img" aria-label={`${activeDays} ${l('Lerntage', 'active days', 'jours actifs')}`}>
            {days.map((d, idx) => {
              const k = dayKey(d);
              const entry = holisticMap.get(k);
              const n = hmCount(d);
              const isSel = selectedHmDay === d;
              return (
                <button
                  type="button"
                  key={d}
                  className={`hm l${level(n)}${isSel ? ' sel' : ''}`}
                  style={{ '--hm-delay': `${Math.min(52, Math.floor(idx / 7)) * 6}ms` } as React.CSSProperties}
                  aria-label={`${fmtDay(d, locale)}: ${n} ${l('Einheiten', 'units', 'unités')}`}
                  aria-pressed={isSel}
                  onClick={() => setSelectedHmDay((cur) => (cur === d ? null : d))}
                  onMouseEnter={(e) =>
                    tip.show(
                      e,
                      <>
                        <b>{n} {l('Einheiten', 'units', 'unités')}</b> ({entry?.cards ?? 0} {l('Karten', 'cards', 'cartes')} · {entry?.skillTasks ?? 0} {l('Skill-Aufgaben', 'skill tasks', 'exercices')})
                        {entry?.xp ? ` · ${entry.xp} XP` : ''}
                        <br />
                        {fmtDay(d, locale)}
                      </>,
                    )
                  }
                  onMouseLeave={tip.hide}
                />
              );
            })}
          </div>
        </div>
        <div className="hm-legend" aria-hidden="true">
          <small>{l('weniger', 'less', 'moins')}</small>
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className={`hm l${l}`} />
          ))}
          <small>{l('mehr', 'more', 'plus')}</small>
        </div>
        {selectedHmDay !== null && (() => {
          const dk = dayKey(selectedHmDay);
          const entry = holisticMap.get(dk);
          const min = studyMinutesForDay(data, dk);
          return (
            <div className="hm-day-detail">
              <div className="hm-day-detail-copy">
                <b>{fmtDay(selectedHmDay, locale)}</b>
                <span>
                  {entry?.cards ?? 0} {l('Karten', 'cards', 'cartes')} · {entry?.skillTasks ?? 0} {l('Skill-Aufgaben', 'skill tasks', 'exercices')} · {fmtMinutes(min)}
                  {entry?.xp ? ` · ${entry.xp} XP` : ''}
                </span>
              </div>
              <button type="button" className="icon-btn xs" aria-label={l('Schließen', 'Close', 'Fermer')} onClick={() => setSelectedHmDay(null)}>
                ×
              </button>
            </div>
          );
        })()}
      </section>

      {cards.length > 0 && (
        <section className="panel stats-maturity-panel">
          <div className="panel-head">
            <div>
              <h2>{l('Gedächtnis-Reifegrad (FSRS)', 'Memory Maturity (FSRS)', 'Maturité mémorielle')}</h2>
              <small className="muted">
                {cards.length} {l('aktive Karten im Überblick', 'active cards overview', 'cartes actives')}
              </small>
            </div>
            <div className="rating-legend">
              <span><i className="rd-dot m-new" /> {l('Neu', 'New', 'Nouvelles')}: {counts.new}</span>
              <span><i className="rd-dot m-build" /> {l('Im Aufbau', 'Learning', 'En cours')}: {buildingCount}</span>
              <span><i className="rd-dot m-solid" /> {l('Sicher (≥ 21 T.)', 'Mature (≥ 21d)', 'Acquises (≥ 21 j)')}: {counts.mastered}</span>
            </div>
          </div>
          <div className="rating-bar stats-maturity-bar" aria-label={l('Verteilung des Karten-Reifegrads', 'Card maturity distribution', 'Répartition')}>
            {counts.new > 0 && <i className="m-new" style={{ width: `${(counts.new / maturityTotal) * 100}%` }} />}
            {buildingCount > 0 && <i className="m-build" style={{ width: `${(buildingCount / maturityTotal) * 100}%` }} />}
            {counts.mastered > 0 && <i className="m-solid" style={{ width: `${(counts.mastered / maturityTotal) * 100}%` }} />}
          </div>
        </section>
      )}

      {data.reviews.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <h2>{l('Wann lernst du am besten?', 'When do you learn best?', 'Vos meilleurs moments')}</h2>
            <small className="muted">
              {bestTod ? `${l('Beste Zeit:', 'Best time:', 'Meilleur créneau :')} ${bestTod.label} (${bestTod.percent}% ${l('gewusst', 'recall', 'réussi')})` : l('Trefferquote nach Tageszeit & Wochentag', 'Accuracy by time of day & weekday', 'Réussite par heure & jour')}
            </small>
          </div>
          <div className="stats-insights-grid">
            <div className="insight-card">
              <h3>{l('Nach Tageszeit', 'By time of day', 'Par moment')}</h3>
              <div className="insight-bars">
                {todStats.map((b) => (
                  <div key={b.id} className="insight-row">
                    <span>{b.label}</span>
                    <span className="bar mini">
                      <i style={{ width: `${b.percent ?? 0}%` }} />
                    </span>
                    <small className="muted">{b.percent === null ? '–' : `${b.percent}%`} ({b.total})</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="insight-card">
              <h3>{l('Nach Wochentag', 'By weekday', 'Par jour')}</h3>
              <div className="forecast week" style={{ height: 90 }}>
                {wdStats.map((w) => (
                  <div
                    key={w.id}
                    className="fc-col"
                    onMouseEnter={(e) => tip.show(e, <><b>{w.percent === null ? l('Keine Daten', 'No data', 'Aucune donnée') : `${w.percent}% ${l('gewusst', 'recall', 'réussi')}`}</b><br />{w.label} · {w.total} {l('Antworten', 'reviews', 'réponses')}</>)}
                    onMouseLeave={tip.hide}
                  >
                    <i style={{ height: `${w.percent ?? 0}%` }} className={w.total ? '' : 'zero'} />
                  </div>
                ))}
              </div>
              <div className="fc-axis">
                {wdStats.map((w) => (
                  <small key={w.id}>{w.label}</small>
                ))}
              </div>
            </div>
          </div>
          {ratings30.total > 0 && (
            <div className="rating-dist">
              <div className="rating-dist-head">
                <small className="muted">{l(`Bewertungen (letzte 30 Tage · ${ratings30.total} Antworten)`, `Ratings (last 30 days · ${ratings30.total} reviews)`, `Évaluations (30 j · ${ratings30.total})`)}</small>
                <div className="rating-legend">
                  <span><i className="rd-dot r1" /> {t('srs.again')} {Math.round((ratings30[1] / ratings30.total) * 100)}%</span>
                  <span><i className="rd-dot r2" /> {t('srs.hard')} {Math.round((ratings30[2] / ratings30.total) * 100)}%</span>
                  <span><i className="rd-dot r3" /> {t('srs.good')} {Math.round((ratings30[3] / ratings30.total) * 100)}%</span>
                  <span><i className="rd-dot r4" /> {t('srs.easy')} {Math.round((ratings30[4] / ratings30.total) * 100)}%</span>
                </div>
              </div>
              <div className="rating-bar" aria-label={l('Verteilung der Bewertungen', 'Rating distribution', 'Répartition des notes')}>
                {([1, 2, 3, 4] as const).map((r) =>
                  ratings30[r] > 0 ? <i key={r} className={`r${r}`} style={{ width: `${(ratings30[r] / ratings30.total) * 100}%` }} /> : null,
                )}
              </div>
            </div>
          )}
        </section>
      )}

      <SkillWeek />

      <section className="panel">
        <div className="panel-head" style={{ gap: 10, flexWrap: 'wrap' }}>
          <div>
            <h2>{l('Lernzeit pro Tag', 'Daily Study Time', 'Temps d’étude quotidien')}</h2>
            <small className="muted">
              {fmtMinutes(totalRangeMin)} · {l('automatisch beim Lernen & mit Pomodoro gemessen', 'tracked automatically during study & Pomodoro', 'mesuré automatiquement')}
            </small>
          </div>
          <div className="seg compact" role="radiogroup" aria-label={l('Zeitraum wählen', 'Select timeframe', 'Période')}>
            {([7, 30, 90] as const).map((d) => (
              <button key={d} type="button" role="radio" aria-checked={rangeDays === d} className={rangeDays === d ? 'on' : ''} onClick={() => setRangeDays(d)}>
                {d} {l('T.', 'd', 'j')}
              </button>
            ))}
          </div>
        </div>
        <div className={`forecast ${rangeDays === 7 ? 'week' : ''}`} role="img" aria-label={l(`Lernminuten der letzten ${rangeDays} Tage`, `Study minutes last ${rangeDays} days`, `Minutes d’étude (${rangeDays} j)`)}>
          {rangeSeries.map((w, idx) => (
            <div
              key={w.day}
              className="fc-col"
              onMouseEnter={(e) => tip.show(e, <><b>{fmtMinutes(w.min)}</b><br />{fmtDay(w.day, locale)}</>)}
              onMouseLeave={tip.hide}
            >
              <i style={{ height: `${(w.min / maxW) * 100}%`, ['--bar-delay' as string]: `${Math.min(idx, 20) * 18}ms` }} className={w.min ? 'fc-bar-rise' : 'zero'} />
            </div>
          ))}
        </div>
        <div className="fc-axis">
          {rangeDays === 7 ? (
            rangeSeries.map((w) => (
              <small key={w.day}>{new Date(w.day).toLocaleDateString(locale, { weekday: 'short' })}</small>
            ))
          ) : (
            <>
              <small>{fmtDay(rangeSeries[0]?.day ?? today, locale)}</small>
              <small>{fmtDay(rangeSeries[Math.floor(rangeSeries.length / 2)]?.day ?? today, locale)}</small>
              <small>{l('heute', 'today', 'auj.')}</small>
            </>
          )}
        </div>
        {totalRangeMin > 0 && (
          <div className="rating-dist" style={{ marginTop: 12 }}>
            <div className="rating-dist-head">
              <small className="muted">{l('Aufteilung nach Bereich', 'Breakdown by area', 'Répartition par domaine')}</small>
              <div className="rating-legend">
                <span><i className="rd-dot sp-cards" /> {l('Karten', 'Cards', 'Cartes')} {Math.round(splitStats.cardsMin)}m</span>
                <span><i className="rd-dot sp-skills" /> Skills ~{Math.round(splitStats.skillsEstMin)}m</span>
                <span><i className="rd-dot sp-focus" /> {l('Pomodoro & Studios', 'Pomodoro & Studios', 'Pomodoro & Studios')} {Math.round(splitStats.focusOtherMin)}m</span>
              </div>
            </div>
            <div className="rating-bar stats-split-bar">
              {splitStats.cardsMin > 0 && <i className="sp-cards" style={{ width: `${(splitStats.cardsMin / splitStats.sum) * 100}%` }} />}
              {splitStats.skillsEstMin > 0 && <i className="sp-skills" style={{ width: `${(splitStats.skillsEstMin / splitStats.sum) * 100}%` }} />}
              {splitStats.focusOtherMin > 0 && <i className="sp-focus" style={{ width: `${(splitStats.focusOtherMin / splitStats.sum) * 100}%` }} />}
            </div>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>{l('Fällige Karten in den nächsten 30 Tagen', 'Due Cards Next 30 Days', 'Cartes dues sur 30 jours')}</h2>
          <small className="muted">{total30} {l('insgesamt (ohne pausierte & archivierte)', 'total (excl. suspended & archived)', 'au total')}</small>
        </div>
        <div className="forecast" role="img" aria-label={l('Fällige Karten pro Tag, nächste 30 Tage', 'Due cards per day, next 30 days', 'Cartes dues par jour (30 j)')}>
          {forecast.map((f, i) => (
            <div
              key={f.day}
              className="fc-col"
              onMouseEnter={(e) => tip.show(e, <><b>{f.n} {l('Karten', 'cards', 'cartes')}</b><br />{i === 0 ? l('heute (inkl. überfällige)', 'today (incl. overdue)', 'aujourd’hui (incl. retard)') : fmtDay(f.day, locale)}</>)}
              onMouseLeave={tip.hide}
            >
              <i style={{ height: `${(f.n / maxF) * 100}%`, ['--bar-delay' as string]: `${Math.min(i, 18) * 18}ms` }} className={f.n ? 'fc-bar-rise' : 'zero'} />
            </div>
          ))}
        </div>
        <div className="fc-axis">
          <small>{l('heute', 'today', 'auj.')}</small>
          <small>{l('in 2 Wochen', 'in 2 weeks', 'dans 2 sem.')}</small>
          <small>{l('in 30 Tagen', 'in 30 days', 'dans 30 j.')}</small>
        </div>
        <details className="table-view">
          <summary>{l('Als Tabelle', 'As table', 'En tableau')}</summary>
          <table>
            <tbody>
              {forecast
                .filter((f) => f.n)
                .map((f) => (
                  <tr key={f.day}>
                    <td>{fmtDay(f.day, locale)}</td>
                    <td>{f.n}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </details>
      </section>

      {(() => {
        const chrono = analyzeChronotype(data.reviews);
        return (
          <section className="panel chrono-panel">
            <div className="panel-head">
              <div>
                <h2>{l('Lern-Chronotyp & Bestzeiten', 'Study Chronotype & Peak Hours', 'Chronotype & meilleures heures')}</h2>
                <p className="muted small">{chrono.summary}</p>
              </div>
              <span className="badge ok">{chrono.profile}</span>
            </div>
            <div className="chrono-grid">
              {chrono.slots.map((s) => {
                const isBest = chrono.bestSlot?.id === s.id;
                const h = s.accuracy ?? 0;
                return (
                  <div key={s.id} className={`chrono-col${isBest ? ' best' : ''}`} title={`${s.label} Uhr: ${s.total} Antworten${s.accuracy !== null ? ` · ${s.accuracy} % richtig` : ''}`}>
                    <span className="chrono-pct">{s.accuracy !== null ? `${s.accuracy}%` : '–'}</span>
                    <div className="chrono-bar-track">
                      <i style={{ height: `${s.accuracy !== null ? Math.max(8, h) : 4}%` }} />
                    </div>
                    <small className="muted">{s.label}</small>
                    <small className="chrono-n">{s.total}×</small>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      <section className={`panel fold-panel st-panel ${sectionOpen ? '' : 'folded'}`}>
        <div className="fold-head">
          <button type="button" className="fold-toggle" aria-expanded={sectionOpen} onClick={() => setOpen([...openIds], !sectionOpen)}>
            <IconChevronDown size={16} className="fold-chev" />
            <h2>{l('Decks', 'Decks', 'Paquets')}</h2>
            <small className="muted fold-sum">
              {rows.length} {rows.length === 1 ? 'Deck' : 'Decks'} · {allTotals.cards} {l('Karten', 'cards', 'cartes')}
            </small>
          </button>
          {sectionOpen && (
            <span className="row-gap" style={{ flexWrap: 'wrap' }}>
              {archivedCount > 0 && (
                <button type="button" className="link-btn" onClick={() => setShowArchived((v) => !v)}>
                  {showArchived ? l('Archiv ausblenden', 'Hide archive', 'Masquer l’archive') : `${l('Archiv anzeigen', 'Show archive', 'Afficher l’archive')} (${archivedCount})`}
                </button>
              )}
              {groupIds.length > 0 && (
                <>
                  <button type="button" className="link-btn" onClick={() => setOpen(groupIds)}>
                    {l('Alle aufklappen', 'Expand all', 'Tout déplier')}
                  </button>
                  <button type="button" className="link-btn" onClick={() => setOpen([])}>
                    {l('Alle zuklappen', 'Collapse all', 'Tout replier')}
                  </button>
                </>
              )}
              {rows.length > 0 && (
                <button type="button" className="btn ghost sm" onClick={exportCsv} title={l('Deck-Statistiken als CSV-Tabelle herunterladen', 'Download deck statistics as CSV', 'Télécharger en CSV')}>
                  <IconDownload size={14} /> CSV
                </button>
              )}
            </span>
          )}
        </div>
        {sectionOpen && (
          <div className="table-wrap fold-body">
            <table className="deck-stats">
              <thead>
                <tr>
                  <th>{l('Kurs / Ordner / Deck', 'Course / Folder / Deck', 'Cours / Dossier / Paquet')}</th>
                  <th>{l('Karten', 'Cards', 'Cartes')}</th>
                  <th>{l('Fortschritt', 'Progress', 'Progrès')}</th>
                  <th>{l('Fällig', 'Due', 'Dû')}</th>
                  <th>{l('Wiederholt (30 T.)', 'Reviewed (30d)', 'Révisées (30 j)')}</th>
                  <th>{l('Gewusst', 'Recall', 'Réussite')}</th>
                </tr>
              </thead>
              {tree.map((w) => (
                <tbody key={w.id}>
                  {tree.length > 1 && (
                    <tr className="st-ws">
                      <td colSpan={6}>{w.name}</td>
                    </tr>
                  )}
                  {w.courses.flatMap((c) => [
                    groupLine(c.id, c.name, c.totals, 'course', 0),
                    ...(openIds.has(c.id)
                      ? [
                          ...c.folders.flatMap((f) => [groupLine(f.id, f.name, f.totals, 'folder', 1), ...(openIds.has(f.id) ? f.decks.map((r) => deckLine(r, 2)) : [])]),
                          ...c.decks.map((r) => deckLine(r, 1)),
                        ]
                      : []),
                  ])}
                </tbody>
              ))}
            </table>
          </div>
        )}
      </section>
      {tip.node}
    </div>
  );
}

/** Skills: solved tasks of the last 7 days and the best current skill streak. */
function SkillWeek() {
  const { locale, l } = useT();
  const skills = useData().skills ?? [];
  if (!skills.length) return null;
  const days = skillDays(skills, 7);
  const max = Math.max(1, ...days.map((d) => d.tasks));
  const best = bestStreakAll(skills);
  const total = days.reduce((a, d) => a + d.tasks, 0);
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Skills</h2>
        <small className={best ? 'sg-streak on' : 'muted'}>
          {best ? (
            <>
              <IconFlame size={13} /> {l('beste Serie:', 'best streak:', 'meilleure série :')} {best} {best === 1 ? l('Tag', 'day', 'jour') : l('Tage', 'days', 'jours')}
            </>
          ) : (
            l('Erreiche das Tagesziel eines Skills, um eine Serie zu starten', 'Hit a skill daily goal to start a streak', 'Atteignez un objectif quotidien')
          )}
        </small>
      </div>
      <p className="muted small">{total} {l('gelöste Aufgaben in den letzten 7 Tagen', 'tasks solved in the last 7 days', 'exercices résolus (7 j)')}</p>
      <div className="forecast week" role="img" aria-label={l('Gelöste Skill-Aufgaben der letzten 7 Tage', 'Solved skill tasks over last 7 days', 'Exercices sur 7 jours')}>
        {days.map((d) => (
          <div key={d.t} className="fc-col" title={`${d.tasks} ${l('Aufgaben', 'tasks', 'exercices')}`}>
            <i style={{ height: `${(d.tasks / max) * 100}%` }} className={d.tasks ? '' : 'zero'} />
          </div>
        ))}
      </div>
      <div className="fc-axis">
        {days.map((d) => (
          <small key={d.t}>{new Date(d.t).toLocaleDateString(locale, { weekday: 'short' })}</small>
        ))}
      </div>
    </section>
  );
}
