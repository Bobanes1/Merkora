import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { deckUrl, recordMasterySnapshot, useData } from '../lib/store';
import { reviewWeekKey, weekReview } from '../lib/weekly';
import { Mascot } from './Mascot';

const fmtMin = (m: number) =>
  m > 0 && m < 1
    ? '< 1 Min.'
    : Math.round(m) < 60
      ? `${Math.round(m)} Min.`
      : `${Math.floor(Math.round(m) / 60)} Std. ${Math.round(m) % 60 ? `${Math.round(m) % 60} Min.` : ''}`.trim();

/** Takes the daily mastery snapshot – mounted once in the layout. */
export function MasterySnapshots() {
  useEffect(() => {
    recordMasterySnapshot();
    const t = setInterval(() => recordMasterySnapshot(), 60 * 60 * 1000);
    return () => clearInterval(t);
  }, []);
  return null;
}

/**
 * „Deine Woche“: cards, time, accuracy, new cards and the decks that grew most.
 * On the start page it appears on Sunday and Monday; in the statistics it is always there.
 */
export function WeekReview({ always = false }: { always?: boolean }) {
  const data = useData();
  const week = reviewWeekKey();
  if (!always && !week) return null;
  const w = weekReview(data);
  const hasActivity = w.totalUnits > 0 || w.minutes > 0 || w.skillLessonsDone > 0;
  if (!always && !hasActivity) return null;
  const diff = w.totalUnits - w.prevTotalUnits;
  const say =
    !hasActivity
      ? 'Diese Woche war ruhig – nächste Woche packen wir’s!'
      : diff > 0 && w.prevTotalUnits > 0
        ? `${diff} Lerneinheiten mehr als letzte Woche!`
        : w.activeDays >= 6
          ? 'Fast jeden Tag gelernt – vorbildlich!'
          : 'Schön, dass du drangeblieben bist.';

  return (
    <section className={'panel week-review' + (always ? '' : ' compact')} aria-label="Wochenrückblick">
      <div className="panel-head">
        <h2>Deine Woche</h2>
        {/* on the start page Pip is already in the banner: only his line, no second Pip */}
        {!always && <span className="week-say">{say}</span>}
      </div>
      {always && (
        <div className="week-top">
          <Mascot who="pip" mood={hasActivity ? 'cheer' : 'wave'} size={72} say={say} />
        </div>
      )}
      <div className="week-tiles">
        <div>
          <b>{w.reviews}</b>
          <small>Karten wiederholt</small>
          {w.prevReviews > 0 && <em className={w.reviews >= w.prevReviews ? 'up' : 'down'}>{w.reviews >= w.prevReviews ? `+${w.reviews - w.prevReviews}` : w.reviews - w.prevReviews} zur Vorwoche</em>}
        </div>
        {(w.skillTasks > 0 || (data.skills?.length ?? 0) > 0) && (
          <div>
            <b>{w.skillTasks}</b>
            <small>Skill-Aufgaben</small>
            {w.skillLessonsDone > 0 && (
              <em className="up">
                {w.skillLessonsDone} {w.skillLessonsDone === 1 ? 'Lektion' : 'Lektionen'}
              </em>
            )}
          </div>
        )}
        <div>
          <b>{fmtMin(w.minutes)}</b>
          <small>Lernzeit</small>
        </div>
        <div>
          <b>{w.activeDays} / 7</b>
          <small>Tage gelernt</small>
        </div>
        <div>
          <b>{w.correct === null ? '–' : `${w.correct} %`}</b>
          <small>gewusst</small>
        </div>
        <div>
          <b>{w.newLearned}</b>
          <small>neue Karten</small>
        </div>
      </div>
      {w.decks.length > 0 && (
        <>
          <h3>Größter Fortschritt</h3>
          <ul className="week-decks">
            {w.decks.map((x) => {
              const deck = data.decks.find((d) => d.id === x.id)!;
              return (
                <li key={x.id}>
                  <Link to={deckUrl(data, deck)}>{x.name}</Link>
                  <span className="bar mini">
                    <i style={{ width: `${x.to}%` }} />
                  </span>
                  <span className={x.to >= x.from ? 'up' : 'down'}>
                    {x.from} % → {x.to} %
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {w.busiestDay && w.busiestDay.n >= 10 && (
        <p className="muted small">
          Fleißigster Tag: {new Date(w.busiestDay.day).toLocaleDateString('de-DE', { weekday: 'long' })} mit {w.busiestDay.n} Karten
          {w.streak > 1 ? ` · Lernserie: ${w.streak} Tage` : ''}
        </p>
      )}
    </section>
  );
}
