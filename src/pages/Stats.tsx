import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { SeaCreaturesCollection } from '../components/Aquarium';
import { Link, useLocation } from 'react-router-dom';
import { groupTotals, levelCounts, masteryPercent, statsTree, type DeckStat, type StatTotals } from '../lib/stats';
import { ratingBreakdown, statsToCsv, timeOfDayStats, weekdayStats } from '../lib/appExtras';
import { deckUrl, dueCards, setSettings, useData } from '../lib/store';
import { IconCards, IconChart, IconChevronDown, IconDownload, IconFlame, IconFolder, IconPlay, IconPractice, IconShield, IconSparkle } from '../components/Icons';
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

type StatsTab = 'overview' | 'activity' | 'decks';
type DeckSort = 'tree' | 'due' | 'mastery' | 'correct';

export default function Stats() {
  const data = useData();
  const location = useLocation();
  const { locale, t, l } = useT();
  const [tab, setTab] = useState<StatsTab>('overview');
  const [showArchived, setShowArchived] = useState(false);
  const [deckSort, setDeckSort] = useState<DeckSort>('tree');
  const [hmFilter, setHmFilter] = useState<'all' | 'cards' | 'skills'>('all');
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(7);
  const [selectedHmDay, setSelectedHmDay] = useState<number | null>(null);
  const [selectedStudyDay, setSelectedStudyDay] = useState<number | null>(null);
  const [selectedForecastDay, setSelectedForecastDay] = useState<number | null>(null);
  const [selectedWeekday, setSelectedWeekday] = useState<string | null>(null);
  // /stats#meerestiere (or legacy #aquarium) opens Tab 1 and scrolls to the sea creatures collection
  useEffect(() => {
    if (location.hash === '#meerestiere' || location.hash === '#aquarium') {
      setTab('overview');
      window.setTimeout(() => document.getElementById('meerestiere')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 220);
    }
  }, [location.hash]);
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
  const counts = useMemo(() => levelCounts(cards), [cards]);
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
  const days = useMemo(() => {
    const weekday = (new Date(today).getDay() + 6) % 7;
    const start = today - (52 * 7 + weekday) * DAY;
    return Array.from({ length: 52 * 7 + weekday + 1 }, (_, i) => start + i * DAY);
  }, [today]);
  const hmMonths = useMemo(() => {
    const weekCount = Math.ceil(days.length / 7);
    const labels: string[] = new Array(weekCount).fill('');
    let prevMonth = -1;
    let lastLabelWeek = -4;
    for (let w = 0; w < weekCount; w++) {
      const d = days[w * 7];
      if (d === undefined) continue;
      const dt = new Date(d);
      const m = dt.getMonth();
      if (w === 0) {
        const nextWeekDay = days[14];
        const nextM = nextWeekDay !== undefined ? new Date(nextWeekDay).getMonth() : m;
        if (nextM === m) {
          labels[w] = dt.toLocaleDateString(locale, { month: 'short' }).replace(/\.$/, '');
          lastLabelWeek = w;
        }
        prevMonth = m;
      } else if (m !== prevMonth) {
        if (w - lastLabelWeek >= 3) {
          labels[w] = dt.toLocaleDateString(locale, { month: 'short' }).replace(/\.$/, '');
          lastLabelWeek = w;
        }
        prevMonth = m;
      }
    }
    return labels;
  }, [days, locale]);
  const chrono = useMemo(() => analyzeChronotype(data.reviews), [data.reviews]);
  const hmCount = (d: number) => {
    const entry = holisticMap.get(dayKey(d));
    if (!entry) return 0;
    if (hmFilter === 'cards') return entry.cards;
    if (hmFilter === 'skills') return entry.skillTasks;
    return entry.total;
  };
  const { maxDay, activeDays } = useMemo(() => {
    let max = 1;
    let active = 0;
    for (const d of days) {
      const entry = holisticMap.get(dayKey(d));
      const n = !entry ? 0 : hmFilter === 'cards' ? entry.cards : hmFilter === 'skills' ? entry.skillTasks : entry.total;
      if (n > max) max = n;
      if (n > 0) active++;
    }
    return { maxDay: max, activeDays: active };
  }, [days, holisticMap, hmFilter]);
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maxDay) * 4)));

  // ---- forecast: active cards due per day, next 30 days (overdue counts today)
  const { forecast, maxF, total30, peakForecast } = useMemo(() => {
    const buckets = new Array<number>(30).fill(0);
    for (const c of cards) {
      if (c.srs.last === undefined) continue;
      const dueAt = c.srs.due;
      if (dueAt < today + DAY) {
        buckets[0]++;
      } else {
        const idx = Math.floor((dueAt - today) / DAY);
        if (idx >= 1 && idx < 30) buckets[idx]++;
      }
    }
    const list = buckets.map((n, i) => ({ day: today + i * DAY, n, index: i }));
    let max = 1;
    let sum = 0;
    let peak: (typeof list)[number] | null = null;
    for (const f of list) {
      if (f.n > max) max = f.n;
      if (f.n > 0 && (!peak || f.n > peak.n)) peak = f;
      sum += f.n;
    }
    return { forecast: list, maxF: max, total30: sum, peakForecast: peak };
  }, [cards, today]);

  // ---- study time (Pomodoro + learning), configurable 7 / 30 / 90 days
  const rangeSeries = useMemo(() => {
    const cutoff = today - (rangeDays - 1) * DAY;
    const revByDay = new Map<string, typeof data.reviews>();
    for (const r of data.reviews) {
      if (r.at < cutoff) continue;
      const dk = dayKey(r.at);
      const bucket = revByDay.get(dk);
      if (bucket) bucket.push(r);
      else revByDay.set(dk, [r]);
    }
    return Array.from({ length: rangeDays }, (_, i) => {
      const d = today - (rangeDays - 1 - i) * DAY;
      const dk = dayKey(d);
      const dayRev = revByDay.get(dk) ?? [];
      const min = studyMinutesForDay(data, dk);
      const cardsMin = Math.min(min, estimateReviewMinutesForDay(dayRev));
      return { day: d, dk, min, cardsMin };
    });
  }, [data, today, rangeDays]);
  const maxW = Math.max(1, ...rangeSeries.map((w) => w.min));
  const peakStudyDay = useMemo(
    () => rangeSeries.reduce<(typeof rangeSeries)[number] | null>((best, w) => (w.min > 0 && (!best || w.min > best.min) ? w : best), null),
    [rangeSeries],
  );
  const activeStudyDay = useMemo(
    () => (selectedStudyDay !== null ? rangeSeries.find((w) => w.day === selectedStudyDay) ?? null : null),
    [rangeSeries, selectedStudyDay],
  );
  const activeForecastDay = useMemo(
    () => (selectedForecastDay !== null ? forecast.find((f) => f.day === selectedForecastDay) ?? null : null),
    [forecast, selectedForecastDay],
  );
  const activeWeekdayStat = useMemo(
    () => (selectedWeekday !== null ? wdStats.find((w) => w.id === selectedWeekday) ?? null : null),
    [wdStats, selectedWeekday],
  );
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
  const visibleDecks = useMemo(() => (showArchived ? data.decks : activeDecks), [showArchived, data.decks, activeDecks]);
  const rows: DeckStat[] = useMemo(() => {
    const revByDeck = new Map<string, { total: number; known: number }>();
    for (const r of last30) {
      const cur = revByDeck.get(r.deckId);
      if (cur) {
        cur.total++;
        if (r.rating >= 3) cur.known++;
      } else {
        revByDeck.set(r.deckId, { total: 1, known: r.rating >= 3 ? 1 : 0 });
      }
    }
    return visibleDecks.map((d) => {
      const rv = revByDeck.get(d.id);
      const activeCards = d.cards.filter((c) => !c.suspended);
      return {
        deckId: d.id,
        name: d.name,
        cards: activeCards.length,
        mastery: masteryPercent(activeCards),
        due: dueCards(d, now).length,
        reviews: rv?.total ?? 0,
        known: rv?.known ?? 0,
      };
    });
  }, [visibleDecks, last30, today]);
  const bottleneckRow = useMemo(() => {
    const candidates = rows.filter((r) => r.cards > 0 && (r.due > 0 || r.mastery < 85));
    if (!candidates.length) return null;
    return [...candidates].sort((a, b) => (b.due > 0 ? 1 : 0) - (a.due > 0 ? 1 : 0) || a.mastery - b.mastery)[0];
  }, [rows]);
  const bottleneckDeck = bottleneckRow ? data.decks.find((d) => d.id === bottleneckRow.deckId) : undefined;
  const courseNameById = useMemo(() => new Map(data.courses.map((c) => [c.id, c.name])), [data.courses]);
  const sortedFlatRows = useMemo(() => {
    if (deckSort === 'tree') return [];
    const copy = [...rows];
    if (deckSort === 'due') {
      return copy.sort((a, b) => b.due - a.due || a.mastery - b.mastery || a.name.localeCompare(b.name, 'de'));
    }
    if (deckSort === 'mastery') {
      return copy.sort((a, b) => (a.cards > 0 ? 0 : 1) - (b.cards > 0 ? 0 : 1) || a.mastery - b.mastery || b.due - a.due || a.name.localeCompare(b.name, 'de'));
    }
    // 'correct': lowest recall first (decks without reviews in last 30 days at bottom)
    const rate = (r: DeckStat) => (r.reviews > 0 ? r.known / r.reviews : 2);
    return copy.sort((a, b) => rate(a) - rate(b) || b.due - a.due || a.name.localeCompare(b.name, 'de'));
  }, [rows, deckSort]);
  const tree = useMemo(() => statsTree({ ...data, decks: visibleDecks }, rows), [data, visibleDecks, rows]);
  const allTotals = useMemo(() => groupTotals(rows), [rows]);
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
  const deckLine = (r: DeckStat, depth: number, showCourse = false) => {
    const deck = data.decks.find((d) => d.id === r.deckId)!;
    const courseName = showCourse ? courseNameById.get(deck.courseId) : undefined;
    return (
      <tr key={r.deckId} className={`st-deck depth-${depth}`}>
        <td>
          <span className="st-name">
            <IconCards size={14} />
            <span className="st-name-copy">
              <Link to={deckUrl(data, deck)} title={r.name}>
                {r.name}
              </Link>
              {courseName && <small className="muted st-course-sub">{courseName}</small>}
            </span>
            {deck.archived && <small className="muted"> (Archiv)</small>}
            {r.due > 0 && !deck.archived && (
              <Link
                to={deckUrl(data, deck, 'learn')}
                className="btn primary sm st-learn-btn"
                title={l(`${r.due} fällige Karten üben`, `Practice ${r.due} due cards`, `Réviser ${r.due} cartes dues`)}
              >
                <IconPlay size={11} /> {l('Üben', 'Study', 'Réviser')}
              </Link>
            )}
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

      <div className="stats-tabs" role="tablist" aria-label={l('Statistik-Bereiche', 'Statistics sections', 'Sections des statistiques')}>
        {(
          [
            ['overview', l('Überblick & Meerestiere', 'Overview & Sea Creatures', 'Aperçu & Animaux marins'), <IconSparkle key="ov" size={15} />],
            ['activity', l('Aktivität & Prognose', 'Activity & Forecast', 'Activité & Prévisions'), <IconChart key="ac" size={15} />],
            ['decks', l('Decks & Details', 'Decks & Details', 'Paquets & Détails'), <IconCards key="dk" size={15} />],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`stats-tab${tab === id ? ' on' : ''}`}
            onClick={() => setTab(id)}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="stat-tiles">
            <div className="stat-tile">
              <small>{l('Lernserie', 'Study Streak', 'Série')}</small>
              <b>{animStreak}</b>
              <span>
                {l('Tage in Folge', 'days in a row', 'jours de suite')}{longestStreak > curStreak ? ` · ${l('Rekord:', 'Best:', 'Record :')} ${longestStreak}` : longestStreak > 0 ? ` · ${l('Rekord!', 'Record!', 'Record !')}` : ''}
              </span>
              <div className="stat-tile-meta">
                <span className="streak-shield-pill">
                  <IconShield size={14} /> {l('Schutz:', 'Freeze:', 'Gel :')} {data.game?.streakFreezes ?? 1}/2
                </span>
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
              <div className="stat-tile-meta">
                <div className="seg compact stat-range-seg" role="radiogroup" aria-label={l('Zeitraum für Lernzeit', 'Study time range', 'Période du temps d’étude')}>
                  {([7, 30, 90] as const).map((d) => (
                    <button key={d} type="button" role="radio" aria-checked={rangeDays === d} className={rangeDays === d ? 'on' : ''} onClick={() => setRangeDays(d)}>
                      {d}{l('T', 'd', 'j')}
                    </button>
                  ))}
                </div>
              </div>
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

          <section className="panel creatures-panel" id="meerestiere">
            <div className="panel-head">
              <h2>{l('Meerestiere für dein Banner', 'Sea Creatures for Your Banner', 'Animaux marins pour votre bannière')}</h2>
              <small className="muted">
                {l(
                  'Schalte Tiere durchs Lernen frei und aktiviere bis zu 5 für dein Startseiten-Banner bei Pip',
                  'Unlock sea creatures as you study and activate up to 5 for your home banner with Pip',
                  'Débloquez des animaux marins en étudiant et activez-en jusqu’à 5 pour votre bannière avec Pip',
                )}
              </small>
            </div>
            <SeaCreaturesCollection />
          </section>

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
        </>
      )}

      {tab === 'activity' && (
        <>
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
              <div className="hm-wrap">
                <div className="hm-months" aria-hidden="true">
                  {hmMonths.map((label, w) => (
                    <span key={w}>{label}</span>
                  ))}
                </div>
                <div className="hm-weekdays" aria-hidden="true">
                  <span>{l('Mo', 'Mon', 'Lun')}</span>
                  <span />
                  <span>{l('Mi', 'Wed', 'Mer')}</span>
                  <span />
                  <span>{l('Fr', 'Fri', 'Ven')}</span>
                  <span />
                  <span />
                </div>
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
            </div>
            <div className="hm-legend" aria-hidden="true">
              <small>{l('weniger', 'less', 'moins')}</small>
              {[0, 1, 2, 3, 4].map((lv) => (
                <span key={lv} className={`hm l${lv}`} />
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

          <section className="panel">
            <div className="panel-head" style={{ gap: 10, flexWrap: 'wrap' }}>
              <div>
                <h2>{l('Lernzeit pro Tag', 'Daily Study Time', 'Temps d’étude quotidien')}</h2>
                <small className="muted">
                  {fmtMinutes(totalRangeMin)} · {l('automatisch beim Lernen & mit Pomodoro gemessen', 'tracked automatically during study & Pomodoro', 'mesuré automatiquement')}
                  {peakStudyDay && (
                    <>
                      {' · '}
                      <button
                        type="button"
                        className="link-btn small"
                        onClick={() => setSelectedStudyDay(peakStudyDay.day)}
                      >
                        {l('Spitzentag:', 'Peak day:', 'Pic :')} {fmtDay(peakStudyDay.day, locale)} ({fmtMinutes(peakStudyDay.min)})
                      </button>
                    </>
                  )}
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
            <div className={`forecast ${rangeDays === 7 ? 'week' : ''}`} role="group" aria-label={l(`Lernminuten der letzten ${rangeDays} Tage`, `Study minutes last ${rangeDays} days`, `Minutes d’étude (${rangeDays} j)`)}>
              {rangeSeries.map((w, idx) => {
                const isSel = selectedStudyDay === w.day;
                const isPeak = peakStudyDay?.day === w.day;
                const label = `${fmtDay(w.day, locale)}: ${fmtMinutes(w.min)}`;
                return (
                  <button
                    key={w.day}
                    type="button"
                    className={`fc-col${isSel ? ' sel' : ''}${isPeak ? ' peak' : ''}`}
                    aria-label={label}
                    aria-pressed={isSel}
                    onClick={() => setSelectedStudyDay((cur) => (cur === w.day ? null : w.day))}
                    onFocus={(e) => tip.show(e, <><b>{fmtMinutes(w.min)}</b><br />{fmtDay(w.day, locale)}</>)}
                    onBlur={tip.hide}
                    onMouseEnter={(e) => tip.show(e, <><b>{fmtMinutes(w.min)}</b><br />{fmtDay(w.day, locale)}</>)}
                    onMouseLeave={tip.hide}
                  >
                    <i style={{ height: `${(w.min / maxW) * 100}%`, ['--bar-delay' as string]: `${Math.min(idx, 20) * 18}ms` }} className={w.min ? 'fc-bar-rise' : 'zero'} />
                  </button>
                );
              })}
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
            {activeStudyDay && (
              <div className="hm-day-detail">
                <div className="hm-day-detail-copy">
                  <b>{fmtDay(activeStudyDay.day, locale)}</b>
                  <span>
                    {fmtMinutes(activeStudyDay.min)} {l('gesamt', 'total', 'au total')}
                    {activeStudyDay.cardsMin > 0 ? ` · ${fmtMinutes(activeStudyDay.cardsMin)} ${l('Karten', 'cards', 'cartes')}` : ''}
                    {peakStudyDay?.day === activeStudyDay.day ? ` · ${l('Spitzentag im Zeitraum', 'Peak day in range', 'Jour record')}` : ''}
                  </span>
                </div>
                <button type="button" className="icon-btn xs" aria-label={l('Schließen', 'Close', 'Fermer')} onClick={() => setSelectedStudyDay(null)}>
                  ×
                </button>
              </div>
            )}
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
            <div className="panel-head" style={{ gap: 8, flexWrap: 'wrap' }}>
              <div>
                <h2>{l('Fällige Karten in den nächsten 30 Tagen', 'Due Cards Next 30 Days', 'Cartes dues sur 30 jours')}</h2>
                <small className="muted">
                  {total30} {l('insgesamt (ohne pausierte & archivierte)', 'total (excl. suspended & archived)', 'au total')}
                </small>
              </div>
              {peakForecast && (
                <button
                  type="button"
                  className={`chip sm${selectedForecastDay === peakForecast.day ? ' on' : ''}`}
                  onClick={() => setSelectedForecastDay((cur) => (cur === peakForecast.day ? null : peakForecast.day))}
                >
                  {l('Spitzentag:', 'Peak day:', 'Pic :')}{' '}
                  {peakForecast.index === 0 ? l('heute', 'today', 'auj.') : fmtDay(peakForecast.day, locale)} ({peakForecast.n})
                </button>
              )}
            </div>
            <div className="forecast" role="group" aria-label={l('Fällige Karten pro Tag, nächste 30 Tage', 'Due cards per day, next 30 days', 'Cartes dues par jour (30 j)')}>
              {forecast.map((f, i) => {
                const isSel = selectedForecastDay === f.day;
                const isPeak = peakForecast?.day === f.day;
                const dayLabel = i === 0 ? l('heute (inkl. überfällige)', 'today (incl. overdue)', 'aujourd’hui (incl. retard)') : fmtDay(f.day, locale);
                return (
                  <button
                    key={f.day}
                    type="button"
                    className={`fc-col${i === 0 ? ' today' : ''}${isSel ? ' sel' : ''}${isPeak ? ' peak' : ''}`}
                    aria-label={`${dayLabel}: ${f.n} ${l('Karten', 'cards', 'cartes')}`}
                    aria-pressed={isSel}
                    onClick={() => setSelectedForecastDay((cur) => (cur === f.day ? null : f.day))}
                    onFocus={(e) => tip.show(e, <><b>{f.n} {l('Karten', 'cards', 'cartes')}</b><br />{dayLabel}</>)}
                    onBlur={tip.hide}
                    onMouseEnter={(e) => tip.show(e, <><b>{f.n} {l('Karten', 'cards', 'cartes')}</b><br />{dayLabel}</>)}
                    onMouseLeave={tip.hide}
                  >
                    <i
                      style={{ height: `${(f.n / maxF) * 100}%`, ['--bar-delay' as string]: `${Math.min(i, 18) * 18}ms` }}
                      className={`${f.n ? 'fc-bar-rise' : 'zero'}${i === 0 ? ' today' : ''}`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="fc-axis">
              <small><b style={{ color: 'var(--warn-ink, #d97706)' }}>{l('heute', 'today', 'auj.')}</b></small>
              <small>{l('in 2 Wochen', 'in 2 weeks', 'dans 2 sem.')}</small>
              <small>{l('in 30 Tagen', 'in 30 days', 'dans 30 j.')}</small>
            </div>
            {activeForecastDay && (
              <div className="hm-day-detail">
                <div className="hm-day-detail-copy">
                  <b>
                    {activeForecastDay.index === 0
                      ? l('Heute (inkl. überfällige)', 'Today (incl. overdue)', 'Aujourd’hui (incl. retard)')
                      : fmtDay(activeForecastDay.day, locale)}
                  </b>
                  <span>
                    {activeForecastDay.n} {l('fällige Karten', 'due cards', 'cartes dues')}
                    {peakForecast?.day === activeForecastDay.day ? ` · ${l('Spitzentag der nächsten 30 Tage', 'Peak day in next 30 days', 'Jour le plus chargé')}` : ''}
                  </span>
                </div>
                <button type="button" className="icon-btn xs" aria-label={l('Schließen', 'Close', 'Fermer')} onClick={() => setSelectedForecastDay(null)}>
                  ×
                </button>
              </div>
            )}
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

          <SkillWeek />
        </>
      )}

      {tab === 'decks' && (
        <>
          {cards.length > 0 && (
            <section className="panel stats-maturity-panel">
              <div className="panel-head">
                <div>
                  <h2>{l('Gedächtnis-Reifegrad', 'Memory Maturity', 'Maturité mémorielle')}</h2>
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
            {data.reviews.length > 0 && (
              <div className="insight-card" style={{ marginTop: 14 }}>
                <h3>{l('Nach Wochentag', 'By weekday', 'Par jour')}</h3>
                <div className="forecast week" style={{ height: 90 }} role="group" aria-label={l('Trefferquote nach Wochentag', 'Recall by weekday', 'Réussite par jour')}>
                  {wdStats.map((w) => {
                    const isSel = selectedWeekday === w.id;
                    const summary = w.percent === null ? l('Keine Daten', 'No data', 'Aucune donnée') : `${w.percent}% ${l('gewusst', 'recall', 'réussi')}`;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        className={`fc-col${isSel ? ' sel' : ''}`}
                        aria-label={`${w.label}: ${summary} (${w.total} ${l('Antworten', 'reviews', 'réponses')})`}
                        aria-pressed={isSel}
                        onClick={() => setSelectedWeekday((cur) => (cur === w.id ? null : w.id))}
                        onFocus={(e) => tip.show(e, <><b>{summary}</b><br />{w.label} · {w.total} {l('Antworten', 'reviews', 'réponses')}</>)}
                        onBlur={tip.hide}
                        onMouseEnter={(e) => tip.show(e, <><b>{summary}</b><br />{w.label} · {w.total} {l('Antworten', 'reviews', 'réponses')}</>)}
                        onMouseLeave={tip.hide}
                      >
                        <i style={{ height: `${w.percent ?? 0}%` }} className={w.total ? '' : 'zero'} />
                      </button>
                    );
                  })}
                </div>
                <div className="fc-axis">
                  {wdStats.map((w) => (
                    <small key={w.id}>{w.label}</small>
                  ))}
                </div>
                {activeWeekdayStat && (
                  <div className="hm-day-detail">
                    <div className="hm-day-detail-copy">
                      <b>{activeWeekdayStat.label}</b>
                      <span>
                        {activeWeekdayStat.percent === null
                          ? l('Keine Antworten an diesem Wochentag', 'No reviews on this weekday', 'Aucune réponse ce jour')
                          : `${activeWeekdayStat.percent}% ${l('gewusst', 'recall', 'réussi')} · ${activeWeekdayStat.total} ${l('Antworten', 'reviews', 'réponses')}`}
                      </span>
                    </div>
                    <button type="button" className="icon-btn xs" aria-label={l('Schließen', 'Close', 'Fermer')} onClick={() => setSelectedWeekday(null)}>
                      ×
                    </button>
                  </div>
                )}
              </div>
            )}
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
                        {sk.streak > 0 ? (
                          <>
                            <IconFlame size={13} style={{ color: 'var(--c1, #f97316)', verticalAlign: '-2px', marginRight: 2 }} />
                            {sk.streak} {l('Tage Serie', 'day streak', 'j. de série')}
                          </>
                        ) : (
                          l('Bereit zum Üben', 'Ready to practice', 'Prêt')
                        )}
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
                  {rows.length > 1 && (
                    <div className="seg compact" role="radiogroup" aria-label={l('Decks sortieren', 'Sort decks', 'Trier les paquets')}>
                      {(
                        [
                          ['tree', l('Ordner', 'Folders', 'Dossiers')],
                          ['due', l('Fällig', 'Due', 'Dû')],
                          ['mastery', l('Fortschritt', 'Progress', 'Progrès')],
                          ['correct', l('Gewusst', 'Recall', 'Réussite')],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={deckSort === id}
                          className={deckSort === id ? 'on' : ''}
                          onClick={() => setDeckSort(id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                  {archivedCount > 0 && (
                    <button type="button" className="link-btn" onClick={() => setShowArchived((v) => !v)}>
                      {showArchived ? l('Archiv ausblenden', 'Hide archive', 'Masquer l’archive') : `${l('Archiv anzeigen', 'Show archive', 'Afficher l’archive')} (${archivedCount})`}
                    </button>
                  )}
                  {deckSort === 'tree' && groupIds.length > 0 && (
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
                      <th>{deckSort === 'tree' ? l('Kurs / Ordner / Deck', 'Course / Folder / Deck', 'Cours / Dossier / Paquet') : l('Deck', 'Deck', 'Paquet')}</th>
                      <th>{l('Karten', 'Cards', 'Cartes')}</th>
                      <th>{l('Fortschritt', 'Progress', 'Progrès')}</th>
                      <th>{l('Fällig', 'Due', 'Dû')}</th>
                      <th>{l('Wiederholt (30 T.)', 'Reviewed (30d)', 'Révisées (30 j)')}</th>
                      <th>{l('Gewusst', 'Recall', 'Réussite')}</th>
                    </tr>
                  </thead>
                  {deckSort === 'tree' ? (
                    tree.map((w) => (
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
                    ))
                  ) : (
                    <tbody>{sortedFlatRows.map((r) => deckLine(r, 0, true))}</tbody>
                  )}
                </table>
              </div>
            )}
          </section>
        </>
      )}
      {tip.node}
    </div>
  );
}

/** Skills: solved tasks of the last 7 days and the best current skill streak. */
function SkillWeek() {
  const { locale, l } = useT();
  const skills = useData().skills ?? [];
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  if (!skills.length) return null;
  const days = skillDays(skills, 7);
  const max = Math.max(1, ...days.map((d) => d.tasks));
  const best = bestStreakAll(skills);
  const total = days.reduce((a, d) => a + d.tasks, 0);
  const active = selectedDay !== null ? days.find((d) => d.t === selectedDay) ?? null : null;
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Skills</h2>
        <small className={best ? 'sg-streak on' : 'muted'}>
          {best ? (
            <>
              <IconFlame size={13} style={{ color: 'var(--c1, #f97316)', verticalAlign: '-2px' }} /> {l('beste Serie:', 'best streak:', 'meilleure série :')} {best} {best === 1 ? l('Tag', 'day', 'jour') : l('Tage', 'days', 'jours')}
            </>
          ) : (
            l('Erreiche das Tagesziel eines Skills, um eine Serie zu starten', 'Hit a skill daily goal to start a streak', 'Atteignez un objectif quotidien')
          )}
        </small>
      </div>
      <p className="muted small">{total} {l('gelöste Aufgaben in den letzten 7 Tagen', 'tasks solved in the last 7 days', 'exercices résolus (7 j)')}</p>
      <div className="forecast week" role="group" aria-label={l('Gelöste Skill-Aufgaben der letzten 7 Tage', 'Solved skill tasks over last 7 days', 'Exercices sur 7 jours')}>
        {days.map((d) => {
          const isSel = selectedDay === d.t;
          return (
            <button
              key={d.t}
              type="button"
              className={`fc-col${isSel ? ' sel' : ''}`}
              title={`${fmtDay(d.t, locale)}: ${d.tasks} ${l('Aufgaben', 'tasks', 'exercices')}`}
              aria-label={`${fmtDay(d.t, locale)}: ${d.tasks} ${l('Aufgaben', 'tasks', 'exercices')}`}
              aria-pressed={isSel}
              onClick={() => setSelectedDay((cur) => (cur === d.t ? null : d.t))}
            >
              <i style={{ height: `${(d.tasks / max) * 100}%` }} className={d.tasks ? '' : 'zero'} />
            </button>
          );
        })}
      </div>
      <div className="fc-axis">
        {days.map((d) => (
          <small key={d.t}>{new Date(d.t).toLocaleDateString(locale, { weekday: 'short' })}</small>
        ))}
      </div>
      {active && (
        <div className="hm-day-detail">
          <div className="hm-day-detail-copy">
            <b>{fmtDay(active.t, locale)}</b>
            <span>{active.tasks} {l('gelöste Skill-Aufgaben', 'solved skill tasks', 'exercices résolus')}</span>
          </div>
          <button type="button" className="icon-btn xs" aria-label={l('Schließen', 'Close', 'Fermer')} onClick={() => setSelectedDay(null)}>
            ×
          </button>
        </div>
      )}
    </section>
  );
}
