import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../lib/i18n';
import { useCountUp } from '../lib/useCountUp';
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
  const { locale, l } = useT();
  const week = reviewWeekKey();
  const w = weekReview(data);
  const animReviews = useCountUp(w.reviews, 420);
  const animSkillTasks = useCountUp(w.skillTasks, 420);
  const animNew = useCountUp(w.newLearned, 420);
  if (!always && !week) return null;
  const hasActivity = w.totalUnits > 0 || w.minutes > 0 || w.skillLessonsDone > 0;
  if (!always && !hasActivity) return null;
  const isMondayRecap = !always && new Date().getDay() === 1;
  const heading = isMondayRecap
    ? l('Rückblick letzte Woche', 'Last Week’s Recap', 'Bilan de la semaine passée')
    : l('Deine Woche', 'Your Week', 'Votre semaine');
  const diff = w.totalUnits - w.prevTotalUnits;
  const lightStart = w.minutes < 15 && w.totalUnits < 10 && w.skillLessonsDone === 0;
  const consistent = w.activeDays >= 3 && (w.minutes >= 30 || w.totalUnits >= 20 || w.skillLessonsDone >= 2);
  const say =
    !hasActivity
      ? isMondayRecap
        ? l('Letzte Woche war ruhig – diese Woche packen wir’s!', 'Last week was quiet – let’s get going this week!', 'La semaine passée a été calme – on s’y met cette semaine !')
        : l('Diese Woche war ruhig – nächste Woche packen wir’s!', 'Quiet week – next week we’ve got this!', 'Semaine calme – on se rattrape bientôt !')
      : lightStart
        ? isMondayRecap
          ? l('Letzte Woche erst kurz reingeschaut – diese Woche ist noch viel drin.', 'Just a quick peek last week – plenty of room this week.', 'Juste un bref passage la semaine passée – on accélère cette semaine.')
          : l('Erst kurz reingeschaut – da ist diese Woche noch Luft nach oben.', 'Just a quick peek so far – plenty of room to grow this week.', 'Juste un bref passage – encore de la marge cette semaine.')
        : diff > 0 && w.prevTotalUnits > 0 && w.totalUnits >= 10
          ? isMondayRecap
            ? l(`${diff} Lerneinheiten mehr als in der Woche davor!`, `${diff} more study units than the week before!`, `${diff} unités de plus que la semaine d’avant !`)
            : l(`${diff} Lerneinheiten mehr als letzte Woche!`, `${diff} more study units than last week!`, `${diff} unités de plus que la semaine passée !`)
          : w.activeDays >= 6 && (w.minutes >= 45 || w.totalUnits >= 30)
            ? l('Fast jeden Tag gelernt – vorbildlich!', 'Studied almost every day – awesome!', 'Presque tous les jours – bravo !')
            : consistent
              ? l('Schön, dass du drangeblieben bist.', 'Great job staying consistent.', 'Bien joué pour la régularité.')
              : w.activeDays === 1
                ? isMondayRecap
                  ? l('Ein guter Lerntag letzte Woche – diese Woche noch ein, zwei Tage dazu!', 'One solid study day last week – add a couple more this week!', 'Une bonne journée la semaine passée – ajoutez-en une ou deux cette semaine !')
                  : l('Guter erster Lerntag – noch ein, zwei Tage dazu machen den Unterschied.', 'Good first study day – adding a couple more days makes the difference.', 'Bonne première journée – ajoutez encore un ou deux jours.')
                : isMondayRecap
                  ? l('Guter Fortschritt letzte Woche – mach diese Woche weiter so!', 'Good progress last week – keep it up this week!', 'Bons progrès la semaine passée – continuez cette semaine !')
                  : l('Guter Fortschritt diese Woche – bleib am Ball!', 'Good progress this week – keep the momentum going!', 'Bons progrès cette semaine – continuez ainsi !');
  const pipMood = !hasActivity || lightStart ? 'wave' : consistent || (diff > 0 && w.totalUnits >= 10) ? 'cheer' : 'happy';

  return (
    <section className={'panel week-review' + (always ? '' : ' compact')} aria-label={l('Wochenrückblick', 'Weekly review', 'Bilan de la semaine')}>
      <div className="panel-head">
        <h2>{heading}</h2>
        {/* on the start page Pip is already in the banner: only his line, no second Pip */}
        {!always && <span className="week-say">{say}</span>}
      </div>
      {always && (
        <div className="week-top">
          <Mascot who="pip" mood={pipMood} size={72} say={say} />
        </div>
      )}
      <div className="week-tiles">
        <div>
          <b>{animReviews}</b>
          <small>{l('Karten wiederholt', 'Cards reviewed', 'Cartes révisées')}</small>
          {w.prevReviews > 0 && <em className={w.reviews >= w.prevReviews ? 'up' : 'down'}>{w.reviews >= w.prevReviews ? `+${w.reviews - w.prevReviews}` : w.reviews - w.prevReviews} {l('zur Vorwoche', 'vs last week', 'vs sem. préc.')}</em>}
        </div>
        {(w.skillTasks > 0 || (data.skills?.length ?? 0) > 0) && (
          <div>
            <b>{animSkillTasks}</b>
            <small>{l('Skill-Aufgaben', 'Skill tasks', 'Exercices')}</small>
            {w.skillLessonsDone > 0 && (
              <em className="up">
                {w.skillLessonsDone} {w.skillLessonsDone === 1 ? l('Lektion', 'lesson', 'leçon') : l('Lektionen', 'lessons', 'leçons')}
              </em>
            )}
          </div>
        )}
        <div>
          <b>{fmtMin(w.minutes)}</b>
          <small>{l('Lernzeit', 'Study time', 'Temps d’étude')}</small>
        </div>
        <div>
          <b>{w.activeDays} / 7</b>
          <small>{l('Tage gelernt', 'Days active', 'Jours actifs')}</small>
        </div>
        <div>
          <b>{w.correct === null ? '–' : `${w.correct} %`}</b>
          <small>{l('gewusst', 'recall rate', 'réussite')}</small>
        </div>
        <div>
          <b>{animNew}</b>
          <small>{l('neue Karten', 'new cards', 'nouvelles cartes')}</small>
        </div>
      </div>
      {w.decks.length > 0 && (
        <>
          <h3>{l('Größter Fortschritt', 'Biggest progress', 'Meilleurs progrès')}</h3>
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
          {l('Fleißigster Tag:', 'Busiest day:', 'Jour le plus actif :')} {new Date(w.busiestDay.day).toLocaleDateString(locale, { weekday: 'long' })} · {w.busiestDay.n} {l('Karten', 'cards', 'cartes')}
          {w.streak > 1 ? ` · ${l('Lernserie:', 'Streak:', 'Série :')} ${w.streak} ${l('Tage', 'days', 'jours')}` : ''}
        </p>
      )}
    </section>
  );
}
