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
import { WeekReview } from '../components/WeekReview';
import { analyzeChronotype } from '../lib/chronotype';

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
const fmtDay = (t: number) => new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });

export default function Stats() {
  const data = useData();
  const [showArchived, setShowArchived] = useState(false);
  const [hmFilter, setHmFilter] = useState<'all' | 'cards' | 'skills'>('all');
  // /stats#aquarium (from the start page or a „new inhabitant“ message) jumps to the aquarium
  useEffect(() => {
    if (window.location.hash === '#aquarium') window.setTimeout(() => document.getElementById('aquarium')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  }, []);
  useEffect(() => {
    document.title = 'Statistik – Merkora';
  }, []);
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

  // ---- study time (Pomodoro + learning), last 7 days
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = today - (6 - i) * DAY;
    return { day: d, min: data.game.minutesByDay?.[dayKey(d)] ?? 0 };
  });
  const maxW = Math.max(1, ...week.map((w) => w.min));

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
          <h1>Statistik</h1>
          <p className="page-intro">So läuft dein Lernen: gelernte Karten, Serie, Lernzeit und wie gut du deine Decks schon kannst.</p>
        </div>
      </header>

      <div className="stat-tiles">
        <div className="stat-tile">
          <small>Lernserie</small>
          <b>{curStreak}</b>
          <span>
            Tage in Folge{longestStreak > curStreak ? ` · Rekord: ${longestStreak}` : longestStreak > 0 ? ' · Rekord!' : ''}
          </span>
          <div className="stat-tile-meta">
            <span className="streak-shield-pill">🛡️ Schutz: {data.game?.streakFreezes ?? 1}/2</span>
          </div>
        </div>
        <div className="stat-tile">
          <small>{skillsSummary.totalSkills > 0 ? 'Lerneinheiten' : 'Wiederholungen'}</small>
          <b>{units30}</b>
          <span>
            {last30.length > 0 && skillTasks30 > 0
              ? `${last30.length} Karten · ${skillTasks30} Skill-Aufgaben (30 T.)`
              : skillTasks30 > 0
                ? 'Skill-Aufgaben (30 Tage)'
                : 'in den letzten 30 Tagen'}
          </span>
        </div>
        <div className="stat-tile">
          <small>Gewusst</small>
          <b>{correct30 === null ? '–' : `${correct30}%`}</b>
          <span>
            {last30.length > 0 && skillAcc.settled > 0
              ? 'Karten & Skill-Aufgaben'
              : skillAcc.settled > 0
                ? 'Skill-Aufgaben (ohne Hilfe)'
                : '„Gut“ oder „Einfach“ (30 Tage)'}
          </span>
        </div>
        <div className="stat-tile">
          <small>Lernzeit</small>
          <b>{fmtMinutes(week.reduce((a, w) => a + w.min, 0))}</b>
          <span>in den letzten 7 Tagen</span>
        </div>
        <div className="stat-tile">
          <small>Gemeistert</small>
          <b>{counts.mastered}</b>
          <span>von {cards.length} aktiven Karten</span>
          {skillsSummary.totalLessons > 0 && (
            <div className="stat-tile-meta">
              <small className="muted">
                {skillsSummary.masteredLessons}/{skillsSummary.totalLessons} Skill-Lektionen
              </small>
            </div>
          )}
        </div>
      </div>

      <WeekReview always />

      {(bestTod || bottleneckDeck || studioLogs.length > 0) && (
        <section className="panel stats-diag-card" aria-label="Lern-Diagnose">
          <div className="panel-head">
            <h2>Lern-Diagnose &amp; nächster Hebel</h2>
            <small className="muted">Automatisch aus deinen Wiederholungen &amp; Studios</small>
          </div>
          <div className="stats-diag-grid">
            {bestTod && (
              <div className="stats-diag-item">
                <small className="muted">Stärkste Tageszeit</small>
                <b>{bestTod.label} ({bestTod.percent} % sicher)</b>
                <span className="muted small">Basierend auf {bestTod.total} Wiederholungen</span>
              </div>
            )}
            {bottleneckDeck && bottleneckRow && (
              <div className="stats-diag-item">
                <small className="muted">Größter Lernhebel</small>
                <b>{bottleneckDeck.name}</b>
                <div className="row-gap" style={{ marginTop: 4 }}>
                  <span className="muted small">
                    {bottleneckRow.mastery}% beherrscht · {bottleneckRow.due} fällig
                  </span>
                  <Link to={deckUrl(data, bottleneckDeck, 'learn')} className="btn primary sm">
                    Jetzt üben
                  </Link>
                </div>
              </div>
            )}
            {studioLogs.length > 0 && (
              <div className="stats-diag-item">
                <small className="muted">Kreativ- &amp; Praxis-Studios</small>
                <b>{studioLogs.map((s) => `${s.label.replace(' Studio', '')}: ${s.metricText}`).join(' · ')}</b>
                <span className="muted small">Lokal aus deinen Studio-Apps erfasst</span>
              </div>
            )}
          </div>
        </section>
      )}

      {(skillsSummary.totalSkills > 0 || studioLogs.length > 0) && (
        <section className="panel" aria-label="Skills und Studios">
          <div className="panel-head">
            <h2>
              <IconPractice size={18} /> Skills &amp; Praxis-Studios
            </h2>
            <small className="muted">
              {skillsSummary.masteredLessons}/{skillsSummary.totalLessons} Lektionen · {skillsSummary.solvedTasks} Aufgaben gelöst
              {skillsSummary.bestStreak > 0 ? ` · Top-Serie ${skillsSummary.bestStreak}T` : ''}
            </small>
          </div>
          {skillsSummary.items.length > 0 && (
            <div className="stats-skills-grid">
              {skillsSummary.items.map((sk) => (
                <Link key={sk.id} to={`/skills/${sk.id}`} className="stats-skill-card">
                  <div className="row-between">
                    <b>{sk.title}</b>
                    <small className="muted">
                      {sk.done}/{sk.total} Lektionen
                    </small>
                  </div>
                  <div className="lesson-progress-track">
                    <div className="lesson-progress-fill" style={{ width: `${Math.round(sk.share * 100)}%` }} />
                  </div>
                  <small className="muted">
                    {sk.streak > 0 ? `🔥 ${sk.streak} Tage Serie` : 'Bereit zum Üben'}
                    {sk.weakCount > 0 ? ` · ${sk.weakCount} schwach` : ''}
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
                  {st.streakDays > 0 && <small>{st.streakDays}T Serie</small>}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="panel aquarium-panel" id="aquarium">
        <div className="panel-head">
          <h2>Dein Aquarium</h2>
          <small className="muted">für jeden Lernerfolg zieht jemand Neues ein</small>
        </div>
        <Aquarium />
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Lernaktivität im letzten Jahr</h2>
            <small className="muted">
              {activeDays} Lerntage · {hmFilter === 'all' ? 'Karten & Skills' : hmFilter === 'cards' ? 'nur Karten' : 'nur Skills'}
            </small>
          </div>
          <div className="hm-filters seg compact" role="radiogroup" aria-label="Aktivitätsfilter">
            {(
              [
                ['all', 'Alle'],
                ['cards', 'Karten'],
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
          <div className="heatmap" role="img" aria-label={`Aktivität pro Tag, ${activeDays} Lerntage im letzten Jahr`}>
            {days.map((d) => {
              const k = dayKey(d);
              const entry = holisticMap.get(k);
              const n = hmCount(d);
              return (
                <span
                  key={d}
                  className={`hm l${level(n)}`}
                  tabIndex={-1}
                  onMouseEnter={(e) =>
                    tip.show(
                      e,
                      <>
                        <b>{n} Einheiten</b> ({entry?.cards ?? 0} Karten · {entry?.skillTasks ?? 0} Skill-Aufgaben)
                        {entry?.xp ? ` · ${entry.xp} XP` : ''}
                        <br />
                        {fmtDay(d)}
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
          <small>weniger</small>
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className={`hm l${l}`} />
          ))}
          <small>mehr</small>
        </div>
      </section>

      {data.reviews.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <h2>Wann lernst du am besten?</h2>
            <small className="muted">
              {bestTod ? `Beste Zeit: ${bestTod.label} (${bestTod.percent}% gewusst)` : 'Trefferquote nach Tageszeit & Wochentag'}
            </small>
          </div>
          <div className="stats-insights-grid">
            <div className="insight-card">
              <h3>Nach Tageszeit</h3>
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
              <h3>Nach Wochentag</h3>
              <div className="forecast week" style={{ height: 90 }}>
                {wdStats.map((w) => (
                  <div
                    key={w.id}
                    className="fc-col"
                    onMouseEnter={(e) => tip.show(e, <><b>{w.percent === null ? 'Keine Daten' : `${w.percent}% gewusst`}</b><br />{w.label} · {w.total} Antworten</>)}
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
                <small className="muted">Bewertungen (letzte 30 Tage · {ratings30.total} Antworten)</small>
                <div className="rating-legend">
                  <span><i className="rd-dot r1" /> Nochmal {Math.round((ratings30[1] / ratings30.total) * 100)}%</span>
                  <span><i className="rd-dot r2" /> Schwer {Math.round((ratings30[2] / ratings30.total) * 100)}%</span>
                  <span><i className="rd-dot r3" /> Gut {Math.round((ratings30[3] / ratings30.total) * 100)}%</span>
                  <span><i className="rd-dot r4" /> Einfach {Math.round((ratings30[4] / ratings30.total) * 100)}%</span>
                </div>
              </div>
              <div className="rating-bar" aria-label="Verteilung der Bewertungen">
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
        <div className="panel-head">
          <h2>Lernzeit pro Tag</h2>
          <small className="muted">automatisch beim Lernen &amp; mit Pomodoro gemessen</small>
        </div>
        <div className="forecast week" role="img" aria-label="Lernminuten der letzten 7 Tage">
          {week.map((w) => (
            <div
              key={w.day}
              className="fc-col"
              onMouseEnter={(e) => tip.show(e, <><b>{fmtMinutes(w.min)}</b><br />{fmtDay(w.day)}</>)}
              onMouseLeave={tip.hide}
            >
              <i style={{ height: `${(w.min / maxW) * 100}%` }} className={w.min ? '' : 'zero'} />
            </div>
          ))}
        </div>
        <div className="fc-axis">
          {week.map((w) => (
            <small key={w.day}>{new Date(w.day).toLocaleDateString('de-DE', { weekday: 'short' })}</small>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Fällige Karten in den nächsten 30 Tagen</h2>
          <small className="muted">{total30} insgesamt (ohne pausierte & archivierte)</small>
        </div>
        <div className="forecast" role="img" aria-label="Fällige Karten pro Tag, nächste 30 Tage">
          {forecast.map((f, i) => (
            <div
              key={f.day}
              className="fc-col"
              onMouseEnter={(e) => tip.show(e, <><b>{f.n} Karten</b><br />{i === 0 ? 'heute (inkl. überfällige)' : fmtDay(f.day)}</>)}
              onMouseLeave={tip.hide}
            >
              <i style={{ height: `${(f.n / maxF) * 100}%` }} className={f.n ? '' : 'zero'} />
            </div>
          ))}
        </div>
        <div className="fc-axis">
          <small>heute</small>
          <small>in 2 Wochen</small>
          <small>in 30 Tagen</small>
        </div>
        <details className="table-view">
          <summary>Als Tabelle</summary>
          <table>
            <tbody>
              {forecast
                .filter((f) => f.n)
                .map((f) => (
                  <tr key={f.day}>
                    <td>{fmtDay(f.day)}</td>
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
                <h2>Lern-Chronotyp &amp; Bestzeiten</h2>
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
            <h2>Decks</h2>
            <small className="muted fold-sum">
              {rows.length} {rows.length === 1 ? 'Deck' : 'Decks'} · {allTotals.cards} Karten
            </small>
          </button>
          {sectionOpen && (
            <span className="row-gap" style={{ flexWrap: 'wrap' }}>
              {archivedCount > 0 && (
                <button type="button" className="link-btn" onClick={() => setShowArchived((v) => !v)}>
                  {showArchived ? 'Archiv ausblenden' : `Archiv anzeigen (${archivedCount})`}
                </button>
              )}
              {groupIds.length > 0 && (
                <>
                  <button type="button" className="link-btn" onClick={() => setOpen(groupIds)}>
                    Alle aufklappen
                  </button>
                  <button type="button" className="link-btn" onClick={() => setOpen([])}>
                    Alle zuklappen
                  </button>
                </>
              )}
              {rows.length > 0 && (
                <button type="button" className="btn ghost sm" onClick={exportCsv} title="Deck-Statistiken als CSV-Tabelle herunterladen">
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
                  <th>Kurs / Ordner / Deck</th>
                  <th>Karten</th>
                  <th>Fortschritt</th>
                  <th>Fällig</th>
                  <th>Wiederholt (30 T.)</th>
                  <th>Gewusst</th>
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
              <IconFlame size={13} /> beste Serie: {best} {best === 1 ? 'Tag' : 'Tage'}
            </>
          ) : (
            'Erreiche das Tagesziel eines Skills, um eine Serie zu starten'
          )}
        </small>
      </div>
      <p className="muted small">{total} gelöste Aufgaben in den letzten 7 Tagen</p>
      <div className="forecast week" role="img" aria-label="Gelöste Skill-Aufgaben der letzten 7 Tage">
        {days.map((d) => (
          <div key={d.t} className="fc-col" title={`${d.tasks} Aufgaben`}>
            <i style={{ height: `${(d.tasks / max) * 100}%` }} className={d.tasks ? '' : 'zero'} />
          </div>
        ))}
      </div>
      <div className="fc-axis">
        {days.map((d) => (
          <small key={d.t}>{new Date(d.t).toLocaleDateString('de-DE', { weekday: 'short' })}</small>
        ))}
      </div>
    </section>
  );
}
