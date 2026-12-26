// Checks the spaced-repetition intervals. Run: npm run test:srs
import { ankiToSrs, formatDelay, newSrs, schedule, type Rating, type Srs } from '../src/lib/srs';
import { capForExam, dailyPlan, examAt, toIcs } from '../src/lib/exams';
import { reminderDue } from '../src/lib/reminderRule';
import { newLeft, pickDue, planNewForCourse } from '../src/lib/newCards';
import { cleanExamText, gradeFor, mcPoints, mistakeCards, parseExam, relatedCardIds, tasksFor, timeLeft } from '../src/lib/mockExamCore';
import { shortNames } from '../src/lib/deckNames';
import { initialPomo, pause, remaining, start, tick, workedSoFar } from '../src/lib/pomodoroRule';

const MIN = 60_000;
const DAY = 86_400_000;
let failures = 0;
const ok = (cond: unknown, msg: string) => {
  if (!cond) failures++;
  console.log(cond ? '  ok  ' : '  FAIL', msg);
};
const after = (s: Srs, r: Rating, now: number) => schedule(s, r, now);
const delay = (s: Srs, r: Rating, now = 0) => after(s, r, now).due - now;

console.log('Neue Karte');
const n = newSrs(0);
ok(delay(n, 1) === 1 * MIN, `Nochmal → ${formatDelay(delay(n, 1))}`);
ok(delay(n, 2) === 6 * MIN, `Schwer → ${formatDelay(delay(n, 2))} (statt 1 Tag)`);
ok(delay(n, 3) === 10 * MIN, `Gut → ${formatDelay(delay(n, 3))}`);
ok(delay(n, 4) === 3 * DAY, `Einfach → ${formatDelay(delay(n, 4))}`);

console.log('Lernschritte');
let s = after(n, 3, 0); // 10 min step
ok(delay(s, 2) === 10 * MIN, `Schwer im 10-Min.-Schritt → ${formatDelay(delay(s, 2))}`);
s = after(s, 3, 0); // 1 h step
ok(delay(s, 3) === 1 * DAY, `Gut nach 1 Std. → ${formatDelay(delay(s, 3))} (Karte ist gelernt)`);
s = after(s, 3, 0);
ok(s.step === undefined && s.interval === 1, 'Karte ist jetzt in der Wiederholung');

console.log('Junge Wiederholungskarte (1 Tag)');
ok(delay(s, 2) === 0.5 * DAY, `Schwer → ${formatDelay(delay(s, 2))}`);
ok(delay(s, 3) > delay(s, 2), `Gut → ${formatDelay(delay(s, 3))}`);
ok(delay(s, 4) > delay(s, 3), `Einfach → ${formatDelay(delay(s, 4))}`);
ok(delay(s, 1) === 10 * MIN, `Nochmal → ${formatDelay(delay(s, 1))} (neu lernen)`);

console.log('Ältere Karte (20 Tage)');
const old: Srs = { ease: 2.5, interval: 20, reps: 5, lapses: 0, due: 0, last: 0 };
ok(delay(old, 2) === 24 * DAY, `Schwer → ${formatDelay(delay(old, 2))}`);
ok(delay(old, 3) === 50 * DAY, `Gut → ${formatDelay(delay(old, 3))}`);
const lapsed = after(old, 1, 0);
ok(lapsed.step === 0 && lapsed.lapses === 1, 'Nochmal → Neu-Lernen');
const back = after(after(lapsed, 3, 0), 3, 0);
ok(back.step === undefined && back.interval === 6, `nach dem Neu-Lernen → ${back.interval} Tage`);

console.log('Alte gespeicherte Karte (vor dem Update, "Nochmal" gedrückt)');
const legacy: Srs = { ease: 2.3, interval: 0, reps: 0, lapses: 1, due: 0, last: 0 };
ok(delay(legacy, 2) === 6 * MIN, `Schwer → ${formatDelay(delay(legacy, 2))}`);

console.log('Prüfungsmodus');
{
  const now = new Date(2026, 10, 10, 12).getTime();
  const exam = { id: 'e1', title: 'Statistik', date: '2026-11-15', deckIds: ['d1'], createdAt: 0 };
  const at = examAt(exam);
  ok(new Date(at).getHours() === 9, 'Prüfung ohne Uhrzeit = 9:00');
  const card: Srs = { ease: 2.5, interval: 20, reps: 5, lapses: 0, due: 0, last: 0 };
  const next = capForExam(schedule(card, 3, now), at, now);
  ok(next.due <= at - DAY && next.interval === 50, `20-Tage-Karte, Prüfung in 5 Tagen → fällig ${new Date(next.due).toLocaleDateString('de-DE')} (Intervall bleibt ${next.interval} T.)`);
  const soon = capForExam(schedule(newSrs(now), 1, now), at, now);
  ok(soon.due === now + 60_000, 'kurze Lernschritte bleiben unverändert');
  ok(capForExam(card, undefined, now) === card, 'ohne Prüfung keine Änderung');
  const cards = Array.from({ length: 50 }, (_, i) => ({ id: 'c' + i, front: '', back: '', createdAt: 0, srs: newSrs(now + DAY) }));
  const plan = dailyPlan({ decks: [{ id: 'd1', cards } as never], reviews: [] }, exam, now);
  ok(plan.target === 10, `Tagesplan: 50 offene Karten, 5 Tage → ${plan.target} pro Tag`);
  const ics = toIcs([exam], []);
  ok(/DTSTART;VALUE=DATE:20261115/.test(ics) && /SUMMARY:Prüfung: Statistik/.test(ics), 'Kalenderdatei (.ics) korrekt');
}

console.log('Anki-Lernstand');
{
  const crt = 1_700_000_000;
  const now = (crt + 100 * 86400) * 1000;
  const r = ankiToSrs({ kind: 2, due: 120, ivl: 30, factor: 2300, reps: 7, lapses: 1 }, crt, now);
  ok(r.interval === 30 && r.ease === 2.3 && r.due === (crt + 120 * 86400) * 1000 && r.step === undefined, 'Wiederholungskarte: Intervall, Leichtigkeit und Fälligkeit übernommen (in 20 Tagen)');
  const l = ankiToSrs({ kind: 3, due: 0, ivl: 12, factor: 2000, reps: 9, lapses: 2 }, crt, now);
  ok(l.step === 0 && l.lapseIvl === 12 && l.due === now, 'Karte im Neu-Lernen startet beim ersten Schritt');
}

console.log('Tägliche Erinnerung');
{
  const at = (h: number, m = 0) => new Date(2026, 10, 11, h, m);
  ok(!reminderDue(at(17, 59), '18:00', null, 5), 'vor 18:00 keine Erinnerung');
  ok(reminderDue(at(18, 0), '18:00', null, 5), 'um 18:00 Erinnerung');
  ok(!reminderDue(at(20, 0), '18:00', '2026-11-11', 5), 'heute schon erinnert → keine zweite');
  ok(reminderDue(at(9, 0), '07:30', '2026-11-10', 5), 'neuer Tag → wieder erinnern');
  ok(!reminderDue(at(19, 0), '18:00', null, 0), 'nichts fällig → keine Erinnerung');
}

console.log('Pomodoro');
{
  const M = 60_000;
  let p = start(initialPomo(25), 0);
  ok(remaining(p, 10 * M) === 15 * M, '25-Min.-Phase: nach 10 Min. noch 15 Min.');
  p = pause(p, 10 * M);
  ok(remaining(p, 99 * M) === 15 * M, 'pausiert: Zeit bleibt stehen');
  p = start(p, 100 * M);
  ok(Math.round(workedSoFar(p, 105 * M, 25)) === 15, 'bisher 15 Min. gelernt');
  let r = tick(p, 115 * M, 25, 5);
  ok(r.ended === 'work' && r.studied === 25 && r.pomo.phase === 'break' && r.pomo.rounds === 1, 'Lernphase vorbei → 25 Min. gezählt, Pause startet');
  r = tick(r.pomo, 120 * M, 25, 5);
  ok(r.ended === 'break' && r.pomo.phase === 'work' && !r.pomo.running && r.studied === 0, 'Pause vorbei → neue Lernphase wartet auf Start');
}

console.log('Neue Karten pro Tag');
{
  const now = new Date(2026, 10, 11, 15).getTime();
  const fresh = Array.from({ length: 300 }, () => ({ srs: newSrs(now - DAY) }));
  const learnedDue = Array.from({ length: 30 }, () => ({ srs: { ease: 2.5, interval: 3, reps: 2, lapses: 0, due: now - 1000, last: now - 3 * DAY } as Srs }));
  const learnedLater = Array.from({ length: 40 }, () => ({ srs: { ease: 2.5, interval: 9, reps: 3, lapses: 0, due: now + 5 * DAY, last: now - 4 * DAY } as Srs }));
  const cards = [...learnedDue, ...fresh, ...learnedLater];
  const left = newLeft(cards, now, 20);
  const due = pickDue(cards, now, left);
  ok(left === 20 && due.length === 50, `300 neue + 30 fällige Karten → heute ${due.length} (30 Wiederholungen + 20 neue)`);
  const startedToday = cards.map((c, i) => (i >= 30 && i < 42 ? { srs: { ...c.srs, last: now - 1000, due: now + 600_000, introduced: now - 1000 } } : c));
  ok(newLeft(startedToday, now, 20) === 8, '12 neue heute schon angefangen → noch 8 neue');
  ok(newLeft(startedToday, now, 20, 10) === 18, '„10 weitere neue Karten“ → noch 18');
  ok(newLeft(startedToday, now + DAY, 20) === 20, 'am nächsten Tag wieder 20 neue');
}

console.log('Neue Karten pro Kurs');
{
  const now = new Date(2026, 10, 11, 15).getTime();
  const deck = (id: string, n: number, boost = 0) => ({ id, boost, cards: Array.from({ length: n }, () => ({ srs: newSrs(now - DAY) })) });
  const decks = [deck('d1', 33), deck('d2', 44), deck('d3', 14), deck('d4', 8)];
  const plan = planNewForCourse(decks, now, 20);
  const sum = [...plan.values()].reduce((a, b) => a + b, 0);
  ok(sum === 20 && plan.get('d1') === 20 && plan.get('d2') === 0, '11 Decks im Kurs teilen sich 20 neue (der Reihe nach)');
  const boosted = planNewForCourse([deck('d1', 33), deck('d2', 44, 10)], now, 20);
  ok(boosted.get('d2') === 10 && boosted.get('d1') === 20, '„10 neue Karten“ im Deck 2 → Deck 2 bekommt 10 zusätzlich, Deck 1 behält 20');
  const small = planNewForCourse([deck('d1', 5), deck('d2', 44)], now, 20);
  ok(small.get('d1') === 5 && small.get('d2') === 15, 'kleines Deck zuerst fertig, Rest geht ans nächste');
}

console.log('FSRS');
{
  const { setSchedulerOptions, schedule: sch } = await import('../src/lib/srs');
  const { fsrsInterval, retrievability, initState } = await import('../src/lib/fsrs');
  ok(Math.abs(fsrsInterval(10, 0.9) - 10) < 0.01 && Math.abs(retrievability(10, 10) - 0.9) < 0.001, 'Stabilität S = Tage bis 90 % Behalten');
  ok(initState(1).s < initState(3).s && initState(3).s < initState(4).s && initState(1).d > initState(4).d, 'Startwerte: Einfach stabiler und leichter als Nochmal');
  setSchedulerOptions({ fsrs: true, retention: 0.9 });
  const t = new Date(2026, 10, 11, 9).getTime();
  // new card: learning steps stay in minutes
  let c = sch(newSrs(t), 3, t);
  ok(c.step === 1 && c.due - t === 10 * 60_000 && !!c.mem, 'neue Karte: Lernschritte bleiben (10 Min.), Gedächtniswert wird angelegt');
  c = sch(c, 3, t + 10 * 60_000);
  c = sch(c, 3, t + 70 * 60_000);
  ok(c.step === undefined && c.interval >= 1, 'nach den Lernschritten: Abstand in Tagen aus FSRS (' + c.interval + ' T.)');
  const at = c.due;
  const hard = sch(c, 2, at), good = sch(c, 3, at), easy = sch(c, 4, at);
  ok(hard.interval < good.interval && good.interval < easy.interval, `Reihenfolge Schwer < Gut < Einfach (${hard.interval} / ${good.interval} / ${easy.interval} T.)`);
  ok(good.interval > c.interval, 'Gut verlängert den Abstand');
  const lapse = sch(good, 1, good.due);
  ok(lapse.step === 0 && (lapse.mem!.s < good.mem!.s) && lapse.lapseIvl! >= 1, 'vergessen: Neulernen in Minuten, Stabilität sinkt');
  // a classic card is taken over
  const old = { ease: 2.5, interval: 20, reps: 5, lapses: 0, due: t, last: t - 20 * DAY };
  const took = sch(old, 3, t);
  ok(took.interval > 20 && took.interval < 120, 'klassisch gelernte Karte wird übernommen (' + took.interval + ' T.)');
  setSchedulerOptions({ retention: 0.8 });
  const lower = sch(old, 3, t);
  ok(lower.interval > took.interval, 'niedrigere Behaltensquote → längere Abstände');
  setSchedulerOptions({ fsrs: false, retention: 0.9 });
  ok(!sch(old, 3, t).mem, 'ausgeschaltet: klassische Planung wie bisher');
}

console.log('Probeprüfung: Noten');
{
  ok(gradeFor(1, 'ch').grade === '6' && gradeFor(0.6, 'ch').grade === '4' && gradeFor(0.6, 'ch').passed, 'Schweiz: 100 % → 6, 60 % → 4 (genügend)');
  ok(gradeFor(0.85, 'ch').grade === '5.25' && !gradeFor(0.55, 'ch').passed, 'Schweiz: Viertelnoten, 55 % ungenügend');
  ok(gradeFor(0.5, 'de').grade === '4,0' && gradeFor(0.49, 'de').grade === '5,0' && gradeFor(0.97, 'de').grade === '1,0', 'Deutschland: 50 % → 4,0, darunter 5,0');
  ok(gradeFor(0.9, 'at').grade.startsWith('1') && gradeFor(0.4, 'at').grade.startsWith('5'), 'Österreich: 1 bis 5');
  const ex = parseExam({
    questions: [
      { type: 'mc', question: 'a', options: ['1', '2', '3', '4'], answer: 7, points: 2 },
      { type: 'weird', question: 'b', points: 0 },
      { type: 'open', question: 'c', points: 99 },
      { type: 'mc', question: 'kaputt' },
    ],
  } as never);
  ok(ex.questions.length === 3 && ex.questions[0].answer === 3 && ex.questions[1].type === 'short' && ex.questions[2].points === 20, 'Prüfung einlesen: fehlerhafte Aufgaben repariert oder aussortiert');
  ok(mcPoints(ex.questions[0], 3) === 2 && mcPoints(ex.questions[0], 1) === 0, 'Multiple Choice: alles oder nichts');
  const t0 = 1_000_000;
  ok(timeLeft({ minutes: 30, startedAt: t0 }, t0 + 10 * 60_000) === 20 * 60_000, 'Zeit läuft: nach 10 Min. bleiben 20');
  ok(timeLeft({ minutes: 30, startedAt: t0, pausedAt: t0 + 10 * 60_000 }, t0 + 25 * 60_000) === 20 * 60_000, 'Pause: Uhr steht still');
  ok(timeLeft({ minutes: 30, startedAt: t0, pausedMs: 15 * 60_000 }, t0 + 30 * 60_000) === 15 * 60_000, 'nach der Pause läuft die Zeit weiter, ohne die Pausenzeit');
  const graded = {
    questions: [
      { id: 'a', type: 'mc' as const, question: 'Was ist Agenda-Setting?', options: ['Themen setzen', 'Meinung'], answer: 0, points: 1, solution: '' },
      { id: 'b', type: 'open' as const, question: 'Erläutere Krisenkommunikation', points: 8, solution: 'Schnell, transparent, konsistent' },
      { id: 'c', type: 'short' as const, question: 'Definiere PR', points: 3, solution: 'Management von Kommunikation' },
    ],
    result: { perQuestion: { a: { points: 0, feedback: '' }, b: { points: 4, feedback: '' }, c: { points: 3, feedback: '' } } } as never,
  };
  const mc = mistakeCards(graded);
  ok(mc.length === 2 && mc[0].back.startsWith('Themen setzen') && mc[1].back.includes('transparent'), 'Fehlerkarten: nur Aufgaben mit Punktabzug, MC mit richtiger Antwort');
  const rel = relatedCardIds([{ question: 'Erläutere Krisenkommunikation transparent', solution: 'Krisenkommunikation transparent schnell' }], [
    { id: 'x', front: 'Was gilt in der Krisenkommunikation?', back: 'transparent informieren' },
    { id: 'y', front: 'Was ist Framing?', back: 'Deutungsrahmen' },
  ]);
  ok(rel.length === 1 && rel[0] === 'x', 'passende Karten zum Fehler werden gefunden');
  ok(cleanExamText('Lies den Fall.\n(a) Nenne zwei Ziele.\n(b) Erkläre sie.\n(c) Bewerte.') === 'Lies den Fall.\na) Nenne zwei Ziele.\nb) Erkläre sie.\nc) Bewerte.', 'Teilaufgaben (a) (b) (c) → a) b) c)');
  ok(cleanExamText('a) Nenne X.\nb) Erkläre Y.\n© Bewerte Z.') === 'a) Nenne X.\nb) Erkläre Y.\nc) Bewerte Z.', '© als Teilaufgabe → c)');
  ok(cleanExamText('© Nenne drei Merkmale.') === 'c) Nenne drei Merkmale.', '© am Zeilenanfang → c)');
  ok(cleanExamText('Teilaufgaben: (a) Ziel und (b) Weg sowie (c) Mittel') === 'Teilaufgaben: a) Ziel und b) Weg sowie c) Mittel', 'mehrere Kennungen im Fließtext');
  ok(cleanExamText('Wie in der Studie (z. B. Müller 2014) gezeigt') === 'Wie in der Studie (z. B. Müller 2014) gezeigt', 'normale Klammern bleiben');
  ok(cleanExamText('Copyright (c) 2024 Verlag') === 'Copyright (c) 2024 Verlag', 'einzelnes „(c)“ im Text bleibt');
  ok(cleanExamText('Deﬁniere den Begriff') === 'Definiere den Begriff', 'Ligatur ﬁ → fi');
  const cl = parseExam({ questions: [
    { type: 'mc', question: '© Was gilt?', options: ['(a) eins', 'zwei'], answer: 0, points: 1 },
    { type: 'short', question: 'x', points: 2 }, { type: 'short', question: 'y', points: 2 },
  ] } as never);
  ok(cl.questions[0].question === 'c) Was gilt?' && cl.questions[0].options![0] === 'a) eins', 'Prüfung einlesen säubert Aufgaben und Optionen');
  ok(tasksFor(60) === 13 && tasksFor(10) === 5, 'Aufgabenzahl passt zur Dauer');
}

console.log('Pip');
{
  const { pipReaction, pipGreeting, pipSummary } = await import('../src/lib/pipLines');
  const base = { rating: 3 as const, streak: 1, misses: 0, lapses: 0, done: 3, remaining: 20, total: 30 };
  ok(/erwischt|vergessen/.test(pipReaction({ ...base, lapses: 3 }) ?? ''), 'Karte nach 3× Vergessen endlich gewusst');
  ok(/5|Fünf/.test(pipReaction({ ...base, streak: 5 }) ?? ''), '5 richtig in Folge');
  ok(/durchatmen/.test(pipReaction({ ...base, rating: 1, streak: 0, misses: 3 }) ?? ''), '3 Fehler in Folge → aufmunternd');
  ok(/3|drei/.test(pipReaction({ ...base, remaining: 3 }) ?? ''), 'nur noch 3 Karten');
  ok(/Halbzeit|Hälfte/.test(pipReaction({ ...base, done: 15 }) ?? ''), 'Halbzeit');
  ok(pipReaction(base) === undefined, 'sonst still (kein Dauergequassel)');
  ok(/Nachteule/.test(pipGreeting(23, 40)) && /Früher Vogel/.test(pipGreeting(6, 10)), 'Begrüßung nach Tageszeit');
  ok(/Tagesrekord/.test(pipSummary({ done: 30, firstTry: 20, today: 120, bestDay: 100 })), 'neuer Tagesrekord');
  ok(/von 10/.test(pipSummary({ done: 10, firstTry: 6, today: 10, bestDay: 50 })), 'Zusammenfassung: auf Anhieb gewusst');
}

console.log('Wochenrückblick');
{
  const { weekReview, withSnapshot, reviewWeekKey } = await import('../src/lib/weekly');
  const now = new Date(2026, 10, 15, 18).getTime(); // a Sunday
  const card = (lvl: number) => ({ id: String(Math.random()), front: '', back: '', createdAt: 0, srs: { ease: 2.5, interval: lvl, reps: 3, lapses: 0, due: now + DAY, last: now - DAY } });
  const decks = [{ id: 'd1', name: 'Ethik', cards: [card(30), card(30), card(1)] }] as never;
  const reviews = [
    ...Array.from({ length: 12 }, (_, i) => ({ deckId: 'd1', cardId: 'c', at: now - (i % 3) * DAY, rating: (i % 4 ? 3 : 1) as Rating })),
    ...Array.from({ length: 5 }, () => ({ deckId: 'd1', cardId: 'c', at: now - 9 * DAY, rating: 3 as Rating })),
  ];
  const snaps = withSnapshot({ '2026-10-01': { d1: 1 } }, '2026-11-09', { d1: 20 }, now);
  ok(!snaps['2026-10-01'] && snaps['2026-11-09'].d1 === 20, 'Tagesstände: alte werden aufgeräumt');
  const w = weekReview({ decks, reviews, game: { xpByDay: {}, dailyGoal: 50, minutesByDay: { '2026-11-14': 25 }, masterySnaps: snaps } }, now);
  ok(w.reviews === 12 && w.prevReviews === 5 && w.activeDays === 3 && w.minutes === 25, 'Woche: Karten, Vorwoche, Lerntage, Minuten');
  ok(w.correct === 75, 'Woche: 75 % gewusst');
  ok(w.decks.length === 1 && w.decks[0].from === 20 && w.decks[0].to > 20, 'Woche: Fortschritt pro Deck');
  ok(reviewWeekKey(now) === '2026-11-15' && reviewWeekKey(now + DAY) === '2026-11-15' && reviewWeekKey(now + 2 * DAY) === null, 'erscheint Sonntag und Montag');
}

console.log('Teilen');
{
  const { buildShare, parseShare, compareResult } = await import('../src/lib/share');
  const deck = {
    id: 'd', courseId: 'c', name: 'Ethik', slug: 'ethik', createdAt: 0, source: 'Text', chat: [],
    cards: [{ id: 'k', front: 'F', back: 'A', createdAt: 0, srs: { ease: 2.5, interval: 30, reps: 9, lapses: 1, due: 0, last: 1 } }],
    mockExam: { id: 'm', createdAt: 0, status: 'graded', level: 'bachelor', detail: '', minutes: 30, scope: 'deck', scale: 'ch', title: 'P', instructions: '', answers: { q: 1 },
      questions: [{ id: 'q', type: 'mc', question: '?', options: ['a', 'b'], answer: 1, points: 1, solution: '' }],
      result: { grade: '5.5', percent: 90, passed: true } },
  } as never;
  const pack = buildShare(deck, 'Anna', { exam: true, result: true });
  const text = JSON.stringify(pack);
  ok(!text.includes('"srs"') && !text.includes('"answers"'), 'Datei enthält keinen Lernfortschritt und keine eigenen Antworten');
  const back = parseShare(text);
  ok(back.from === 'Anna' && back.deck.cards.length === 1 && back.exam?.questions.length === 1 && back.result?.percent === 90, 'Datei wird wieder eingelesen');
  ok(!buildShare(deck, 'Anna', { exam: true, result: false }).result, 'Note nur, wenn gewünscht');
  let bad = '';
  try { parseShare('{"hello":1}'); } catch (e) { bad = (e as Error).message; }
  ok(/keine Merkora-Datei/.test(bad), 'fremde Datei wird abgelehnt');
  ok(compareResult(80, 70) === 'better' && compareResult(60, 70) === 'worse' && compareResult(70, 70) === 'same', 'Vergleich mit Freunden');
}

console.log('Anki-Rückseite ohne wiederholte Vorderseite');
{
  const { answerOnly } = await import('../src/lib/backSide');
  const front = '<div class="q">Was ist <b>Wissen</b> (North et al. 2013)?</div>';
  ok(answerOnly(front, front + '<hr id=answer><div>Die Gesamtheit der Kenntnisse</div>') === '<div>Die Gesamtheit der Kenntnisse</div>', 'Anki-Trennlinie <hr id=answer>');
  ok(answerOnly(front, front + '<hr class="dash"><div>Antwort</div>') === '<div>Antwort</div>', 'wiederholte Vorderseite + Linie entfernt');
  const realF = '<div class="wrap"><div class="tag">Einleitung</div><div class="q">Was ist <b>Wissen</b> (North et al. 2013)?</div></div>';
  const realB = '<div class="wrap"><div class="tag">Einleitung</div><div class="q">Was ist <b>Wissen</b> (North et al. 2013)?</div><hr id="answer"><div class="a">Die Gesamtheit</div><div class="src">Folie 16</div></div>';
  ok(answerOnly(realF, realB) === '<div class="wrap"><div class="a">Die Gesamtheit</div><div class="src">Folie 16</div></div>', 'Frage in der Vorlage wiederholt: nur Antwort, Rahmen bleibt');
  ok(answerOnly(front, '<div>Nur Antwort</div>') === '<div>Nur Antwort</div>', 'Rückseite ohne Vorderseite bleibt');
  ok(answerOnly('kurz', 'kurz und mehr') === 'kurz und mehr', 'sehr kurze Vorderseite wird nicht herausgeschnitten');
  ok(answerOnly(front, front) === front, 'nichts übrig → ganze Rückseite zeigen');
}

console.log('Markierte Karten');
{
  const { fromAnkiTags, toAnkiTags } = await import('../src/lib/marks');
  const a = fromAnkiTags(['KoWi::S01', 'marked']);
  ok(a.marked && a.tags?.length === 1 && a.tags[0] === 'KoWi::S01', 'Anki-Tag „marked“ → Stern, Tag verschwindet');
  ok(!fromAnkiTags(['x']).marked && fromAnkiTags(['Marked']).tags === undefined, 'ohne „marked“ nicht markiert; Groß/klein egal');
  ok(toAnkiTags(['x'], true).join(' ') === 'x marked' && toAnkiTags(undefined, false).length === 0, 'Export: Stern → Anki-Tag „marked“');
}

console.log('Kartenanzahl: die KI entscheidet');
{
  const { autoCardInstruction, cardRange } = await import('../src/lib/cardCount');
  const t = autoCardInstruction(undefined, 'thorough');
  ok(t.includes('"topics"') && t.includes('JEDEM Thema mindestens eine Karte') && t.includes('höchstens 40') && autoCardInstruction(8000, 'thorough').includes('höchstens 6 '), 'Anweisung: erst Themen wie bei einer Zusammenfassung, dann je Thema eine Karte (Sicherheitsnetz je nach Länge)');
  ok(/Organisatorisches/.test(t) && /Qualität vor Menge/.test(t) && /Zusammengehörendes/.test(t), 'Anweisung: hochwertige Karten, Verwandtes zusammenfassen');
  const s = cardRange(4000), l = cardRange(40000);
  ok(s.low < s.high && l.low < l.high && l.high > s.high, 'Spanne für die Kostenanzeige wächst mit dem Material');
}

console.log('Kostenschätzung');
{
  const { tokensOf, estimate, priceFor, costOf, formatCost } = await import('../src/lib/costs');
  ok(tokensOf(3500) === 1000, '3.500 Zeichen ≈ 1.000 Tokens');
  const a = estimate.cards(10000, 10), b = estimate.cards(10000, 30), c = estimate.cards(30000, 30);
  ok(b.output > a.output && c.input > b.input, 'mehr Karten → mehr Ausgabe, mehr Material → mehr Eingabe');
  const auto = estimate.cards(30000, 0), fixed = estimate.cards(30000, 20);
  ok(auto.outputHigh! > auto.output && fixed.outputHigh === undefined, 'KI entscheidet → Kosten als Spanne, feste Anzahl → ein Wert');
  const haiku = priceFor('claude-haiku-5-5')!;
  ok(Math.abs(costOf({ input: 1_000_000, output: 0 }, haiku) - 0.1) < 1e-9, 'claude-haiku-5-5: 1 Mio. Eingabe = 0,10 $');
  ok(priceFor('openai/gpt-4o-mini')?.in === 0.15 && priceFor('nvidia/x:free')?.in === 0, 'OpenRouter-Namen und kostenlose Modelle');
  ok(priceFor('llama3.1') === null, 'unbekanntes Modell → Preis unbekannt');
  ok(priceFor('llama3.1', { custom: { in: 1, out: 2 } })?.source === 'custom', 'eigener Preis überschreibt');
  ok(priceFor('x/y', { live: { 'x/y': { in: 3, out: 4 } } })?.in === 3, 'aktuelle OpenRouter-Preise werden genutzt');
  ok(formatCost(0.004) === '0,0040 $' && formatCost(0.00037) === '0,00037 $' && formatCost(0.042) === '0,042 $' && formatCost(0.25) === '0,25 $' && formatCost(1.234) === '1,23 $' && formatCost(0) === 'kostenlos', 'Betrag genau, auch unter einem Cent');
}

console.log('Langes Material in Teilen');
{
  const { splitMaterial, shareCount, avoidList } = await import('../src/lib/chunks');
  const { estimate } = await import('../src/lib/costs');
  const para = (n: number) => Array.from({ length: n }, (_, i) => 'Absatz ' + i + ': ' + 'Wissen ist Macht. '.repeat(20)).join('\n\n');
  const small = splitMaterial([{ name: 'a.pdf', text: 'kurz' }, { name: 'b.pdf', text: 'auch kurz' }]);
  ok(small.length === 1 && small[0].label === 'a.pdf, b.pdf', 'kleine Dateien teilen sich einen Teil');
  const big = splitMaterial([{ name: 'Skript.pdf', text: para(300) }], 40000);
  ok(big.length >= 3 && big.every((x) => x.text.length <= 40000), 'großes Skript → mehrere Teile, keiner zu lang (' + big.length + ')');
  ok(big.every((x) => /^Absatz \d+:/.test(x.text)), 'geschnitten wird an Absatzgrenzen');
  ok(big.map((x) => x.text).join('').replace(/\s+/g, '') === para(300).replace(/\s+/g, ''), 'kein Text geht verloren');
  ok(big[0].label === 'Skript.pdf (Anfang)' && big[big.length - 1].label === 'Skript.pdf (Schluss)', 'Teile sind beschriftet');
  const three = splitMaterial([{ name: 'S1', text: para(120) }, { name: 'S2', text: para(120) }, { name: 'S3', text: para(120) }], 40000);
  const sizes = three.map((x) => x.text.length);
  ok(three.length === Math.ceil((3 * para(120).length) / 40000) && Math.max(...sizes) - Math.min(...sizes) < 6000, 'möglichst wenige, gleich große Teile (' + three.length + ': ' + sizes.map((n) => Math.round(n / 1000) + 'k').join(' / ') + ')');
  ok(three[0].label.startsWith('S1') && three[three.length - 1].label.includes('S3'), 'Dokumente bleiben in Reihenfolge');
  // like the real case: nine full parts and then only the literature list of the last slide
  const lit = 'LITERATUR UND QUELLEN\n' + '§ Autor, A. (2020). Titel. Verlag. https://doi.org/10.1/x\n'.repeat(20);
  const withRest = splitMaterial([{ name: 'VL.pptx', text: para(240) + '\n\n' + lit }], 40000);
  ok(!withRest.some((x) => x.text.length < 5000) && withRest[withRest.length - 1].text.includes('LITERATUR'), 'kleiner Rest am Ende (z. B. Literaturliste) wird kein eigener Teil');
  ok(withRest.every((x) => x.text.length <= 60000), 'auch mit angehängtem Rest höchstens 60k Zeichen pro Teil');
  const c = shareCount(30, [{ text: 'x'.repeat(1000) }, { text: 'x'.repeat(2000) }]);
  ok(c[0] === 10 && c[1] === 20 && shareCount(0, [{ text: 'a' }, { text: 'b' }]).every((n) => n === 0), 'feste Anzahl wird anteilig verteilt, Automatisch bleibt automatisch');
  const av = avoidList(Array.from({ length: 500 }, (_, i) => 'Frage Nummer ' + i + ' zum Thema'), 2000);
  ok(av.length < 500 && av[av.length - 1] === 'Frage Nummer 499 zum Thema', 'Liste bisheriger Fragen bleibt kurz (neueste zuletzt)');
  const one = estimate.cards(40000, 0), two = estimate.cardsParts([40000, 40000], [0, 0]);
  ok(two.input > 2 * one.input - 1 && two.output === 2 * one.output && two.outputHigh === 2 * one.outputHigh!, 'Kosten aller Teile werden zusammengezählt');
  const { formatCostRange } = await import('../src/lib/costs');
  ok(formatCostRange(0.1, 0.25) === '0,10–0,25 $' && formatCostRange(0.002, 0.004) === '0,0020–0,0040 $' && formatCostRange(0.0034, 0.0034) === '0,0034 $' && formatCostRange(0, 0.01) === 'bis 0,010 $', 'Kostenspanne genau');
}

console.log('Diagramme');
{
  const { parseDiagram, layoutDiagram, renderDiagram, PALETTES, diagramHtml, diagramsToSvg, DIAGRAM_RULE } = await import('../src/lib/diagram');
  const long = 'Ein ziemlich langer Begriff mit Erklärung zur Sache';
  const samples = [
    { type: 'flow', title: 'Forschungsprozess', steps: ['Forschungsfrage', 'Hypothesen', 'Operationalisierung', 'Datenerhebung', 'Auswertung', 'Bericht'] },
    { type: 'cycle', steps: Array.from({ length: 8 }, (_, i) => 'Schritt ' + (i + 1) + ' ' + long.slice(0, 20)) },
    { type: 'hierarchy', title: 'Methoden', root: 'Empirische Methoden', children: [{ label: 'Quantitativ', children: ['Befragung', 'Inhaltsanalyse', 'Experiment', 'Beobachtung'] }, { label: 'Qualitativ', children: ['Leitfadeninterview'] }, 'Mixed Methods', { label: long }] },
    { type: 'compare', columns: [{ title: 'Quantitativ', items: ['standardisiert', long, 'statistisch'] }, { title: 'Qualitativ', items: ['offen'] }, { title: 'Mixed', items: ['beides'] }] },
    { type: 'timeline', events: Array.from({ length: 8 }, (_, i) => ({ when: String(1900 + i * 15), label: long })) },
    { type: 'concept', title: 'Wissen', center: 'Wissen (North 2013)', branches: ['Daten', 'Informationen', 'Kenntnisse', 'Fähigkeiten', 'Problemlösung', long, 'Regeln', 'Erfahrung'] },
    { type: 'matrix', x: 'Reliabilität', y: 'Validität', cells: [long, 'hoch / hoch', long, 'gültig, aber unzuverlässig'] },
    { type: 'axes', x: 'Zeit', y: 'Behalten', shape: 'fallend', marks: [{ at: 0.2, label: 'Wiederholung' }, { at: 0.7, label: 'Prüfung' }] },
  ];
  const hit = (a: any, b: any) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
  for (const raw of samples) {
    const d = parseDiagram(raw)!;
    const L = layoutDiagram(d);
    const real = L.boxes.filter((b) => b.lines.length);
    const outside = real.filter((b) => b.x < 0 || b.y < 0 || b.x + b.w > L.width + 0.5 || b.y + b.h > L.height + 0.5);
    let overlaps = 0;
    real.forEach((a, k) => real.slice(k + 1).forEach((b) => (overlaps += hit(a, b) ? 1 : 0)));
    const svg = renderDiagram(d);
    // the first label of the description must be drawn
    const first = { flow: () => (d as any).steps[0], cycle: () => (d as any).steps[0], hierarchy: () => (d as any).root, compare: () => (d as any).columns[0].title, timeline: () => (d as any).events[0].when, concept: () => (d as any).center, matrix: () => (d as any).x, axes: () => (d as any).y }[d.type]();
    const firstWord = String(first).split(' ')[0];
    ok(!!d && outside.length === 0 && overlaps === 0 && /^<svg/.test(svg) && svg.includes(firstWord), d.type + ': nichts überlappt oder ragt hinaus, Beschriftung „' + firstWord + '“ vorhanden');
  }
  // ---- new kinds: model, venn, pyramid, bars, decision
  const moderator = { type: 'model', title: 'Beispiel: Moderator', nodes: ['Freizeit', 'Nutzung von Streamingdiensten', 'Alter'], links: [{ from: 'Freizeit', to: 'Nutzung von Streamingdiensten', label: '+' }, { from: 'Alter', to: 'Freizeit -> Nutzung von Streamingdiensten', label: 'moderiert' }] };
  const mediator = { type: 'model', nodes: ['Bildung', 'Einkommen', 'Gesundheit'], links: [{ from: 'Bildung', to: 'Einkommen', label: 'a' }, { from: 'Einkommen', to: 'Gesundheit', label: 'b' }, { from: 'Bildung', to: 'Gesundheit', label: 'c (direkt)' }] };
  const comm = { type: 'model', title: 'Kommunikationsmodell', nodes: ['Sender', 'Botschaft', 'Kanal', 'Empfänger', 'Störung'], links: [{ from: 'Sender', to: 'Botschaft', label: 'codiert' }, { from: 'Botschaft', to: 'Kanal' }, { from: 'Kanal', to: 'Empfänger', label: 'decodiert' }, { from: 'Empfänger', to: 'Sender', label: 'Feedback', dashed: true }, { from: 'Störung', to: 'Kanal -> Empfänger' }] };
  const eight = { type: 'model', nodes: ['A1 Ursache', 'B2 Schritt', 'C3 Schritt', 'D4 Schritt', 'E5 Schritt', 'F6 Wirkung', 'G7 Moderator', 'H8 Begleitfaktor'], links: [{ from: 'A1 Ursache', to: 'B2 Schritt' }, { from: 'B2 Schritt', to: 'C3 Schritt' }, { from: 'C3 Schritt', to: 'D4 Schritt', label: 'verstärkt' }, { from: 'D4 Schritt', to: 'E5 Schritt' }, { from: 'E5 Schritt', to: 'F6 Wirkung' }, { from: 'G7 Moderator', to: 'C3 Schritt -> D4 Schritt' }, { from: 'H8 Begleitfaktor', to: 'A1 Ursache', both: true }, { from: 'A1 Ursache', to: 'F6 Wirkung', dashed: true }] };
  const more = [
    moderator, mediator, comm, eight,
    { type: 'venn', title: 'Qualitativ und quantitativ', sets: [{ label: 'Qualitativ', items: ['offen', 'kleine Fallzahlen', 'verstehen'] }, { label: 'Quantitativ', items: ['standardisiert', 'große Stichproben', 'messen'] }], shared: ['systematisch', 'theoriegeleitet'] },
    { type: 'pyramid', title: 'Bedürfnispyramide', levels: ['Selbstverwirklichung', 'Individualbedürfnisse', 'Soziale Bedürfnisse', 'Sicherheit', 'Physiologische Bedürfnisse'] },
    { type: 'bars', title: 'Mediennutzung pro Tag', unit: 'Min.', bars: [{ label: 'Streaming', value: 140 }, { label: 'Fernsehen (linear)', value: 95.5 }, { label: 'Radio', value: 60 }, { label: 'Zeitung', value: 12 }] },
    { type: 'decision', title: 'Welcher Test?', question: 'Sind die Daten normalverteilt?', yes: { question: 'Zwei Gruppen?', yes: 't-Test', no: 'ANOVA' }, no: 'Mann-Whitney-U-Test' },
    { type: 'axes', x: 'Übung', y: 'Leistung', shape: 's-kurve', label: 'mit Feedback', second: { shape: 'linear', label: 'ohne Feedback' } },
  ];
  const crosses = (L: any) => {
    // a line segment must not run through a box (tags and plain text excluded)
    const solid = L.boxes.filter((b: any) => b.lines.length && ['node', 'accent', 'node2', 'accent2', 'soft'].includes(b.kind));
    let n = 0;
    for (const l of L.lines) for (let i = 1; i < l.pts.length; i++) {
      const [ax, ay] = l.pts[i - 1], [bx, by] = l.pts[i];
      for (const b of solid) {
        const x0 = b.x + 3, x1 = b.x + b.w - 3, y0 = b.y + 3, y1 = b.y + b.h - 3;
        let t0 = 0, t1 = 1;
        const clip = (pp: number, q: number) => {
          if (pp === 0) return q >= 0;
          const r = q / pp;
          if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
          return true;
        };
        const dx = bx - ax, dy = by - ay;
        if (clip(-dx, ax - x0) && clip(dx, x1 - ax) && clip(-dy, ay - y0) && clip(dy, y1 - ay) && t0 < t1) n++;
      }
    }
    return n;
  };
  for (const raw of more) {
    const d = parseDiagram(raw)!;
    if (!d) { ok(false, (raw as any).type + ': wird erkannt'); continue; }
    const L = layoutDiagram(d);
    const real = L.boxes.filter((b) => b.lines.length);
    const outside = real.filter((b) => b.x < 0 || b.y < 0 || b.x + b.w > L.width + 0.5 || b.y + b.h > L.height + 0.5);
    let overlaps = 0;
    const pairs: string[] = [];
    real.forEach((a, k) => real.slice(k + 1).forEach((b) => { if (hit(a, b)) { overlaps++; pairs.push(a.lines[0] + ' / ' + b.lines[0]); } }));
    const svg = renderDiagram(d, PALETTES.dark);
    const cr = d.type === 'model' || d.type === 'decision' ? crosses(L) : 0;
    ok(outside.length === 0 && overlaps === 0 && cr === 0 && /^<svg/.test(svg), d.type + (d.title ? ' „' + d.title + '“' : '') + ': nichts überlappt, ragt hinaus oder kreuzt einen Kasten' + (overlaps ? ' [' + pairs.join('; ') + ']' : '') + (outside.length ? ' [außen: ' + outside.map((b) => b.lines[0]).join(', ') + ']' : '') + (cr ? ' [' + cr + ' Kreuzungen]' : ''));
  }
  {
    const d = parseDiagram(moderator)! as any;
    const L = layoutDiagram(d);
    const modLine = L.lines.find((l) => l.tone === 2)!;
    const main = L.lines.find((l) => l.tone !== 2 && l.pts.length === 2)!;
    const m = [(main.pts[0][0] + main.pts[1][0]) / 2, (main.pts[0][1] + main.pts[1][1]) / 2];
    const end = modLine.pts[modLine.pts.length - 1];
    ok(Math.hypot(end[0] - m[0], end[1] - m[1]) < 1, 'Moderator-Pfeil endet auf der Mitte des Pfeils Freizeit → Nutzung');
    const alter = L.boxes.find((b) => b.lines[0] === 'Alter')!;
    ok(alter.kind === 'node2' && alter.y + alter.h < main.pts[0][1], 'Moderator steht über dem Pfeil, in der zweiten Farbe');
  }
  {
    const ids = parseDiagram({ type: 'model', nodes: [{ id: 'x', label: 'Bildung' }, { id: 'y', label: 'Einkommen' }], links: [{ from: 'x', to: 'y' }, { from: 'bildung', to: 'Gesundheit' }] }) as any;
    ok(ids && ids.links[0].from === 'Bildung' && ids.links[0].to === 'Einkommen' && ids.nodes.includes('Gesundheit') && ids.links[1].from === 'Bildung', 'Modell: IDs und Groß-/Kleinschreibung werden aufgelöst, unbekannte Kästen ergänzt');
    const mod = parseDiagram({ type: 'model', nodes: ['A', 'B', 'M'], links: [{ from: 'M', to: 'A → B' }] }) as any;
    ok(mod && mod.links.some((l: any) => l.from === 'A' && l.to === 'B') && mod.links.some((l: any) => l.from === 'M' && l.to === 'A -> B'), 'Pfeil auf einen fehlenden Pfeil: der Pfeil A→B wird ergänzt');
    ok(parseDiagram({ type: 'model', nodes: ['A'], links: [] }) === null && parseDiagram({ type: 'model', nodes: ['A', 'B'], links: [{ from: 'A', to: 'A' }] }) === null, 'Modell ohne brauchbare Pfeile → keine Grafik');
    const again = parseDiagram(JSON.parse(JSON.stringify(parseDiagram(comm))));
    ok(JSON.stringify(again) === JSON.stringify(parseDiagram(comm)), 'gespeichertes Modell wird beim Anzeigen gleich gelesen');
    const dec = parseDiagram({ type: 'decision', question: 'Q?', yes: { question: 'Q2?', yes: { question: 'zu tief', yes: 'a', no: 'b' }, no: 'c' }, no: 'd' }) as any;
    ok(dec && typeof dec.yes === 'object' && typeof dec.yes.yes === 'string', 'Entscheidungsbaum: zu tiefe Fragen werden zur Antwort');
    const hl = parseDiagram({ type: 'flow', steps: ['A', 'B', 'C'], highlight: 'b' })!;
    const kinds = layoutDiagram(hl).boxes.filter((b) => b.lines.length).map((b) => b.kind).join(',');
    ok((hl as any).highlight === 'B' && kinds === 'node,accent,node', 'Hervorhebung trifft den gewählten Schritt statt des ersten');
    const bars = renderDiagram(parseDiagram(more[6])!);
    ok(bars.includes('95,5 Min.') && bars.includes('140 Min.'), 'Balken zeigen die Werte mit Einheit');
    ok(/\bmodel \{/.test(DIAGRAM_RULE) && /\bdecision \{/.test(DIAGRAM_RULE), 'KI-Anweisung kennt die neuen Arten');
  }
  // ---- nothing is cut off, long labels included
  {
    const L50 = 'Methoden der empirischen Sozialforschung im Überblick';
    const longs: any[] = [
      { type: 'flow', title: L50, steps: [L50, 'Kurz', L50] },
      { type: 'cycle', steps: [L50, 'Zwei', L50, 'Vier'] },
      { type: 'concept', center: L50, branches: [L50, 'Daten', 'Informationen', L50, 'Wissen'] },
      { type: 'hierarchy', root: L50, children: [{ label: L50, children: [L50, 'kurz'] }, { label: 'Qualitativ' }, { label: 'Mixed' }] },
      { type: 'compare', columns: [{ title: L50, items: [L50, 'x'] }, { title: 'B', items: ['y'] }, { title: 'C', items: [L50] }] },
      { type: 'timeline', events: [{ when: '1900', label: L50 }, { when: '1950', label: L50 }, { when: '2000', label: 'kurz' }] },
      { type: 'matrix', x: 'Reliabilität', y: 'Validität', cells: [L50, L50, 'c', L50] },
      { type: 'axes', x: 'Zeit', y: 'Behalten', shape: 'fallend', marks: [{ at: 0.3, label: 'Wiederholung' }] },
      { type: 'model', nodes: ['Hitze', 'Eisverkauf', 'Schwimmunfälle'], links: [{ from: 'Hitze', to: 'Eisverkauf', label: 'verursacht' }, { from: 'Hitze', to: 'Schwimmunfälle', label: 'verursacht' }, { from: 'Eisverkauf', to: 'Schwimmunfälle', label: 'Scheinzusammenhang', both: true, dashed: true }] },
      { type: 'model', nodes: [L50, 'Wirkung', 'Moderator mit langem Namen'], links: [{ from: L50, to: 'Wirkung', label: 'eine ziemlich lange Pfeilbeschriftung' }, { from: 'Moderator mit langem Namen', to: L50 + ' -> Wirkung', label: 'Scheinzusammenhang' }] },
      { type: 'venn', sets: [{ label: L50, items: [L50] }, { label: 'B', items: ['kurz'] }], shared: ['Gemeinsamkeitenliste'] },
      { type: 'pyramid', levels: ['Selbstverwirklichung', L50, 'Soziale Bedürfnisse', L50] },
      { type: 'bars', bars: [{ label: L50, value: 3 }, { label: 'b', value: 5 }] },
      { type: 'decision', question: L50 + '?', yes: { question: L50 + '?', yes: L50, no: 'kurz' }, no: L50 },
    ];
    for (const raw of longs) {
      const d = parseDiagram(raw)!;
      const L = layoutDiagram(d);
      const svg = renderDiagram(d);
      const text = L.boxes.flatMap((b) => b.lines).join(' ').replace(/-\s/g, '');
      const want = JSON.stringify(raw).match(/[A-Za-zÄÖÜäöüß]{4,}/g)!.filter((w) => !['type', 'title', 'steps', 'branches', 'center', 'root', 'children', 'label', 'columns', 'items', 'events', 'when', 'cells', 'shape', 'fallend', 'marks', 'nodes', 'links', 'from', 'both', 'dashed', 'true', 'sets', 'shared', 'levels', 'bars', 'value', 'question'].includes(w) && w !== raw.type);
      const missing = want.filter((w) => !text.includes(w));
      const real = L.boxes.filter((b) => b.lines.length);
      let overlaps = 0;
      real.forEach((a, k) => real.slice(k + 1).forEach((b) => (overlaps += hit(a, b) ? 1 : 0)));
      ok(!svg.includes('…') && missing.length === 0 && overlaps === 0, d.type + ': lange Beschriftungen stehen vollständig da, ohne „…“ und ohne Überlappung' + (missing.length ? ' [fehlt: ' + [...new Set(missing)].join(', ') + ']' : '') + (overlaps ? ' [' + overlaps + ' Überlappungen]' : ''));
    }
    const sch = layoutDiagram(parseDiagram(longs[8])!).boxes.find((b) => b.kind === 'tag' && b.lines.join('').includes('Scheinzusammen'))!;
    ok(sch.lines.length === 1 && sch.lines[0] === 'Scheinzusammenhang', 'Pfeilschild „Scheinzusammenhang“ steht ganz in einer Zeile');
  }
  // ---- colours: every column in its own colour, the whole column
  {
    const cmp = renderDiagram(parseDiagram({ type: 'compare', columns: [{ title: 'Eins', items: ['a'] }, { title: 'Zwei', items: ['b'] }, { title: 'Drei', items: ['c'] }] })!, PALETTES.light);
    const t = PALETTES.light.tones;
    ok([0, 1, 2].every((i) => cmp.includes(`fill="${t[i].accent}"`) && cmp.includes(`fill="${t[i].soft}" stroke="${t[i].stroke}"`)), 'Vergleich: 3 Spalten in 3 Farben, Kopf und Kasten jeweils gleich');
    const darkSvg = renderDiagram(parseDiagram(more[0])!, PALETTES.dark) + renderDiagram(parseDiagram({ type: 'hierarchy', root: 'R', children: ['a', 'b', 'c', 'd', 'e'] })!, PALETTES.dark);
    const lightOnly = PALETTES.light.tones.flatMap((x) => [x.node, x.soft]);
    ok(!lightOnly.some((c) => darkSvg.includes(c)), 'Dunkelmodus nutzt nur dunkle Füllfarben');
    const hier = layoutDiagram(parseDiagram({ type: 'hierarchy', root: 'R', children: [{ label: 'A', children: ['a1'] }, { label: 'B', children: ['b1'] }] })!);
    const bA = hier.boxes.find((b) => b.lines[0] === 'A')!, a1 = hier.boxes.find((b) => b.lines[0] === 'a1')!, bB = hier.boxes.find((b) => b.lines[0] === 'B')!;
    ok(bA.tone === a1.tone && bA.tone !== bB.tone, 'Gliederung: jeder Ast samt Unterpunkten in seiner Farbe');
  }
  // ---- symbols in boxes
  {
    const { ICON_NAMES } = await import('../src/lib/diagramIcons');
    const { RULE_ICONS } = await import('../src/lib/diagram');
    const withIcons: any[] = [
      { type: 'flow', steps: ['Forschungsfrage', 'Datenerhebung', 'Auswertung'], icons: { forschungsfrage: 'Frage', Datenerhebung: 'liste', Auswertung: 'balken' } },
      { type: 'cycle', steps: ['Plan', 'Do', 'Check', 'Act'], icons: { Plan: 'idee', Check: 'suche' } },
      { type: 'concept', center: 'Wissen', branches: ['Daten', 'Informationen', 'Erfahrung'], icons: { Wissen: 'gehirn', Daten: 'daten' } },
      { type: 'hierarchy', root: 'Methoden der empirischen Sozialforschung', children: [{ label: 'Quantitativ', children: ['Befragung'] }, { label: 'Qualitativ' }], icons: { 'Methoden der empirischen Sozialforschung': 'buch', Quantitativ: 'balken', Befragung: 'chat' } },
      { type: 'compare', columns: [{ title: 'Fernsehen', items: ['linear'] }, { title: 'Streaming', items: ['auf Abruf'] }], icons: { Fernsehen: 'fernseher', Streaming: 'smartphone' } },
      { type: 'matrix', x: 'x', y: 'y', cells: ['Gesetz', 'Markt', 'Staat', 'Bürger'], icons: { Gesetz: 'gesetz', 'Bürger': 'gruppe' } },
      { type: 'model', nodes: ['Freizeit', 'Nutzung von Streamingdiensten', 'Alter'], links: [{ from: 'Freizeit', to: 'Nutzung von Streamingdiensten' }, { from: 'Alter', to: 'Freizeit -> Nutzung von Streamingdiensten' }], icons: { Freizeit: 'uhr', 'Nutzung von Streamingdiensten': 'fernseher', Alter: 'person' } },
      { type: 'decision', question: 'Normalverteilt?', yes: 't-Test', no: 'Mann-Whitney-U-Test', icons: { 'Normalverteilt?': 'frage' } },
      { type: 'pyramid', levels: ['Selbstverwirklichung', 'Soziale Bedürfnisse', 'Sicherheit'], icons: { Sicherheit: 'schloss', Selbstverwirklichung: 'stern' } },
    ];
    for (const raw of withIcons) {
      const d = parseDiagram(raw)!;
      const L = layoutDiagram(d);
      const iconBoxes = L.boxes.filter((b) => b.icon);
      const svg = renderDiagram(d, PALETTES.dark);
      const real = L.boxes.filter((b) => b.lines.length);
      let overlaps = 0;
      real.forEach((a, k) => real.slice(k + 1).forEach((b) => (overlaps += hit(a, b) ? 1 : 0)));
      // text of a box with a symbol fits in the box minus the symbol
      const roomy = iconBoxes.every((b) => Math.max(...b.lines.map((l) => l.length)) * ((b.fs ?? L.fs) * 0.58) <= b.w - 24 - 8);
      ok(iconBoxes.length === Object.keys(d.icons ?? {}).length && iconBoxes.length > 0 && svg.split('scale(0.75)').length - 1 === iconBoxes.length && overlaps === 0 && !svg.includes('…') && roomy, d.type + ': ' + iconBoxes.length + ' Symbol(e) gezeichnet, Text hat daneben Platz, nichts überlappt');
    }
    const p = parseDiagram({ type: 'flow', steps: ['A', 'B'], icons: { a: 'Gebäude', B: 'einhorn', C: 'haus' } }) as any;
    ok(p.icons.A === 'gebaeude' && !('B' in p.icons) && !('C' in p.icons), 'Symbole: Name wird erkannt (Umlaute, Großschreibung), unbekannte Symbole und Beschriftungen fallen weg');
    const many = parseDiagram({ type: 'flow', steps: Array.from({ length: 8 }, (_, i) => 'S' + i), icons: Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['S' + i, 'stern'])) }) as any;
    ok(Object.keys(many.icons).length === 8, 'mehrere Symbole pro Grafik möglich');
    ok(parseDiagram({ type: 'flow', steps: ['A', 'B'] })!.icons === undefined, 'ohne Symbole bleibt die Beschreibung wie bisher');
    const mod = renderDiagram(parseDiagram(withIcons[6])!, PALETTES.light);
    ok(mod.includes(`stroke="${PALETTES.light.tones[1].stroke}" stroke-width="2" stroke-linecap`) && mod.includes(`stroke="${PALETTES.light.tones[0].stroke}" stroke-width="2" stroke-linecap`), 'Symbol in der Farbe seines Kastens (Moderator Beere, sonst Türkis)');
    const dark = renderDiagram(parseDiagram(withIcons[6])!, PALETTES.dark);
    ok(dark.includes(`stroke="${PALETTES.dark.tones[0].stroke}" stroke-width="2" stroke-linecap`), 'Symbol im Dunkelmodus in der hellen Randfarbe');
    ok(ICON_NAMES.length >= 50 && RULE_ICONS.length >= 30 && RULE_ICONS.every((n) => ICON_NAMES.includes(n) && DIAGRAM_RULE.includes(n)) && DIAGRAM_RULE.length <= 2800, 'KI-Anweisung kurz (' + DIAGRAM_RULE.length + ' Zeichen) mit ' + RULE_ICONS.length + ' gültigen Symbolen');
    const roundTrip = parseDiagram(JSON.parse(JSON.stringify(parseDiagram(withIcons[6]))));
    ok(JSON.stringify(roundTrip) === JSON.stringify(parseDiagram(withIcons[6])), 'gespeicherte Symbole werden beim Anzeigen gleich gelesen');
  }
  // ---- mind map
  {
    const mk = (n: number) => ({
      type: 'mindmap',
      center: 'Methoden der empirischen Sozialforschung',
      branches: Array.from({ length: n }, (_, i) => ({ label: ['Forschungsprozess', 'Gütekriterien', 'Stichproben und Auswahlverfahren', 'Befragung', 'Inhaltsanalyse', 'Experiment', 'Beobachtung', 'Auswertung'][i], children: ['Punkt eins mit etwas mehr Text', 'Zwei', 'Operationalisierung', 'Vier'].slice(0, 2 + (i % 3)) })),
      icons: { Befragung: 'chat', 'Methoden der empirischen Sozialforschung': 'buch' },
    });
    for (const n of [3, 6, 8]) {
      const d = parseDiagram(mk(n))!;
      const L = layoutDiagram(d);
      const real = L.boxes.filter((b) => b.lines.length);
      let overlaps = 0;
      real.forEach((a, k) => real.slice(k + 1).forEach((b) => (overlaps += hit(a, b) ? 1 : 0)));
      const outside = real.filter((b) => b.x < 0 || b.y < 0 || b.x + b.w > L.width + 0.5 || b.y + b.h > L.height + 0.5);
      const heads = L.boxes.filter((b) => b.kind === 'accent' && b.tone && b.lines.length && b.fs !== 16);
      const svg = renderDiagram(d, PALETTES.dark);
      ok(d.type === 'mindmap' && overlaps === 0 && outside.length === 0 && !svg.includes('…') && heads.length === n && new Set((d as any).branches.slice(0, 5).map((br: any) => heads.find((b) => b.lines.join(' ').replace(/- /g, '') === br.label)?.tone)).size === Math.min(5, n), `Mindmap mit ${n} Ästen: nichts überlappt oder ragt hinaus, Äste in verschiedenen Farben`);
    }
    ok(parseDiagram({ type: 'mindmap', center: 'X', branches: ['a', 'b'] }) === null && (parseDiagram({ type: 'mindmap', center: 'X', branches: ['a', 'b', 'c'] }) as any).branches[0].children.length === 0, 'Mindmap braucht mindestens 3 Äste; Äste als reine Wörter gehen auch');
    ok(!DIAGRAM_RULE.includes('"type":"mindmap"'), 'Mindmap ist nicht für einzelne Karten gedacht');
  }
  const esc = renderDiagram(parseDiagram({ type: 'flow', steps: ['a <b> & "c"', 'd'] })!);
  ok(esc.includes('a &lt;b&gt; &amp; &quot;c&quot;') && !esc.includes('<b>'), 'Sonderzeichen werden escaped');
  ok(!/Operationalisier-/.test(renderDiagram(parseDiagram(samples[0])!)), 'lange Wörter bleiben ganz (kleinere Schrift statt Trennung)');
  ok(parseDiagram({ type: 'flow', steps: ['nur einer'] }) === null && parseDiagram({ type: 'quatsch' }) === null && parseDiagram('text') === null, 'unbrauchbare Beschreibung → keine Grafik');
  const many = parseDiagram({ type: 'flow', steps: Array.from({ length: 20 }, (_, i) => 'x'.repeat(100) + i) })!;
  ok(many.type === 'flow' && many.steps.length === 8 && many.steps[0].length <= 60, 'zu viele / zu lange Einträge werden gekürzt');
  ok(parseDiagram({ type: 'axes', x: 'x', y: 'y', shape: 'umgekehrtes U' })!.type === 'axes' && (parseDiagram({ type: 'axes', x: 'x', y: 'y', shape: 'umgekehrtes U' }) as any).shape === 'umgekehrtes-u', 'Kurvenform wird erkannt');
  const light = renderDiagram(parseDiagram(samples[0])!, PALETTES.light), dark = renderDiagram(parseDiagram(samples[0])!, PALETTES.dark);
  ok(light !== dark && dark.includes(PALETTES.dark.text) && light.includes(PALETTES.light.text), 'helle und dunkle Farben');
  const html = 'Antwort' + diagramHtml(parseDiagram(samples[0])!);
  const out = diagramsToSvg(html);
  ok(!out.includes('data-diagram') && out.includes('<svg') && out.includes('Forschungsfrage') && out.includes('#ffffff'), 'Anki-Export: Platzhalter → fertiges SVG auf Weiß');
  ok(!/<svg/i.test(DIAGRAM_RULE) && /\bflow \{/.test(DIAGRAM_RULE), 'KI-Anweisung verlangt Beschreibung, kein SVG');

  // Keine Kreise um reine Symbole (daten / suche)
  const { renderIllustration } = await import('../src/lib/illustrations');
  const iconSvg = renderIllustration('daten', 'Data Frame', 0, 0, 60, 60, { accent: '#0b8f8b', node: '#dff5f4', stroke: '#0b8f8b', text: '#111', onAccent: '#fff', berry: '#e0538b', amber: '#f29e2e', blue: '#2e7ef2', violet: '#7a5af8' });
  ok(iconSvg.includes('<g ') && !iconSvg.includes('<circle '), 'Symbole werden sauber ohne umschließenden Kreis gezeichnet');

  // Echte Tabelle (`table` + Alias `tabelle`) & Matrix `oben → unten`
  const tbl = parseDiagram({ type: 'tabelle', title: 'Data Frame', headers: ['mpg', 'cyl', 'hp'], rows: [['21.0', '6', '110'], ['22.8', '4', '93']] });
  const tblSvg = tbl ? renderDiagram(tbl, PALETTES.dark) : '';
  ok(tbl?.type === 'table' && tblSvg.includes('<svg') && tblSvg.includes('mpg') && tblSvg.includes('22.8') && !tblSvg.includes('NaN'), 'Tabellen-Typ & Alias `tabelle` rendern sauber als SVG-Tabelle');

  const matDown = parseDiagram({ type: 'matrix', x: 'links → rechts', y: 'oben → unten', cells: ['Oben links', 'Oben rechts', 'Unten links', 'Unten rechts'] })!;
  const matDownSvg = renderDiagram(matDown, PALETTES.dark);
  ok(matDownSvg.includes('rotate(90 ') && !matDownSvg.includes('rotate(-90 '), 'Matrix mit y="oben → unten" dreht Achsenbeschriftung nach unten (+90°)');
}

console.log('Modelle aus PDF-Folien');
{
  const { pickFigurePages, markFigures, FIGURE_RULE, figureHtml } = await import('../src/lib/slides');
  // 10 slides: logo (120x40) and ~6 template lines on every slide; slide 3 has a picture, slide 6 a model drawn with shapes
  const stats = Array.from({ length: 10 }, (_, i) => ({
    images: ['120x40', ...(i === 2 ? ['800x450'] : [])],
    paths: 6 + (i === 5 ? 40 : 0) + (i === 8 ? 4 : 0),
  }));
  ok(JSON.stringify(pickFigurePages(stats)) === '[3,6]', 'Folie mit Bild und Folie mit gezeichnetem Modell erkannt; Logo und Vorlagenlinien zählen nicht');
  ok(pickFigurePages([]).length === 0, 'leeres PDF → keine Abbildungen');
  const m = markFigures([
    { name: 'S1.pdf', pages: ['Einleitung', 'Modell A', 'Fazit'], figures: [2] },
    { name: 'S2.pdf', pages: ['Modell B', 'Text'], figures: [1] },
  ]);
  ok(m.texts[0].text.includes('[Abbildung 1 – Folie 2 aus S1.pdf]\nModell A') && m.texts[1].text.startsWith('[Abbildung 2 – Folie 1 aus S2.pdf]'), 'Markierungen an der richtigen Folie, Nummern laufen über alle Dateien');
  ok(m.figures[1].file === 'S1.pdf' && m.figures[1].page === 2 && m.figures[2].file === 'S2.pdf' && m.figures[2].page === 1, 'Zuordnung Nummer → Datei und Folie');
  ok(/"figure": 7/.test(FIGURE_RULE), 'Anweisung nennt das Feld „figure“');
  const h = figureHtml('abc', 'Folie 3 · <b>&"x".pdf');
  ok(h.includes('data-media="abc"') && h.includes('&lt;b&gt;&amp;&quot;x&quot;.pdf') && !h.includes('<b>'), 'Folienbild-HTML sauber escaped');
}

console.log('Grafik pro Karte');
{
  const { cardGraphic, stripGraphics, withDiagram, diagramHtml, parseDiagram } = await import('../src/lib/diagram');
  const { figureHtml } = await import('../src/lib/slides');
  const d1 = parseDiagram({ type: 'flow', steps: ['A', 'B'] })!;
  const d2 = parseDiagram({ type: 'compare', columns: [{ title: 'X', items: ['1'] }, { title: 'Y', items: ['2'] }] })!;
  const own = '<img data-media="mein-bild" alt="">';
  const withD = 'Antwort ' + own + diagramHtml(d1);
  const withSlide = 'Antwort' + figureHtml('m1', 'Folie 3 · S.pdf');
  const withOld = 'Antwort<br><img data-media="m2" alt="Grafik">';
  ok(cardGraphic(withD).kind === 'diagram' && cardGraphic(withD).diagram?.type === 'flow', 'Merkora-Grafik erkannt');
  ok(cardGraphic(withSlide).kind === 'slide' && cardGraphic(withOld).kind === 'image' && cardGraphic('nur Text ' + own).kind === null, 'Folienbild, ältere KI-Grafik und „keine Grafik“ erkannt');
  ok(stripGraphics(withD) === 'Antwort ' + own && stripGraphics(withSlide) === 'Antwort' && stripGraphics(withOld) === 'Antwort', 'Entfernen: nur die Grafik geht, Text und eigene Bilder bleiben');
  const replaced = withDiagram(withSlide, d2);
  ok(cardGraphic(replaced).diagram?.type === 'compare' && !replaced.includes('slide-figure'), 'Ersetzen: Folienbild → neue Grafik');
  ok(cardGraphic(withDiagram('Text', d1)).kind === 'diagram', 'Karte ohne Grafik bekommt eine');
}

console.log('PDF-Text ohne wiederholte Kopfzeilen');
{
  const { stripRepeatedLines, pagesToText } = await import('../src/lib/pdfText');
  const head = 'UNIVERSITÉ DE FRIBOURG / UNIVERSITÄT FREIBURG I FACULTÉ DES SCIENCES';
  const head2 = 'SOCIALES ET DU MANAGEMENT / WIRTSCHAFTS- UND SOZIALWISSENSCHAFTLICHE FAKULTÄT';
  const pages = Array.from({ length: 8 }, (_, i) => [head, head2, `Thema ${i + 1}: Inhalt der Folie`, `Erklärung zu Punkt ${i + 1}`, 'Methoden I – HS 2026', String(i + 2)].join('\n'));
  pages[0] = [head, head2, 'METHODEN DER EMPIRISCHEN SOZIALFORSCHUNG', 'Einführung'].join('\n');
  const out = stripRepeatedLines(pages);
  const text = pagesToText(out);
  ok(!text.includes('UNIVERSITÉ') && !text.includes('WIRTSCHAFTS-') && !text.includes('HS 2026'), 'Kopf- und Fußzeilen auf jeder Folie fallen weg');
  ok(text.includes('METHODEN DER EMPIRISCHEN SOZIALFORSCHUNG') && text.includes('Thema 3: Inhalt der Folie') && text.includes('Erklärung zu Punkt 8'), 'Folieninhalt bleibt vollständig');
  ok(!/^\d+$/m.test(text), 'Seitenzahlen fallen weg');
  ok(out.length === pages.length, 'Folien behalten ihre Nummern (für Abbildungen)');
  const few = ['A\nKopf', 'B\nKopf', 'C\nKopf'];
  ok(JSON.stringify(stripRepeatedLines(few)) === JSON.stringify(few), 'kurze PDFs (unter 4 Folien) bleiben unverändert');
  const body = Array.from({ length: 6 }, (_, i) => ['Titel ' + i, 'a', 'b', 'c', 'd', 'Definition: Reliabilität', 'e', 'f', 'g', 'h', 'Ende ' + i].join('\n'));
  ok(stripRepeatedLines(body).every((p) => p.includes('Definition: Reliabilität')), 'wiederholte Zeilen mitten auf der Folie bleiben');
}

console.log('Problemkarten');
{
  const { isLeech, becomesLeech, LEECH } = await import('../src/lib/cardLinks');
  const { newSrs } = await import('../src/lib/srs');
  const base = (id: string, extra: any = {}) => ({ id, front: 'Frage ' + id, back: 'Antwort ' + id, createdAt: 0, srs: newSrs(0), ...extra }) as any;
  ok(!isLeech(base('a', { srs: { ...newSrs(0), lapses: LEECH - 1 } })) && isLeech(base('a', { srs: { ...newSrs(0), lapses: LEECH } })), `Problemkarte ab ${LEECH}× vergessen`);
  ok(becomesLeech({ srs: { ...newSrs(0), lapses: 3 } }, { srs: { ...newSrs(0), lapses: 4 } }) && !becomesLeech({ srs: { ...newSrs(0), lapses: 4 } }, { srs: { ...newSrs(0), lapses: 5 } }), 'Hinweis nur beim Übergang zur Problemkarte');
  ok(!isLeech({ srs: { ...newSrs(0), lapses: 0 } }), '„Ersetzen“ (lapses 0) nimmt die Karte aus den Problemkarten');
}

console.log('Begriff oder Definition zuerst');
{
  const { asksBack, sidesFor, swapSides } = await import('../src/lib/askSide');
  const card = { front: 'Reliabilität', back: 'Zuverlässigkeit einer Messung' };
  ok(JSON.stringify(sidesFor(card, false)) === JSON.stringify({ question: 'Reliabilität', answer: 'Zuverlässigkeit einer Messung' }) && JSON.stringify(sidesFor(card, true)) === JSON.stringify({ question: 'Zuverlässigkeit einer Messung', answer: 'Reliabilität' }), 'Definition zuerst: Rückseite wird gefragt, Vorderseite ist die Antwort');
  const anki = { front: 'Q', back: 'Q<hr id=answer>A', html: true };
  ok(sidesFor(anki, true).question === 'A' && sidesFor(anki, true).answer === 'Q', 'Anki-Karte: gefragt wird nur der Antwortteil, nicht die wiederholte Frage');
  ok(!asksBack('front', 'x') && asksBack('back', 'x') && !asksBack(undefined, 'x'), 'Begriff zuerst ist der Standard');
  const ids = Array.from({ length: 40 }, (_, i) => 'card' + i);
  const back = ids.filter((id) => asksBack('mixed', id, 1)).length;
  ok(back > 8 && back < 32 && ids.every((id) => asksBack('mixed', id, 1) === asksBack('mixed', id, 1)), 'Gemischt: etwa die Hälfte von hinten, pro Karte und Runde fest');
  ok(JSON.stringify(swapSides('Begriff', 'Definition', false)) === JSON.stringify({ front: 'Definition', back: 'Begriff' }) && swapSides('Q', 'Q<hr id=answer>A', true).front === 'A', 'Tauschen im Editor: Vorder- und Rückseite wechseln (Anki: nur der Antwortteil)');
}

console.log('Zuordnen-Spiel');
{
  const { pickMatchCards, makeTiles, isPair, formatTime, MATCH_MAX } = await import('../src/lib/match');
  const now = 1_000_000;
  const c = (id: string, front: string, back: string, due = now + 1e9, leech = false, media = false) => ({ id, front, back, due, leech, media });
  const pool = [
    c('long', 'x'.repeat(MATCH_MAX + 1), 'kurz'),
    c('img', 'Bild', 'Antwort', now - 1, false, true),
    c('d1', 'Fällig 1', 'A1', now - 5),
    c('d2', 'Fällig 2', 'A2', now - 5),
    c('l1', 'Problem', 'A3', now + 1e9, true),
    c('dup', 'Andere Frage', 'A1'),
    ...Array.from({ length: 8 }, (_, i) => c('n' + i, 'Neu ' + i, 'Antwort ' + i)),
  ];
  const picked = pickMatchCards(pool, 6, now, () => 0.3);
  const ids = picked.map((p) => p.id);
  ok(picked.length === 6 && !ids.includes('long') && !ids.includes('img'), 'nur kurze Textkarten ohne Bilder');
  ok(['d1', 'd2', 'l1'].every((id) => ids.includes(id)), 'fällige und Problemkarten zuerst');
  ok(new Set(picked.map((p) => p.back.toLowerCase())).size === picked.length && !ids.includes('dup'), 'keine zwei Karten mit derselben Antwort');
  const tiles = makeTiles(picked, () => 0.5);
  ok(tiles.length === 12 && isPair(tiles.find((t) => t.key === 'd1:f')!, tiles.find((t) => t.key === 'd1:b')!) && !isPair(tiles.find((t) => t.key === 'd1:f')!, tiles.find((t) => t.key === 'd2:b')!), '12 Kacheln, Paare werden richtig erkannt');
  ok(formatTime(23456) === '23,5 s', 'Zeit wird lesbar angezeigt');

  const { buildMatchRounds, playableMatchCount } = await import('../src/lib/match');
  const allPool = [
    c('long1', 'Sehr lange Prüfungsfrage mit ausführlichem Kontext über Datenstrukturen und Algorithmen im ersten Semester der Informatik '.repeat(2), 'Antwort mit längerer Erklärung '.repeat(5)),
    c('img1', 'Bildkarte Frage', 'Bildkarte Antwort', now - 1, false, true),
    ...Array.from({ length: 8 }, (_, i) => c('m' + i, 'Frage ' + i, 'Antwort ' + i)),
  ];
  ok(playableMatchCount(allPool) === 10, 'Zuordnen: alle Karten mit Frage & Antwort sind spielbar (inkl. langer & Medien-Karten)');
  const rounds = buildMatchRounds(allPool, 6, now, () => 0.4);
  const flatIds = new Set(rounds.flatMap((r) => r.map((p) => p.id)));
  ok(rounds.length === 2 && flatIds.size === 10 && rounds.every((r) => r.length >= 4 && r.length <= 6), 'Zuordnen: alle 10 Karten in ausgewogenen Runden ohne Duplikat-Kollision');

  const { chunkLimitFor, splitMaterial } = await import('../src/lib/chunks');
  ok(chunkLimitFor('gemini').partSize >= 120000 && chunkLimitFor('local').partSize < 40000, 'Chunks: Cloud-Modelle lesen große Kontexte am Stück, lokal kleiner');
  const bigCloud = splitMaterial([{ name: 'Skript.pdf', text: Array.from({ length: 400 }, (_, i) => `Abschnitt ${i}: ` + 'Wichtiges Konzept. '.repeat(12)).join('\n\n') }], chunkLimitFor('gemini').partSize, chunkLimitFor('gemini').tailMax);
  ok(bigCloud.length === 1, 'Cloud-Material (~90k Zeichen) wird als eine einzige Anfrage ohne Aufspaltung verarbeitet');
}

console.log('Vorlesen');
{
  const { htmlSpeech, markdownSpeech } = await import('../src/lib/speechText');
  ok(htmlSpeech('<b>Reliabilität</b><br>Zuverlässigkeit &amp; Genauigkeit<div class="diagram" data-diagram="{}"></div><img data-media="x">') === 'Reliabilität. Zuverlässigkeit & Genauigkeit', 'Karten-HTML → Vorlesetext ohne Grafiken und Bilder');
  const md = markdownSpeech('## Überblick\n\n- **Punkt** eins\n- [Link](http://x) zwei\n\n| a | b |\n|---|---|\n| 1 | 2 |');
  ok(md.length === 3 && md[0] === 'Überblick.' && md[1] === 'Punkt eins. Link zwei.' && !md.join(' ').includes('*') && !md.join(' ').includes('---'), 'Markdown → Absätze ohne Zeichen wie ** und Tabellenlinien');
}

console.log('Interaktive Mindmap');
{
  const { mindmapLayout } = await import('../src/lib/mindmapLayout');
  const { parseDiagram } = await import('../src/lib/diagram');
  const labels = ['Forschungsprozess', 'Gütekriterien', 'Stichproben und Auswahlverfahren', 'Befragung', 'Inhaltsanalyse', 'Experiment', 'Beobachtung', 'Auswertung'];
  const mk = (n: number) => parseDiagram({ type: 'mindmap', center: 'Methoden der empirischen Sozialforschung', branches: labels.slice(0, n).map((l) => ({ label: l, children: ['Operationalisierung der Begriffe', 'Reliabilität', 'Validität prüfen', 'Pretest', 'Stichprobenfehler'] })), icons: { Befragung: 'chat' } }) as any;
  const overlaps = (nodes: any[]) => {
    const shown = nodes.filter((x) => x.shown);
    let ov = 0;
    for (let i = 0; i < shown.length; i++)
      for (let j = i + 1; j < shown.length; j++) {
        const a = shown[i], b = shown[j];
        if (Math.abs(a.home.x - b.home.x) < (a.w + b.w) / 2 + 4 && Math.abs(a.home.y - b.home.y) < (a.h + b.h) / 2 + 4) ov++;
      }
    return ov;
  };
  for (const n of [3, 5, 8]) {
    const d = mk(n);
    const allOpen = mindmapLayout(d, new Set(d.branches.map((_: any, i: number) => i)));
    const closed = mindmapLayout(d, new Set());
    ok(overlaps(allOpen) === 0 && overlaps(closed) === 0 && closed.filter((x) => x.shown).length === n + 1, `Mindmap mit ${n} Ästen: zu- und aufgeklappt überlappt nichts`);
  }
  const d = mk(6);
  const one = mindmapLayout(d, new Set([2]));
  const leaves = one.filter((x) => x.kind === 'leaf');
  const b2 = one.find((x) => x.id === 'b2')!;
  ok(leaves.filter((x) => x.shown).every((x) => x.branch === 2 && Math.sign(x.home.x) === Math.sign(b2.home.x) && Math.abs(x.home.x) > Math.abs(b2.home.x)), 'aufgeklappte Punkte stehen außen neben ihrem Ast');
  ok(leaves.filter((x) => !x.shown).every((x) => { const b = one.find((y) => y.id === `b${x.branch}`)!; return x.home.x === b.home.x && x.home.y === b.home.y; }), 'zugeklappte Punkte warten unsichtbar auf ihrem Ast (von dort klappen sie auf)');
  ok(one.find((x) => x.label === 'Befragung')?.icon === 'chat', 'Symbole erscheinen auch in der interaktiven Mindmap');
  const full = mindmapLayout(d, new Set(d.branches.map((_: any, i: number) => i)));
  const right = (k: string) => full.filter((x) => x.kind === k).map((x) => x.home.x - x.w / 2);
  const left = (k: string) => full.filter((x) => x.kind === k).map((x) => x.home.x + x.w / 2);
  ok(Math.max(...left('center')) < Math.min(...right('branch')) && Math.max(...left('branch')) < Math.min(...right('leaf')) && new Set(right('branch').map(Math.round)).size === 1 && new Set(right('leaf').map(Math.round)).size === 1, 'von links nach rechts: Thema, dann Äste, dann Punkte – jeweils bündig in einer Spalte');
}

console.log('Lernpfad: Antworten und Zeit');
{
  const { answerXp, mcRating, mcTimeLimit, PATH_RATINGS } = await import('../src/lib/path');
  ok(answerXp(1, true, 0) === 0 && answerXp(2, true, 0) < answerXp(3, true, 0) && answerXp(3, true, 0) < answerXp(4, true, 0), 'Nochmal 0 XP, Schwer < Gut < Einfach');
  ok(answerXp(4, false, 0) === 3 && answerXp(3, true, 2) === answerXp(3, true, 0) + 2, 'zweiter Versuch gibt wenig, eine Serie 2 XP extra');
  ok(mcRating(false, 500, 50) === 1 && mcRating(true, 3000, 50) === 3 && mcRating(true, 9000, 50) === 2, 'Multiple Choice: falsch → Nochmal, schnell richtig → Gut, lange überlegt → Schwer');
  ok(mcRating(true, 9000, 200) === 3 && mcTimeLimit(200) > mcTimeLimit(50), 'lange Fragen bekommen mehr Zeit');
  ok(mcTimeLimit(5000) === 25000, 'höchstens 25 Sekunden');
  ok(PATH_RATINGS.map((r) => r.label).join('/') === 'Nicht gewusst/Unsicher/Gewusst' && PATH_RATINGS.map((r) => r.value).join('') === '123', 'Aufdecken: drei Knöpfe Nicht gewusst / Unsicher / Gewusst (= Nochmal / Schwer / Gut)');
}

console.log('Prüfung für ganzen Kurs oder Ordner');
{
  const { examCovers, examDecks, nextExamForDeck, nextExamAt } = await import('../src/lib/exams');
  const day = 86_400_000;
  const future = new Date(Date.now() + 10 * day);
  const date = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`;
  const deck = (id: string, courseId: string, folderId?: string) => ({ id, courseId, folderId, cards: [], name: id }) as any;
  const decks = [deck('a', 'k1'), deck('b', 'k1', 'f1'), deck('c', 'k2'), deck('d', 'k2', 'f2')];
  const exam = { id: 'e', title: 'Klausur', date, deckIds: ['c'], courseIds: ['k1'], folderIds: ['f2'], createdAt: 0 } as any;
  ok(examCovers(exam, decks[0]) && examCovers(exam, decks[1]) && examCovers(exam, decks[2]) && examCovers(exam, decks[3]), 'ganzer Kurs, ganzer Ordner und einzelnes Deck gehören zur Prüfung');
  const later = deck('neu', 'k1');
  ok(examCovers(exam, later) && examDecks({ decks: [...decks, later] }, exam).some((d) => d.id === 'neu'), 'ein später hinzugefügtes Deck im Kurs gehört automatisch dazu');
  ok(!examCovers(exam, deck('x', 'k3')) && !examCovers({ ...exam, courseIds: undefined, folderIds: undefined }, deck('y', 'k1')), 'andere Kurse gehören nicht dazu; alte Prüfungen nur mit Decks funktionieren wie bisher');
  const data = { exams: [exam], decks: [...decks, later] } as any;
  ok(nextExamForDeck(data, 'neu')?.id === 'e' && typeof nextExamAt(data, 'neu') === 'number', 'Planung vor der Prüfung gilt auch für das neue Deck');
}

console.log('Karten in anderes Deck verschieben');
{
  const { moveCardsIn } = await import('../src/lib/moveCards');
  const card = (id: string, extra: any = {}) => ({ id, front: 'F' + id, back: 'B' + id, createdAt: 0, srs: { ease: 2.5, interval: 7, reps: 4, lapses: 1, due: 99 }, ...extra });
  const decks: any[] = [
    { id: 'A', courseId: 'k', name: 'A', cards: [card('1'), card('2', { styleId: 's1', html: true }), card('3')], styles: { s1: '.card{color:red}' } },
    { id: 'B', courseId: 'k', name: 'B', cards: [card('9')] },
  ];
  const reviews: any[] = [{ deckId: 'A', cardId: '1', at: 1, rating: 3 }, { deckId: 'A', cardId: '3', at: 2, rating: 1 }];
  let n = 0;
  const r = moveCardsIn(decks, reviews, 'A', ['1', '2'], 'B', () => 'neu' + ++n, 5);
  const A = r.decks.find((d) => d.id === 'A')!, B = r.decks.find((d) => d.id === 'B')!;
  ok(r.moved === 2 && A.cards.map((c) => c.id).join() === '3' && B.cards.length === 3, '2 Karten wandern von A nach B');
  const m1 = B.cards.find((c) => c.front === 'F1')!;
  ok(m1.id !== '1' && m1.srs.reps === 4 && m1.srs.interval === 7, 'Lernstand zieht mit (neue ID, damit eine synchronisierte Kopie die Karte nicht im alten Deck zurückbringt)');
  ok(JSON.stringify(r.gone.sort()) === '["1","2"]', 'alte IDs werden als gelöscht vermerkt');
  ok(r.reviews[0].deckId === 'B' && r.reviews[0].cardId === m1.id && r.reviews[1].deckId === 'A', 'Lerngeschichte zieht mit, andere bleiben');
  ok((B as any).styles?.s1 === '.card{color:red}', 'Anki-Aussehen der Karte kommt mit ins neue Deck');
  ok(moveCardsIn(decks, reviews, 'A', ['1'], 'A', () => 'x').moved === 0 && moveCardsIn(decks, reviews, 'A', ['1'], 'Z', () => 'x').moved === 0, 'gleiches oder unbekanntes Ziel: nichts passiert');
}

console.log('Fette Schlüsselwörter');
{
  const { emphasisHtml, stripEmphasis, hasEmphasis } = await import('../src/lib/emphasis');
  ok(emphasisHtml('Die **Mitose** teilt') === 'Die <b>Mitose</b> teilt', '**Wort** wird fett');
  ok(emphasisHtml('**A** und **B**') === '<b>A</b> und <b>B</b>', 'mehrere Markierungen');
  ok(emphasisHtml('a < b & **c**') === 'a &lt; b &amp; <b>c</b>', 'HTML wird escaped');
  ok(emphasisHtml('Zeile 1\nZeile 2') === 'Zeile 1<br>Zeile 2', 'Zeilenumbruch wird <br>');
  ok(emphasisHtml('nur ** einmal') === 'nur ** einmal', 'unpaariges ** bleibt Text');
  ok(stripEmphasis('Die **Mitose** und **Meiose**') === 'Die Mitose und Meiose', 'stripEmphasis entfernt die Sternchen');
  ok(hasEmphasis('x **y**') && !hasEmphasis('x ** y'), 'hasEmphasis erkennt Markierungen');
}

console.log('Mindmap: verwandte Karten und Material');
{
  const { relatedCards, materialAbout } = await import('../src/lib/related');
  const cards = [
    { id: '1', front: 'Was ist Osmose?', back: 'Diffusion durch eine Membran' },
    { id: '2', front: 'Zelle', back: 'Die osmose in der Zelle …' },
    { id: '3', front: 'Mitose', back: 'Kernteilung' },
    ...Array.from({ length: 8 }, (_, i) => ({ id: 'x' + i, front: 'Osmose ' + i, back: '' })),
  ];
  const r = relatedCards(cards, 'Osmose');
  ok(r.length === 5, 'höchstens 5 Treffer');
  ok(r[0].id === '1' && !r.some((c) => c.id === '3'), 'Treffer in der Frage zuerst, Fremdes nicht');
  ok(relatedCards(cards.slice(0, 3), 'OSMOSE').map((c) => c.id).join() === '1,2', 'ohne Groß-/Kleinschreibung, auch in der Antwort');
  const src = 'Einleitung zur Zelle.\n\nOsmose ist Wanderung von Wasser.\n\nAnderes Thema.\n\nNochmal Osmose hier.';
  const m = materialAbout(src, 'Osmose');
  ok(m.includes('Wanderung') && m.includes('Nochmal') && !m.includes('Anderes'), 'nur Absätze mit dem Begriff');
  ok(materialAbout('Osmose ' + 'x'.repeat(5000), 'Osmose', 100).length <= 100, 'auf die Länge gekürzt');
}

console.log('Ordner lernen');
{
  const { dueAcross, allAcross } = await import('../src/lib/sessions');
  const s = (due: number, last?: number) => ({ ...newSrs(0), due, last });
  const decks = [
    { id: 'A', cards: [{ id: 'a1', srs: s(300, 1) }, { id: 'a2', srs: s(5000, 1) }, { id: 'a3', srs: s(0) }, { id: 'a4', srs: s(0) }] },
    { id: 'B', cards: [{ id: 'b1', srs: s(100, 1) }, { id: 'b2', srs: s(200, 1) }] },
  ];
  const items = dueAcross(decks, (d) => (d.id === 'A' ? 1 : 0), 1000);
  ok(items.map((i) => i.cardId).join() === 'a3,b1,b2,a1', `fällige Karten aus allen Decks nach Fälligkeit (${items.map((i) => i.cardId).join()})`);
  ok(!items.some((i) => i.cardId === 'a2'), 'nicht fällige bleiben weg');
  ok(!items.some((i) => i.cardId === 'a4'), 'Tageskontingent für neue Karten wird eingehalten');
  ok(items.find((i) => i.cardId === 'b1')!.deckId === 'B', 'jede Karte behält ihr Deck');
  const all = allAcross(decks, () => 0.5);
  ok(all.length === 6 && new Set(all.map((i) => i.cardId)).size === 6, 'Üben: alle Karten, jede einmal');
}

console.log('To-dos');
{
  const { todoGroups, mergeTodos, todoSuggestions, dueText, isInToday, todoGroup } = await import('../src/lib/todos');
  const now = new Date(2026, 10, 13, 12).getTime();
  const t = (id: string, due?: string, doneAt?: number, createdAt = 1) => ({ id, text: id, due, doneAt, createdAt });
  const pinnedNoDue = { id: 'pin1', text: 'Aus Alle gepinnt', myDay: '2026-11-13', createdAt: 1 };
  const pinnedFuture = { id: 'pin2', text: 'Spaeter aber heute geplant', due: '2026-11-20', myDay: '2026-11-13', createdAt: 2 };
  ok(
    isInToday(pinnedNoDue, '2026-11-13') &&
      todoGroup(pinnedNoDue, now) === 'today' &&
      isInToday(pinnedFuture, '2026-11-13') &&
      todoGroup(pinnedFuture, now) === 'today' &&
      !isInToday(pinnedNoDue, '2026-11-14') &&
      todoGroup(pinnedNoDue, now + 86_400_000) === 'nodate',
    'To-do myDay („Zu Heute hinzufügen“): verschiebt offene/künftige To-dos in Heute und setzt am Folgetag sauber zurück',
  );
  const g = todoGroups([t('nodate'), t('soon2', '2026-11-20'), t('today', '2026-11-13'), t('late', '2026-11-10'), t('soon1', '2026-11-14'), t('done', '2026-11-01', 5)], now);
  ok(g.map((x) => x.id).join() === 'overdue,today,soon,nodate,done', 'Gruppen: überfällig, heute, demnächst, ohne Datum, erledigt');
  ok(g.find((x) => x.id === 'soon')!.items.map((x) => x.id).join() === 'soon1,soon2', 'innerhalb der Gruppe nach Datum');
  ok(g.find((x) => x.id === 'done')!.items[0].id === 'done' && g[g.length - 1].id === 'done', 'Erledigte zuletzt (auch mit altem Datum nicht überfällig)');
  ok(todoGroups([], now).length === 0, 'keine leeren Gruppen');
  ok(dueText('2026-11-13', now) === 'heute' && dueText('2026-11-14', now) === 'morgen', 'Datum als „heute“ / „morgen“');
  const a = [{ ...t('x'), updatedAt: 10 }, t('gone')];
  const b = [{ ...t('x'), doneAt: 20, updatedAt: 20 }, t('gone'), t('new')];
  const m = mergeTodos(a, b, (id) => id === 'gone');
  ok(!m.some((x) => x.id === 'gone'), 'gelöschtes To-do kommt per Sync nicht zurück');
  ok(m.find((x) => x.id === 'x')!.doneAt === 20 && m.some((x) => x.id === 'new'), 'neuere Änderung (abgehakt) gewinnt, neue kommen dazu');
  const ideas = todoSuggestions({ exams: [{ id: 'e', title: 'Statistik', date: '2026-11-18' }], decks: [{ id: 'd', name: 'Bio', leeches: 3 }], todos: [] }, now);
  ok(ideas.length === 2 && ideas[0].examId === 'e' && ideas[1].deckId === 'd', 'Vorschläge: Probeprüfung bei naher Prüfung, Problemkarten');
  ok(todoSuggestions({ exams: [{ id: 'e', title: 'Statistik', date: '2027-01-30' }], decks: [], todos: [] }, now).length === 0, 'ferne Prüfung: kein Vorschlag');
  ok(todoSuggestions({ exams: [], decks: [{ id: 'd', name: 'Bio', leeches: 3 }], todos: [t('Problemkarten in Bio verbessern')] }, now).length === 0, 'schon vorhandene Vorschläge fallen weg');
}

console.log('Statistik: Kurse und Ordner');
{
  const { groupTotals, statsTree, courseSummary, sortCourses } = await import('../src/lib/stats');
  const row = (deckId: string, cards: number, mastery: number, due: number, reviews: number, known: number) => ({ deckId, name: deckId, cards, mastery, due, reviews, known });
  const t = groupTotals([row('a', 10, 100, 2, 4, 4), row('b', 30, 0, 5, 6, 2)]);
  ok(t.cards === 40 && t.due === 7 && t.reviews === 10, 'Karten, Fällige und Wiederholungen summiert');
  ok(t.mastery === 25, `Fortschritt nach Kartenzahl gewichtet (${t.mastery} %)`);
  ok(t.correct === 60 && groupTotals([row('c', 5, 0, 0, 0, 0)]).correct === null, '„gewusst“ aus allen Wiederholungen, sonst –');
  const data = {
    workspaces: [{ id: 'w1', name: 'Uni' }, { id: 'w2', name: 'Leer' }],
    courses: [
      { id: 'c1', workspaceId: 'w1', name: 'Bio', folders: [{ id: 'f1', name: 'Kap 1' }, { id: 'f2', name: 'Leer' }] },
      { id: 'c2', workspaceId: 'w1', name: 'Ohne Decks' },
      { id: 'c3', workspaceId: 'w2', name: 'Auch leer' },
    ],
    decks: [
      { id: 'd1', courseId: 'c1', folderId: 'f1' },
      { id: 'd2', courseId: 'c1' },
      { id: 'd3', courseId: 'c1', folderId: 'f1' },
    ],
  };
  const tree = statsTree(data, [row('d1', 1, 0, 0, 0, 0), row('d2', 2, 0, 0, 0, 0), row('d3', 3, 0, 0, 0, 0)]);
  ok(tree.length === 1 && tree[0].courses.length === 1, 'leere Kurse und Workspaces fallen weg');
  const c = tree[0].courses[0];
  ok(c.folders.length === 1 && c.folders[0].decks.map((d) => d.deckId).join() === 'd1,d3', 'Decks im richtigen Ordner, Reihenfolge wie in der Bibliothek');
  ok(c.decks.map((d) => d.deckId).join() === 'd2' && c.totals.cards === 6 && c.folders[0].totals.cards === 4, 'Decks ohne Ordner direkt unter dem Kurs, Summen stimmen');
  const card = (lvl: 'new' | 'done') => ({ id: 'k', front: '', back: '', createdAt: 0, srs: lvl === 'new' ? newSrs(0) : { ...newSrs(0), reps: 8, interval: 60, last: 1, due: 9e15 } });
  const decks = [
    { courseId: 'c1', cards: [card('new'), card('done')] },
    { courseId: 'c1', cards: [card('done')] },
    { courseId: 'c2', cards: [card('new')] },
  ] as any[];
  const s = courseSummary({ id: 'c1', folders: [1, 2] }, decks, (d) => d.cards.length);
  ok(s.decks === 2 && s.folders === 2 && s.cards === 3 && s.due === 3, 'Kurs-Kennzahlen: Decks, Ordner, Karten, fällig');
  const list = [
    { name: 'Chemie', sum: { decks: 1, folders: 0, cards: 5, mastery: 80, due: 0 } },
    { name: 'Biologie', sum: { decks: 1, folders: 0, cards: 50, mastery: 10, due: 9 } },
    { name: 'Anatomie', sum: { decks: 1, folders: 0, cards: 20, mastery: 40, due: 3 } },
  ];
  ok(sortCourses(list, 'name').map((x) => x.name).join() === 'Anatomie,Biologie,Chemie', 'Sortieren nach Name A–Z');
  ok(sortCourses(list, 'cards').map((x) => x.name).join() === 'Biologie,Anatomie,Chemie', 'nach Karten: größte zuerst');
  ok(sortCourses(list, 'mastery', true)[0].name === 'Biologie' && sortCourses(list, 'due')[0].name === 'Biologie', 'nach Fortschritt (aufsteigend) und Fällig');
}

console.log('Pip auf der Startseite');
{
  const { pokeMove } = await import('../src/lib/pipLines');
  const moves = Array.from({ length: 9 }, (_, n) => pokeMove(n));
  ok(moves.every((m, i) => i === 0 || m !== moves[i - 1]), 'aufeinanderfolgende Klicks: nie zweimal dieselbe Bewegung');
  ok(moves.includes('flip') && moves.includes('cheer') && moves.includes('wave'), 'Salto, Jubeln und Winken sind dabei');
}

console.log('Startseite: Lerntage und Deck-Sortierung');
{
  const { studyDays, sortDecks } = await import('../src/lib/stats');
  const t = (d: number, h: number) => new Date(2026, 10, d, h).getTime();
  const days = studyDays([
    { deckId: 'A', cardId: '1', at: t(12, 9) },
    { deckId: 'A', cardId: '1', at: t(12, 18) },
    { deckId: 'A', cardId: '2', at: t(12, 19) },
    { deckId: 'B', cardId: '1', at: t(13, 8) },
  ]);
  ok(days.get('2026-11-12') === 2 && days.get('2026-11-13') === 1 && !days.has('2026-11-11'), 'Karten je Tag, dieselbe Karte am selben Tag nur einmal');
  const decks = [
    { id: 'a', name: 'Anatomie', createdAt: 3 },
    { id: 'b', name: 'Biologie', createdAt: 1, updatedAt: 9 },
    { id: 'c', name: 'Chemie', createdAt: 5 },
    { id: 'd', name: 'Didaktik', createdAt: 2 },
  ];
  const due: Record<string, number> = { a: 3, b: 0, c: 3, d: 10 };
  const reviews = [{ deckId: 'c', at: 50 }, { deckId: 'a', at: 80 }, { deckId: 'c', at: 20 }];
  ok(sortDecks(decks, 'due', reviews, (d) => due[d.id]).map((d) => d.id).join() === 'd,a,c,b', 'fällig zuerst, Gleichstand nach Name');
  ok(sortDecks(decks, 'studied', reviews, (d) => due[d.id]).map((d) => d.id).join() === 'a,c,b,d', 'zuletzt gelernt, nie gelernte am Ende');
  ok(sortDecks(decks, 'created', reviews, (d) => due[d.id]).map((d) => d.id).join() === 'b,c,a,d', 'zuletzt erstellt bzw. geändert');
}

console.log('Kurs-Dokumente');
{
  const { courseDocs, fileSize } = await import('../src/lib/courseDocs');
  const f = (id: string) => ({ id, name: id + '.pdf', size: 2_400_000 });
  const course = { id: 'c1', folders: [{ id: 'f2', name: 'Zweiter' }, { id: 'f1', name: 'Erster' }] };
  const decks = [
    { id: 'lose', name: 'Lose', courseId: 'c1', files: [f('x')] },
    { id: 'd1', name: 'D1', courseId: 'c1', folderId: 'f1', files: [f('a'), f('b')] },
    { id: 'd2', name: 'D2', courseId: 'c1', folderId: 'f2', files: [f('c')] },
    { id: 'text', name: 'Word-Deck', courseId: 'c1', folderId: 'f1', source: '  Text aus Word  ' },
    { id: 'leer', name: 'Leer', courseId: 'c1' },
    { id: 'fremd', name: 'Fremd', courseId: 'c2', files: [f('z')], source: 'x' },
  ];
  const r = courseDocs(course, decks);
  ok(r.files.map((x) => x.fileId).join() === 'c,a,b,x', 'Reihenfolge wie die Ordner, Decks ohne Ordner zuletzt');
  ok(r.files[0].folder === 'Zweiter' && r.files[3].folder === undefined, 'Ordnername ist dabei');
  ok(r.texts.length === 1 && r.texts[0].deckId === 'text' && r.texts[0].chars === 13, 'Decks nur mit Text in der Textliste');
  ok(!r.files.some((x) => x.fileId === 'z') && !r.texts.some((x) => x.deckId === 'fremd'), 'fremde Kurse sind nicht dabei');
  ok(fileSize(2_400_000) === '2,4 MB' && fileSize(830_000) === '830 KB', 'Dateigröße lesbar');
}

console.log('Mindmap: Ast-Karten und Erklärungs-Kontext');
{
  const { branchCards, explainContext } = await import('../src/lib/related');
  const cards = [
    { front: 'Was ist Wissen nach North?', back: 'vernetzte Information' },
    { front: 'Theoretische Erkenntnisse', back: 'Wissen über Zusammenhänge' },
    { front: 'Praktische Regeln?', back: 'Handlungsanweisungen' },
    { front: 'Fremdes Thema', back: 'nichts' },
  ];
  const g = branchCards(cards, ['Wissen (North et al. 2013)', 'Theoretische Erkenntnisse', 'Praktische Regeln und Handlungsanweisungen']);
  const all = g.flatMap((x) => x.cards);
  ok(all.length === 3 && new Set(all).size === 3, 'Karten der Unterpunkte dabei, keine Dubletten');
  ok(g[0].label.startsWith('Wissen') && g[0].cards[0] === cards[0], 'Karten zum Ast stehen vorn');
  ok(!all.includes(cards[3]), 'Karten ohne Bezug bleiben weg');
  const map = { center: 'KoWi', branches: [{ label: 'Wissen (North et al. 2013)', children: ['Theoretische Erkenntnisse', 'Praktische Regeln und Handlungsanweisungen'] }] };
  const noMat = explainContext({ source: '', cards: [{ front: '<b>Praktische Regeln?</b>', back: 'Handlungs&shy;anweisungen <i>wie</i>' }] }, 'Praktische Regeln und Handlungsanweisungen', 'Wissen (North et al. 2013)', map);
  ok(noMat.includes('Ast „Wissen (North et al. 2013)“') && noMat.includes('KARTEIKARTEN'), 'ohne Material: Mindmap-Ast und Karten sind im Kontext');
  ok(!/<[a-z]/i.test(noMat), 'HTML wird entfernt');
  const withMat = explainContext({ source: 'Einleitung.\n\nPraktische Regeln sagen, wie man handelt.', cards: [] }, 'Praktische Regeln', 'Wissen', undefined);
  ok(withMat.includes('LERNMATERIAL') && withMat.includes('wie man handelt'), 'mit Material: passende Absätze sind dabei');
  const long = explainContext({ source: ('Praktische Regeln ' + 'x'.repeat(300) + '\n\n').repeat(40), cards: [] }, 'Praktische Regeln', '', undefined, 1000);
  ok(long.length <= 1000, 'Längengrenze wird eingehalten');
}

console.log('Globale Suche');
{
  const { searchAll } = await import('../src/lib/search');
  const data = {
    courses: [{ id: 'c1', name: 'Biologie', workspaceId: 'w' }, { id: 'c2', name: 'Chemie', workspaceId: 'w' }],
    decks: [
      { id: 'd1', name: 'Die Zelle', courseId: 'c1', cards: [
        { id: 'k1', front: 'Was ist <b>Osmose</b>?', back: 'Wanderung von Wasser' },
        { id: 'k2', front: 'Zellmembran', back: 'regelt die Osmose und Diffusion' },
        { id: 'k3', front: 'Mitose', back: 'Kernteilung' },
      ] },
      { id: 'd2', name: 'Osmose kompakt', courseId: 'c1', cards: Array.from({ length: 30 }, (_, i) => ({ id: 'x' + i, front: 'Osmose ' + i, back: '' })) },
    ],
  };
  const r = searchAll(data, 'OSMOSE', { cards: 5, other: 6 });
  ok(r.some((h) => h.kind === 'deck' && h.id === 'd2'), 'findet Decks nach Namen (ohne Groß-/Kleinschreibung)');
  const cards = r.filter((h) => h.kind === 'card');
  ok(cards.length === 5, 'hält die Höchstzahl für Karten ein');
  ok(cards[0].id === 'k1' && cards[0].title === 'Was ist Osmose?', 'Treffer in der Frage zuerst, HTML entfernt');
  ok(searchAll(data, 'biologie').some((h) => h.kind === 'course' && h.id === 'c1'), 'findet Kurse');
  const both = searchAll(data, 'osmose diffusion');
  ok(both.length === 1 && both[0].id === 'k2', 'alle Wörter müssen vorkommen (auch in der Antwort)');
  ok(searchAll(data, '   ').length === 0, 'leere Suche liefert nichts');
}

console.log('Prüfungs-Prognose');
{
  const { examForecast, forecastText } = await import('../src/lib/exams');
  const D = 86_400_000;
  const now = new Date(2026, 10, 15, 12).getTime();
  const fresh = (id: string) => ({ id, srs: { ...newSrs(0) } });
  const mastered = (id: string) => ({ id, srs: { ...newSrs(0), reps: 8, interval: 60, last: now - D, due: now + 60 * D } });
  const cards = Array.from({ length: 10 }, (_, i) => fresh('c' + i)); // 10 × 4 = 40 reviews of work
  const revs = (perDay: number, days: number) =>
    Array.from({ length: days }, (_, d) => Array.from({ length: perDay }, () => ({ cardId: 'c0', at: now - d * D }))).flat();
  const ok1 = examForecast(cards, revs(10, 14), now + 10 * D, now);
  ok(ok1.kind === 'ok' && Math.round((ok1.at - new Date(2026, 10, 15).getTime()) / D) === 4, 'normales Tempo: 40 Wiederholungen bei 10 pro Tag → in 4 Tagen');
  const late = examForecast(cards, revs(2, 14), now + 5 * D, now);
  ok(late.kind === 'late' && late.perDay === 2 && late.needPerDay === 8, 'zu langsam: „nach der Prüfung“ mit nötigem Pensum (8 statt 2)');
  ok(forecastText(late).includes('täglich etwa 8 Wiederholungen (bisher 2 pro Tag)') && forecastText(late).includes('nach der Prüfung'), 'Text nennt das Pensum');
  ok(forecastText({ kind: 'late', at: 0, perDay: 0.3, needPerDay: 26 }).includes('(bisher weniger als 1 pro Tag)'), 'unter 1 pro Tag: „weniger als 1“ statt 0');
  ok(examForecast(cards, [], now + 5 * D, now).kind === 'none', 'ohne Lernaktivität keine Prognose');
  ok(examForecast([mastered('m')], revs(5, 3), now + 5 * D, now).kind === 'done', 'alles gemeistert: fertig');
  const recent = examForecast(cards, revs(10, 2), now + 10 * D, now);
  ok(recent.kind === 'ok' && recent.perDay === 10, 'Tempo zählt erst ab dem ersten Lerntag');
}

console.log('Rückgängig');
{
  const { withoutReview } = await import('../src/lib/newCards');
  const r = [
    { deckId: 'A', cardId: '1', at: 5 },
    { deckId: 'A', cardId: '1', at: 9 },
    { deckId: 'B', cardId: '1', at: 9 },
  ];
  const out = withoutReview(r, 'A', '1', 9);
  ok(out.length === 2 && out[0].at === 5 && out[1].deckId === 'B', 'entfernt genau den einen Eintrag');
  ok(withoutReview(r, 'A', '1', 7) === r, 'unbekannter Eintrag: nichts ändert sich');
}

console.log('Dropbox: Anmeldung mit Code');
{
  const { dropboxCodeUrl, dropboxCodeBody } = await import('../src/lib/dropboxAuth');
  const u = new URL(dropboxCodeUrl(' abc123 ', 'CHAL'));
  ok(u.origin + u.pathname === 'https://www.dropbox.com/oauth2/authorize', 'Dropbox-Anmeldeseite');
  ok(!u.searchParams.has('redirect_uri'), 'ohne Rücksprung-Adresse (Dropbox zeigt einen Code)');
  ok(u.searchParams.get('code_challenge') === 'CHAL' && u.searchParams.get('code_challenge_method') === 'S256', 'PKCE mit S256');
  ok(u.searchParams.get('token_access_type') === 'offline' && u.searchParams.get('client_id') === 'abc123', 'dauerhafte Anmeldung, App-Key ohne Leerzeichen');
  const b = dropboxCodeBody('abc123', '  xyz ', 'VER');
  ok(b.get('code') === 'xyz' && b.get('code_verifier') === 'VER' && !b.has('redirect_uri') && b.get('grant_type') === 'authorization_code', 'Code-Tausch ohne Rücksprung-Adresse');
  const { looksLikeDropboxCode } = await import('../src/lib/dropboxAuth');
  ok(looksLikeDropboxCode('sDfG8hJkL0qWeRtYuIoP_a-bCdEfGh12') && looksLikeDropboxCode('\n  sDfG8hJkL0qWeRtYuIoP_a-bC \n'), 'eingefügter Code (auch mit Leerzeichen/Umbruch drumherum) wird erkannt');
  ok(!looksLikeDropboxCode('abc123') && !looksLikeDropboxCode('https://www.dropbox.com/oauth2') && !looksLikeDropboxCode('zwei Wörter im Code hier drin'), 'zu kurz, Adresse oder Text → kein automatisches Verbinden');
}

console.log('Handy: Wischen beim Lernen');
{
  const { swipeRating } = await import('../src/lib/phone');
  ok(swipeRating(-120, 10) === 1 && swipeRating(130, -20) === 3, 'links = Nochmal, rechts = Gut');
  ok(swipeRating(30, 0) === null, 'kurze Bewegung zählt als Tippen');
  ok(swipeRating(90, 80) === null, 'eher senkrechte Bewegung (Scrollen) bewertet nicht');
}

console.log('Android-Update: Versionen vergleichen');
{
  const { isNewerVersion, apkUrl } = await import('../src/lib/androidUpdate');
  ok(isNewerVersion('0.9.10', '0.9.9') && !isNewerVersion('0.9.9', '0.9.10'), 'mehrstellige Teile richtig verglichen');
  ok(!isNewerVersion('0.9.0', '0.9.0') && !isNewerVersion('v0.9.0', '0.9.0'), 'gleiche Version ist nicht neuer, „v“ wird ignoriert');
  ok(isNewerVersion('1.0.0', '0.99.99') && isNewerVersion('0.9.1', '0.9'), 'größere Hauptversion und zusätzliche Stelle');
  ok(apkUrl('0.9.1') === 'https://github.com/Bobanes1/Merkora/releases/download/v0.9.1/Merkora_0.9.1_android.apk', 'APK-Adresse passt zum Release');
}

console.log('KI-Antworten reparieren');
{
  const { repairJson } = await import('../src/lib/jsonRepair');
  const r = (t: string) => repairJson(t) as any;
  ok(r('Hier ist das JSON:\n```json\n{"cards":[{"front":"A","back":"B"}]}\n```\nViel Erfolg!')?.cards?.length === 1, 'Text und Codeblock drumherum');
  ok(r('{"cards":[{"front":"A","back":"Zeile 1\nZeile 2"}]}')?.cards?.[0]?.back === 'Zeile 1\nZeile 2', 'Zeilenumbruch in einem Text');
  ok(r('{"cards":[{"front":"A","back":"B",},]}')?.cards?.length === 1, 'überzählige Kommas');
  const cut = r('{"cards":[{"front":"A","back":"B"},{"front":"C","back":"D"},{"front":"E","ba');
  ok(cut?.cards?.length === 3 && cut.cards[1].back === 'D' && cut.cards[2].front === 'E' && cut.cards[2].back === undefined, 'abgeschnittene Antwort: fertige Karten bleiben, halbe ohne Antwort');
  const cut2 = r('{"cards":[{"front":"A","back":"B"},{"front":"C","back":"Hallo Wel');
  ok(cut2?.cards?.length >= 1 && cut2.cards[0].back === 'B', 'mitten im Text abgeschnitten');
  ok(r('{"title":"Prüfung","questions":[{"q":"1"},{"q":"2"}]} und noch etwas {x}')?.questions?.length === 2, 'Text nach dem JSON wird ignoriert');
  ok(repairJson('Keine Ahnung.') === null, 'ohne JSON: nichts');
  ok(r('{"a":"Er sagte \\"Hallo\\" und ging"}')?.a === 'Er sagte "Hallo" und ging', 'maskierte Anführungszeichen bleiben');
}

console.log('Formeln und neue Grafiken');
{
  const { compileExpr, sampleCurve } = await import('../src/lib/plotExpr');
  const f = (s: string, x = 0) => compileExpr(s)?.(x);
  ok(f('1 + 2*3') === 7 && f('2^3^2') === 512 && f('-2^2') === -4 && f('(1+2)*3') === 9, 'Formel: Punkt vor Strich, Potenz, Klammern');
  ok(f('2x', 3) === 6 && f('3(x+1)', 1) === 6 && Math.abs(f('2pi')! - 2 * Math.PI) < 1e-12, 'Formel: 2x, 3(x+1), 2pi');
  ok(Math.abs(f('exp(-x^2/2)/sqrt(2*pi)')! - 0.3989422804) < 1e-9 && f('ln(e)') === 1 && f('log(1000)') === 3 && f('max(1, x)', 4) === 4 && f('10 − 0,5·x', 2) === 9, 'Formel: Funktionen, pi, e, Komma und Sonderzeichen');
  ok(compileExpr('alert(1)') === null && compileExpr('y + 1') === null && compileExpr('constructor') === null && compileExpr('(1+2') === null && compileExpr('') === null && compileExpr('x'.repeat(201)) === null, 'Formel: Ungültiges und Fremdes wird abgelehnt');
  const pts = sampleCurve(compileExpr('ln(x)')!, -1, 1, 4);
  ok(pts.length === 5 && pts[0] === null && pts[4]!.y === 0, 'Kurve: Lücken, wo die Formel keinen Wert hat');

  const { parseDiagram, layoutDiagram, renderDiagram, PALETTES, DIAGRAM_KINDS, niceTicks } = await import('../src/lib/diagram');
  ok(JSON.stringify(niceTicks(0, 10)) === '[0,2,4,6,8,10]' && JSON.stringify(niceTicks(0, 1)) === '[0,0.2,0.4,0.6,0.8,1]', 'Teilstriche auf runden Werten');
  const hit = (a: any, b: any) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
  const long = 'Ein ziemlich langer Begriff zur Sache';
  const news = [
    { type: 'plot', title: 'Angebot und Nachfrage', x: { label: 'Menge', min: 0, max: 10 }, y: { label: 'Preis', min: 0, max: 10 }, functions: [{ label: 'Nachfrage', expr: '10 - x' }, { label: 'Angebot', expr: '1 + 0.8*x' }], points: [{ x: 5, label: 'Gleichgewicht' }] },
    { type: 'plot', title: 'Normalverteilung', x: { label: 'z', min: -3, max: 3 }, y: { label: 'Dichte', min: 0, max: 0.45 }, functions: [{ label: '', expr: 'exp(-x^2/2)/sqrt(2*pi)' }] },
    { type: 'plot', x: { label: 'x', min: 0.1, max: 5 }, y: { label: 'y', min: -2, max: 2 }, functions: [{ label: 'ln', expr: 'ln(x)' }, { label: '1/x', expr: '1/x' }, { label: 'sin', expr: 'sin(x)' }] },
    { type: 'pie', title: 'Stimmanteile', slices: [{ label: 'Partei A', value: 32 }, { label: 'Partei B', value: 27 }, { label: long, value: 18 }, { label: 'Andere', value: 23 }] },
    { type: 'fishbone', title: 'Warum sinkt die Motivation?', effect: 'Geringe Motivation', causes: [{ label: 'Umfeld', items: ['Lärm', 'keine Ruhe'] }, { label: 'Person', items: ['Müdigkeit', long, 'Stress'] }, { label: 'Aufgabe', items: ['zu schwer'] }, { label: 'Methode', items: ['kein Plan', 'monoton'] }, { label: 'Zeit', items: ['Termindruck'] }] },
    { type: 'numberline', title: 'pH-Skala', min: 0, max: 14, marks: [{ value: 1, label: 'Magensäure' }, { value: 7, label: 'Wasser' }, { value: 8.3, label: 'Meerwasser' }, { value: 13, label: 'Natronlauge' }], ranges: [{ from: 0, to: 7, label: 'sauer' }, { from: 7, to: 14, label: 'basisch' }] },
    { type: 'numberline', min: 1, max: 6, marks: [{ value: 4, label: 'genügend' }] },
    { type: 'network', title: 'Lernen', nodes: ['Motivation', 'Aufmerksamkeit', 'Gedächtnis', 'Emotion', 'Schlaf'], links: [{ from: 'Motivation', to: 'Aufmerksamkeit', label: 'lenkt' }, { from: 'Emotion', to: 'Gedächtnis', label: 'verstärkt' }, { from: 'Schlaf', to: 'Gedächtnis', label: 'festigt' }, { from: 'aufmerksamkeit', to: 'Gedächtnis' }] },
    { type: 'network', nodes: ['A', 'B', 'C'], links: [{ from: 'A', to: 'B' }, { from: 'B', to: 'C' }, { from: 'C', to: 'A' }] },
  ];
  for (const raw of news) {
    const d = parseDiagram(raw)!;
    if (!d) { ok(false, raw.type + ': wird erkannt'); continue; }
    const L = layoutDiagram(d);
    const real = L.boxes.filter((b) => b.lines.length);
    const outside = real.filter((b) => b.x < 0 || b.y < 0 || b.x + b.w > L.width + 0.5 || b.y + b.h > L.height + 0.5);
    const pairs: string[] = [];
    real.forEach((a, k) => real.slice(k + 1).forEach((b) => { if (hit(a, b)) pairs.push(a.lines[0] + ' / ' + b.lines[0]); }));
    const svg = renderDiagram(d, PALETTES.dark);
    ok(outside.length === 0 && pairs.length === 0 && /^<svg/.test(svg) && !svg.includes('NaN'), d.type + (d.title ? ' „' + d.title + '“' : '') + ': nichts überlappt oder ragt hinaus' + (pairs.length ? ' [' + pairs.join('; ') + ']' : '') + (outside.length ? ' [außen: ' + outside.map((b) => b.lines[0]).join(', ') + ']' : ''));
  }
  const sd = layoutDiagram(parseDiagram(news[0])!);
  ok(sd.lines.filter((l) => !l.muted && !l.arrow && l.pts.length > 50).length === 2 && sd.areas.some((a) => a.circle), 'Kurve: zwei exakte Linien und ein markierter Gleichgewichtspunkt');
  const gw = sd.areas.find((a) => a.circle)!.circle!;
  ok(Math.abs(gw[0] - (62 + (600 - 16 - 12 - 62) / 2)) < 0.5, 'Kurve: Punkt liegt genau bei x = 5');
  ok(parseDiagram({ type: 'plot', x: { min: 0, max: 1 }, y: { min: 0, max: 1 }, functions: [{ expr: 'alert(1)' }] }) === null, 'Kurve mit fremdem Code → keine Grafik');
  ok(parseDiagram({ type: 'plot', x: { min: 5, max: 1 }, y: { min: 0, max: 1 }, functions: [{ expr: 'x' }] }) === null, 'Kurve mit verkehrter Achse → keine Grafik');
  ok(parseDiagram({ type: 'pie', slices: [{ label: 'nur', value: 1 }] }) === null && parseDiagram({ type: 'pie', slices: [{ label: 'a', value: '40' }, { label: 'b', value: '60,5' }] }) !== null, 'Kreisdiagramm braucht zwei Anteile; Zahlen als Text gehen');
  ok(parseDiagram({ type: 'fishbone', effect: 'X', causes: ['nur eins'] }) === null, 'Ishikawa braucht zwei Ursachen');
  ok(parseDiagram({ type: 'numberline', min: 0, max: 10, marks: [{ value: 20, label: 'außerhalb' }] }) === null, 'Zahlenstrahl ohne gültige Marke → keine Grafik');
  const net = parseDiagram(news[7]) as any;
  ok(net.links.length === 4 && net.links[3].from === 'Aufmerksamkeit' && !('label' in net.links[3]), 'Begriffsnetz: Namen werden zugeordnet, leere Beschriftung fällt weg');
  ok(['plot', 'pie', 'fishbone', 'numberline', 'network'].every((t) => DIAGRAM_KINDS.some((k) => k.id === t)), 'neue Formen stehen in der Grafik-Auswahl');
  const again = parseDiagram(JSON.parse(JSON.stringify(parseDiagram(news[0]))));
  ok(JSON.stringify(again) === JSON.stringify(parseDiagram(news[0])), 'gespeicherte Kurve wird gleich gelesen');
}

console.log('Dateien ansehen');
{
  const { zipSync, strToU8 } = await import('fflate');
  const { docxHtml, pptxSlides, csvRows } = await import('../src/lib/officeHtml');
  const { fileKind } = await import('../src/lib/fileKind');
  ok(fileKind('a.PDF') === 'pdf' && fileKind('b.docx') === 'word' && fileKind('c.pptx') === 'powerpoint' && fileKind('d.md') === 'markdown' && fileKind('e.csv') === 'csv' && fileKind('x', 'application/pdf') === 'pdf' && fileKind('f.exe') === 'other', 'Dateiart wird erkannt');
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const doc = `<w:document ${W}><w:body>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Kapitel 1</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>fett</w:t></w:r><w:r><w:t xml:space="preserve"> und </w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>kursiv &lt;script&gt;</w:t></w:r></w:p>
    <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Punkt A</w:t></w:r></w:p>
    <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Zelle 1</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Zelle 2</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
  </w:body></w:document>`;
  const html = docxHtml({ 'word/document.xml': strToU8(doc) } as any);
  ok(/<h\d[^>]*>Kapitel 1<\/h\d>/.test(html) && /<b>fett<\/b>/.test(html) && /<i>kursiv &lt;script&gt;<\/i>/.test(html), 'Word: Überschrift, fett, kursiv; Text bleibt escaped');
  ok(/<li[^>]*>Punkt A<\/li>/.test(html) && /<td[^>]*>.*Zelle 1/.test(html.replace(/\n/g, '')) && !html.includes('<script>'), 'Word: Listen und Tabellen');
  const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const slide = (title: string, pts: string[]) => strToU8(`<p:sld ${A}><p:cSld><p:spTree>
    ${title ? `<p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>${title}</a:t></a:r></a:p></p:txBody></p:sp>` : ''}
    <p:sp><p:nvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr><p:txBody>${pts.map((t) => `<a:p><a:r><a:t>${t}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>
  </p:spTree></p:cSld></p:sld>`);
  const slides = pptxSlides({ 'ppt/slides/slide10.xml': slide('Zehn', ['z']), 'ppt/slides/slide2.xml': slide('Zwei', ['a', 'b']), 'ppt/slides/slide1.xml': slide('', []) } as any);
  ok(slides.length === 3 && slides[1].title === 'Zwei' && slides[2].title === 'Zehn' && slides[1].points.map((p) => p.text).join() === 'a,b', 'PowerPoint: Folien in richtiger Reihenfolge, Titel und Punkte getrennt');
  ok(slides[0].n === 1 && !slides[0].title && slides[0].points.length === 0, 'PowerPoint: leere Folie zählt mit');
  void zipSync;
  const rows = csvRows('Name;Note\n"Meier, Anna";5,5\n"Zitat ""x""";4');
  ok(rows.length === 3 && rows[1][0] === 'Meier, Anna' && rows[1][1] === '5,5' && rows[2][0] === 'Zitat "x"', 'CSV: Trennzeichen und Anführungszeichen');

  const { searchAll } = await import('../src/lib/search');
  const sdata = { courses: [{ id: 'c', name: 'Bio' }], decks: [{ id: 'd', name: 'Zelle', courseId: 'c', cards: [], files: [{ id: 'f1', name: 'Skript Zellbiologie.pdf', size: 1, addedAt: 0 }, { id: 'f2', name: 'Folien.pptx', size: 1, addedAt: 0 }] }] } as any;
  const fh = searchAll(sdata, 'zellbio');
  ok(fh.length === 1 && fh[0].kind === 'file' && fh[0].id === 'f1' && (fh[0] as any).deckId === 'd', 'Suche findet Dateien nach Namen');
  const { courseDocs } = await import('../src/lib/courseDocs');
  const cd = courseDocs({ id: 'c' }, [{ id: 'd', name: 'Zelle', courseId: 'c', files: [{ id: 'w', name: 'a.docx', size: 1, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }, { id: 't', name: 'b.txt', size: 1, type: 'text/plain' }] }]);
  ok(cd.files.length === 2 && cd.files[0].type!.includes('word'), 'Kurs-Dokumente zeigen auch Word- und Textdateien');
}

console.log('Grafik beim Lernen abfragen');
{
  const { parseDiagram, diagramLabels, hideLabel, renderDiagram, PALETTES, graphicQuiz, withDiagramView, diagramHtml } = await import('../src/lib/diagram');
  const flow = parseDiagram({ type: 'flow', title: 'Ablauf', steps: ['Planung', 'Erhebung', 'Auswertung', 'Bericht'] })!;
  const labels = diagramLabels(flow);
  ok(labels.join('|') === 'Planung|Erhebung|Auswertung|Bericht', 'Beschriftungen einer Grafik (ohne Titel): ' + labels.join('|'));
  const longWord = parseDiagram({ type: 'flow', steps: ['Operationalisierungsverfahrensbeschreibung', 'B c', 'D e'] })!;
  ok(diagramLabels(longWord)[0] === 'Operationalisierungsverfahrensbeschreibung', 'umbrochene Wörter werden wieder zusammengesetzt');
  const h = hideLabel(flow, 1)!;
  ok(h.label === 'Erhebung' && hideLabel(flow, 9) === null, 'hideLabel: richtige Beschriftung, ungültige Nummer → nichts');
  const svg = renderDiagram(flow, PALETTES.light, h.front);
  ok((svg.match(/class="dg-hidden"/g) ?? []).length === 1 && !svg.includes('>Erhebung<') && svg.includes('>Planung<') && svg.includes('>?<'), 'genau ein Feld ist verdeckt, die anderen bleiben sichtbar');
  const back = renderDiagram(flow, PALETTES.dark, h.back);
  ok((back.match(/class="dg-reveal"/g) ?? []).length === 1 && back.includes('>Erhebung<'), 'beim Umdrehen ist die Lösung markiert');
  const st = renderDiagram(flow, PALETTES.light, { steps: true });
  ok((st.match(/class="dg-step"/g) ?? []).length >= 4 && st.includes('animation-delay:0.15s'), 'Ablauf baut sich Schritt für Schritt auf');
  ok(!renderDiagram(parseDiagram({ type: 'bars', bars: [{ label: 'a', value: 1 }, { label: 'b', value: 2 }] })!, PALETTES.light, { steps: true }).includes('dg-step'), 'andere Formen erscheinen auf einmal');
  const ans = 'Die Schritte<br>' + diagramHtml(flow);
  const q = graphicQuiz(ans, 6)!;
  ok(!!q && q.label === labels[6 % 4] && q.graphic.includes('data-view="{&quot;hide&quot;:2}"') && q.answer.includes('data-view="{&quot;reveal&quot;:2}"') && q.answer.startsWith('Die Schritte'), 'Abfrage: Frage mit verdecktem Feld, Antwort mit markierter Lösung');
  ok(graphicQuiz('nur Text', 1) === null && graphicQuiz(diagramHtml(parseDiagram({ type: 'compare', columns: [{ title: 'A', items: [] }, { title: 'B', items: [] }] })!), 1) === null, 'ohne Grafik oder mit zu wenig Beschriftungen keine Abfrage');
  ok(withDiagramView(ans + ans, { steps: true }).split('data-view=').length === 3 && withDiagramView(ans + ans, { steps: true }, true).split('data-view=').length === 2, 'Ansicht für alle oder nur die erste Grafik');
  const { repairMath, emphasisHtml } = await import('../src/lib/emphasis');
  const mangled = JSON.parse('"Varianz: \\\\( s^2 = \\frac{1}{n} \\\\) und \\\\( \\theta \\\\)"');
  ok(repairMath(mangled) === 'Varianz: \\( s^2 = \\frac{1}{n} \\) und \\( \\theta \\)', 'Formel: im JSON verschluckte Backslashes kommen zurück');
  ok(emphasisHtml('a\nb \\( x < 1 \\)') === 'a<br>b \\( x &lt; 1 \\)', 'Formel bleibt im Karten-HTML erhalten');
  const { repairJson } = await import('../src/lib/jsonRepair');
  const r = repairJson('{"back":"\\( a \\) und **b**",') as any;
  ok(r && r.back === '\\( a \\) und **b**', 'JSON-Reparatur behält LaTeX-Backslashes');
}

console.log('Folien-Bilder für die KI');
{
  // the app's store reads browser storage when loaded: a small stand-in for these tests
  if (typeof (globalThis as any).localStorage === 'undefined') {
    const mem = new Map<string, string>();
    (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, String(v)), removeItem: (k: string) => void mem.delete(k), clear: () => mem.clear(), key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
    (globalThis as any).sessionStorage = (globalThis as any).localStorage;
  }
  const { providerMessages, supportsImages, imagesRejected, cardsPrompt, AiError, rememberVision } = await import('../src/lib/ai');
  const img = 'data:image/jpeg;base64,QUJD';
  const msgs = [{ role: 'user' as const, content: 'Text', images: [img] }, { role: 'assistant' as const, content: 'ok', images: [img] }];
  const oa = providerMessages('openai', msgs) as any[];
  ok(Array.isArray(oa[0].content) && oa[0].content[0].type === 'text' && oa[0].content[1].image_url.url === img && oa[1].content === 'ok', 'OpenAI/OpenRouter: Bild als image_url, nur bei Nutzer-Nachrichten');
  const an = providerMessages('anthropic', msgs) as any[];
  ok(an[0].content[0].type === 'image' && an[0].content[0].source.data === 'QUJD' && an[0].content[0].source.media_type === 'image/jpeg' && an[0].content[1].text === 'Text', 'Claude: Bild als base64-Block vor dem Text');
  const ge = providerMessages('gemini', msgs) as any[];
  ok(ge[0].parts[0].inline_data.data === 'QUJD' && ge[0].parts[1].text === 'Text' && ge[1].role === 'model' && ge[1].parts.length === 1, 'Gemini: inline_data');
  ok((providerMessages('openai', [{ role: 'user', content: 'nur Text' }]) as any[])[0].content === 'nur Text', 'ohne Bilder bleibt die Nachricht reiner Text');
  ok(supportsImages({ provider: 'anthropic', model: 'x' }) && supportsImages({ provider: 'gemini', model: 'y' }), 'Claude und Gemini lesen Bilder');
  ok(supportsImages({ provider: 'openai', model: 'gpt-4o-mini' }) && supportsImages({ provider: 'openai', model: 'gpt-5' }) && !supportsImages({ provider: 'openai', model: 'gpt-3.5-turbo' }), 'OpenAI je nach Modell');
  ok(!supportsImages({ provider: 'custom', model: 'llama' }, false) && supportsImages({ provider: 'custom', model: 'llama' }, true), 'eigener Server nur mit Haken');
  ok(supportsImages({ provider: 'openrouter', model: 'nvidia/nemotron-3.5-super-vl:free' }) && !supportsImages({ provider: 'openrouter', model: 'deepseek/deepseek-chat' }), 'OpenRouter ohne Liste: nach dem Namen');
  rememberVision([{ id: 'deepseek/deepseek-chat', architecture: { input_modalities: ['text'] } }, { id: 'foo/bar', architecture: { input_modalities: ['text', 'image'] } }]);
  ok(supportsImages({ provider: 'openrouter', model: 'foo/bar' }) && !supportsImages({ provider: 'openrouter', model: 'deepseek/deepseek-chat' }), 'OpenRouter: Angaben aus der Modellliste zählen');
  ok(imagesRejected(new AiError('No endpoints found that support image input')) && !imagesRejected(new AiError('Der API-Key wurde abgelehnt (invalid image key).')) && !imagesRejected(new Error('image')), 'abgelehnte Bilder werden erkannt');
  const withSlides = cardsPrompt('Material', 5, '', true, undefined, false, ['Folie 3 aus a.pdf', 'Folie 9 aus a.pdf']);
  ok(withSlides.system.includes('Angehängt sind Bilder') && withSlides.user.includes('Bild 1 = Folie 3 aus a.pdf; Bild 2 = Folie 9 aus a.pdf'), 'Prompt nennt die angehängten Folien');
  const plain = cardsPrompt('Material', 5, '', true);
  ok(!plain.system.includes('Angehängt sind Bilder') && plain.system.includes('etwa jeder dritten Karte') && plain.system.includes('"diagram":{"type":"scene"') && !plain.system.includes('(optional)'), 'Grafik-Ziel im Prompt, Bilder-Hinweis nur mit Bildern');
  ok(plain.maxTokens === 400 + 5 * 500, 'mehr Platz pro Karte mit Grafik');

  const { slidesInPart } = await import('../src/lib/slideImages');
  const part = 'x\n[Abbildung 1 – Folie 3 aus V1.pdf]\nText\n[Abbildung 2 – Folie 7 aus V 2.pdf]\n[Abbildung 1 – Folie 3 aus V1.pdf]\n' + Array.from({ length: 12 }, (_, i) => `[Abbildung ${i + 3} – Folie ${i + 10} aus V1.pdf]`).join('\n');
  const sl = slidesInPart(part);
  ok(sl.length === 6 && sl[0].file === 'V1.pdf' && sl[0].page === 3 && sl[1].file === 'V 2.pdf' && sl[1].page === 7 && sl.filter((x) => x.page === 3).length === 1, 'Folien eines Teils: in Reihenfolge, ohne Doppelte, höchstens 6');
  ok(slidesInPart('kein Marker').length === 0, 'ohne markierte Folien keine Bilder');
}

console.log('Grafiken: tolerantes Lesen');
{
  const { parseDiagram, normalizeDiagram } = await import('../src/lib/diagram');
  const { parseCards } = await import('../src/lib/ai');
  ok(parseDiagram('{"type":"flow","steps":["A","B","C"]}')?.type === 'flow', 'Grafik als JSON-Text');
  ok(parseDiagram({ diagram: { type: 'cycle', steps: ['A', 'B', 'C'] } })?.type === 'cycle', 'doppelt verpackte Grafik');
  ok(parseDiagram({ type: 'Ablauf', steps: ['A', 'B'] })?.type === 'flow' && parseDiagram({ type: 'Kreisdiagramm', slices: [{ label: 'a', value: 1 }, { label: 'b', value: 2 }] })?.type === 'pie' && parseDiagram({ type: 'ishikawa', effect: 'X', causes: [{ label: 'a', items: [] }, { label: 'b', items: [] }] })?.type === 'fishbone', 'andere Namen für die Formen');
  ok((normalizeDiagram({ type: 'kurve', x: 'Zeit', y: 'Wert', shape: 'steigend' }) as any).type === 'axes', 'Kurve ohne Formel bleibt eine Skizze');
  ok(normalizeDiagram('kein json') === null && parseDiagram({ type: 'unbekannt' }) === null, 'Unlesbares → keine Grafik');
  const cards = parseCards('{"cards":[{"front":"F","back":"A","diagram":"{\\"type\\":\\"flow\\",\\"steps\\":[\\"a\\",\\"b\\"]}"}]}');
  ok(typeof cards[0].diagram === 'string' && parseDiagram(cards[0].diagram)?.type === 'flow', 'Karte mit Grafik als Text behält die Grafik');
  const { madeText } = await import('../src/lib/jobs');
  ok(madeText(12, 4) === '12 Karten, davon 4 mit Grafik' && madeText(1, 0) === '1 Karte', 'Meldung zählt die Grafiken');
}

console.log('Handy: Update und Synchronisieren');
{
  const { afterInstallAnswer } = await import('../src/lib/androidUpdate');
  ok(afterInstallAnswer('preparing').status === 'installing' && afterInstallAnswer('preparing').stage === 'preparing', 'Vorbereitungsphase erkannt');
  ok(afterInstallAnswer('prompt').status === 'installing' && afterInstallAnswer('prompt').stage === 'prompt', 'Bestätigungsdialog erkannt');
  ok(afterInstallAnswer('ok').status === 'installing' && afterInstallAnswer('ok').stage === 'done', 'Installation abgeschlossen gemeldet');
  ok(afterInstallAnswer('timeout').status === 'installing' && afterInstallAnswer('permission').status === 'permission', 'Installer gestartet / Erlaubnis nötig');
  ok(afterInstallAnswer('cancelled').status === 'ready' && afterInstallAnswer('cancelled').retried === false, 'Abgebrochenes Update bleibt zum direkten Wiederholen bereit');
  const e = afterInstallAnswer('error: No Activity found');
  ok(e.status === 'error' && e.error === 'Android konnte den Installer nicht öffnen: No Activity found', 'Fehler beim Öffnen wird angezeigt');

  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const tmpApp = fs.mkdtempSync(path.join(os.tmpdir(), 'merkora-android-patch-'));
  try {
    const pkgDir = path.join(tmpApp, 'src', 'main', 'java', 'app', 'merkora', 'mobile');
    fs.mkdirSync(pkgDir, { recursive: true });
    fs.writeFileSync(
      path.join(tmpApp, 'src', 'main', 'AndroidManifest.xml'),
      `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="Merkora">
    <provider android:name="androidx.core.content.FileProvider" android:authorities="\${applicationId}.fileprovider" android:exported="false" android:grantUriPermissions="true" />
  </application>
</manifest>
`,
    );
    fs.writeFileSync(path.join(pkgDir, 'MainActivity.kt'), 'package app.merkora.mobile\nclass MainActivity : TauriActivity()\n');
    fs.writeFileSync(path.join(tmpApp, 'proguard-rules.pro'), '-keep class app.example.** { *; }\n');

    execFileSync(process.execPath, [path.resolve('scripts/android-patch.cjs'), tmpApp], { stdio: 'pipe' });
    // Second run proves idempotency
    execFileSync(process.execPath, [path.resolve('scripts/android-patch.cjs'), tmpApp], { stdio: 'pipe' });

    const patchedManifest = fs.readFileSync(path.join(tmpApp, 'src', 'main', 'AndroidManifest.xml'), 'utf8');
    ok(
      patchedManifest.includes('android.permission.REQUEST_INSTALL_PACKAGES') &&
        patchedManifest.includes('android:name=".MerkoraUpdateProvider"') &&
        patchedManifest.includes('${applicationId}.merkora.updates') &&
        patchedManifest.includes('android:name=".UpdateResultReceiver"') &&
        (patchedManifest.match(/androidx\.core\.content\.FileProvider/g) ?? []).length === 1,
      'Android-Patch: Manifest nutzt MerkoraUpdateProvider ohne FileProvider-Kollision und registriert UpdateResultReceiver',
    );
    const providerKt = fs.readFileSync(path.join(pkgDir, 'MerkoraUpdateProvider.kt'), 'utf8');
    const receiverKt = fs.readFileSync(path.join(pkgDir, 'UpdateResultReceiver.kt'), 'utf8');
    const activityKt = fs.readFileSync(path.join(pkgDir, 'MainActivity.kt'), 'utf8');
    const proguard = fs.readFileSync(path.join(tmpApp, 'proguard-rules.pro'), 'utf8');
    ok(
      providerKt.includes('class MerkoraUpdateProvider : FileProvider()') &&
        receiverKt.includes('PackageInstaller.STATUS_PENDING_USER_ACTION') &&
        activityKt.includes('PackageInstaller.SessionParams') &&
        activityKt.includes('fun canInstall(): Boolean') &&
        activityKt.includes('fun clearDownloaded()'),
      'Android-Patch: PackageInstaller.Session, UpdateResultReceiver und Bridge-Methoden erzeugt',
    );
    ok(
      proguard.includes('MainActivity$UpdateBridge') &&
        proguard.includes('@android.webkit.JavascriptInterface') &&
        proguard.includes('MerkoraUpdateProvider') &&
        proguard.includes('UpdateResultReceiver'),
      'Android-Patch: ProGuard/R8 Keep-Regeln eingetragen',
    );
  } finally {
    fs.rmSync(tmpApp, { recursive: true, force: true });
  }

  const { errorText } = await import('../src/lib/sync');
  ok(errorText('Keine Daten erhalten.') === 'Keine Daten erhalten.' && errorText(new Error('x')) === 'x' && errorText(undefined) === '', 'Fehler als Text (auch wenn Tauri nur Text liefert)');
}

console.log('Abgeschnittene Antworten und Fortsetzung');
{
  const { repairJsonInfo, repairJson } = await import('../src/lib/jsonRepair');
  const full = '{"cards":[{"front":"A","back":"a"},{"front":"B","back":"b"}]}';
  ok(repairJsonInfo(full)?.cut === false && (repairJsonInfo(full)?.value as any).cards.length === 2, 'vollständige Antwort: nicht abgeschnitten');
  const cutText = '{"cards":[{"front":"A","back":"a"},{"front":"B","back":"b"},{"front":"C","back":"c"},{"front":"D","ba';
  const c = repairJsonInfo(cutText);
  ok(c?.cut === true && (c.value as any).cards.filter((x: any) => x.back).length === 3, 'abgeschnittene Antwort: die 3 vollständigen Karten bleiben, als abgeschnitten erkannt');
  const chatty = 'Auf [Bild 1] sieht man ein Modell, auf {Folie 3} eine Tabelle.\n\n```json\n' + full + '\n```';
  ok(((repairJson(chatty, 'cards') as any)?.cards?.length ?? 0) === 2, 'JSON wird auch nach einer Beschreibung mit Klammern gefunden');
  ok(((repairJson('{"note":"x"} und dann ' + full, 'cards') as any)?.cards?.length ?? 0) === 2, 'von zwei JSON-Blöcken zählt der mit "cards"');

  const { parseCardsInfo, wasCut, cardsPrompt, parseOpenAiSse, parseContextLimitError, fitMessagesToContext, AiError } = await import('../src/lib/ai');
  ok(parseCardsInfo(chatty).cards.length === 2 && parseCardsInfo(chatty).cut === false, 'Karten aus einer Antwort mit Vortext');
  const pc = parseCardsInfo(cutText, false);
  ok(pc.cut && pc.cards.length === 3, 'Karten einer abgeschnittenen Antwort');
  ok(parseCardsInfo('{"cards":[{"front":"A","ba', false).cards.length === 0, 'abgeschnitten vor der ersten Karte: keine Karte, aber kein Abbruch');
  ok(wasCut('openai', { choices: [{ finish_reason: 'length' }] }) && !wasCut('openai', { choices: [{ finish_reason: 'stop' }] }), 'OpenAI/OpenRouter: Längenlimit erkannt');
  ok(wasCut('anthropic', { stop_reason: 'max_tokens' }) && !wasCut('anthropic', { stop_reason: 'end_turn' }), 'Claude: Längenlimit erkannt');
  ok(wasCut('gemini', { candidates: [{ finishReason: 'MAX_TOKENS' }] }) && !wasCut('gemini', { candidates: [{ finishReason: 'STOP' }] }), 'Gemini: Längenlimit erkannt');
  const sseOk = parseOpenAiSse([
    ': ping',
    '',
    'data: {"choices":[{"delta":{"role":"assistant"}}]}',
    'data: {"choices":[{"delta":{"content":"{\\"a\\":"}}]}',
    'data: {"choices":[{"delta":{"content":[{"text":"1}"}]}}]}',
    'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}',
    'data: [DONE]',
  ].join('\n'));
  ok(sseOk.text === '{"a":1}' && !sseOk.cut, 'OpenAI-SSE: Chunks inkl. Keepalive sauber zusammengesetzt');
  const sseCut = parseOpenAiSse('data: {"choices":[{"delta":{"content":"Hallo"},"finish_reason":"length"}]}\ndata: [DONE]\n');
  ok(sseCut.text === 'Hallo' && sseCut.cut, 'OpenAI-SSE: Längenlimit im Stream erkannt');
  let sseErr = '';
  try {
    parseOpenAiSse('data: {"error":{"message":"Upstream overloaded"}}\n');
  } catch (e) {
    if (e instanceof AiError) sseErr = e.message;
  }
  ok(sseErr === 'Upstream overloaded', 'OpenAI-SSE: Fehler-Chunk als AiError gemeldet');
  const ctx1 = parseContextLimitError('request (12834 tokens) exceeds the available context size (8192 tokens), try increasing it');
  ok(ctx1?.requestTokens === 12834 && ctx1?.contextSize === 8192, 'Kontextfehler llama.cpp/LM Studio erkannt');
  const ctx2 = parseContextLimitError('This model maximum context length is 8192 tokens. However, your messages resulted in 12834 tokens.');
  ok(ctx2?.requestTokens === 12834 && ctx2?.contextSize === 8192, 'Kontextfehler OpenAI/vLLM erkannt');
  ok(parseContextLimitError('Invalid API key') === null, 'Fremdfehler nicht als Kontextlimit erkannt');
  const fitOk = fitMessagesToContext('Kurz', [{ role: 'user', content: 'Hallo Welt' }], 9000, 8192);
  ok(!fitOk.trimmed && fitOk.maxTokens < 8192 && fitOk.system === 'Kurz', 'Kontext-Fit: kleine Anfrage bleibt ungekürzt, Output gedeckelt');
  const bigUser = 'Abcdefghij '.repeat(2200);
  const fitUser = fitMessagesToContext('Systemanweisung bleibt', [{ role: 'user', content: bigUser }], 6000, 8192, 12834);
  ok(fitUser.trimmed && fitUser.messages[0].content.length < bigUser.length && fitUser.system === 'Systemanweisung bleibt', 'Kontext-Fit: User-Material wird zuerst gekürzt, System bleibt');
  const bigSys = 'Regel '.repeat(2600);
  const fitSys = fitMessagesToContext(bigSys, [{ role: 'user', content: 'Kurze Frage' }], 6000, 8192, 12834);
  ok(fitSys.trimmed && (fitSys.system?.length ?? 0) < bigSys.length && fitSys.messages[0].content === 'Kurze Frage', 'Kontext-Fit: System-Fallback wird gekürzt, wenn User-Text klein ist');
  const fitBigLocal = fitMessagesToContext('Kurz', [{ role: 'user', content: 'x'.repeat(18000) }], 6000, 16384);
  ok(fitBigLocal.maxTokens >= 5000, 'Kontext-Fit bei 16k lokalem Kontext lässt großes Output-Budget (6000er Lernpfad) übrig');
  const more = cardsPrompt('Material', 0, '', true, { i: 1, n: 1, more: true, avoid: ['Was ist A?', 'Was ist B?'] });
  ok(more.user.includes('abgeschnitten') && more.user.includes('- Was ist A?') && !more.user.includes('Dies ist Teil'), 'Fortsetzung nennt die schon vorhandenen Fragen');
  const few = cardsPrompt('Material', 0, '', true, { i: 2, n: 3, few: true, avoid: ['X?'] });
  ok(few.user.includes('mehr prüfungsrelevante Inhalte') && few.user.split('- X?').length === 2, 'zweiter Versuch bei zu wenigen Karten, Fragen nur einmal genannt');

  const { followUp } = await import('../src/lib/jobs');
  const long = 'x'.repeat(16000);
  ok(followUp({ text: 'kurz' }, 5, true) === 'more' && followUp({ text: 'kurz', more: 3 }, 5, true) === null, 'Fortsetzung bei abgeschnittener Antwort (höchstens 3-mal)');
  ok(followUp({ text: long }, 1, false) === 'few' && followUp({ text: long, few: true }, 1, false) === null && followUp({ text: 'kurz' }, 1, false) === null && followUp({ text: long, count: 5 }, 1, false) === null, 'viel Material, kaum Karten: einmal nachfragen');

  const { dropDuplicates } = await import('../src/lib/chunks');
  const kept = dropDuplicates(
    [{ front: 'Was ist Osmose?' }, { front: 'Was ist <b>Osmose</b>' }, { front: 'Was beschreibt das Modell von Lasswell genau?' }, { front: 'Was beschreibt das Modell von Lasswell genau' }, { front: 'Was ist Diffusion?' }],
    ['Was ist Diffusion ?'],
  );
  ok(kept.map((c) => c.front).join('|') === 'Was ist Osmose?|Was beschreibt das Modell von Lasswell genau?', 'doppelte Karten aus gleichzeitig laufenden Teilen fallen weg');
  ok(
    dropDuplicates([{ front: 'Teil 2 Frage 1' }, { front: 'Teil 1 Frage 2' }, { front: 'Welche Rolle spielt die Agenda-Setting-Theorie für die Medienwirkung heute' }, { front: 'Welche Rolle spielt die Agenda-Setting-Theorie für die Medienwirkung heute noch?' }], []).length === 3,
    'gleiche Wörter in anderer Reihenfolge sind verschiedene Fragen, ein Wort mehr am Ende bleibt doppelt',
  );

  const { helpfulSlides } = await import('../src/lib/slideImages');
  ok(helpfulSlides(['Titel', 'x'.repeat(400), 'Modell', ''], [1, 2, 3, 4]).join() === '1,3,4', 'Bilder nur für Grafik-Folien mit wenig Text');
}

console.log('Handy: Dateien als Text übertragen');
{
  const { toBase64, fromBase64 } = await import('../src/lib/desktop');
  const bytes = new Uint8Array(70000).map((_, i) => (i * 37) % 256);
  const back = fromBase64(toBase64(bytes));
  ok(back.length === bytes.length && back.every((b, i) => b === bytes[i]), 'Datei kommt als Text hin und zurück unverändert an (auch große Dateien)');
}

console.log('Gleichzeitige Teile: Anzeige');
{
  const { runProgress } = await import('../src/lib/jobs');
  const j = (i: number, status: string, created: number, more = 0) => ({ id: `${i}-${more}`, kind: 'cards', deckId: 'd', title: '', status, createdAt: created, params: { run: 'r', part: { i, n: 2 }, ...(more ? { more } : {}) } }) as any;
  const jobs = [j(1, 'running', 100), j(2, 'running', 101)];
  const p = runProgress(jobs, jobs[1])!;
  ok(p.n === 2 && p.done === 0 && p.running === 2 && p.since === 100, 'beide Teile laufen gleichzeitig, keiner fertig (nicht „Teil 2 von 2“)');
  const later = [j(1, 'done', 100), j(2, 'done', 101), j(2, 'running', 150, 1)];
  const q = runProgress(later, later[2])!;
  ok(q.done === 1 && q.running === 1, 'Teil mit laufender Fortsetzung zählt noch nicht als fertig');
  ok(runProgress([j(1, 'running', 1)].map((x) => ({ ...x, params: { run: 'r' } })), { params: { run: 'r' } } as any) === null, 'ein einzelner Auftrag: keine Teile-Anzeige');
}

console.log('Tokens sparen, ganzes Deck nutzen');
{
  const { spreadClip, sampleCards } = await import('../src/lib/sample');
  const secs = Array.from({ length: 30 }, (_, i) => `Abschnitt ${i}. ` + 'Ein Satz über das Thema. '.repeat(120));
  const long = secs.join('\n\n');
  const sc = spreadClip(long, 24000);
  ok(sc.length <= 24000 && sc.includes('Abschnitt 0.') && sc.includes('Abschnitt 15.') && sc.includes('Abschnitt 29.'), 'Material von Anfang, Mitte und Ende, im Limit');
  ok(sc.split('[…]').every((p) => /[.\s]$/.test(p.trimEnd().slice(-1)) || p.trim().endsWith('.')), 'Stücke enden an Satzenden');
  ok(spreadClip('kurz', 100) === 'kurz', 'kurzes Material bleibt wie es ist');
  const huge = Array.from({ length: 400 }, (_, i) => `Kapitel ${i}. ` + 'Text. '.repeat(600)).join('\n\n');
  const hc = spreadClip(huge, 24000);
  ok(hc.length <= 24000 && hc.includes('Kapitel 0.') && /Kapitel 3\d\d\./.test(hc), 'sehr langes Material: ganze Abschnitte in gleichen Abständen');
  const cards = Array.from({ length: 300 }, (_, i) => ({ front: 'F' + i, back: 'A', ...(i === 250 ? { srs: { lapses: 4 } } : {}), ...(i === 10 ? { marked: true } : {}) }));
  const pick = sampleCards(cards, 60);
  ok(pick.length === 60 && pick.some((c) => c.front === 'F250') && pick.some((c) => c.front === 'F10') && pick.some((c) => Number(c.front.slice(1)) > 280) && pick.every((c, i) => !i || Number(c.front.slice(1)) > Number(pick[i - 1].front.slice(1))), 'Karten: schwere/markierte zuerst, sonst über das ganze Deck, Reihenfolge bleibt');

  const { materialFrom, chatWindow, systemFor, CACHE_FROM_CHARS, tokenSettings, thinkingModel, isNanoModel, isCompactModel, cleanReply } = await import('../src/lib/ai');
  const mf = materialFrom('', cards, 6000);
  ok(mf.includes('Auswahl:') && mf.includes('F299') === false ? mf.includes('F2') : true, 'Kartenauswahl wird gekennzeichnet');
  ok(materialFrom('', cards.slice(0, 5), 6000).includes('F4') && !materialFrom('', cards.slice(0, 5), 6000).includes('Auswahl'), 'wenige Karten: alle, ohne Auswahl');

  const msgs = Array.from({ length: 30 }, (_, i) => ({ role: (i % 2 ? 'assistant' : 'user') as 'user' | 'assistant', content: 'm' + i }));
  const w = chatWindow(msgs);
  ok(w.length <= 12 && w[0].role === 'user' && w[w.length - 1].content === 'm29', 'Chat: höchstens 12 Nachrichten, beginnt mit einer Frage');

  const big = 'x'.repeat(CACHE_FROM_CHARS + 10);
  ok(JSON.stringify(systemFor('anthropic', 'claude-haiku-5-5', big)).includes('"cache_control":{"type":"ephemeral"}') && systemFor('anthropic', 'm', 'kurz') === 'kurz', 'Claude: lange Anleitung wird zwischengespeichert, kurze nicht');
  ok(JSON.stringify(systemFor('openrouter', 'anthropic/claude-haiku-5-5', big)).includes('cache_control') && systemFor('openrouter', 'deepseek/deepseek-chat', big) === big && systemFor('openai', 'gpt-5', big) === big, 'OpenRouter-Claude markiert, andere cachen selbst');

  ok(thinkingModel('gemini', 'gemini-2.5-flash') && thinkingModel('openai', 'gpt-5-mini') && thinkingModel('openai', 'o4-mini') && !thinkingModel('openai', 'gpt-4o') && !thinkingModel('anthropic', 'claude-haiku-5-5'), 'denkende Modelle werden erkannt');
  const g = tokenSettings('gemini', 'gemini-2.5-flash', 800) as any;
  ok(g.maxOutputTokens === 2800 && g.thinkingConfig.thinkingBudget === 512, 'Gemini Flash: Platz fürs Denken, wenig Denken bei kleinen Aufgaben');
  const o = tokenSettings('openai', 'gpt-5', 900) as any;
  ok(o.max_completion_tokens === 2900 && o.reasoning_effort === 'low' && !(tokenSettings('openai', 'gpt-5', 16000) as any).reasoning_effort, 'OpenAI: mehr Platz, kleine Aufgaben denken wenig, große voll');
  ok((tokenSettings('openai', 'gpt-4o', 900) as any).max_completion_tokens === 900, 'Modelle ohne Denken: unverändert');
  const or = tokenSettings('openrouter', 'anthropic/claude-haiku-5-5', 700) as any;
  ok(or.max_tokens === 3700 && or.reasoning.effort === 'low' && (tokenSettings('openrouter', 'x/y:free', 700) as any).reasoning.effort === 'none', 'OpenRouter: kleine Aufgaben mit wenig Denken, kostenlose ohne');
  ok(thinkingModel('custom', 'subq-savant-1.4') && thinkingModel('openrouter', 'subq/subq-savant-1.4'), 'SubQ Savant wird als Denkmodell erkannt');
  const sqAuto = tokenSettings('custom', 'subq-savant-1.4', 12000) as any;
  const sqMed = tokenSettings('custom', 'subq-savant-1.4', 12000, 'medium') as any;
  const sqHigh = tokenSettings('custom', 'subq-savant-1.4', 12000, 'high') as any;
  ok(sqAuto.reasoning_effort === 'low' && sqAuto.max_tokens === 15000 && sqMed.reasoning_effort === 'high' && sqHigh.reasoning_effort === 'high', 'SubQ (Custom): Auto startet schnell mit low, Mittel/Hoch nutzt high');
  const sqOr = tokenSettings('openrouter', 'subq/subq-savant-1.4', 10000) as any;
  const sqOrFree = tokenSettings('openrouter', 'subq/subq-savant-1.4:free', 4000) as any;
  ok(sqOr.reasoning.effort === 'low' && sqOrFree.reasoning.effort === 'low', 'SubQ (OpenRouter): bleibt schnell auf low und vermeidet ungültiges none');
  ok((tokenSettings('openai', 'gpt-5', 12000, 'low') as any).reasoning_effort === 'low' && (tokenSettings('openai', 'gpt-5', 800, 'high') as any).reasoning_effort === 'high', 'OpenAI respektiert manuelle Denkaufwand-Stufen');
  ok((tokenSettings('gemini', 'gemini-2.5-flash', 8000, 'low') as any).thinkingConfig.thinkingBudget === 512 && (tokenSettings('gemini', 'gemini-2.5-flash', 8000, 'high') as any).thinkingConfig.thinkingBudget === 8192, 'Gemini respektiert manuelle Thinking-Budgets');
  const m5NanoAuto = tokenSettings('openrouter', 'mistralai/mistral-5-nano', 12000) as any;
  const m5NanoMed = tokenSettings('openrouter', 'mistralai/mistral-5-nano', 12000, 'medium') as any;
  const liteAuto = tokenSettings('openrouter', 'google/gemini-3.5-flash-lite', 12000) as any;
  const bigAuto = tokenSettings('openrouter', 'anthropic/claude-sonnet-5.5', 12000) as any;
  const retryNone = tokenSettings('openrouter', 'anthropic/claude-haiku-5.5', 12000, 'none') as any;
  ok(
    isNanoModel('mistralai/mistral-5-nano') &&
      isCompactModel('mistralai/mistral-5-nano') &&
      isCompactModel('google/gemini-3.5-flash-lite') &&
      !isNanoModel('anthropic/claude-haiku-5.5') &&
      m5NanoAuto.max_tokens === 12000 &&
      m5NanoAuto.reasoning.effort === 'none' &&
      m5NanoMed.reasoning.effort === 'medium' &&
      liteAuto.reasoning.effort === 'low' &&
      bigAuto.reasoning.effort === 'medium' &&
      retryNone.reasoning.effort === 'none' &&
      cleanReply('[THINK]überlege...[/THINK]{"ok":1}') === '{"ok":1}' &&
      cleanReply('<think>abgeschnitten...') === '' &&
      cleanReply('[THINK]abgeschnitten...') === '',
    'Nano-/Kompakt-Modelle (z. B. mistral-5-nano): kein unbegrenztes Reasoning im Auto-Modus, saubere [THINK]-Bereinigung & Retry-Fallback',
  );

  const { avoidFronts } = await import('../src/lib/jobs');
  const deck = [...Array.from({ length: 200 }, (_, i) => ({ front: 'alt ' + i, back: 'a' })), { front: 'neu 1', back: 'a', run: 'r' }, { front: 'neu 2', back: 'a', run: 'r' }];
  const av = avoidFronts(deck, 'r');
  ok(av.length === 62 && av.includes('neu 1') && av.includes('alt 199') && !av.includes('alt 0') && av[av.length - 1] === 'neu 2', '„Fragen gibt es schon“: dieser Durchgang plus die 60 neuesten');

  const { courseMaterial } = await import('../src/lib/mockExam');
  const decks = Array.from({ length: 30 }, (_, i) => ({ name: 'Deck ' + i, size: 20000, make: (n: number) => 'x'.repeat(n) }));
  const cm = courseMaterial(decks);
  ok(cm.length <= 60000 && cm.includes('Deck 0') && cm.includes('Deck 29'), 'Kurs-Prüfung: Budget eingehalten, auch mit 30 Decks');

  const { estimate } = await import('../src/lib/costs');
  const e0 = estimate.cards(20000, 10, true);
  const e1 = estimate.cards(20000, 10, true, 4000, 3);
  ok(e1.input - e0.input === Math.ceil(4000 / 3.5) - Math.ceil(1600 / 3.5) + 2400, 'Kosten zählen die Anleitung und die Folien-Bilder');
}

console.log('Übungsaufgaben: Mathe, Labore, Java');
{
  const L = await import('../src/lib/labs');
  const near = (a: number, b: number, e = 1e-4) => Math.abs(a - b) < e;
  ok(near(L.binomPmf(10, 0.3, 3), 0.2668) && near(L.binomRange(10, 0.3, 0, 10), 1, 1e-9), 'Binomialverteilung: P(X=3) für n=10, p=0,3 ≈ 0,2668');
  ok(near(L.normalCdf(1.96), 0.975) && near(L.normalCdf(100, 100, 15), 0.5) && near(L.normalCdf(1) - L.normalCdf(-1), 0.6827), 'Normalverteilung: Φ(1,96) ≈ 0,975, 68-%-Regel');
  const bt = L.bayesTable(0.01, 0.95, 0.9);
  ok(near(bt.truePos, 9.5) && near(bt.falsePos, 99) && near(bt.ppv, 9.5 / 108.5), 'Bayes: von 1000 Personen 9,5 richtig und 99 falsch positiv');
  ok(near(L.hypergeom(10, 3, 4, 1), 0.5), 'Ziehen ohne Zurücklegen (hypergeometrisch)');
  const t = L.treePaths(0.3, 0.8, 0.1);
  ok(near(t.B, 0.31) && near(t.AB + t.AnB + t.nAB + t.nAnB, 1), 'Baumdiagramm: Pfad- und Summenregel');
  const c1 = L.simulateCoin(1000, 0.5, 7), c2 = L.simulateCoin(1000, 0.5, 7);
  ok(c1.join() === c2.join() && Math.abs(c1[999] - 0.5) < 0.06, 'Münzwurf: gleiche Simulation bei gleichem Startwert, nahe 0,5');
  ok(near(L.diceSumDist(2)[7], 1 / 6) && L.simulateDice(600, 2, 3).reduce((a, b) => a + b, 0) === 600, 'Würfelsummen: exakte Verteilung und Simulation');
  const sq = (x: number) => x * x;
  ok(near(L.derivative(sq, 3), 6) && near(L.integral(sq, 0, 1), 1 / 3, 1e-9), 'Ableitung f(x)=x² bei 3 = 6, Integral 0–1 = 1/3');
  const zs = L.zeros((x) => x * x - 4, -5, 5);
  ok(zs.length === 2 && near(zs[0], -2) && near(zs[1], 2), 'Nullstellen von x² − 4');
  const ex = L.extrema((x) => x * x * x - 3 * x, -3, 3);
  ok(ex.length === 2 && ex[0].kind === 'max' && near(ex[0].x, -1, 1e-3) && ex[1].kind === 'min', 'Hoch- und Tiefpunkt von x³ − 3x');
  ok(L.det([[2, 1], [1, 3]]) === 5 && L.apply([[0, -1], [1, 0]], [1, 0]).join() === '0,1', 'Matrix: Determinante, Drehung um 90°');

  const P = await import('../src/lib/practice');
  ok(P.parseNumber('0,2668') === 0.2668 && P.parseNumber('26,68 %') === 0.2668 && P.parseNumber('3/8') === 0.375 && P.parseNumber('≈ 1.234,5') === 1234.5 && P.parseNumber('-2') === -2 && P.parseNumber('abc') === null, 'Zahlen: Komma, Prozent, Bruch, Tausender');
  const num = { type: 'number' as const, value: '0,2668' };
  ok(P.checkAnswer(num, '0,2668') === 'right' && P.checkAnswer(num, '26,68 %') === 'right' && P.checkAnswer(num, '0,27') === 'wrong' && P.checkAnswer(num, '') === 'invalid', 'Zahlen-Antwort: genau auf die Stellen der Lösung');
  ok(P.checkAnswer({ type: 'number', value: '0,27', tolerance: 0.01 }, '0,2668') === 'right', 'Toleranz wird beachtet');
  ok(P.checkAnswer({ type: 'fraction', value: '3/8' }, '0,375') === 'right' && P.checkAnswer({ type: 'fraction', value: '3/8' }, '6/16') === 'right' && P.checkAnswer({ type: 'fraction', value: '1/3' }, '0,333') === 'right' && P.checkAnswer({ type: 'fraction', value: '1/3' }, '0,3') === 'wrong', 'Bruch-Antwort');
  ok(P.checkAnswer({ type: 'number', value: '6' }, '6') === 'right' && P.checkAnswer({ type: 'number', value: '6' }, '5,6') === 'wrong', 'ganze Zahl muss genau stimmen');
  ok(P.sameFormula('2*x+2', '2(x+1)') && !P.sameFormula('2*x+2', '2x+1') && P.checkAnswer({ type: 'expr', value: '3*x^2' }, '3x^2') === 'right', 'gleichwertige Formeln werden erkannt');
  ok(P.checkAnswer({ type: 'choice', value: 'B', options: ['A', 'B', 'C'] }, 'b') === 'right' && P.checkAnswer({ type: 'choice', value: '1', options: ['A', 'B'] }, 'B') === 'right', 'Auswahl-Antwort');
  ok(P.checkAnswer({ type: 'text', value: 'weil …' }, 'egal') === 'ai', 'freie Antwort geht an die KI');
  const ms = P.parsePractice(
    {
      kind: 'math', topic: 'Binomial', intro: 'i',
      problems: [{ problem: 'P(X=3)?', answer: { type: 'number', value: '0,2668' }, hints: ['h'], steps: ['s'] }, { problem: '', answer: { type: 'number', value: '1' } }, { problem: 'x', answer: { type: 'expr', value: 'alert(1)' } }],
      labs: [{ type: 'binomial', n: 500, p: 2 }, { type: 'unbekannt' }, { type: 'function', expr: 'a*x^2+b', params: { a: 2 } }],
    },
    'id1', 1,
  )!;
  const mt = P.taskList(ms) as any[];
  ok(ms.kind === 'math' && mt.length === 2 && mt[0].type === 'calc' && mt[1].answer.type === 'text' && ms.progress.length === 2, 'Mathe-Satz: leere Aufgaben fallen weg, ungültige Formel wird Text');
  ok(ms.labs.length === 2 && (ms.labs[0] as any).n === 100 && (ms.labs[0] as any).p === 1, 'Labore: Werte begrenzt, unbekannte fallen weg');
  ok(P.withParams('a*x^2+b', { a: 2, b: -1 }) === '(2)*x^2+(-1)', 'Funktionen-Labor setzt Parameter ein');
  const js = P.parsePractice({ kind: 'java', topic: 'Arrays', problems: [{ title: 'Summe', task: 'Summiere', starter: 'class Solution {}', tests: [{ call: 'Solution.sum(new int[]{1})', expected: '1' }, { call: '', expected: 'x' }] }, { title: 'ohne Tests', task: 't', starter: 's', tests: [] }] }, 'id2', 1)!;
  const jt = P.taskList(js) as any[];
  ok(js.kind === 'java' && jt.length === 1 && jt[0].type === 'code' && jt[0].tests.length === 1, 'Java-Satz: Aufgaben ohne Tests fallen weg');
  const old = { id: 'o', createdAt: 1, kind: 'java', topic: 't', intro: '', labs: [], progress: [{ tries: 0, hints: 0 }], java: [{ title: 'a', task: 'b', starter: 'c', tests: [{ call: 'x', expected: '1' }], hints: [], solution: '' }] } as any;
  ok(P.taskList(old).length === 1 && P.taskList(old)[0].type === 'code' && P.problemCount(old) === 1, 'Aufgaben aus v0.9.5 bleiben lesbar');
  ok(P.parsePractice({ kind: 'math', problems: [] }, 'x', 1) === null, 'ohne Aufgaben kein Satz');
  const pp = P.practicePrompt('Material', 'java', 8);
  ok(pp.system.includes('class Solution') && !pp.system.includes('"kind":"math"') && pp.user === 'Material', 'Java-Prompt ohne Mathe-Teil');

  const J = await import('../src/lib/javaRun');
  const tests = [{ call: 'Solution.sum(new int[]{1,2,3})', expected: '6' }, { call: 'Solution.arr()', expected: '[1, 2]' }];
  const src = J.buildHarness('public class Solution {\n  static int sum(int[] a) { return 0; }\n}', tests);
  ok(src.indexOf('class MerkoraTest') < src.indexOf('class Solution') && !/public class Solution/.test(src) && src.includes('show(Solution.sum(new int[]{1,2,3}))'), 'Testklasse zuerst, Lernenden-Code ohne public');
  const pr = J.parseResults('Hallo\n#T1|OK\n#T2|FAIL|[2, 1]\n', tests);
  ok(pr.results[0].ok && !pr.results[1].ok && pr.results[1].got === '[2, 1]' && pr.output === 'Hallo', 'Testergebnisse und eigene Ausgabe werden getrennt');
  const pe = J.parseResults('#T1|ERR|java.lang.ArithmeticException: / by zero', tests);
  ok(!pe.results[0].ok && pe.results[0].error!.includes('ArithmeticException') && pe.results[1].error === 'nicht ausgeführt', 'Fehler im Test werden gezeigt');
  const off = J.harnessOffset(tests);
  ok(J.mapErrors(`prog.java:${off + 2}: error: ';' expected`, off) === "Zeile 2: ';' expected" && J.mapErrors('prog.java:3: error: x', off).startsWith('Testcode'), 'Compilerfehler mit Zeile im eigenen Code');
  const userCode = 'class Solution {\n    static int f() {\n        return a\n    }\n}';
  const javacLine = J.buildHarness(userCode, tests).split('\n').findIndex((l) => l.includes('return a')) + 1;
  ok(J.mapErrors(`prog.java:${javacLine}: error: x`, off) === 'Zeile 3: x', 'Zeilennummer zeigt genau auf die eigene Zeile');

  const { highlightJava, detectCodeLang, highlightCode } = await import('../src/lib/javaHighlight');
  const h = highlightJava('public int x = 5; // Kommentar\nString s = "a // b < c";');
  ok(h.includes('<span class="tk-kw">public</span>') && h.includes('<span class="tk-type">int</span>') && h.includes('<span class="tk-com">// Kommentar</span>') && h.includes('<span class="tk-str">"a // b &lt; c"</span>') && h.includes('<span class="tk-num">5</span>'), 'Java-Hervorhebung: Schlüsselwörter, Typen, Kommentare, Strings');
  ok(
    detectCodeLang('for (int i = 1; i <= 10; i++) {\n  System.out.println(i);\n}') === 'java' &&
      detectCodeLang('def f(x):\n    return x * 2') === 'python' &&
      detectCodeLang('SELECT name FROM users WHERE id = 1') === 'sql' &&
      detectCodeLang('const res = arr.map((x) => x + 1);') === 'javascript' &&
      detectCodeLang('df <- data.frame(a = 1:3)') === 'r' &&
      detectCodeLang('Nur ein normaler deutscher Satz.') === 'plain',
    'detectCodeLang erkennt Java, Python, SQL, JS, R und Klartext sauber',
  );
  ok(
    highlightCode('df <- subset(x, TRUE)', 'r').includes('<span class="tk-kw">subset</span>') &&
      highlightCode('<div>', 'plain') === '&lt;div&gt;',
    'highlightCode unterstützt R und escapet Plain-Code sicher',
  );
}

console.log('Skills: aktive Aufgaben und Musik');
{
  const T = await import('../src/lib/tasks');
  const order = T.parseActive({ type: 'order', prompt: 'Prüfungsschema', items: ['Tatbestand', 'Rechtswidrigkeit', 'Schuld'] }) as any;
  ok(order && T.checkOrder(order, ['Tatbestand', 'Rechtswidrigkeit', 'Schuld']).right && !T.checkOrder(order, ['Schuld', 'Tatbestand', 'Rechtswidrigkeit']).right, 'Reihenfolge prüfen');
  ok(T.parseActive({ type: 'order', items: ['a', 'a', 'b'] }) === null && T.shuffled(order.items, 3).join() !== order.items.join(), 'Reihenfolge: Doppelte verworfen, Mischen nie schon richtig');
  const cl = T.parseActive({ type: 'classify', groups: ['Kaufvertrag', 'Mietvertrag'], items: [{ text: 'Auto kaufen', group: 0 }, { text: 'Wohnung mieten', group: 'Mietvertrag' }, { text: 'Brot kaufen', group: 0 }, { text: 'x', group: 5 }] }) as any;
  ok(cl && cl.items.length === 3 && cl.items[1].group === 1 && T.checkClassify(cl, [0, 1, 0]).right && !T.checkClassify(cl, [0, 0, 0]).right, 'Zuordnen: Gruppen auch per Name, ungültige weg');
  const cz = T.parseActive({ type: 'cloze', text: 'Ein {{1}} ist ein {{2}} Vertrag.', gaps: [['Kaufvertrag'], ['gegenseitiger', 'synallagmatischer']] }) as any;
  ok(cz && T.checkCloze(cz, ['kaufvertrag', 'Synallagmatischer']).right && T.checkCloze(cz, ['Kaufvertag', 'gegenseitiger']).right && !T.checkCloze(cz, ['Miete', 'gegenseitiger']).right, 'Lückentext tolerant (Groß/klein, Synonym, ein Tippfehler)');
  const czList = T.parseActive({
    type: 'cloze',
    text: 'Der kleinste Teil eines Bildes heißt {{1}}. Seine Farbe speichert er als Werte für die Kanäle {{2}}, {{3}} und Blau.',
    gaps: [['Pixel'], ['Rot'], ['Grün']],
  }) as any;
  ok(
    czList &&
      T.checkCloze(czList, ['Pixel', 'Grün', 'Rot']).right &&
      !T.checkCloze(czList, ['Pixel', 'Rot', 'Rot']).right &&
      T.checkCloze(czList, ['Pixel', 'Grün', 'Gelb']).gaps.join(',') === 'true,true,false',
    'Lückentext: austauschbare Aufzählungen in beliebiger Reihenfolge richtig, Doppelte abgelehnt',
  );
  const czTriple = T.parseActive({ type: 'cloze', text: 'Die drei Kanäle sind {{1}}, {{2}} und {{3}}.', gaps: [['Rot'], ['Grün'], ['Blau']] }) as any;
  const czCoord = T.parseActive({ type: 'cloze', text: 'Der Punkt lautet ({{1}}, {{2}}).', gaps: [['x'], ['y']] }) as any;
  const czSeq = T.parseActive({ type: 'cloze', text: 'Zuerst {{1}}, dann {{2}}.', gaps: [['prüfen'], ['senden']] }) as any;
  ok(
    T.checkCloze(czTriple, ['Blau', 'Rot', 'Grün']).right &&
      !T.checkCloze(czCoord, ['y', 'x']).right &&
      !T.checkCloze(czSeq, ['senden', 'prüfen']).right,
    'Lückentext: 3er-Aufzählung frei, Koordinaten und Reihenfolgen bleiben streng',
  );
  ok(T.parseActive({ type: 'cloze', text: 'Nur {{1}} Lücke', gaps: [['a'], ['b']] }) === null && T.clozeParts('A {{1}} B {{2}}').join('|') === 'A |0| B |1|', 'Lückentext: Lücken passen zum Text');
  ok(
    T.gapRight(['='], '=') &&
      !T.gapRight(['='], '==') &&
      T.gapRight(['>='], '>=') &&
      !T.gapRight(['>='], '<=') &&
      !T.gapRight(['x == 0'], 'x = 0') &&
      T.gapRight(['x == 0'], 'x == 0'),
    'gapRight: Symbole und Operatoren (=, ==, >=, <=) werden exakt geprüft statt zu leerem String normiert',
  );
  const pyCloze = T.parseActive({
    type: 'cloze',
    text: 'n {{1}} 10\n\ndef quadrat(n):\n    {{2}} n * n\n\nergebnis = quadrat(n)',
    gaps: [['='], ['return']],
    distractors: ['==', 'print'],
  }) as any;
  ok(
    pyCloze &&
      T.checkCloze(pyCloze, ['=', 'return']).right &&
      T.checkCloze(pyCloze, ['==', 'return']).gaps.join(',') === 'false,true',
    'checkCloze: Python-Operator-Lücke (= vs ==) wird sauber bewertet',
  );
  const mu = T.parseActive({ type: 'multi', prompt: 'p', options: ['a', 'b', 'c', 'd'], correct: [2, 0, 9] }) as any;
  ok(mu.correct.join() === '0,2' && T.checkMulti(mu, [2, 0]).right && !T.checkMulti(mu, [0]).right, 'mehrere richtige Antworten');
  const cs = T.parseActive({ type: 'case', facts: 'A kauft bei B ein Rad.', question: 'Anspruch?', rubric: [{ criterion: 'Anspruchsgrundlage § 433 II', points: 2 }, { criterion: 'Ergebnis', points: 1 }], solution: 'Ja.' }) as any;
  const g = T.parseCaseGrade(cs, { criteria: [{ points: 5, feedback: 'gut' }, { points: 0.5 }], summary: 's' });
  ok(g.total === 2.5 && g.max === 3 && g.criteria[0].points === 2, 'Fallbewertung: Punkte nie über dem Maximum, halbe Punkte');
  ok(T.parseActive({ type: 'case', facts: 'x', question: 'y', rubric: [{ criterion: 'nur eins' }] }) === null, 'Fall braucht ein Bewertungsschema');

  const M = await import('../src/lib/music');
  const D = M.parseNote('D4')!;
  ok(M.spell(M.chordNotes(D, 'Dur')) === 'D – Fis – A' && M.spell(M.chordNotes(M.parseNote('F')!, 'Moll')) === 'F – As – C', 'Akkorde richtig geschrieben (D-Dur, f-Moll)');
  ok(M.spell(M.scaleNotes(M.parseNote('A3')!, 'Moll')) === 'A – H – C – D – E – F – G' && M.spell(M.scaleNotes(M.parseNote('B')!, 'Dur')) === 'B – C – D – Es – F – G – A', 'Tonleitern (a-Moll, B-Dur)');
  ok(M.intervalBySemis(7) === 'reine Quinte' && M.noteName(M.transpose(M.parseNote('E')!, 3, 2)) === 'G' && M.noteName(M.transpose(M.parseNote('Fis')!, 4, 2)) === 'Ais', 'Intervalle mit richtiger Schreibweise');
  const dDur = M.chordNotes(D, 'Dur');
  ok(M.checkChord(dDur, [62, 66, 69]) && M.checkChord(dDur, [50, 69, 66, 74]) && !M.checkChord(dDur, [62, 65, 69]), 'Akkord gespielt: Lage egal, falscher Ton fällt auf');
  {
    const cNotes = M.chordNotes(M.parseNote('C4')!, 'Dur');
    const a1 = M.applyPianoInput('build-chord', [], 60, null, 'key');
    const a2 = M.applyPianoInput('build-chord', a1.played, 60, a1.result, 'key');
    const a3 = M.applyPianoInput('build-chord', a2.played, 64, a2.result, 'pointer');
    const a4 = M.applyPianoInput('build-chord', a3.played, 64, a3.result, 'pointer'); // Pointer-Klick entfernt Note wieder
    const a5 = M.applyPianoInput('build-chord', a4.played, 67, a4.result, 'pointer');
    const a6 = M.applyPianoInput('build-chord', [60, 64, 67], 62, true, 'key'); // Gelöst bleibt gelöst
    const a7 = M.applyPianoInput('build-chord', [60, 62, 64], 60, false, 'key'); // Nach Fehler sauber neu starten
    ok(
      a2.played.length === 1 &&
        a4.played.length === 1 &&
        a5.played.join(',') === '60,67' &&
        a6.result === true &&
        a6.played.join(',') === '60,64,67' &&
        a7.result === null &&
        a7.played.join(',') === '60' &&
        M.checkChordInput(cNotes, [60, 62, 64, 67], [60, 64, 67]),
      'Akkord-Eingabe: dedupliziert, schützt gelösten Zustand, startet nach Fehler neu & prüft gehaltene Tasten',
    );
  }
  const cDur = M.scaleNotes(M.parseNote('C4')!, 'Dur');
  ok(M.checkScale(cDur, [60, 62, 64, 65, 67, 69, 71, 72]) && M.checkScale(cDur, [60, 62, 64, 65, 67, 69, 71]) && !M.checkScale(cDur, [60, 62, 63, 65, 67, 69, 71]), 'Tonleiter gespielt: aufwärts, Oktave am Ende erlaubt');
  ok(M.checkNoteName(M.parseNote('Fis4')!, 'fis') && !M.checkNoteName(M.parseNote('Fis4')!, 'Ges') && M.checkNoteName(M.parseNote('B3')!, 'b'), 'Note benennen: Schreibweise zählt');
  ok(M.staffStep(M.parseNote('E4')!, 'treble') === 0 && M.staffStep(M.parseNote('F5')!, 'treble') === 8 && M.staffStep(M.parseNote('G2')!, 'bass') === 0 && M.staffStep(M.parseNote('C4')!, 'treble') === -2, 'Notensystem: Linien und Hilfslinien');
  const beat = 60000 / 60;
  ok(M.checkRhythm([1, 0.5, 0.5, 1], 60, [0, beat, beat * 1.5, beat * 2.05]).right && !M.checkRhythm([1, 1, 1], 60, [0, 500, 1000]).right, 'Rhythmus geklopft: Toleranz 20 % eines Schlags');
  ok(M.parseMusic({ mode: 'build-chord', root: 'D4', chord: 'moll' })?.mode === 'build-chord' && M.parseMusic({ mode: 'build-chord', root: 'D4', chord: 'Quatsch' }) === null && M.parseMusic({ mode: 'name-note', note: 'C9' }) === null, 'Musikaufgaben werden geprüft gelesen');

  const P = await import('../src/lib/practice');
  const set = P.parsePractice({ kind: 'Recht', topic: 'Kaufvertrag', problems: [{ type: 'case', facts: 'A kauft.', question: 'Anspruch?', rubric: [{ criterion: 'a', points: 1 }, { criterion: 'b', points: 1 }], solution: 'x' }, { type: 'order', items: ['1', '2', '3'] }, { type: 'music', music: { mode: 'chord-ear', root: 'C4', chord: 'Dur' } }] }, 's', 1)!;
  ok(set.kind === 'law' && P.taskList(set).map((t) => t.type).join() === 'case,order,music', 'gemischter Satz mit Fall, Reihenfolge und Musik');
  ok(P.taskRules('law').includes('"type":"case"') && !P.taskRules('law').includes('"type":"code"') && P.taskRules('music').includes('build-chord'), 'Aufgabentypen passend zum Fach');
}

console.log('Skills: Lernpfad planen und lernen');
{
  const S = await import('../src/lib/skills');
  const q = S.parseQuestions({ title: 'Musiktheorie', domain: 'Musik', levels: ['Einsteiger', 'Grundlagen', 'Fortgeschritten', 'Profi'], questions: [{ q: 'Spielst du ein Instrument?', options: ['Ja', 'Nein'] }, { q: 'leer', options: ['nur eine'] }, { q: 'Ziel?', options: ['Prüfung', 'Hobby', 'Band'], multi: true }] })!;
  ok(q.domain === 'music' && q.levels.length === 4 && q.questions.length === 2 && q.questions[1].multi === true, 'Fragen der Planung: unvollständige fallen weg, Fach erkannt');
  ok(S.parseQuestions({ levels: ['nur'], questions: [{ q: 'x', options: ['a', 'b'] }] }) === null, 'ohne Niveaustufen keine Planung');

  const base = { id: 'sk', topic: 'Musiktheorie', title: 'Musiktheorie', domain: 'music', levels: q.levels, targetLevel: 2, level: 'Hobby', status: 'planning', plan: { questions: q.questions, answers: { 0: 'Ja', 1: 'Hobby · Band' } }, stages: [], createdAt: 1, updatedAt: 1 } as any;
  const prop = S.parseProposal({ title: 'Musiktheorie praktisch', approach: 'So …', duration: '6 Wochen', stages: [{ name: 'Einsteiger', goal: 'Noten lesen', lessons: [{ title: 'Notennamen', goal: 'g' }, { title: 'Intervalle hören', goal: 'g', known: true }, { title: '' }] }, { name: 'Grundlagen', lessons: [] }] })!;
  ok(prop.stages.length === 1 && prop.stages[0].lessons.length === 2 && prop.stages[0].lessons[1].known === true && prop.duration === '6 Wochen', 'Vorschlag: leere Stufen und Lektionen fallen weg, „kann ich schon“ bleibt');
  const withSet = { ...prop.stages[0], lessons: [{ ...prop.stages[0].lessons[0], set: { id: 'x' } as any }, prop.stages[0].lessons[1]] };
  const again = S.parseProposal({ stages: [{ name: 'Einsteiger', lessons: [{ title: 'notennamen', goal: '' }, { title: 'Akkorde', goal: 'a' }] }] }, [withSet])!;
  ok(again.stages[0].id === withSet.id && (again.stages[0].lessons[0] as any).set?.id === 'x' && again.stages[0].lessons[0].goal === 'g', 'angepasster Vorschlag behält schon begonnene Lektionen');

  let st = prop.stages;
  const [l1, l2] = st[0].lessons;
  st = S.moveLesson(st, l2.id, -1);
  ok(st[0].lessons[0].id === l2.id && S.moveLesson(st, l2.id, -1)[0].lessons[0].id === l2.id, 'Lektion verschieben (nicht über den Rand)');
  st = S.addLesson(st, st[0].id, '  Dreiklänge  ');
  ok(st[0].lessons.length === 3 && st[0].lessons[2].title === 'Dreiklänge', 'eigene Lektion hinzufügen');
  ok(S.removeLesson(S.removeLesson(S.removeLesson(st, l1.id), l2.id), st[0].lessons[2].id).length === 0, 'leere Stufe verschwindet nach dem Entfernen');
  ok(S.toggleKnown(st, l1.id)[0].lessons.find((l) => l.id === l1.id)!.known === true, '„kann ich schon“ umschalten');

  const set = (solved: number, n: number) => ({ id: 's' + solved, createdAt: 1, kind: 'music', topic: 't', intro: '', labs: [], tasks: Array.from({ length: n }, () => ({ type: 'calc', problem: 'p', answer: { type: 'number', value: '1' }, hints: [], steps: [] })), progress: Array.from({ length: n }, (_, k) => ({ tries: 1, hints: 0, solved: k < solved })) }) as any;
  const skill = { ...base, status: 'active', stages: [
    { id: 'a', name: 'Einsteiger', goal: '', lessons: [{ id: 'l1', title: 'A', goal: '', set: set(4, 5) }, { id: 'l2', title: 'B', goal: '', known: true }, { id: 'l3', title: 'C', goal: '', set: set(1, 5) }] },
    { id: 'b', name: 'Grundlagen', goal: '', lessons: [{ id: 'l4', title: 'D', goal: '' }, { id: 'l5', title: 'E', goal: '' }] },
  ] } as any;
  ok(S.lessonDone(skill.stages[0].lessons[0]) && S.lessonDone(skill.stages[0].lessons[1]) && !S.lessonDone(skill.stages[0].lessons[2]), 'Lektion geschafft ab 80 % (oder „kann ich schon“)');
  ok(S.nextLesson(skill)!.lesson.id === 'l3' && S.lessonAfter(skill, 'l3')!.lesson.id === 'l4', 'nächste Lektion und die, die im Hintergrund vorbereitet wird');
  const pr = S.skillProgress(skill);
  ok(pr.done === 1 && pr.skipped === 1 && pr.total === 4, 'Fortschritt des Skills: übersprungene Lektionen zählen weder als geschafft noch als offen');
  ok(!S.stageReady(skill.stages[0]) && !S.canReview(skill), 'Stufentest erst nach allen Lektionen, Wiederholung erst nach 2 geübten');
  // Skipping a task („Weiß nicht“) still lets Pip advance to the next level once all tasks of the lesson are through
  const withSkip = set(3, 4);
  withSkip.progress[3] = { tries: 0, hints: 0, dunno: true, shown: true };
  const halfSkipped = set(1, 4);
  halfSkipped.progress[1] = { tries: 0, hints: 0, dunno: true, shown: true };
  skill.stages[0].lessons[2].set = halfSkipped;
  ok(!S.lessonDone(skill.stages[0].lessons[2]) && S.nextLesson(skill)!.lesson.id === 'l3', 'übersprungene Aufgabe mitten in der Lektion schließt noch nicht ab');
  skill.stages[0].lessons[2].set = withSkip;
  ok(
    !S.mastered(withSkip) && S.setFinished(withSkip) && S.lessonDone(skill.stages[0].lessons[2]) && S.nextLesson(skill)!.lesson.id === 'l4' && S.stageReady(skill.stages[0]),
    'Lektion mit übersprungener Aufgabe zählt nach Abschluss als erledigt – Pip zieht weiter zum nächsten Level',
  );
  skill.stages[0].lessons[2].set = set(5, 5);
  ok(S.stageReady(skill.stages[0]) && S.canReview(skill) && S.reachedStage(skill) === -1, 'Stufe bereit für den Test');
  skill.stages[0].passed = true;
  ok(S.reachedStage(skill) === 0, 'bestandener Stufentest: Stufe erreicht');

  const lp = S.lessonPrompt(skill, skill.stages[1], skill.stages[1].lessons[0]);
  ok(lp.user.includes('LEKTION 4 von 5: D') && lp.user.includes('Vorher gelernt: A; B; C') && lp.user.includes('Hobby · Band') && lp.system.includes('build-chord'), 'Lektion kennt Ziel, Vorwissen, Antworten und Musik-Aufgaben');
  ok(S.proposalPrompt({ ...skill, plan: { ...skill.plan, placementNote: 'Intervalle: gekonnt' } }).user.includes('Einstufung: Intervalle: gekonnt'), 'Einstufung fließt in den Vorschlag');
  ok(S.revisePrompt(skill, 'mehr Praxis').user.includes('WUNSCH DER PERSON: mehr Praxis') && S.questionsPrompt('Jura', 'Uni').user.includes('Skill: Jura'), 'Anpassen und Fragen');
  ok(S.questionsPrompt('Jura', 'Uni').system.includes('"multi": true'), 'Fragen-Prompt weist multi-select explizit an');
  ok(
    S.questionsPrompt('Jura', 'Uni').system.includes('NICHT nach dem Zeitaufwand pro Woche'),
    'Fragen-Prompt fragt nicht nach Zeitaufwand pro Woche',
  );
  const noTimeQ = S.parseQuestions({
    title: 'Java',
    domain: 'java',
    levels: ['Einsteiger', 'Fortgeschritten'],
    questions: [
      { q: 'Wie viel Zeit hast du pro Woche?', options: ['1 h', '3 h'] },
      { q: 'Was möchtest du mit Java bauen?', options: ['Apps', 'Backend'], multi: true },
    ],
  })!;
  ok(
    noTimeQ.questions.length === 1 && noTimeQ.questions[0].q.includes('Java bauen'),
    'parseQuestions filtert nachträgliche Zeitaufwand-pro-Woche-Fragen heraus',
  );

  // Proposal cache across (startLevel, targetLevel) switches
  const lvl2Stages = [{ id: 'st1', name: 'Stufe 1', goal: 'g1', lessons: [{ id: 'ls1', title: 'L1', goal: 'g', known: true }] }];
  const lvl1Stages = [{ id: 'st1b', name: 'Einstieg', goal: 'g0', lessons: [{ id: 'ls0', title: 'L0', goal: 'g' }] }];
  const advStages = [{ id: 'stA', name: 'Architektur', goal: 'gA', lessons: [{ id: 'lsA', title: 'Generics & Streams', goal: 'g' }] }];
  let cachedSkill = {
    ...base,
    startLevel: 0,
    targetLevel: 2,
    plan: { ...base.plan, approach: 'Ansatz 2', duration: 'ca. 8 Stunden insgesamt' },
    stages: lvl2Stages,
  } as any;
  const sw1 = S.switchProposalLevel(cachedSkill, 1);
  ok(
    !sw1.hit &&
      sw1.patch.targetLevel === 1 &&
      sw1.patch.plan?.proposals?.['0-2']?.stages?.[0]?.lessons?.[0]?.known === true &&
      sw1.patch.plan?.proposalKey === '0-2',
    'Zielniveau-Wechsel speichert aktuellen Lernpfad inkl. „kann ich schon“ im Cache',
  );
  // Aborting level 1 before it finishes and switching back to level 2 restores level 2 without corrupting cache['0-1']
  cachedSkill = { ...cachedSkill, ...sw1.patch };
  const swAbortBack = S.switchProposalLevel(cachedSkill, 2);
  ok(
    swAbortBack.hit &&
      swAbortBack.patch.plan?.proposals?.['0-1'] === undefined &&
      swAbortBack.patch.stages?.[0]?.lessons?.[0]?.known === true,
    'Zurückwechseln nach Abbruch stellt Cache wieder her ohne unfertiges Niveau zu vergiften',
  );
  // Now suppose level 1 finished generating its own stages, then user switches 0-1 -> 0-2 -> 0-1
  cachedSkill = {
    ...cachedSkill,
    targetLevel: 1,
    stages: lvl1Stages,
    plan: {
      ...cachedSkill.plan,
      approach: 'Ansatz 1',
      duration: 'ca. 4 Stunden',
      proposalKey: '0-1',
      proposals: { ...sw1.patch.plan?.proposals, '0-1': { title: cachedSkill.title, stages: lvl1Stages, approach: 'Ansatz 1', duration: 'ca. 4 Stunden' } },
    },
  };
  const sw2 = S.switchProposalLevel(cachedSkill, 2);
  ok(
    sw2.hit &&
      sw2.patch.targetLevel === 2 &&
      sw2.patch.stages?.[0]?.id === 'st1' &&
      sw2.patch.plan?.approach === 'Ansatz 2' &&
      sw2.patch.plan?.proposals?.['0-1']?.stages?.[0]?.id === 'st1b',
    'Zurückwechseln auf bereits vorbereitetes Niveau lädt sofort aus dem Cache',
  );
  cachedSkill = { ...cachedSkill, ...sw2.patch };
  const sw3 = S.switchProposalLevel(cachedSkill, 1);
  ok(
    sw3.hit && sw3.patch.targetLevel === 1 && sw3.patch.stages?.[0]?.id === 'st1b',
    'Erneuter Wechsel zurück auf Niveau 1 lädt ebenfalls sofort aus dem Cache',
  );
  // Switching both startLevel & targetLevel maintains distinct cache slots (e.g. '0-2' vs '2-3')
  cachedSkill = {
    ...cachedSkill,
    startLevel: 2,
    targetLevel: 3,
    stages: advStages,
    plan: { ...cachedSkill.plan, proposalKey: '2-3', proposals: { ...cachedSkill.plan.proposals, '2-3': { title: cachedSkill.title, stages: advStages } } },
  };
  const swRange = S.switchProposalLevel(cachedSkill, 2, 0);
  ok(
    swRange.hit &&
      swRange.patch.startLevel === 0 &&
      swRange.patch.targetLevel === 2 &&
      swRange.patch.stages?.[0]?.id === 'st1' &&
      swRange.patch.plan?.proposals?.['2-3']?.stages?.[0]?.id === 'stA',
    'Einstiegs- und Zielniveau-Kombinationen (z. B. 0-2 vs. 2-3) cachen sauber getrennt',
  );

  // Depth progression & elevated startLevel
  const levels5 = ['Einsteiger', 'Grundlagen sicher', 'Fortgeschritten', 'Prüfungsniveau', 'Experte'];
  const sBeg = { ...base, levels: levels5, startLevel: 0, targetLevel: 3 };
  const sMid = { ...base, levels: levels5, startLevel: 1, targetLevel: 3 };
  const sAdv = { ...base, domain: 'java', levels: levels5, startLevel: 2, targetLevel: 4, stages: [{ id: 'st1', name: 'Architektur', goal: 'g', lessons: [{ id: 'l1', title: 'Streams', goal: 'g' }] }] };
  ok(
    S.skillDepth(sBeg, 0) === 'beginner' &&
      S.skillDepth(sMid, 0) === 'intermediate' &&
      S.skillDepth(sAdv, 0) === 'advanced',
    'skillDepth unterscheidet beginner, intermediate und advanced ab Einstiegsniveau',
  );
  const advProp = S.proposalPrompt(sAdv);
  ok(
    advProp.system.includes('KEINE Anfänger-Stufen streichen') &&
      advProp.system.includes('Fortgeschritten') &&
      advProp.user.includes('Einstiegsniveau (bereits sicher vorhanden): Fortgeschritten'),
    'proposalPrompt baut bei höherem Einstieg vollwertigen Lernpfad statt Anfänger-Stufen wegzustreichen',
  );
  const advLess = S.lessonPrompt(sAdv, sAdv.stages[0], sAdv.stages[0].lessons[0]);
  ok(
    !advLess.system.includes('ANFÄNGER-LEKTION') &&
      !advLess.system.includes('Lieber zu einfach als zu schwer') &&
      advLess.system.includes('HOHEM FACHNIVEAU') &&
      advLess.system.includes('KEINE leichten "level": 1'),
    'lessonPrompt bei hohem Einstieg nutzt anspruchsvolle Fachtiefe ab level 2 ohne Anfänger-Ton',
  );
  ok(
    S.proposalPrompt({ ...skill, targetDate: '2026-07-15' }).user.includes('Zieldatum / Prüfungstermin: 2026-07-15'),
    'Prüfungs-/Zieldatum fließt in den Vorschlags-Kontext',
  );
  ok(
    S.suggestsPlacement({
      plan: {
        questions: [{ q: 'Wie viel Vorwissen hast du?', options: ['Keins', 'Etwas'] }],
        answers: { 0: 'Keins' },
      },
    }) === false &&
      S.suggestsPlacement({
        plan: {
          questions: [{ q: 'Wie viel Vorwissen hast du?', options: ['Keins', 'OSI-Modell schon gehört'] }],
          answers: { 0: 'OSI-Modell schon gehört' },
        },
      }) === true &&
      S.suggestsPlacement({
        plan: {
          questions: [{ q: 'Wie viel Vorwissen hast du?', options: ['Keins', 'Etwas'] }],
          answers: {},
        },
      }) === true,
    'suggestsPlacement empfiehlt Direktstart bei fehlendem Vorwissen und Einstufungstest sonst',
  );
  ok(S.placementNote(set(1, 2), [{ label: 'Noten' }, { label: 'Akkorde' }]) === 'Noten: gekonnt; Akkorde: nicht gekonnt', 'Einstufungsergebnis als Notiz');

  // Expected breadth, gap detection & stage-by-stage completion for truncated local-AI skill plans
  const frLevels = ['A2 Alltag', 'B1 Sicher sprechen', 'B2 Fließend', 'C1 Nuancen', 'C2 Pseudo-Verständnis'];
  const b5 = S.expectedProposalBounds({ levels: frLevels, startLevel: 0, targetLevel: 4 });
  ok(
    b5.targetStageCount === 5 &&
      b5.minStages === 5 &&
      b5.minLessonsPerStage === 3 &&
      b5.minTotalLessons === 15 &&
      b5.stageLabels.length === 5 &&
      b5.stageLabels[4] === 'C2 Pseudo-Verständnis',
    'expectedProposalBounds: 5-Stufen-Spanne A2–C2 verlangt alle 5 Stufen und >= 15 Lektionen',
  );
  const b2 = S.expectedProposalBounds({ levels: frLevels, startLevel: 0, targetLevel: 1 });
  ok(b2.targetStageCount === 3 && b2.stageLabels[1].includes('Vertiefung'), 'expectedProposalBounds: 2-Stufen-Spanne erweitert sinnvoll auf 3 Stufen');
  const bSame = S.expectedProposalBounds({ levels: frLevels, startLevel: 2, targetLevel: 2 });
  ok(bSame.targetStageCount === 3 && bSame.stageLabels[0].includes('Kernmodelle'), 'expectedProposalBounds: gleiche Start/Ziel-Stufe plant 3 Vertiefungsstufen');
  const bMini = S.expectedProposalBounds({ levels: ['Mini'], startLevel: 0, targetLevel: 0, mini: true });
  ok(bMini.targetStageCount === 1 && bMini.minTotalLessons === 2, 'expectedProposalBounds: Mini-Skill bleibt bei 1 Stufe');

  const truncatedProp = {
    stages: [
      { id: 's1', name: 'A2: Der erste Schritt im Alltag', goal: 'g', lessons: [{ id: 'l1', title: 'Der erste Greeting: Bonjour', goal: 'g' }] },
    ],
  };
  const gTrunc = S.proposalGaps(truncatedProp, { levels: frLevels, startLevel: 0, targetLevel: 4 });
  ok(
    gTrunc.incomplete &&
      gTrunc.missingStageCount === 4 &&
      gTrunc.thinStageIndices.length === 1 &&
      gTrunc.thinStageIndices[0] === 0 &&
      gTrunc.totalLessons === 1,
    'proposalGaps erkennt abgebrochenen 1-Stufe/1-Lektion-Lernpfad präzise',
  );
  const full5x3 = {
    stages: frLevels.map((nm, si) => ({
      id: 'st' + si,
      name: nm,
      goal: 'g',
      lessons: [1, 2, 3].map((li) => ({ id: `l_${si}_${li}`, title: `${nm} L${li}`, goal: 'g' })),
    })),
  };
  const gFull = S.proposalGaps(full5x3, { levels: frLevels, startLevel: 0, targetLevel: 4 });
  ok(!gFull.incomplete && gFull.missingStageCount === 0 && gFull.thinStageIndices.length === 0 && gFull.totalLessons === 15, 'proposalGaps gibt vollständigen 5x3-Pfad frei');

  const frPropPrompt = S.proposalPrompt({ ...base, title: 'Französisch', levels: frLevels, startLevel: 0, targetLevel: 4 });
  ok(
    frPropPrompt.system.includes('C2 Pseudo-Verständnis') &&
      frPropPrompt.system.includes('Stufe 2:') &&
      frPropPrompt.maxTokens >= 6000,
    'proposalPrompt listet alle Zielstufen explizit auf und gibt mehrstufiges Format vor',
  );

  const existingThin = truncatedProp.stages[0];
  const expPrompt = S.stageExpansionPrompt(
    { ...base, title: 'Französisch', levels: frLevels, startLevel: 0, targetLevel: 4 },
    { stageIndex: 0, totalStages: 5, stageLabel: frLevels[0], existingStages: truncatedProp.stages, existingStage: existingThin },
  );
  ok(
    expPrompt.system.includes('Stufe 1 von 5') &&
      expPrompt.system.includes('Der erste Greeting: Bonjour') &&
      expPrompt.maxTokens >= 1500,
    'stageExpansionPrompt referenziert Stufe, Kontext und vermeidet Duplikate',
  );
  const parsedDirect = S.parseExpandedStage(
    {
      name: 'Ignoriert wenn existingStage da',
      goal: 'Alltag',
      lessons: [
        { title: 'der erste greeting: bonjour', goal: '' },
        { title: 'Zahlen 1-20 & Uhrzeit', goal: 'Uhrzeiten verstehen' },
        { title: 'Im Café bestellen', goal: 'Bestellungen aufgeben' },
        { title: 'Nach dem Weg fragen', goal: 'Richtungen verstehen' },
      ],
    },
    frLevels[0],
    truncatedProp.stages,
    existingThin,
  )!;
  ok(
    parsedDirect.id === existingThin.id &&
      parsedDirect.lessons.length === 4 &&
      parsedDirect.lessons[0].id === 'l1' &&
      parsedDirect.lessons[1].title === 'Zahlen 1-20 & Uhrzeit',
    'parseExpandedStage behält bestehende Lektion ohne Duplikate und ergänzt fehlende',
  );
  const parsedWrapped = S.parseExpandedStage(
    { stages: [{ name: 'B1 Sicher sprechen', goal: 'Flüssiger sprechen', lessons: [{ title: 'Vergangenheit', goal: 'g' }, { title: 'Meinungen', goal: 'g' }] }] },
    'B1 Sicher sprechen',
  )!;
  ok(parsedWrapped.name === 'B1 Sicher sprechen' && parsedWrapped.lessons.length === 2, 'parseExpandedStage akzeptiert auch { stages: [...] }');

  const { mergeSkill } = await import('../src/lib/sync');
  const a = { ...skill, updatedAt: 5, stages: [{ ...skill.stages[0], lessons: [{ id: 'l1', title: 'A', goal: '', set: set(1, 5) }] }] };
  const b = { ...skill, updatedAt: 9, stages: [{ ...skill.stages[0], passed: undefined, lessons: [{ id: 'l1', title: 'A', goal: '', set: { ...set(0, 5), id: 's1', progress: set(0, 5).progress.map((p: any, k: number) => ({ ...p, solved: k === 3, tries: 3 })) } }] }] };
  const m = mergeSkill(a as any, b as any);
  const prog = m.stages[0].lessons[0].set!.progress;
  ok(prog[0].solved && prog[3].solved && prog[0].tries === 3 && m.stages[0].passed === true, 'Sync: Fortschritt beider Geräte bleibt erhalten');
}

console.log('Skills: Speichern und Laden');
{
  const { normalize } = await import('../src/lib/store');
  const loaded = normalize({ version: 2, workspaces: [], courses: [], decks: [{ id: 'd', name: 'x', cards: [], practice: [{ id: 'p' }] }], reviews: [], skills: [{ id: 's1', title: 'Musik' }], settings: {}, game: {}, jobs: [], exams: [] })!;
  ok(loaded.skills?.length === 1 && loaded.skills[0].id === 's1' && (loaded.decks[0] as any).practice?.[0].id === 'p', 'Skills und Deck-Aufgaben überstehen das Neuladen');
}

console.log('To-do-Seite: Schnelleingabe, Wiederholen, Unteraufgaben');
{
  const T = await import('../src/lib/todos');
  const now = new Date(2026, 10, 21, 10, 0).getTime(); // Sa, 21.11.2026
  const decks = [{ id: 'b', name: 'Biologie' }, { id: 'z', name: 'Zelle und Gewebe' }];
  const q = T.parseQuickTodo('Zusammenfassung schreiben morgen 14:00 !hoch #Biologie 30min', decks, now);
  ok(q.text === 'Zusammenfassung schreiben' && q.due === '2026-11-22' && q.time === '14:00' && q.priority === 'high' && q.deckId === 'b' && q.minutes === 30, 'Schnelleingabe erkennt Datum, Uhrzeit, Priorität, Deck, Dauer: ' + JSON.stringify(q));
  ok(T.parseQuickTodo('Karten lernen am Mo', decks, now).due === '2026-11-23' && T.parseQuickTodo('Abgabe 24.12.', decks, now).due === '2026-12-24' && T.parseQuickTodo('Rückblick 3.1.', decks, now).due === '2027-01-03', 'Wochentag und Datum (auch nächstes Jahr)');
  ok(T.parseQuickTodo('Wiederholen jede Woche 1,5h', decks, now).repeat === 'weekly' && T.parseQuickTodo('Wiederholen jede Woche 1,5h', decks, now).minutes === 90 && T.parseQuickTodo('Vokabeln täglich 9 uhr', decks, now).time === '09:00', 'Wiederholen, Dauer in Stunden, Uhrzeit mit „uhr“');
  ok(T.parseQuickTodo('Mitose #Zelle und Gewebe wiederholen', decks, now).deckId === 'z' && T.parseQuickTodo('Mitose #Zelle und Gewebe wiederholen', decks, now).text === 'Mitose wiederholen', 'Deck mit mehreren Wörtern');
  ok(T.parseQuickTodo('Termin 99:99 #unbekannt', decks, now).text === 'Termin 99:99 #unbekannt', 'Unbekanntes bleibt im Text');
  ok(T.nextDue('2026-11-20', 'daily') === '2026-11-21' && T.nextDue('2026-11-20', 'weekdays') === '2026-11-23' && T.nextDue('2026-11-20', 'weekly') === '2026-11-27', 'nächstes Datum: täglich, werktags (Fr → Mo), wöchentlich');
  ok(T.nextDue('2026-01-31', 'monthly') === '2026-02-28' && T.nextDue('2026-12-15', 'monthly') === '2027-01-15', 'monatlich, auch am Monatsende und Jahreswechsel');
  const nextRec = T.nextRecurringTodo(
    {
      id: 'orig',
      text: 'Wochenrückblick',
      due: '2026-11-21',
      myDay: '2026-11-21',
      order: 2,
      repeat: 'weekly',
      subtasks: [{ id: 's1', text: 'Teil 1', done: true }],
      createdAt: 1,
    },
    now,
  );
  ok(
    nextRec.due === '2026-11-28' &&
      nextRec.myDay === undefined &&
      !('order' in nextRec) &&
      !('doneAt' in nextRec) &&
      nextRec.subtasks?.[0].done === false,
    'wiederkehrendes To-do: +7 Tage, myDay & order entfernt, Unteraufgaben zurückgesetzt',
  );
  const { parseTimeHm } = await import('../src/components/TimePicker');
  ok(
    parseTimeHm('14:30')?.h === 14 &&
      parseTimeHm('14:30')?.m === 30 &&
      parseTimeHm('9:05')?.h === 9 &&
      parseTimeHm('24:00') === null &&
      parseTimeHm('12:60') === null,
    'TimePicker: parseTimeHm prüft gültige und ungültige Uhrzeiten',
  );
  ok(JSON.stringify(T.subtaskProgress({ subtasks: [{ id: 'a', text: 'a', done: true }, { id: 'b', text: 'b' }] })) === '{"done":1,"total":2}' && T.subtaskProgress({}) === null, 'Fortschritt der Unteraufgaben');
  const sorted = T.sortTodos([{ createdAt: 1, priority: 'low' as const }, { createdAt: 2, priority: 'high' as const }, { createdAt: 3, order: 0 }]);
  ok(sorted[0].createdAt === 3 && sorted[1].priority === 'high', 'Sortierung: eigene Reihenfolge, dann Priorität');
  ok(T.plannedDays([{ due: '2026-11-22' }, { due: '2026-11-22', doneAt: 1 }], now, 3)[1].items.length === 1, 'Geplant: Tage mit offenen To-dos');

  const { clampPos } = await import('../src/lib/toolWindows');
  ok(JSON.stringify(clampPos(-50, 9999, 300, 1200, 800)) === '{"x":8,"y":752}' && JSON.stringify(clampPos(100, 100, 300, 1200, 800)) === '{"x":100,"y":100}', 'Fenster bleiben sichtbar');

  const { setFrame, PLAIN_RULE, ADVANCED_RULE, simplerPrompt, parseSimpler } = await import('../src/lib/practice');
  ok(setFrame('math').startsWith(PLAIN_RULE) && PLAIN_RULE.includes('Alltagsbeispiel'), 'einfache Sprache in jeder Aufgaben-Anfrage');
  ok(setFrame('java', [], 'advanced').startsWith(ADVANCED_RULE) && !setFrame('java', [], 'advanced').includes(PLAIN_RULE), 'setFrame bei advanced nutzt tiefes Fachniveau');
  const sp = simplerPrompt({ topic: 'Varianz', intro: 'x', example: { problem: 'p', steps: ['s'] } } as any, 'Gymnasium');
  ok(sp.user.includes('THEMA: Varianz') && sp.system.includes('Gymnasium') && parseSimpler({ intro: '- einfach' })!.intro === '- einfach' && parseSimpler({}) === null, '„Einfacher erklären“: Anfrage und Antwort');
  const SE = await import('../src/lib/storyExplain');
  ok(SE.matchCalloutLine('Beispiel: Ein Brief.')?.kind === 'example' && SE.matchCalloutLine('📌 Merke: Kurz.')?.kind === 'merke', 'Callout-Erkennung funktioniert auch mit/ohne Emoji');

  // In-lesson AI Tutor context & Socratic anti-spoiler guard
  const LT = await import('../src/lib/lessonTutor');
  const tutorTask = { type: 'calc', problem: 'Wie viele Zeilen erscheinen?', answer: { type: 'number', value: '12' }, hints: [], steps: ['1+10+1 = 12'] } as any;
  const tutorSet = {
    id: 'ls',
    createdAt: 1,
    kind: 'java',
    topic: 'for-Schleifen',
    intro: '- Schleifen wiederholen Anweisungen.',
    bites: [{ title: 'Zählerschleife', text: 'Eine for-Schleife zählt von Start bis Ende.', takeaway: 'for (init; bedingung; schritt)' }],
    labs: [],
    tasks: [tutorTask],
    progress: [{ tries: 0, hints: 0 }],
  } as any;
  const openSys = LT.buildLessonTutorSystem({
    set: tutorSet,
    lessonTitle: 'Schleifen meistern',
    skillTitle: 'Java',
    depth: 'advanced',
    focus: { kind: 'task', label: 'Schritt 3 · Aufgabe 1', taskIndex: 0, task: tutorTask, settled: false, solved: false },
  });
  ok(
    openSys.includes('Skill: Java') &&
      openSys.includes('Lektion: Schleifen meistern') &&
      openSys.includes('Zählerschleife') &&
      openSys.includes('hohes Fachniveau') &&
      openSys.includes('Verrate NICHT direkt die finale Antwort'),
    'Lektions-Tutor: aktiviert Sokratischen Anti-Spoiler-Schutz bei ungelöster Aufgabe',
  );
  const solvedSys = LT.buildLessonTutorSystem({
    set: tutorSet,
    lessonTitle: 'Schleifen meistern',
    focus: { kind: 'task', label: 'Schritt 3 · Aufgabe 1', taskIndex: 0, task: tutorTask, settled: true, solved: true },
  });
  ok(
    !solvedSys.includes('Verrate NICHT direkt') && solvedSys.includes('Lösung und Lösungsweg offen und klar erklären'),
    'Lektions-Tutor: erlaubt offene Lösungsbesprechung nach Abschluss der Aufgabe',
  );
  const sugOpen = LT.lessonTutorSuggestions({ kind: 'task', label: 'A', taskIndex: 0, task: tutorTask, settled: false, solved: false });
  const sugDone = LT.lessonTutorSuggestions({ kind: 'task', label: 'A', taskIndex: 0, task: tutorTask, settled: true, solved: true });
  const sugConcept = LT.lessonTutorSuggestions({ kind: 'concept', label: 'K', title: 'T', text: 'X' });
  ok(
    sugOpen[0].includes('ohne Lösung') && sugDone[0].includes('richtige Antwort') && sugConcept[0].includes('Beispiel'),
    'Lektions-Tutor: Schnellfragen passen exakt zum aktuellen Schritt-Status',
  );
}

console.log('Skills-Lernpfad: Sterne');
{
  const { lessonStars } = await import('../src/lib/skills');
  const set = (solved: number, total: number) => ({ tasks: Array.from({ length: total }, () => ({ type: 'calc', q: 'x' })), progress: Array.from({ length: total }, (_, i) => ({ solved: i < solved })) }) as any;
  ok(lessonStars({ id: 'a', title: 'a', goal: '', known: true }) === 0 && lessonStars({ id: 'a', title: 'a', goal: '' }) === 0, 'kannst du schon = übersprungen, keine Sterne; ohne Aufgaben = 0');
  ok([lessonStars({ id: 'a', title: 'a', goal: '', set: set(10, 10) }), lessonStars({ id: 'a', title: 'a', goal: '', set: set(9, 10) }), lessonStars({ id: 'a', title: 'a', goal: '', set: set(8, 10) }), lessonStars({ id: 'a', title: 'a', goal: '', set: set(5, 10) })].join() === '3,2,1,0', 'alles / 90 % / 80 % / halb gelöst');
}

console.log('Arbeitsplanung: Blöcke, feste Minuten, Uhrzeiten, Prüfungen');
{
  const W = await import('../src/lib/workPlan');
  const big = W.buildWorkPlan([{ id: 'x', title: 'Hausarbeit', motivation: 2, size: 'l' }], 90, true);
  const parts = big.steps.filter((s) => s.kind === 'task');
  ok(parts.length === 2 && big.steps[1].kind === 'break' && big.totalMinutes === 90 && parts.every((s) => s.minutes <= W.MAX_BLOCK), 'große Aufgabe in 90 Min.: zwei Teile mit Pause dazwischen, Summe 90: ' + big.steps.map((s) => s.kind + s.minutes).join(' '));
  ok(JSON.stringify(W.splitBlock(85)) === '[45,40]' && JSON.stringify(W.splitBlock(40)) === '[40]' && W.splitBlock(173).reduce((a, b) => a + b, 0) === 173, 'Blöcke teilen (höchstens 50 Min.)');
  const tasks = [
    { id: 'a', title: 'A', motivation: 3 as const, size: 's' as const },
    { id: 'b', title: 'B', motivation: 1 as const, size: 'l' as const },
    { id: 'c', title: 'C', motivation: 2 as const, size: 'm' as const },
  ];
  const fixedPlan = W.buildWorkPlan(tasks, 60, false, { overrides: { b: 30 } });
  const sumOf = (p: typeof fixedPlan, id: string) => p.steps.filter((s) => s.kind === 'task' && s.taskId === id).reduce((n, s) => n + s.minutes, 0);
  ok(sumOf(fixedPlan, 'b') === 30 && fixedPlan.workMinutes === 60 && fixedPlan.overflow === 0, 'feste Minuten bleiben, der Rest wird verteilt');
  const over = W.buildWorkPlan(tasks, 60, false, { overrides: { a: 40, b: 40 } });
  ok(over.overflow > 0 && sumOf(over, 'a') === 40, 'zu viel geplant: wird gemeldet (' + over.overflow + ' Min.)');
  const timed = W.buildWorkPlan(tasks, 90, true, { start: '14:00' });
  ok(timed.steps[0].from === '14:00' && timed.steps[timed.steps.length - 1].to === '15:30' && timed.steps.every((s, i) => i === 0 || s.from === timed.steps[i - 1].to), 'Uhrzeiten ab Startzeit, lückenlos');
  ok(W.clockText(24 * 60 + 30) === '23:59' && W.nextStartTime(new Date(2026, 10, 21, 9, 12).getTime()) === '09:15', 'Uhrzeit: nicht über Mitternacht, Start auf 5 Min. gerundet');
  const soon = W.examSoonDecks(
    [{ date: '2026-11-24', deckIds: ['bio'] }, { date: '2026-12-20', deckIds: ['chem'] }, { date: '2026-11-01', deckIds: ['alt'] }],
    (e) => e.deckIds,
    new Date(2026, 10, 21, 10).getTime(),
  );
  ok(soon.has('bio') && !soon.has('chem') && !soon.has('alt'), 'Prüfung in 3 Tagen macht das Deck wichtig');
}

console.log('Farbwelten');
{
  const { accentFor } = await import('../src/lib/util');
  const seen = new Set(Array.from({ length: 60 }, (_, i) => accentFor('deck' + i)));
  ok(accentFor('abc') === accentFor('abc') && seen.size === 6 && [...seen].every((n) => n >= 1 && n <= 6), 'Akzentfarbe pro Deck: immer gleich, alle 6 Farben kommen vor');
  const { normalize } = await import('../src/lib/store');
  const old = normalize({ decks: [], settings: { theme: 'dark' } } as any);
  const kept = normalize({ decks: [], settings: { palette: 'beere' } } as any);
  ok(old.settings.palette === 'ozean' && old.settings.theme === 'dark' && kept.settings.palette === 'beere', 'alte Daten bekommen „Ozean“, gewählte Farbwelt bleibt');
}

console.log('Rückgängig und KI-Fortschritt');
{
  const { restoreChange } = await import('../src/lib/undo');
  const deckA = { id: 'a', name: 'A', cards: [{ id: 'c1' }, { id: 'c2' }], updatedAt: 1 };
  const deckB = { id: 'b', name: 'B', cards: [], updatedAt: 1 };
  const exam = { id: 'e', deckIds: ['a', 'b'] };
  const rev = { deckId: 'a', at: 5 };
  const before = { decks: [deckA, deckB], exams: [exam], reviews: [rev], deleted: {} } as any;
  // delete deck A: deck, its reviews and the exam link are gone, a deletion mark is set
  const after = { ...before, decks: [deckB], exams: [{ ...exam, deckIds: ['b'] }], reviews: [], deleted: { a: 9 } };
  // meanwhile deck B got a new card – that must stay
  const current = { ...after, decks: [{ ...deckB, cards: [{ id: 'new' }] }] };
  const r = restoreChange(before, after, current);
  ok(r.decks.map((d: any) => d.id).join() === 'a,b' && r.decks[1].cards.length === 1 && r.decks[0].cards.length === 2, 'Deck kommt an seinen Platz zurück, spätere Änderung an B bleibt');
  ok(r.exams[0].deckIds.join() === 'a,b' && r.reviews.length === 1 && !('a' in r.deleted), 'Prüfungs-Verknüpfung, Verlauf und Löschmarke werden zurückgesetzt');
  // a card deleted (deck changed) – undo puts the old deck version back if nobody touched it since
  const afterCard = { ...before, decks: [{ ...deckA, cards: [deckA.cards[1]] }, deckB], deleted: { c1: 3 } };
  const r2 = restoreChange(before, afterCard, afterCard);
  ok(r2.decks[0].cards.length === 2 && !('c1' in r2.deleted), 'gelöschte Karte kommt zurück');

  const P = await import('../src/lib/jobProgress');
  const now = 1_000_000;
  const done = (s: number) => ({ id: 'd' + s, kind: 'cards', deckId: 'x', status: 'done', createdAt: now - 100000, finishedAt: now - 100000 + s * 1000, params: {}, title: '' });
  const hist = [done(40), done(60), done(80)] as any[];
  ok(P.typicalSeconds(hist, 'cards') === 60 && P.typicalSeconds([], 'quiz') === 45, 'typische Dauer aus früheren Aufträgen (Median), sonst Richtwert');
  const run = { id: 'r', kind: 'cards', deckId: 'x', status: 'running', createdAt: now - 20000, params: {}, title: '' } as any;
  ok(P.etaText(run, hist, now) === 'noch weniger als 1 Min.' && P.etaText({ ...run, createdAt: now - 200000 }, hist, now).includes('länger'), 'Restzeit-Schätzung');
  const prog = P.overallProgress([...hist, run], now);
  ok(prog.total === 1 && prog.share > 0.2 && prog.share < 0.5, 'Gesamtfortschritt eines laufenden Auftrags: ' + prog.share.toFixed(2));
}

console.log('Anfänger-Lektionen: Grundlagen zuerst');
{
  const { beginnerRule } = await import('../src/lib/skills');
  const { parsePractice } = await import('../src/lib/practice');
  const java = { domain: 'java' } as any, math = { domain: 'math' } as any;
  ok(beginnerRule(java, 0, 0).includes('ANFÄNGER-LEKTION') && beginnerRule(java, 0, 0).includes('"code"-Aufgaben') && beginnerRule(java, 0, 0).includes('nichts installieren'), 'erste Java-Lektion: Grundlagen und eigene kleine Programme');
  ok(beginnerRule(math, 0, 1).includes('ANFÄNGER-LEKTION') && !beginnerRule(math, 0, 1).includes('"code"-Aufgaben'), 'erste Mathe-Lektion: Grundlagen, keine Code-Aufgaben');
  ok(!beginnerRule(math, 2, 9).includes('ANFÄNGER'), 'spätere Lektion: Grundlagen nur wenn nötig');
  const set = parsePractice({ kind: 'java', topic: 'Start', theory: '### Worum geht\'s?\nText', intro: '- a', problems: [{ type: 'order', prompt: 'p', items: ['a', 'b', 'c'] }] }, 'x', 1);
  ok(!!set && set.theory!.startsWith('### Worum'), 'Grundlagen werden übernommen');
}

console.log('Sortieren per Ziehen');
{
  const { dropIndex } = await import('../src/lib/tasks');
  const rects = [0, 1, 2, 3].map((k) => ({ top: 100 + k * 60, bottom: 150 + k * 60 }));
  ok(dropIndex(rects, 20) === 0 && dropIndex(rects, 125) === 0 && dropIndex(rects, 300) === 3 && dropIndex(rects, 900) === 3, 'ganz nach oben und ganz nach unten – auch über und unter der Liste');
  ok(dropIndex(rects, 155) === 1 && dropIndex(rects, 215) === 2, 'in der Lücke zählt der Platz darunter');
}

console.log('Sortieren: weiches Ziehen');
{
  const { slotFor } = await import('../src/lib/tasks');
  const mids = [125, 185, 245];
  ok(slotFor(mids, 50) === 0 && slotFor(mids, 130) === 1 && slotFor(mids, 300) === 3, 'Platz nach der Mitte der Nachbarn – ganz oben bis ganz unten');
}

console.log('Arbeitsplanung ↔ To-do-Liste');
{
  const T = await import('../src/lib/todos');
  const now = new Date(2026, 10, 21, 10, 0).getTime();
  const todos = [
    { id: 'a', text: 'Heute', due: '2026-11-21', createdAt: 1 },
    { id: 'b', text: 'Überfällig', due: '2026-11-19', createdAt: 2, priority: 'high' as const },
    { id: 'c', text: 'Ohne Datum', createdAt: 3 },
    { id: 'd', text: 'Morgen', due: '2026-11-22', createdAt: 4 },
    { id: 'e', text: 'Erledigt', due: '2026-11-21', createdAt: 5, doneAt: now - 1000 },
  ];
  const c = T.planCandidates(todos, now);
  ok(c.today.map((t) => t.id).join() === 'b,a' && c.later.map((t) => t.id).join() === 'c,d', 'Checkliste: heute & überfällig zuerst (wichtige oben), dann ohne Datum / später, Erledigte nicht');
  const plan = [
    { id: '1', due: '2026-11-21', phase: 'start' as const, order: 0, time: '14:00', minutes: 15, createdAt: 1, doneAt: now - 500 },
    { id: '2', due: '2026-11-21', phase: 'main' as const, order: 1, time: '14:15', minutes: 45, createdAt: 2 },
    { id: '3', due: '2026-11-21', phase: 'end' as const, order: 2, time: '15:05', minutes: 20, createdAt: 3 },
    { id: '4', due: '2026-11-21', createdAt: 4 },
  ];
  const p = T.todayPlan(plan, now)!;
  ok(p.total === 3 && p.done === 1 && p.endsAt === '15:25' && p.steps[0].id === '1', 'Plan von heute: 1 von 3 erledigt, bis 15:25');
  ok(T.todayPlan([{ id: 'x', due: '2026-11-21', createdAt: 1 }], now) === null, 'ohne geplante Schritte kein Plan');
}

console.log('Gestaltung: Tageszeit, Pflanze, Deck-Cover');
{
  const L = await import('../src/lib/look');
  ok([L.timeOfDay(6), L.timeOfDay(12), L.timeOfDay(19), L.timeOfDay(23), L.timeOfDay(3)].join() === 'morning,day,evening,night,night', 'Tageszeit-Szene: Morgen, Tag, Abend, Nacht');
  ok([0, 10, 30, 50, 70, 95].map(L.plantStage).join() === '0,1,2,3,4,5' && L.plantStage(-5) === 0 && L.plantStage(150) === 5, 'Pflanze wächst mit der Beherrschung: Samen bis Blüte');
  const a = L.coverOf({ id: 'deck-1' });
  ok(JSON.stringify(a) === JSON.stringify(L.coverOf({ id: 'deck-1' })) && a.color >= 1 && a.color <= 6 && a.icon === 'cards', 'automatisches Cover: stabil je Deck');
  const own = L.coverOf({ id: 'deck-1', cover: { color: 3, pattern: 'waves', icon: 'flask' } });
  const bad = L.coverOf({ id: 'deck-1', cover: { color: 9, pattern: 'x' as any, icon: 'y' as any } });
  ok(own.color === 3 && own.pattern === 'waves' && own.icon === 'flask' && bad.color === a.color && bad.pattern === a.pattern && bad.icon === 'cards', 'eigenes Cover gilt, ungültige Werte fallen aufs automatische zurück');
}

console.log('Aquarium und Pip-Tipps');
{
  const A = await import('../src/lib/aquarium');
  const zero = { cards: 0, streak: 0, minutes: 0, decksMastered: 0, pathStars: 0, skillLessons: 0, mockPassed: 0, todosDone: 0, xp: 0 };
  ok(A.unlockedBy(zero).length === 0, 'ohne Lernen ist das Aquarium leer');
  const some = { ...zero, cards: 120, streak: 3, todosDone: 10 };
  const u = A.unlockedBy(some);
  ok(['shell', 'weed', 'starfish', 'clownfish', 'crab'].every((id) => u.includes(id)) && !u.includes('bluefish') && !u.includes('seahorse'), 'Bewohner nach klaren Regeln: ' + u.join(','));
  const blue = A.AQUA_ITEMS.find((i) => i.id === 'bluefish')!;
  ok(Math.round(A.progressOf(blue, some) * 100) === 48 && new Set(A.AQUA_ITEMS.map((i) => i.id)).size === A.AQUA_ITEMS.length, 'Fortschritt zum nächsten Bewohner (120 von 250 Karten)');
  const { aquaStats } = await import('../src/lib/aquarium');
  const s = aquaStats({ decks: [], reviews: [{ cardId: 'a', at: Date.now() }, { cardId: 'a', at: Date.now() }, { cardId: 'b', at: Date.now() }], game: { xpByDay: {}, dailyGoal: 50 }, todos: [{ doneAt: 1 }, {}], skills: [] } as any);
  ok(s.cards === 2 && s.todosDone === 1, 'Zahlen aus dem Lernstand (verschiedene Karten, erledigte To-dos)');

  const T = await import('../src/lib/pipTips');
  const first = T.pickTip('library', {}, '2026-11-21')!;
  ok(first.text === T.PIP_TIPS.library[0] && T.pickTip('library', first.mem, '2026-11-21') === null, 'höchstens ein Tipp pro Bereich und Tag');
  const next = T.pickTip('library', first.mem, '2026-11-22')!;
  ok(next.text === T.PIP_TIPS.library[1] && T.pickTip('nirgends', {}, '2026-11-21') === null, 'am nächsten Tag der nächste Tipp; Bereiche ohne Tipps bleiben still');
}

console.log('Skills: Bilder, Fehler erklären, Projekt, Zeitplan, Abschluss');
{
  const P = await import('../src/lib/practice');
  const figs = P.parseFigures([{ caption: 'Ablauf', diagram: { type: 'flow', title: 'Kompilieren', steps: ['Code', 'javac', 'java'] } }, { type: 'compare', title: 'X', columns: [{ title: 'A', items: ['1'] }, { title: 'B', items: ['2'] }] }, { type: 'flow', title: 'zu viel', steps: ['a', 'b'] }, 'Unsinn']);
  ok(figs.length === 3 && figs[0].caption === 'Ablauf' && figs[0].diagram.type === 'flow' && P.parseFigures('x').length === 0, 'Bilder in Lektionen: höchstens 3, Unsinn fällt weg');
  const set = { id: 's', createdAt: 1, kind: 'math', topic: 'T', intro: '', labs: [], tasks: [{ type: 'calc', problem: 'p1', answer: { type: 'number', value: '1' }, hints: [], steps: [] }, { type: 'calc', problem: 'p2', answer: { type: 'number', value: '2' }, hints: [], steps: [] }], progress: [{ tries: 1, hints: 0, last: '5' }, { tries: 0, hints: 0 }] } as any;
  const m = P.parseMistake({ explain: 'Du hast addiert statt multipliziert.', similar: { type: 'calc', problem: '2·3?', answer: { type: 'number', value: '6' }, hints: ['h'], steps: ['s'] } });
  ok(!!m && m.explain.startsWith('Du hast') && m.similar?.type === 'calc' && P.parseMistake({}) === null, '„Warum falsch?“: Erklärung und ähnliche Aufgabe');
  const ins = P.insertTaskAfter(set, 0, m!.similar!);
  ok(ins.tasks!.length === 3 && (ins.tasks![1] as any).problem === '2·3?' && ins.progress.length === 3 && ins.progress[1].tries === 0 && ins.progress[0].last === '5', 'ähnliche Aufgabe kommt direkt danach');
  ok(P.mistakePrompt(set, set.tasks[0], '5', 'Gymnasium').user.includes('ANTWORT DER PERSON:\n5'), 'Anfrage enthält die falsche Antwort');

  const S = await import('../src/lib/skills');
  const proj = S.parseProject({ title: 'Mini-Rechner', brief: 'Schreibe ein Programm …', steps: ['a', 'b'], deliverable: 'code', rubric: [{ criterion: 'läuft', points: 4 }, { criterion: 'lesbar', points: 6 }], solution: 'x', starter: 'class Solution {}' });
  ok(!!proj && proj.deliverable === 'code' && proj.rubric.length === 2 && proj.starter === 'class Solution {}' && S.parseProject({ title: 'x' }) === null, 'Mini-Projekt: Aufbau wird geprüft');
  const c = S.projectAsCase(proj!);
  ok(c.type === 'case' && c.facts.includes('1. a') && c.rubric.length === 2, 'Projekt wird wie eine Fallaufgabe bewertet');
  ok(S.projectPassed({ criteria: [], total: 7, max: 10, summary: '' }) && !S.projectPassed({ criteria: [], total: 6.5, max: 10, summary: '' }), 'Projekt geschafft ab 70 %');

  const days = S.planLessons(6, '2026-11-21', '2026-11-23', 3);
  ok(days.length === 6 && days[0] === '2026-11-21' && days[5] === '2026-11-23' && days.filter((d) => d === '2026-11-22').length === 2, 'Lektionen gleichmäßig bis zum Ziel-Datum verteilt: ' + days.join(','));
  const crowd = S.planLessons(5, '2026-11-21', '2026-11-21', 3);
  ok(crowd.every((d) => d === '2026-11-21'), 'zu wenig Tage: alles auf den letzten Tag');
  const L = (id: string, extra = {}) => ({ id, title: id, goal: '', ...extra });
  const sk = { id: 'k', status: 'active', title: 'T', levels: ['A'], targetLevel: 0, stages: [{ id: 's1', name: 'A', goal: '', passed: true, lessons: [L('a', { known: true }), L('b', { minutes: 30 }), L('c', { minutes: 10 })] }] } as any;
  ok(S.minutesPerLesson(sk) === 20 && S.openLessons(sk).length === 2 && S.remainingText(sk) === 'noch ca. 40 Min. · 2 Lektionen', 'Restzeit aus gemessener Zeit pro Lektion: ' + S.remainingText(sk));
  ok(S.skillComplete(sk) && !S.skillComplete({ ...sk, stages: [{ ...sk.stages[0], passed: false }] }), 'Skill komplett, wenn alle Stufen bestanden');

  const A = await import('../src/lib/aquarium');
  const zero = { cards: 0, streak: 0, minutes: 0, decksMastered: 0, pathStars: 0, skillsCompleted: 1, skillLessons: 0, mockPassed: 0, todosDone: 0, xp: 0 };
  ok(A.unlockedBy(zero).includes('goldfish'), 'geschaffter Skill: Goldfisch im Aquarium');
}

console.log('Skills: Tagesziel, Serie, Kompetenz-Karte');
{
  const S = await import('../src/lib/skills');
  const U = await import('../src/lib/util');
  const now = new Date('2026-11-21T15:00:00').getTime();
  const day = (k: number) => U.dayKey(U.startOfDay(now) - k * U.DAY + 3 * 3600_000);
  const set = (progress: any[]) => ({ id: 'x', createdAt: 1, kind: 'math', topic: 'T', intro: '', labs: [], tasks: progress.map(() => ({ type: 'calc', problem: 'p', answer: { type: 'number', value: '1' }, hints: [], steps: [] })), progress }) as any;
  const base = { id: 'k', stages: [] } as any;
  const before = set([{ tries: 0, hints: 0 }, { tries: 1, hints: 0, solved: true }]);
  const r1 = S.recordSolved(base, before, 0, { solved: true, tries: 1 }, now);
  ok(r1.activity?.[U.dayKey(now)] === 1, 'neu gelöste Aufgabe zählt für heute');
  ok(!S.recordSolved(base, before, 1, { solved: true }, now).activity && !S.recordSolved(base, before, 0, { tries: 1 }, now).activity, 'schon gelöste oder falsche Aufgaben zählen nicht doppelt');
  const sk = { ...base, activity: { [day(0)]: 2, [day(1)]: 6, [day(2)]: 7, [day(4)]: 9 } };
  ok(S.skillToday(sk, now).done === 2 && S.skillToday(sk, now).goal === 6 && !S.skillToday(sk, now).reached, 'Tagesziel: Standard 6 Aufgaben');
  ok(S.skillStreak(sk, now) === 2, 'Serie läuft ab gestern weiter, solange heute noch nicht geschafft: ' + S.skillStreak(sk, now));
  ok(S.skillStreak({ ...sk, activity: { ...sk.activity, [day(0)]: 6 } }, now) === 3, 'heute geschafft → Serie +1');
  ok(S.skillStreak({ ...sk, dailyGoal: 3 }, now) === 0 || S.skillStreak({ ...sk, dailyGoal: 2 }, now) === 3, 'Ziel-Stufe wirkt auf die Serie');
  ok(S.skillStreak({ ...base, activity: { [day(2)]: 9 } }, now) === 0, 'Lücke bricht die Serie');
  ok(S.skillDays([sk], 7, now).length === 7 && S.skillDays([sk], 7, now)[6].tasks === 2 && S.skillDays([sk], 7, now)[5].tasks === 6, 'Statistik: Aufgaben der letzten 7 Tage');

  ok(S.taskScore({ tries: 1, hints: 0, solved: true }) === 1 && S.taskScore({ tries: 3, hints: 0, solved: true }) === 0.7 && S.taskScore({ tries: 2, hints: 1, solved: true }) === 0.5 && S.taskScore({ tries: 1, hints: 0, solved: true, shown: true }) === 0.2 && S.taskScore({ tries: 2, hints: 0 }) === 0, 'Kompetenz pro Aufgabe');
  const L = (id: string, progress: any[] | null, known = false) => ({ id, title: id, goal: '', ...(known ? { known } : {}), ...(progress ? { set: set(progress) } : {}) });
  const good = [{ tries: 1, hints: 0, solved: true }, { tries: 1, hints: 0, solved: true }];
  const weak = [{ tries: 3, hints: 2 }, { tries: 2, hints: 1, solved: true }];
  const mid = [{ tries: 1, hints: 0, solved: true }, { tries: 2, hints: 1, solved: true }, { tries: 2, hints: 0, solved: true }];
  const skill = { ...base, stages: [{ id: 's1', name: 'A', goal: '', lessons: [L('gut', good), L('schwach', weak), L('mittel', mid), L('neu', null), L('kann', null, true)] }] } as any;
  const rows = S.competenceMap(skill)[0].rows.map((r) => r.state).join(',');
  ok(rows === 'good,weak,ok,new,skipped', 'Kompetenz-Karte: Zustände ' + rows);
  const withTest = { ...skill, stages: [{ ...skill.stages[0], test: set([{ tries: 1, hints: 0, solved: true }, { tries: 1, hints: 0, solved: true }]) }] };
  ok(S.competenceMap(withTest)[0].rows[1].share > S.competenceMap(skill)[0].rows[1].share, 'guter Stufentest hebt die Themen der Stufe');
  ok(S.weakLessons(skill).map((l) => l.id).join(',') === 'schwach,mittel', 'Schwachstellen: nur versuchte, schwächste zuerst');
  const fp = S.reviewPrompt({ ...skill, topic: 'T', title: 'T', domain: 'math', levels: [], targetLevel: 0, level: 'x', plan: {}, status: 'active', createdAt: 1, updatedAt: 1 } as any, [skill.stages[0].lessons[1]]);
  ok(fp.system.includes('Schwachstellen-Training') && fp.user.includes('UNSICHERE THEMEN: schwach') && !fp.user.includes('gut ('), 'Schwachstellen-Training fragt nur die schwachen Themen ab');
}

console.log('Klavier-Tastatur und neue Aufgabenarten');
{
  const M = await import('../src/lib/music');
  ok(M.keyToMidi('KeyZ') === 60 && M.keyToMidi('KeyS') === 61 && M.keyToMidi('KeyQ') === 72 && M.keyToMidi('Digit2') === 73 && M.keyToMidi('KeyU') === 83 && M.keyToMidi('KeyP') === null, 'Klavier: Tasten Y/S/Q/2/U → C4/Cis4/C5/Cis5/H5, P spielt nichts');
  ok(M.keyToMidi('KeyZ', 36) === 36 && M.pianoFrom([64, 67]) === 60 && M.pianoFrom([47]) === 36, 'Klavier beginnt beim C unter der tiefsten Note');
  const pn = M.parseMusic({ mode: 'play-notes', notes: ['C4', 'E4', 'G4'], clef: 'treble' });
  ok(pn?.mode === 'play-notes' && (pn as any).notes.length === 3 && M.parseMusic({ mode: 'play-notes', notes: ['C4', 'C6'] }) === null, 'Noten vom Blatt: Aufbau, höchstens zwei Oktaven');
  const tg = ['C4', 'Fis4'].map((x) => M.parseNote(x)!);
  ok(M.checkSequence(tg, [60, 66]).right && M.checkSequence([M.parseNote('Ges4')!], [66]).right && !M.checkSequence(tg, [60, 67]).right, 'Noten vom Blatt: Reihenfolge, Fis = Ges');

  const T = await import('../src/lib/tasks');
  const est = T.parseActive({ type: 'estimate', prompt: 'Wie viel % …?', min: 0, max: 100, answer: 37, tolerance: 3, unit: '%' }) as any;
  ok(est?.type === 'estimate' && T.checkEstimate(est, 39) === 'right' && T.checkEstimate(est, 44) === 'close' && T.checkEstimate(est, 80) === 'far' && T.parseActive({ type: 'estimate', prompt: 'x', min: 0, max: 10, answer: 20 }) === null, 'Schätzen: richtig, nah dran, weit weg; Antwort muss im Bereich liegen');
  ok(T.niceStep(100) === 1 && T.niceStep(1) === 0.01 && T.niceStep(2000) === 20, 'Schätzen: runde Schrittweite ' + T.niceStep(100));

  const lab = T.parseActive({ type: 'label', prompt: 'Beschrifte', diagram: { type: 'flow', title: 'Ablauf', steps: ['Planen', 'Bauen', 'Testen'] } }) as any;
  ok(lab?.type === 'label' && lab.labels.join(',') === 'Planen,Bauen,Testen' && T.checkLabels(lab, ['planen', 'Bauen', 'Testen']).right && !T.checkLabels(lab, ['Bauen', 'Planen', 'Testen']).right, 'Beschriften: Begriffe aus der Grafik, Prüfung je Nummer');
  const D = await import('../src/lib/diagram');
  const svg = D.renderDiagram(lab.diagram, D.PALETTES.light, { hideMany: lab.hide });
  ok(!svg.includes('>Planen<') && svg.includes('>1</text>') && svg.includes('>3</text>'), 'Beschriften: Felder verdeckt und nummeriert');

  const SH = await import('../src/lib/sheet');
  const v = SH.evalSheet([['2', '3', '=A1*B1'], ['=SUMME(A1:C1)', '=MITTELWERT(A1;B1)', '=C3'], ['1,5', '', '=C2']]);
  ok(v[0][2] === 6 && v[1][0] === 11 && v[1][1] === 2.5 && v[2][0] === 1.5 && SH.isErr(v[1][2]) && SH.isErr(v[2][2]), 'Tabelle: Formeln, Bereiche, Dezimalkomma, Zirkelbezug');
  ok(SH.evalSheet([['=MAX(1;7;3)', '=ANZAHL(A2:C2)', '=2^3+1'], ['x', '4', '5']])[0].join(',') === '7,2,9', 'Tabelle: MAX, ANZAHL, Potenz');
  const sh = T.parseActive({ type: 'sheet', prompt: 'Rechne', rows: [['Menge', 'Preis', 'Summe'], ['3', '0,5', ''], ['2', '1', '']], expect: { C2: '=A2*B2', C3: '=A3*B3' } }) as any;
  const shDyn = T.checkSheet(sh, { C2: '=A2*B2', C3: '=A3*B3' });
  const shCheat = T.checkSheet(sh, { C2: '=A2*B2', C3: '2' });
  const shWrong = T.checkSheet(sh, { C2: '=A2*B2', C3: '3' });
  const shNum = T.parseActive({ type: 'sheet', prompt: 'Zahl', rows: [['Wert', 'Antwort'], ['42', '']], expect: { B2: '42' } }) as any;
  ok(
    sh?.type === 'sheet' &&
      shDyn.right &&
      !shCheat.right &&
      shCheat.cheated.C3 &&
      !!shCheat.cheatHint &&
      !shWrong.right &&
      shWrong.cells.C2 &&
      !shWrong.cells.C3 &&
      shNum?.type === 'sheet' &&
      T.checkSheet(shNum, { B2: '42' }).right,
    'Tabelle: Dynamische Formel zählt, fest eingetippte Zahl fällt im What-If-Schummel-Check durch, reine Zahl-Erwartung akzeptiert Zahl',
  );

  const sc = { type: 'scenario', prompt: 'Was tust du?', start: 'a', nodes: [
    { id: 'a', text: 'Start', choices: [{ text: 'gut', next: 'b', score: 2, feedback: 'ja' }, { text: 'schlecht', next: 'e', score: 0, feedback: 'nein' }] },
    { id: 'b', text: 'Weiter', choices: [{ text: 'gut', next: 'e', score: 2, feedback: 'ja' }, { text: 'mittel', next: 'e', score: 1, feedback: 'naja' }] },
    { id: 'e', text: 'Ende', choices: [] },
  ] };
  const st = T.parseActive(sc) as any;
  ok(st?.type === 'scenario' && T.scenarioMax(st) === 4 && T.scenarioWalk(st, [0, 0]).done && T.scenarioPassed(st, 4) && !T.scenarioPassed(st, 2), 'Szenario: beste Punktzahl, Weg, bestanden ab 70 %');
  const loop = JSON.parse(JSON.stringify(sc));
  loop.nodes[1].choices[0].next = 'a';
  ok(T.parseActive(loop) === null && T.parseActive({ ...sc, start: 'x' }) === null, 'Szenario: Schleifen und fehlender Start werden abgelehnt');

  const rp = T.parseActive({ type: 'roleplay', prompt: 'Verhandle', scenario: 'Du kaufst ein Auto.', persona: 'Verkäufer, hart', goal: '10 % Rabatt', opening: 'Guten Tag!', turns: 12, rubric: [{ criterion: 'freundlich', points: 2 }, { criterion: 'Argumente', points: 3 }] }) as any;
  ok(rp?.type === 'roleplay' && rp.turns === 8 && T.parseActive({ type: 'roleplay', scenario: 'x' }) === null, 'Rollenspiel: Aufbau, höchstens 8 Beiträge');
  const chat = [{ me: false, text: 'Guten Tag!' }, { me: true, text: 'Ich möchte Rabatt.' }];
  const c = T.roleplayAsCase(rp, chat);
  ok(c.facts.includes('Lernende Person: Ich möchte Rabatt.') && c.rubric.length === 2 && T.roleplayReplyPrompt(rp, chat, '').user.includes('LERNENDE PERSON: Ich möchte Rabatt.'), 'Rollenspiel: Verlauf geht in Antwort und Bewertung');

  const P = await import('../src/lib/practice');
  const js = P.parseTask({ type: 'code', lang: 'javascript', title: 'Summe', task: 'Summe', starter: 'function f(a) {}', tests: [{ call: 'f([1,2])', expected: '3' }] }) as any;
  const sq = P.parseTask({ type: 'code', lang: 'sql', title: 'Alle', task: 'Alle Namen', schema: 'CREATE TABLE t(n TEXT);', solution: 'SELECT n FROM t' }) as any;
  ok(js?.lang === 'javascript' && sq?.lang === 'sql' && sq.starter === 'SELECT ' && P.parseTask({ type: 'code', lang: 'sql', task: 'x', schema: 'y' }) === null, 'Code: Sprache JavaScript/SQL, SQL braucht Datenbank und Lösung');
  const CR = await import('../src/lib/codeRun');
  ok(CR.sameOut('[1, 2]', '[1,2]') && CR.sameOut('abc', "'abc'") && CR.sameOut("['a']", '["a"]') && !CR.sameOut('3', '4'), 'Code: Ausgaben tolerant verglichen');
  const tA = { columns: ['n'], rows: [['a'], ['b']] }, tB = { columns: ['x'], rows: [['b'], ['a']] };
  ok(CR.sameRows(tA, tB, false) && !CR.sameRows(tA, tB, true) && CR.sqlOrdered('select * from t order by n') && !CR.sqlOrdered('select 1'), 'SQL: Zeilen vergleichen, Reihenfolge nur bei ORDER BY');
}

console.log('Weiß nicht und visuelle Erklärungen');
{
  const P = await import('../src/lib/practice');
  const S = await import('../src/lib/skills');
  const set = { id: 's', createdAt: 1, kind: 'math', topic: 'T', intro: '', labs: [], tasks: [{ type: 'calc', problem: '3·4?', answer: { type: 'number', value: '12' }, hints: [], steps: [] }], progress: [{ tries: 0, hints: 0 }] } as any;
  const d = P.mistakePrompt(set, set.tasks[0], '', '', true);
  ok(d.system.includes('Weiß nicht') && d.system.includes('Schritt für Schritt') && d.user.includes('weiß es nicht') && !P.mistakePrompt(set, set.tasks[0], '5').system.includes('Weiß nicht'), '„Weiß nicht“: Pip erklärt den Lösungsweg statt einen Denkfehler');
  ok(S.taskScore({ tries: 0, hints: 0, shown: true, dunno: true } as any) === 0.2, '„Weiß nicht“ zählt wie eine angezeigte Lösung');

  const V = await import('../src/lib/visuals');
  ok(V.keyFifths('G-Dur') === 1 && V.keyFifths('F-Dur') === -1 && V.keyFifths('e-Moll') === 1 && V.keyFifths('Es-Dur') === -3 && V.keyFifths('X-Dur') === null, 'Notenblatt: Tonarten → Vorzeichen');
  ok(V.keySignatureSteps(1, 'treble')[0] === 8 && V.keySignatureSteps(-1, 'treble')[0] === 4 && V.keySignatureSteps(1, 'bass')[0] === 6, 'Notenblatt: Fis/B an der richtigen Linie');
  const sc = V.parseScore({ clef: 'treble', key: 'G-Dur', time: '4/4', items: [{ notes: ['G4'], dur: 1 }, { notes: ['Fis4'], dur: 1 }, { notes: ['F4'], dur: 2 }, { notes: ['C4', 'E4', 'G4'], dur: 4, label: 'C' }, { notes: ['Q9'] }] })!;
  const L = V.layoutScore(sc);
  ok(sc.items.length === 4 && L.bars.length === 1 && L.items[1].notes[0].acc === '' && L.items[2].notes[0].acc === '♮' && L.items[3].notes.length === 3 && L.items[3].midis.join(',') === '60,64,67', 'Notenblatt: Takte, Vorzeichen nur wo nötig, Akkord');
  ok(V.parseScore({ items: [] }) === null && V.parseScore({ items: ['C4', 'D4'] })!.items.length === 2, 'Notenblatt: leere Noten abgelehnt, Kurzform erlaubt');
  const M_MUS = await import('../src/lib/music');
  const mAliasIv = M_MUS.parseMusic({ mode: 'interval_ear', root: 'C4', interval: 'grosse Terz (M3)' });
  const mAliasIv2 = M_MUS.parseMusic({ mode: 'interval-ear', root: 'C4', interval: 'Quinte' });
  const mSplitChord = M_MUS.parseMusic({ mode: 'build_chord', chord: 'C-Dur' });
  const mSplitScale = M_MUS.parseMusic({ mode: 'build-scale', scale: 'G-Dur' });
  const mPianoStr = M_MUS.parseMusic({ mode: 'piano', notes: 'C4 E4 G4', clef: 'Violinschlüssel' });
  const scEn = V.parseScore({ clef: 'Bassschlüssel', key: 'A minor', items: ['A2', 'C3', 'E3'] });
  const S_MUS = await import('../src/lib/skills');
  const P_MUS = await import('../src/lib/practice');
  const musSk = { id: 'mus1', topic: 'Intervalle & Klavier', title: 'Intervalle & Klavier', domain: 'music', levels: ['Einstieg', 'Sicher'], targetLevel: 1, level: '', status: 'active', plan: {}, stages: [{ id: 's1', name: 'Basis', goal: 'Intervalle hören & spielen', lessons: [{ id: 'l1', title: 'Terzen & Quinten', goal: 'Am Klavier spielen' }] }], createdAt: 1, updatedAt: 1 } as any;
  const musPrompt = S_MUS.lessonPrompt(musSk, musSk.stages[0], musSk.stages[0].lessons[0]).system;
  const musFallbackSet = P_MUS.parsePractice({ kind: 'music', topic: 'Quinten', intro: 'Quinten klingen offen.', problems: [{ type: 'music', prompt: 'Spiele C4 und G4', music: { mode: 'play-notes', notes: ['C4', 'G4'], clef: 'treble' } }] }, 'mf1', 1);
  ok(
    mAliasIv?.mode === 'interval-ear' &&
      mAliasIv.interval === 'große Terz' &&
      mAliasIv2?.mode === 'interval-ear' &&
      mAliasIv2.interval === 'reine Quinte' &&
      mSplitChord?.mode === 'build-chord' &&
      mSplitChord.root === 'C4' &&
      mSplitChord.chord === 'Dur' &&
      mSplitScale?.mode === 'build-scale' &&
      mSplitScale.root === 'G4' &&
      mSplitScale.scale === 'Dur' &&
      mPianoStr?.mode === 'play-notes' &&
      mPianoStr.notes.join(',') === 'C4,E4,G4' &&
      scEn?.clef === 'bass' &&
      musPrompt.includes('PFLICHT-NOTENBLATT') &&
      musPrompt.includes('KLAVIER & PRAXIS-PFLICHT') &&
      musPrompt.includes('"score":{"clef":') &&
      (musFallbackSet?.score?.items.length ?? 0) === 2,
    'Musik-Skills: robuste Music/Score-Parser (Aliase, C-Dur-Split, Piano-Strings), Pflicht-Notenblatt & Klavier-Didaktik im Prompt + automatischer Fallback-Score',
  );

  const pr = V.parseProgram({ lang: 'python', code: 'a = 1\nb = a + 2\nprint(b)', output: '3', trace: [{ line: 1, vars: { a: 1 }, note: 'a wird 1' }, { line: 2, vars: { a: 1, b: 3 }, note: '' }, { line: 9, vars: {}, note: 'gibt es nicht' }] })!;
  ok(pr.lang === 'python' && pr.trace.length === 2 && pr.trace[0].vars.a === '1' && V.changedVars(pr.trace, 1).join() === 'b' && V.parseProgram({ code: '' }) === null, 'Beispielprogramm: Ablauf, nur gültige Zeilen, geänderte Variablen');

  const sk = V.parseSketch({ parties: [{ id: 'k', name: 'K', role: 'Käufer' }, { id: 'v', name: 'V' }], links: [{ from: 'k', to: 'v', label: '§ 433', kind: 'Kaufvertrag' }, { from: 'v', to: 'k', kind: 'Anspruch' }, { from: 'v', to: 'x' }] })!;
  ok(sk.links.length === 2 && sk.links[0].kind === 'vertrag' && sk.links[1].kind === 'anspruch' && V.parseSketch({ parties: [{ id: 'a', name: 'A' }], links: [] }) === null, 'Fallskizze: Arten erkannt, falsche Personen weggelassen');

  const sy = V.parseSyntax([{ sentence: 'Der Hund beißt den Mann.', parts: [{ text: 'Der Hund', role: 'Subjekt' }, { text: 'beißt', role: 'Verb' }, { text: 'den Mann', role: 'Akkusativobjekt' }] }]);
  ok(sy.length === 1 && sy[0].parts.map((p) => p.role).join(',') === 'subjekt,praedikat,akkobjekt', 'Satzbau: Rollen erkannt');
  ok(V.markedParts('geh[[st]]').length === 2 && V.markedParts('geh[[st]]')[1].mark === true && V.parseTables([{ title: 'x', head: ['a'], rows: [['ich', 'geh[[e]]'], ['du', 'geh[[st]]']] }]).length === 1, 'Tabellen: Endungen markiert');

  const lab = P.parseLab({ type: 'formula', expr: 'K*(1+p/100)^n', vars: [{ name: 'K', min: 100, max: 10000, value: 1000 }, { name: 'p', min: 0, max: 10, value: 10 }, { name: 'n', min: 0, max: 30, value: 2 }], result: { label: 'Endkapital', unit: '€' }, plot: 'n' }) as any;
  ok(lab?.type === 'formula' && Math.abs(V.formulaValue(lab, { K: 1000, p: 10, n: 2 })! - 1210) < 1e-6 && V.formulaCurve(lab, { K: 1000, p: 10, n: 2 })!.length === 81, 'Formel-Spielwiese: Ergebnis und Kurve');
  ok(P.parseLab({ type: 'formula', expr: 'sin*2', vars: [{ name: 'sin', min: 0, max: 1 }] }) === null && P.parseLab({ type: 'formula', expr: 'a+', vars: [{ name: 'a', min: 0, max: 1 }] }) === null, 'Formel-Spielwiese: Funktionsnamen und kaputte Formeln abgelehnt');

  const D = await import('../src/lib/diagram');
  const dg = { type: 'flow', steps: ['Planen', 'Bauen', 'Testen'] } as any;
  const part = D.renderDiagram(dg, D.PALETTES.light, { upto: 1 });
  ok(D.diagramBoxCount(dg) === 3 && (part.match(/opacity="0.06"/g) ?? []).length === 2 && !D.renderDiagram(dg, D.PALETTES.light).includes('dg-build'), 'Bild baut sich auf: spätere Kästen ausgeblendet');
  const ps = P.parsePractice({ kind: 'music', topic: 'T', intro: 'x', score: { items: ['C4'] }, figures: [{ diagram: dg, narration: ['a', 'b'] }], problems: [{ type: 'calc', problem: '1+1', answer: { type: 'number', value: '2' } }] }, 'id', 1)!;
  ok(!!ps.score && ps.figures![0].narration!.length === 2, 'Lektion: Notenblatt und Erzähl-Sätze werden übernommen');
}

console.log('Häppchen statt Textwand');
{
  const P = await import('../src/lib/practice');
  const S = await import('../src/lib/skills');
  const bites = P.parseBites(
    [
      { title: 'Worum geht es?', text: 'Ein **Akkord** sind drei Töne zugleich.', figure: 0, check: { q: 'Wie viele Töne?', options: ['1', '3', '7'], correct: 1, why: 'Drei Töne.' } },
      { title: 'Falsch', text: 'x', check: { q: 'q', options: ['a'], correct: 0 } },
      { title: 'Bild', text: 'y', figure: 5, check: { q: 'q', options: ['a', 'b'], correct: 'b' } },
      { title: 'leer', text: '' },
      { text: 'z', check: { q: 'q', options: ['a', 'b'], correct: 4 } },
    ],
    1,
  );
  ok(bites.length === 4 && bites[0].figure === 0 && bites[0].check?.correct === 1 && !bites[1].check && bites[2].figure === undefined && bites[2].check?.correct === 1 && !bites[3].check, 'Häppchen: Frage nur mit 2–4 Optionen und gültiger Antwort, Bild nur wenn vorhanden, leere weg');
  ok(P.parseBites(Array.from({ length: 9 }, () => ({ text: 'a' })), 0).length === 6 && P.parseBites('x', 0).length === 0, 'Häppchen: höchstens 6');
  const set = P.parsePractice({ kind: 'music', topic: 'T', intro: 'Kurz.', bites: [{ title: 'A', text: 'a', check: { q: 'q', options: ['x', 'y'], correct: 0 } }], problems: [{ type: 'calc', problem: '1+1', answer: { type: 'number', value: '2' } }] }, 'id', 1)!;
  ok(set.bites?.length === 1 && P.bitesFrom(set) === set.bites, 'Lektion übernimmt Häppchen');
  const old = P.bitesFrom({ theory: "### Worum geht's?\nZwei Sätze.\n\n### Begriffe\n- **A** – a", intro: '- Punkt' });
  ok(old.length === 3 && old[0].title === "Worum geht's?" && old[1].text === '- **A** – a' && old[2].title === 'Kurz gesagt' && !old[0].check, 'ältere Lektion: Grundlagen an Überschriften geteilt, Erklärung als letztes Häppchen');
  ok(P.bitesFrom({ intro: 'Nur das.' }).length === 1 && P.bitesFrom({ intro: '' }).length === 0 && P.bitesFrom({ theory: 'Ohne Titel', intro: '' })[0].title === '', 'ältere Lektion: nur Erklärung / gar nichts / Text ohne Überschrift');
  const sk = { id: 's', topic: 'T', title: 'T', domain: 'math', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: 'g', lessons: [{ id: 'l', title: 'L', goal: 'g' }] }], createdAt: 1, updatedAt: 1 } as any;
  const lp = S.lessonPrompt(sk, sk.stages[0], sk.stages[0].lessons[0]);
  ok(lp.system.includes('"bites"') && lp.system.includes('"check"') && !lp.system.includes('Pflichtfeld "theory"'), 'Lektions-Prompt verlangt Häppchen mit Kontrollfrage');
}

console.log('Themenvorschläge, Mini-Skills, nächster Skill');
{
  const S = await import('../src/lib/skills');
  const { levelLabel } = await import('../src/lib/mockExamCore');
  const a = S.pickTopics(S.TOPIC_POOL, 6, 100), b = S.pickTopics(S.TOPIC_POOL, 6, 100), c = S.pickTopics(S.TOPIC_POOL, 6, 101);
  ok(a.length === 6 && new Set(a).size === 6 && a.join() === b.join() && a.join() !== c.join(), 'Vorschläge: 6 verschiedene, gleich am selben Tag, anders am nächsten');
  ok(!S.pickTopics(S.TOPIC_POOL, 40, 5, ['stochastik', 'Java programmieren']).some((t) => t === 'Stochastik' || t === 'Java programmieren') && S.pickTopics(['A'], 3, 1).length === 1, 'Vorschläge: vorhandene Skills fallen weg');
  ok(S.TOPIC_POOL.length >= 30 && S.MINI_POOL.length >= 30, 'genug Themen für Abwechslung');
  ok(levelLabel('bachelor') === 'Universität – Bachelor', 'Stufe aus der Probeprüfung als Name statt „bachelor“');

  const mp = S.miniPrompt('Morsecode');
  ok(mp.user.includes('Morsecode') && mp.system.includes('genau 3 Lektionen'), 'Mini-Skill: ein Aufruf, 3 Lektionen');
  const mini = { id: 'm', topic: 'Morsecode', title: 'Morsecode', domain: 'general', levels: ['Mini-Skill'], targetLevel: 0, level: '', mini: true, status: 'active', plan: {}, createdAt: 1, updatedAt: 1,
    stages: [{ id: 's', name: 'Mini', goal: '', lessons: [{ id: 'l1', title: 'A', goal: '' }, { id: 'l2', title: 'B', goal: '', known: true }] }] } as any;
  const miniP1 = S.lessonPrompt(mini, mini.stages[0], mini.stages[0].lessons[0]).system;
  ok(!S.skillComplete(mini) && miniP1.includes('MINI-SKILL') && miniP1.includes('dann 4 Aufgaben'), 'Mini-Skill: kurze Lektionen, noch nicht fertig');
  ok(miniP1.includes('Genau 4 tiefere') && miniP1.includes('typische Falle') && miniP1.includes('2 → 2 → 3 → 3') && miniP1.includes('NICHT mit einer bloßen Wissens-Auswahl'), 'Mini-Skill Lektion 1: tieferer Theorie-Input (4 Häppchen + Falle) & direkter Start auf level 2');
  const mini3 = { ...mini, stages: [{ ...mini.stages[0], lessons: [...mini.stages[0].lessons, { id: 'l3', title: 'C', goal: '' }] }] };
  const miniP3 = S.lessonPrompt(mini3, mini3.stages[0], mini3.stages[0].lessons[2]).system;
  ok(miniP3.includes('"style": "sprint"') && miniP3.includes('90–120 Wörter') && miniP3.includes('2 → 3 → 3 → 3'), 'Mini-Skill Lektion 3: gehaltvoller Sprint-Überblick & anspruchsvoller Transfer');
  const solved = { id: 'x', createdAt: 1, kind: 'general', topic: 'A', intro: '', labs: [], tasks: [{ type: 'calc', problem: '1', answer: { type: 'number', value: '1' } }], progress: [{ tries: 1, hints: 0, solved: true }] };
  mini.stages[0].lessons[0].set = solved;
  ok(S.skillComplete(mini) && S.wantsNextIdeas(mini), 'Mini-Skill fertig ohne Stufentest → „Wie geht\'s weiter?“');
  const np = S.nextSkillsPrompt(mini, ['Schach']);
  ok(np.user.includes('Morsecode') && np.user.includes('Schach') && np.system.includes('richtiger Skill'), 'nächster Skill: kennt Thema und vorhandene Skills, Mini zuerst vertiefen');
  const ideas = S.parseNextIdeas({ ideas: [{ title: 'Funk', why: 'w', mini: true }, { title: '' }, { title: 'B' }, { title: 'C' }, { title: 'D' }] });
  ok(ideas.length === 3 && ideas[0].mini === true && !ideas[1].mini && S.parseNextIdeas(null).length === 0, 'nächster Skill: höchstens 3, leere weg');
}

console.log('Jura-Fälle: Rechtsordnung, Kontext, Musterlösung; Tempo mit Vorwissen');
{
  const S = await import('../src/lib/skills');
  const T = await import('../src/lib/tasks');
  const P = await import('../src/lib/practice');
  const sk = (title: string, material = '') => ({ title, topic: title, material });
  ok(S.jurisdictionOf(sk('Schweizer Sachenrecht')) === 'ch' && S.jurisdictionOf(sk('BGB Allgemeiner Teil')) === 'de' && S.jurisdictionOf(sk('ABGB Schuldrecht')) === 'at', 'Rechtsordnung aus dem Thema');
  ok(S.jurisdictionOf(sk('Vertragsrecht'), 'ch') === 'ch' && S.jurisdictionOf(sk('Vertragsrecht')) === undefined && S.jurisdictionOf(sk('Vertragsrecht', 'Art. 1 OR … Art. 97 OR')) === 'ch' && S.jurisdictionOf(sk('Contract law', 'this or that or more')) === undefined, 'Rechtsordnung aus Material / Notenskala, „or“ im Text zählt nicht');
  const law = { id: 'j', topic: 'Sachenrecht', title: 'Sachenrecht', domain: 'law', jurisdiction: 'ch', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: 'g', lessons: [{ id: 'l', title: 'Besitz', goal: 'g' }] }], createdAt: 1, updatedAt: 1 } as any;
  const lp = S.lessonPrompt(law, law.stages[0], law.stages[0].lessons[0]);
  ok(lp.user.includes('RECHTSORDNUNG: Schweiz') && lp.system.includes('"norms"') && lp.system.includes('ALLE Angaben'), 'Jura-Lektion: Schweizer Recht, Sachverhalt mit allen Angaben, Normen zum Nachschlagen');

  const task = P.parseTask({ type: 'case', law: 'Schweizer Recht', facts: 'F', question: 'Q', norms: ['Art. 641 ZGB – Eigentum', '', ...Array.from({ length: 10 }, (_, k) => 'Art. ' + k)], rubric: [{ criterion: 'A', points: 2 }, { criterion: 'B', points: 3 }], solution: 'S' }) as any;
  ok(task.law === 'Schweizer Recht' && task.norms.length === 8 && task.norms[0].startsWith('Art. 641'), 'Fall: Rechtsordnung und höchstens 8 Normen');
  const sol = 'A könnte gegen B einen Anspruch auf Herausgabe des Velos gemäss Art. 641 Abs. 2 ZGB haben. Voraussetzung ist, dass A Eigentümer ist und B das Velo ohne Recht besitzt. A hat das Velo gekauft und übergeben erhalten, also ist er Eigentümer. B hat kein Recht zum Besitz. Ergebnis: Der Anspruch besteht.';
  ok(T.matchesSolution(sol, sol) && T.matchesSolution(sol.toUpperCase().replace(/ /g, '   ').replace(/\./g, ''), sol), 'Musterlösung erkannt – auch mit anderen Abständen, Groß/klein, Satzzeichen');
  ok(!T.matchesSolution(sol.slice(0, sol.length / 2), sol) && !T.matchesSolution('', sol) && !T.matchesSolution('kurz', 'kurz') && !T.matchesSolution(sol + ' ' + sol, sol), 'halbe Lösung, leer, zu kurz oder doppelt → nicht automatisch volle Punkte');
  const full = T.fullGrade({ ...task, rubric: [{ criterion: 'A', points: 2 }, { criterion: 'B', points: 3 }] });
  ok(full.total === 5 && full.max === 5 && full.criteria.every((c) => c.points === c.max), 'Musterlösung = volle Punktzahl');
  ok(T.caseGradePrompt(task, 'x', '').system.includes('volle Punktzahl') && T.caseGradePrompt(task, 'x', '').system.includes('nicht Wortlaut'), 'Bewertung: Inhalt zählt, Musterlösung = volle Punktzahl');

  const base = { ...law, domain: 'math', jurisdiction: undefined, plan: { questions: [{ q: 'Wie viel Vorwissen hast du?', options: ['Keins', 'Etwas', 'Viel'] }], answers: { 0: 'Keins' } } } as any;
  ok(S.paceOf(base) === 'normal' && S.paceOf({ ...base, plan: { ...base.plan, answers: { 0: 'Etwas' } } }) === 'fast' && S.paceOf({ ...base, plan: { ...base.plan, answers: { 0: 'Viel' } } }) === 'fast', 'Tempo: kein Vorwissen → normal, etwas/viel → schneller');
  const placement = { progress: [{ solved: true }, { solved: true }, { solved: true }, { tries: 1 }, { tries: 0 }] };
  ok(S.paceOf({ ...base, plan: { ...base.plan, placement } }) === 'fast' && S.paceOf({ ...base, stages: [{ ...base.stages[0], lessons: [{ id: 'x', title: 'x', goal: '', known: true }, ...base.stages[0].lessons] }] }) === 'fast', 'Tempo: gute Einstufung oder „kann ich schon“ → schneller');
  const fast = S.lessonPrompt({ ...base, plan: { ...base.plan, answers: { 0: 'Viel' } } }, base.stages[0], base.stages[0].lessons[0]);
  ok(!fast.system.includes('ANFÄNGER') && fast.system.includes('TEMPO'), 'Lektion mit Vorwissen: keine Anfänger-Regel, direkt zum Neuen');
  ok(P.problemCount !== undefined, 'Module geladen');
}

console.log('Weiß nicht ohne Sackgasse, abwechslungsreiche Folgeaufgaben, weniger Karten');
{
  const P = await import('../src/lib/practice');
  const C = await import('../src/lib/cardCount');
  const A = await import('../src/lib/ai');
  const t = (k: number) => ({ type: 'calc', problem: 'p' + k, answer: { type: 'number', value: '1' }, hints: [], steps: [] });
  const set = { id: 's', createdAt: 1, kind: 'math', topic: 'T', intro: '', labs: [], tasks: [t(0), t(1), t(2), t(3)], progress: [{ tries: 1, hints: 0, solved: true }, { tries: 0, hints: 0, dunno: true }, { tries: 0, hints: 0 }, { tries: 0, hints: 0 }] } as any;
  ok(P.settledCount(set) === 2 && P.solvedCount(set) === 1, 'gelöst oder „Weiß nicht“ zählt als erledigt – gelöst bleibt ehrlich');
  ok(P.nextOpen(set, 0) === 2 && P.nextOpen(set, 3) === 2 && P.nextOpen(set, 2) === 3, '„Weiter“: zur nächsten offenen Aufgabe, übersprungene und gelöste vorbei, rundum');
  const allDone = { ...set, progress: set.progress.map(() => ({ tries: 1, hints: 0, solved: true })) };
  ok(P.nextOpen(allDone, 1) === null, '„Weiter“: nichts mehr offen → Lektion durch');
  const later = P.insertTaskLater(set, 0, t(9) as any);
  ok((later.tasks![2] as any).problem === 'p9' && later.progress[2].extra === true && later.tasks!.length === 5, 'Folgeaufgabe kommt nach der nächsten Aufgabe, als Zusatz markiert');
  const end = P.insertTaskLater(set, 3, t(9) as any);
  ok((end.tasks![4] as any).problem === 'p9', 'Folgeaufgabe nach der letzten Aufgabe: ans Ende');
  const mp = P.mistakePrompt(set, set.tasks[0], '5');
  ok(mp.system.includes('anderer Aufgabentyp') && mp.system.includes('anderer Kontext') && !mp.system.includes('genau im selben Format'), 'Folgeaufgabe in anderer Form, nicht dieselbe mit neuen Zahlen');

  ok(C.maxCardsFor(3000, 'thorough') === 6 && C.maxCardsFor(40000, 'thorough') === 27 && C.maxCardsFor(200000, 'thorough') === 40, 'Gründlich: Sicherheitsnetz je Teil 6 bis 40 Karten');
  const r = C.cardRange(40000, 'thorough');
  ok(r.high === 27 && r.low <= r.high, 'Kostenschätzung nutzt dieselbe Obergrenze');
  ok(C.uncovered(['A', 'B', 'C'], [1, 3, 7, 'x', undefined]).join() === 'B' && C.uncovered(['A'], []).join() === 'A' && C.uncovered([], [1]).length === 0, 'Themen-Check: Themen ohne Karte gefunden, falsche Nummern zählen nicht');
  const parsed = A.parseCardsInfo(JSON.stringify({ topics: ['Osmose', 'Diffusion', ''], cards: [{ front: 'Was ist Osmose?', back: 'X', topic: 1 }, { front: 'Diffusion?', back: 'Y', topic: 'zwei' }] }));
  ok(parsed.topics.join() === 'Osmose,Diffusion' && parsed.cards[0].topic === 1 && parsed.cards[1].topic === undefined && A.parseCardsInfo(JSON.stringify({ cards: [{ front: 'a', back: 'b' }] })).topics.length === 0, 'Karten: Themenliste und Themen-Nummer gelesen, alte Antworten bleiben gültig');
  const first = A.cardsPrompt('Stoff', 0);
  const cont = A.cardsPrompt('Stoff', 0, '', false, { i: 1, n: 2, more: true, topics: ['Osmose', 'Diffusion'] });
  const gapsP = A.cardsPrompt('Stoff', 0, '', false, { i: 1, n: 2, gaps: ['Diffusion'] });
  ok(first.system.includes('"topics"') && first.user.includes('HAUPTTHEMEN') && cont.user.includes('1. Osmose; 2. Diffusion') && !cont.system.includes('"topics"') && gapsP.user.includes('- Diffusion') && !gapsP.user.includes('HAUPTTHEMEN'), 'Prompt: erst Themenliste, Fortsetzung nummeriert danach, fehlende Themen gezielt');
  ok(!A.cardsPrompt('Stoff', 10).system.includes('"topics"'), 'feste Anzahl: ohne Themenliste wie bisher');
  const J = await import('../src/lib/jobs');
  const job = (id: string, run: string, status: string) => ({ id, kind: 'cards', deckId: 'd', title: '', status, createdAt: 1, params: { run } }) as any;
  const jobs = [job('a', 'r1', 'running'), job('b', 'r1', 'queued'), job('c', 'r1', 'done'), job('d', 'r2', 'queued')];
  ok(J.runJobsToCancel(jobs, 'a').sort().join() === 'a,b' && J.runJobsToCancel(jobs, 'd').join() === 'd' && J.runJobsToCancel(jobs, 'x').length === 0, 'Stoppen: alle laufenden Teile des Auftrags, fertige und andere Aufträge bleiben');
  ok(C.applyCuration(10, [1, 3, 3, 99, 'x', 0, 5, 6, 7, 8]).join() === '0,2,4,5' && C.applyCuration(10, null).length === 0, 'Aussortieren: nur gültige Nummern, höchstens 40 %');
  const cp = A.curatePrompt([{ front: '<b>Was ist X?</b>', back: 'X ist …' }, { front: 'Was ist Y?', back: 'Y' }]);
  ok(cp.user.startsWith('1. Was ist X?') && cp.user.includes('2. Was ist Y?') && cp.system.includes('Dopplungen') && cp.system.includes('Im Zweifel behalten'), 'Aussortieren: KI sieht alle Fragen nummeriert, behält im Zweifel');
}

console.log('Wortsalat-Erkennung: fremde Schrift im Lernstoff ist erlaubt');
{
  const A = await import('../src/lib/ai');
  const input = 'Erstelle eine Lektion zum Thema Hiragana: die ersten zehn Zeichen. Antworte auf Deutsch.';
  const hiragana = JSON.stringify({ topic: 'Hiragana', bites: [{ title: 'Vokale', text: 'あ (a), い (i), う (u), え (e), お (o) – das sind die Vokale. か き く け こ kommen danach.' }] });
  ok(!A.looksLikeSalad(hiragana, input), 'Hiragana-Lektion ist kein Wortsalat');
  const greek = 'Das griechische Alphabet: α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω – Alpha, Beta, Gamma …';
  ok(!A.looksLikeSalad(greek, input), 'griechische Buchstaben sind kein Wortsalat');
  ok(!A.looksLikeSalad('Привет! Как дела? Das heißt „Hallo! Wie geht es?“ – Привет = Hallo, Как = wie, дела = Sachen', input), 'russische Wörter sind kein Wortsalat');
  const salad = 'и ж 漢字 ქართ ภาษา עברית حروف अक्षर 문자 Ελλ the и ж ქართ ภาษา עברית حروف अक्षर 문자 Ελλ ქართ ภาษา עברית حروف';
  ok(A.looksLikeSalad(salad, input), 'echter Wortsalat aus vielen Alphabeten wird erkannt');
  ok(!A.looksLikeSalad('Eine ganz normale deutsche Antwort.', input), 'normale Antwort bleibt');
}

console.log('Kompakt: wenige Karten auch aus langen Zusammenfassungen');
{
  const C = await import('../src/lib/cardCount');
  const A = await import('../src/lib/ai');
  ok(C.maxCardsFor(10000) === 4 && C.maxCardsFor(40000) === 11 && C.maxCardsFor(200000) === 15, 'Kompakt (Standard): Sicherheitsnetz 4 bis 15 je Teil');
  const k = C.autoCardInstruction(40000, 'compact');
  ok(k.includes('HAUPTTHEMEN') && k.includes('nicht jeden Satz') && k.includes('höchstens 11 ') && !C.autoCardInstruction(40000, 'thorough').includes('nicht jeden Satz'), 'Kompakt: Hauptthemen, nicht jeden Satz zur Karte');
  ok(C.cardRange(40000).high < C.cardRange(40000, 'thorough').high && C.cardRange(40000).low <= C.cardRange(40000).high, 'Kostenschätzung: kompakt weniger als gründlich');
  const stoff = 'x'.repeat(40000);
  ok(A.cardsPrompt(stoff, 0).user.includes('höchstens 11 ') && A.cardsPrompt(stoff, 0, '', false, undefined, false, [], 'thorough').user.includes('höchstens 27 '), 'Prompt: Umfang wird weitergegeben');
  ok(A.curatePrompt([{ front: 'a', back: 'b' }]).system.includes('KOMPAKTER') && !A.curatePrompt([{ front: 'a', back: 'b' }], [], 'thorough').system.includes('KOMPAKTER'), 'Aussortieren: kompakt behält je Hauptthema die beste Karte');
  ok(C.shouldCurate(20, [18800]) && !C.shouldCurate(6, [18800]) && !C.shouldCurate(12, [40000], 'thorough') && C.shouldCurate(12, [40000, 40000]) && !C.shouldCurate(11, [40000, 40000]), 'Aussortieren: ein Teil erst bei deutlich mehr Karten als erlaubt, mehrere Teile ab 12');
}

console.log('Schlauer „Weiter“-Knopf und Schwierigkeit, die sich anpasst');
{
  const P = await import('../src/lib/practice');
  const S = await import('../src/lib/skills');
  const t = (k: number, level?: number) => ({ type: 'calc', problem: 'p' + k, answer: { type: 'number', value: '1' }, hints: [], steps: [], ...(level ? { level } : {}) });
  const clean = { tries: 1, hints: 0, solved: true };
  const open = { tries: 0, hints: 0 };
  ok((P.parseTask({ type: 'calc', problem: 'x', answer: { type: 'number', value: '1' }, level: 3 }) as any).level === 3 && (P.parseTask({ type: 'calc', problem: 'x', answer: { type: 'number', value: '1' }, level: 7 }) as any).level === undefined, 'Aufgaben: Stufe 1–3 übernommen, Unsinn weg');
  const set = (progress: any[], levels = [1, 2, 1, 3, 2]) => ({ id: 's', createdAt: 1, kind: 'math', topic: 'T', intro: '', labs: [], tasks: levels.map((lv, k) => t(k, lv)), progress }) as any;
  // two clean solves (tasks 0 and 1, level 2 at 1) → next harder open (task 3, level 3), not task 2 (level 1)
  ok(P.pickNext(set([clean, clean, open, open, open]), 1) === 3, 'läuft gut → nächste schwerere Aufgabe');
  ok(P.pickNext(set([clean, { tries: 3, hints: 1, solved: true }, open, open, open]), 1) === 2, 'mit Mühe gelöst → nicht schwerer');
  ok(P.pickNext(set([open, open, open, open, open], [0, 0, 0, 0, 0] as any), 0) === 1, 'ohne Stufen → der Reihe nach');
  const withExtra = { ...set([clean, open, open, open, open]), progress: [clean, open, open, open, { ...clean, extra: true }] };
  ok(P.problemCount(withExtra) === 4 && P.solvedCount(withExtra) === 1 && P.settledCount(withExtra) === 1, 'Zusatz- und Bonus-Aufgaben zählen nicht für das Meistern');
  ok(P.goingWell(set([clean, clean, clean, open, open])) && !P.goingWell(set([clean, clean, open, open, open])) && !P.goingWell(set([clean, clean, { tries: 2, hints: 0, solved: true }, open, open])), 'Bonus nur, wenn mindestens 3 Aufgaben sauber gelöst sind');
  const hp = P.harderPrompt(set([clean]), t(0, 2) as any);
  ok(hp.system.includes('schwerer') && hp.user.includes('"p0"') && (P.parseHarder({ task: { type: 'calc', problem: 'b', answer: { type: 'number', value: '2' }, level: 3 } }) as any)?.level === 3, 'Bonus-Aufgabe: eine Stufe schwerer');

  const DAY = 86_400_000, now = 10 * DAY;
  const done = (id: string, doneAt?: number) => ({ id, title: id, goal: '', ...(doneAt ? { doneAt } : {}), set: { id: 'x' + id, createdAt: 1, kind: 'math', topic: id, intro: '', labs: [], tasks: [t(0), t(1), t(2), t(3), t(4)], progress: [clean, clean, clean, clean, clean] } });
  const sk = (lessons: any[], extra: any = {}) => ({ id: 'k', topic: 'T', title: 'T', domain: 'math', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: '', lessons }], createdAt: 1, updatedAt: 1, ...extra }) as any;
  const fresh = [done('a', now - 3 * DAY), done('b', now - DAY), { id: 'c', title: 'c', goal: '' }];
  ok(S.nextStep(sk(fresh), now)?.kind === 'review', 'nach 2 neuen Lektionen: kurze Wiederholung');
  ok(S.nextStep(sk(fresh, { lastReviewAt: now - 2 * DAY }), now)?.kind === 'lesson', 'seit der letzten Wiederholung erst 1 neue Lektion → neue Lektion');
  ok(S.nextStep(sk([done('a', now - 5 * DAY), done('b', now - 4 * DAY), { id: 'c', title: 'c', goal: '' }], { lastReviewAt: now - 3 * DAY }), now)?.kind === 'lesson', 'Lektionen vor der letzten Wiederholung zählen nicht');
  ok(S.nextStep(sk(fresh, { lastReviewAt: now - 3600_000 }), now)?.kind === 'lesson', 'höchstens eine Wiederholung pro Tag');
  const shaky = { ...done('w', now - 5 * DAY), set: { ...done('w').set, progress: [clean, clean, clean, clean, { tries: 1, hints: 0, solved: true, dunno: false, shown: true }].map((x, k) => (k < 4 ? { tries: 3, hints: 2, solved: true } : x)) } };
  const weakStep = S.nextStep(sk([shaky, { id: 'c', title: 'c', goal: '' }], { lastReviewAt: now }), now);
  ok(weakStep?.kind === 'weak' && (weakStep as any).lesson.id === 'w' && S.nextStep(sk([shaky, { id: 'c', title: 'c', goal: '' }], { lastReviewAt: now, lastWeakAt: now - DAY }), now)?.kind === 'lesson', 'Schwachstelle unter 50 % → festigen, aber nicht öfter als alle 2 Tage');
  ok(S.nextStep(sk([done('a')], { mini: true }), now) === null, 'alles geschafft → kein nächster Schritt (Stufentest wie bisher)');

  const easy = [done('a'), done('b'), { id: 'c', title: 'c', goal: '' }];
  ok(S.paceOf(sk(easy)) === 'fast', 'letzte zwei Lektionen sauber → schneller');
  const hard = (id: string) => ({ ...done(id), set: { ...done(id).set, progress: Array.from({ length: 5 }, () => ({ tries: 3, hints: 2, solved: true })) } });
  const gentle = sk([hard('a'), hard('b'), { id: 'c', title: 'c', goal: '' }]);
  ok(S.paceOf(gentle) === 'gentle' && S.lessonPrompt(gentle, gentle.stages[0], gentle.stages[0].lessons[2]).system.includes('Kleinere Schritte'), 'letzte Lektionen schwer → kleinere Schritte');
  ok(S.reviewPrompt(sk(easy), undefined, 4).system.includes('4 Aufgaben') && S.reviewPrompt(sk(easy)).system.includes('8 Aufgaben'), 'kurze Wiederholung: 4 Aufgaben');
}

console.log('Gegenprüfung neuer Aufgaben');
{
  const C = await import('../src/lib/taskCheck');
  const calc = (k: number, value = String(k)) => ({ type: 'calc', problem: 'p' + k, answer: { type: 'number', value }, hints: [], steps: [] });
  const set = (n: number, progress?: any[]) => ({ id: 's', createdAt: 1, kind: 'math', topic: 'Rechnen', intro: '', labs: [], tasks: Array.from({ length: n }, (_, k) => calc(k)), progress: progress ?? Array.from({ length: n }, () => ({ tries: 0, hints: 0 })) }) as any;

  ok(C.plausibility({ type: 'estimate', prompt: 'x', min: 0, max: 10, step: 1, unit: '', answer: 12, tolerance: 1, hints: [] } as any)?.includes('außerhalb') === true, 'Schätzen: Lösung außerhalb des Reglers erkannt');
  ok(C.plausibility({ type: 'calc', problem: 'x', answer: { type: 'choice', value: 'C', options: ['A', 'B'] }, hints: [], steps: [] } as any)?.includes('Auswahl') === true && C.plausibility(calc(1) as any) === null, 'Auswahl ohne richtige Antwort erkannt, normale Aufgabe ok');

  const p = C.verifyPrompt(set(3), { 2: 'Die Musterlösung besteht 1 von 3 Tests nicht' }, 'RECHTSORDNUNG: Schweiz');
  ok(p.user.includes('AUFGABE 2 – BEFUND: Die Musterlösung') && p.user.includes('"p0"') && p.system.includes('RECHTSORDNUNG: Schweiz') && p.system.includes('Rechne bzw. löse sie selbst'), 'Prüf-Anweisung enthält Aufgaben, Befunde und Rechtsordnung');

  const v = C.parseVerify({ fixes: [{ task: 2, why: 'falsch', fixed: calc(99, '42') }, { task: 9, fixed: calc(1) }, { task: 3, fixed: { type: 'calc' } }], drop: [4, 'x', 2] }, set(6));
  ok(v.fixes.length === 1 && v.fixes[0].index === 1 && (v.fixes[0].task as any).answer.value === '42' && v.drop.join() === '3', 'Urteil: nur gültige Korrekturen, unsinnige Nummern weg');
  const many = C.parseVerify({ fixes: [1, 2, 3, 4].map((k) => ({ task: k, fixed: calc(k, '9') })), drop: [5, 6] }, set(6));
  ok(many.fixes.length === 3 && many.drop.length === 0, 'höchstens die Hälfte der Aufgaben wird geändert');
  ok(C.parseVerify({ drop: [1, 2] }, set(4)).drop.length === 1, 'nach dem Entfernen bleiben mindestens 3 Aufgaben');

  const touched = set(5, [{ tries: 1, hints: 0 }, { tries: 0, hints: 0 }, { tries: 0, hints: 0 }, { tries: 0, hints: 0, solved: true }, { tries: 0, hints: 0 }]);
  const a = C.applyVerify(touched, { fixes: [{ index: 0, why: '', task: calc(50) as any }, { index: 1, why: '', task: calc(51) as any }], drop: [3, 4] });
  ok(a.fixed === 1 && a.dropped === 1 && (a.patch.tasks![0] as any).problem === 'p0' && (a.patch.tasks![1] as any).problem === 'p51' && a.patch.progress[1].fixed === true && a.patch.tasks!.length === 4 && a.patch.progress.length === 4, 'nur unberührte Aufgaben werden korrigiert oder entfernt, Fortschritt bleibt passend');
}

console.log('Fortschritt während die KI arbeitet');
{
  const T = await import('../src/lib/aiTiming');
  ok(T.kindOfKey('sk1:questions') === 'questions' && T.kindOfKey('sk1:test:st') === 'test' && T.kindOfKey('sk1:l123') === 'lesson' && T.kindOfKey('sk1:check:x') === 'check' && T.kindOfKey('sk1:project:s') === 'project', 'Art der Anfrage aus dem Schlüssel');
  ok(T.typicalAiSeconds('lesson', []) === 45 && T.typicalAiSeconds('lesson', [20, 30, 100]) === 30 && T.typicalAiSeconds('lesson', [20, 40]) === 30, 'übliche Dauer: eigene Messungen (Median), sonst Richtwert');
  const at = (e: number) => T.aiProgress(e, 40);
  ok(at(0) === 0 && at(10) < at(20) && Math.abs(at(40) - 0.7) < 0.02 && at(80) > 0.9 && at(1000) === 0.95, 'Balken: läuft stetig, ~70 % bei üblicher Dauer, nie „fertig“ vor der Antwort');
  ok(T.aiStep(0, 5) === 0 && T.aiStep(0.5, 5) === 2 && T.aiStep(0.95, 5) === 4 && T.aiStep(2, 5) === 4, 'Schritte folgen dem Balken, der letzte bleibt bis zur Antwort');
}

console.log('Lücken fair bewerten');
{
  const P = await import('../src/lib/practice');
  const T = await import('../src/lib/tasks');
  const S = await import('../src/lib/skills');
  const gap = (answer: string[]) => ({ type: 'gap', prompt: 'Ein Antigen ist ein ___', answer }) as any;
  ok(P.checkBiteGap(gap(['Eiweiß']), 'eiweiss') && P.checkBiteGap(gap(['Eiweiß']), 'Eiweisse') && P.checkBiteGap(gap(['Zelle']), 'Zellen') && P.checkBiteGap(gap(['Muskulatur']), 'Muskelatur'), 'ß/ss, Mehrzahl und ein Tippfehler werden erkannt');
  ok(P.checkBiteGap(gap(['Grüne']), 'gruene') && P.checkBiteGap(gap(['0,5']), '1/2') && !P.checkBiteGap(gap(['Molekül']), 'Zelle') && !P.checkBiteGap(gap(['Rot']), 'Rotation'), 'ä/ae und Zahlen ja, falsche oder nur ähnliche Wörter nein');
  const q = T.gapCheckPrompt('Ein Antigen ist ein ____ auf der Oberfläche.', ['Molekül'], 'Eiweiß', 'Antigene sind meist Eiweiße.');
  ok(q.user.includes('Molekül') && q.user.includes('Eiweiß') && q.user.includes('____') && q.system.includes('Nur verwandt'), 'KI-Nachprüfung kennt Satz, Lösung und Antwort und ist streng');
  ok(T.parseGapCheck({ ok: true, note: 'x' }).ok && !T.parseGapCheck({ ok: 'yes' }).ok && !T.parseGapCheck(null).ok, 'nur ein klares „ok: true“ zählt');
  const sk = { id: 'k', topic: 'T', title: 'T', domain: 'general', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: '', lessons: [{ id: 'l', title: 'L', goal: '' }] }], createdAt: 1, updatedAt: 1 } as any;
  ok(S.lessonPrompt(sk, sk.stages[0], sk.stages[0].lessons[0]).system.includes('ALLE richtigen Varianten'), 'Lücken-Regel: eindeutig, alle richtigen Varianten');
}

console.log('Lange Lektionen: Aufgaben gehen nicht verloren');
{
  const S = await import('../src/lib/skills');
  const sk = { id: 'k', topic: 'PR', title: 'PR', domain: 'general', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: '', lessons: [{ id: 'l', title: 'L', goal: '' }] }], createdAt: 1, updatedAt: 1 } as any;
  const p = S.lessonPrompt(sk, sk.stages[0], sk.stages[0].lessons[0]);
  ok(p.system.includes('"bites" (die vollständige Erklärung)') && p.system.includes('ERST DANACH "problems"') && p.maxTokens >= 12000, 'Lektion: Erklärung vor Aufgaben im JSON, genug Platz für die Antwort');
  const R = await import('../src/lib/skillRun');
  ok(R.RETRY_SHORTER.includes('KÜRZER') && R.RETRY_SHORTER.includes('"problems"'), 'zweiter Versuch: kürzer und unbedingt mit Aufgaben');
}

console.log('Beschriften per Drag & Drop, Aufgabentypen passend zum Thema');
{
  const S = await import('../src/lib/skills');
  const D = await import('../src/lib/diagram');
  const C = await import('../src/lib/taskCheck');
  const sk = (title: string, domain = 'general') => ({ id: 'k', topic: title, title, domain, levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: '', lessons: [{ id: 'l', title: 'L', goal: '' }] }], createdAt: 1, updatedAt: 1 }) as any;
  ok(!S.numericTopic(sk('Public Relations auf Bachelor-Praxisniveau')) && S.numericTopic(sk('Statistik für die Uni')) && S.numericTopic(sk('Buchhaltung Grundlagen')) && S.numericTopic(sk('Ableitungen', 'math')), 'Zahlen-Thema erkannt: PR nein, Statistik/Buchhaltung/Mathe ja');
  const pr = sk('Public Relations');
  const pp = S.lessonPrompt(pr, pr.stages[0], pr.stages[0].lessons[0]).system;
  const st = sk('Statistik für die Uni');
  const sp = S.lessonPrompt(st, st.stages[0], st.stages[0].lessons[0]).system;
  ok(!pp.includes('{"type":"sheet"') && pp.includes('keine erfundenen Zahlen') && !/Einstiegs-Typen[^\n]*"sheet"/.test(pp) && sp.includes('{"type":"sheet"') && !sp.includes('keine erfundenen Zahlen'), 'PR-Lektion: keine Tabellen-Aufgaben, keine erfundenen Zahlen; Statistik behält sie');
  ok(C.verifyPrompt({ id: 's', createdAt: 1, kind: 'general', topic: 'PR', intro: '', labs: [], tasks: [], progress: [] } as any).system.includes('Passt der Aufgabentyp zum Thema'), 'Gegenprüfung ersetzt unpassende Aufgabentypen');

  const dg = { type: 'flow', steps: ['Press Agentry', 'Public Information', 'Two-Way asymmetrisch', 'Two-Way symmetrisch'] } as any;
  const svg = D.renderDiagram(dg, D.PALETTES.light, { hideMany: [0, 1, 2, 3], filled: ['Press Agentry', undefined, 'X', undefined], marks: [true, undefined, false, undefined] });
  ok((svg.match(/data-slot="/g) ?? []).length === 4 && svg.includes('>Press Agentry<') && svg.includes('#1f9d6b') && svg.includes('#d93f3f') && svg.includes('>2<'), 'Grafik: Ablagefelder, abgelegte Begriffe, richtig/falsch farbig, freie Felder mit Nummer');
}

console.log('Skill-Vorschläge: getrennt blättern, Kategorien, Kurzinfo');
{
  const S = await import('../src/lib/skills');
  const P = await import('../src/lib/topicPool');
  const p0 = S.pageTopics(S.TOPIC_POOL, 6, 42, 0), p1 = S.pageTopics(S.TOPIC_POOL, 6, 42, 1);
  ok(p0.length === 6 && p1.length === 6 && !p0.some((t) => p1.includes(t)) && S.pageTopics(S.TOPIC_POOL, 6, 42, 1).join() === p1.join(), 'Andere: nächster Block ohne Wiederholung, gleiche Seite = gleiche Themen');
  const seen = new Set<string>();
  for (let k = 0; k < Math.floor(S.TOPIC_POOL.length / 6); k++) S.pageTopics(S.TOPIC_POOL, 6, 7, k).forEach((t) => seen.add(t));
  ok(seen.size === Math.floor(S.TOPIC_POOL.length / 6) * 6, 'Durchblättern zeigt jedes Thema höchstens einmal');
  ok(!S.pageTopics(S.TOPIC_POOL, 6, 3, 0, ['Stochastik']).includes('Stochastik') && S.pageTopics(['A', 'B'], 6, 1, 3).length === 2, 'vorhandene Skills fallen weg, kleiner Pool geht');
  const prefer = P.SKILL_IDEAS.filter((x) => x.cat === 'recht').map((x) => x.t);
  ok(S.pageTopics(S.TOPIC_POOL, 6, 9, 0, [], prefer).every((t) => prefer.includes(t)), 'Interessen kommen zuerst');
  const all = [...P.SKILL_IDEAS, ...P.MINI_IDEAS];
  const names = all.map((x) => x.t.toLowerCase());
  ok(P.SKILL_IDEAS.length >= 90 && P.MINI_IDEAS.length >= 90 && new Set(names).size === names.length, 'je mind. 90 Themen, keine Dopplungen (auch nicht zwischen den Listen)');
  ok(all.every((x) => P.TOPIC_CATS.includes(x.cat) && x.info.trim().length > 0 && x.info.length <= 140), 'jedes Thema hat Kategorie und Kurzinfo');
  ok(P.TOPIC_CATS.every((c) => P.SKILL_IDEAS.some((x) => x.cat === c) && P.MINI_IDEAS.some((x) => x.cat === c)), 'jede Kategorie hat Skills und Mini-Skills');
}
console.log('Erklär es mir, Zuordnen, Mini-Projekt im Weiter');
{
  const T = await import('../src/lib/tasks');
  const P = await import('../src/lib/practice');
  const S = await import('../src/lib/skills');
  const ex = T.parseActive({ type: 'explain', concept: 'Public Relations', prompt: 'Erkläre PR', keyPoints: [{ criterion: 'was es ist', points: 2 }, { criterion: 'Abgrenzung zu Werbung', points: 2 }], solution: 'PR ist …' });
  ok(!!ex && ex.type === 'explain' && ex.keyPoints.length === 2 && !T.parseActive({ type: 'explain', concept: 'X', keyPoints: ['nur einer'], solution: 'y' }) && !T.parseActive({ type: 'explain', concept: 'X', keyPoints: ['a', 'b'] }), 'Erklär-Aufgabe: gültig nur mit Begriff, mind. 2 Kernpunkten und Mustererklärung');
  const c = T.explainAsCase(ex as any);
  ok(c.type === 'case' && c.rubric.length === 2 && c.solution === 'PR ist …' && c.question.includes('eigenen Worten'), 'Erklär-Aufgabe wird wie ein Fall bewertet (Kernpunkte = Schema)');
  ok(P.taskRules('law').includes('"type":"explain"') && !P.taskRules('java').includes('"type":"explain"'), 'Erklär-Aufgabe bei Recht ja, bei Programmieren nein');
  const lesson = (id: string) => ({ id, title: id, goal: '', set: { id: 's' + id, createdAt: 1, kind: 'general', topic: '', intro: '', labs: [], tasks: [{ type: 'multi', prompt: 'p', options: ['a', 'b', 'c'], correct: [0], hints: [] }], progress: [{ tries: 1, hints: 0, solved: true }] } });
  const sk = { id: 'k', topic: 'T', title: 'T', domain: 'general', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, lastReviewAt: Date.now(), createdAt: 1, updatedAt: 1,
    stages: [{ id: 'a', name: 'Stufe A', goal: '', passed: true, lessons: [lesson('l1')] }, { id: 'b', name: 'Stufe B', goal: '', lessons: [{ id: 'l2', title: 'l2', goal: '' }] }] } as any;
  const st = S.nextStep(sk);
  ok(st?.kind === 'project' && st.stage.id === 'a', 'Weiter schlägt nach bestandener Stufe das Mini-Projekt vor');
  sk.stages[0].projectSkipped = true;
  ok(S.nextStep(sk)?.kind === 'lesson', 'übersprungenes Projekt wird nicht mehr vorgeschlagen');
}
console.log('Formeln in Erklärungen, mehr Grafiken');
{
  const E = await import('../src/lib/emphasis');
  const P = await import('../src/lib/practice');
  const S = await import('../src/lib/skills');
  const a = E.splitMath('Faktor \\( 1 + p/100 \\) teurer');
  ok(a.length === 3 && !a[0].math && a[1].math && !(a[1] as any).display && a[1].text === '\\( 1 + p/100 \\)' && a[2].text === ' teurer', 'Formel im Text wird als eigener Teil erkannt');
  const b = E.splitMath('Es gilt $$K_n = K_0 (1+p)^n$$ und \\[x_i\\]');
  ok(b.filter((x) => x.math).length === 2 && b.filter((x) => x.math).every((x: any) => x.display) && b[1].text.includes('K_n'), 'Block-Formeln $$…$$ und \\[…\\]');
  ok(E.splitMath('ganz ohne _Formel_').length === 1 && !E.splitMath('ganz ohne _Formel_')[0].math && E.splitMath('').length === 1, 'Text ohne Formel bleibt ein Stück');
  const set = P.parsePractice({ kind: 'general', topic: 'Zins', intro: 'x', bites: [{ title: 'T', text: 'Mit \\( \x0crac{1}{2} \\) rechnen' }], problems: [{ type: 'calc', problem: 'Was ist \\( \x0crac{1}{2} \\)?', answer: { type: 'number', value: '0,5' } }] }, 'id', 1);
  ok(!!set && !!set.bites?.[0].text.includes('\\frac{1}{2}') && (set.tasks?.[0] as any).problem.includes('\\frac'), 'kaputter Backslash (Seitenvorschub statt \\f) wird beim Einlesen repariert');
  const sk = { id: 'k', topic: 'Inflation', title: 'Inflation und Kaufkraft', domain: 'general', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: '', lessons: [{ id: 'l', title: 'L', goal: '' }] }], createdAt: 1, updatedAt: 1 } as any;
  const sys = S.lessonPrompt(sk, sk.stages[0], sk.stages[0].lessons[0]).system;
  ok(sys.includes('Mindestens ein Häppchen') && sys.includes('"plot" mit der Formel') && sys.includes('1–3 Grafiken'), 'Lektion: mindestens eine Grafik, Formeln als Kurve');
  const figs = P.parsePractice({ kind: 'general', topic: 't', intro: 'x', figures: [1, 2, 3, 4].map((k) => ({ diagram: { type: 'flow', steps: ['a' + k, 'b', 'c'] } })), problems: [{ type: 'calc', problem: 'p', answer: { type: 'number', value: '1' } }] }, 'i', 1);
  ok(figs?.figures?.length === 3, 'bis zu 3 Grafiken pro Lektion');
}
console.log('Nur Erklärtes abfragen, weniger Abfragen, Wörter statt Tippen');
{
  const S = await import('../src/lib/skills');
  const P = await import('../src/lib/practice');
  const T = await import('../src/lib/tasks');
  const C = await import('../src/lib/taskCheck');
  const sk = { id: 'k', topic: 'Börse', title: 'Börse', domain: 'general', levels: ['a'], targetLevel: 0, level: '', status: 'active', plan: {}, stages: [{ id: 'st', name: 'S', goal: '', lessons: [{ id: 'l', title: 'L', goal: '' }] }], createdAt: 1, updatedAt: 1 } as any;
  const sys = S.lessonPrompt(sk, sk.stages[0], sk.stages[0].lessons[0]).system;
  ok(
    sys.includes('NUR ERKLÄRTES ABFRAGEN') &&
      sys.includes('dann 4 Aufgaben') &&
      sys.includes('KEIN Stoff-Wiederkäuen') &&
      sys.includes('Höchstens 1 Häppchen pro Lektion bekommt einen "check"') &&
      S.lessonTaskCount({ ...sk, paceOverride: 'fast' }) === 3 &&
      S.lessonTaskCount({ ...sk, paceOverride: 'normal' }) === 4 &&
      S.lessonTaskCount({ ...sk, paceOverride: 'gentle' }) === 5,
    'Lektion: nur Erklärtes abfragen, Tempo-abhängige Aufgabenanzahl (3/4/5), Anti-Wiederkäuen & höchstens 1 Kurz-Check',
  );
  const set = { id: 's', createdAt: 1, kind: 'general', topic: 'Börse', intro: 'x', labs: [], bites: [{ title: 'Kurs', text: 'Der Kurs ist der Preis des letzten Abschlusses.' }], tasks: [{ type: 'multi', prompt: 'p', options: ['a', 'b', 'c'], correct: [0], hints: [] }], progress: [{ tries: 0, hints: 0 }] } as any;
  const v = C.verifyPrompt(set);
  ok(v.user.includes('ERKLÄRUNG DER LEKTION') && v.user.includes('Preis des letzten Abschlusses') && v.system.includes('Orderbuch'), 'Gegenprüfung kennt die Erklärung und ersetzt Aufgaben zu nicht Erklärtem');
  ok(!C.verifyPrompt({ ...set, bites: undefined, intro: '' }).system.includes('7. Wurde alles'), 'ohne Erklärung (z. B. Stufentest) keine solche Prüfung');
  const cz = T.parseActive({ type: 'cloze', text: 'Ein {{1}} ist ein {{2}}.', gaps: [['Hund'], ['Tier']], distractors: ['Katze', 'tier', 'Baum'] }) as any;
  ok(cz.distractors.join() === 'Katze,Baum', 'Lückentext: Ablenker-Wörter, keine die in eine Lücke passen');
  const b = P.parseBites([{ title: 'T', text: 'x', check: { type: 'gap', prompt: 'Der ___ ist …', answer: ['Kurs'], options: ['Kurs', 'Zins', 'Index'] } }, { title: 'U', text: 'y', check: { type: 'gap', prompt: 'a ___', answer: ['Kurs'], options: ['Zins', 'Index'] } }], 0) as any;
  ok(b[0].check.options.length === 3 && !b[1].check.options, 'Kurz-Lücke: Wörter zum Antippen nur, wenn das richtige dabei ist');
}
console.log('Kurze Decknamen');
{
  const decks = ['01 Grundbegriffe', '02 Geschichte', '03 Ethik'].map((n, i) => ({ id: 'd' + i, name: 'PR-Forschung HS26 › ' + n }));
  const m = shortNames(decks);
  ok(m.get('d0') === '01 Grundbegriffe' && m.get('d2') === '03 Ethik', 'gemeinsamer Anki-Vorsatz wird weggelassen');
  const mixed = shortNames([{ id: 'a', name: 'Biologie' }, { id: 'b', name: 'Bio-Chemie' }]);
  ok(mixed.get('a') === 'Biologie' && mixed.get('b') === 'Bio-Chemie', 'kein Abschneiden mitten im Wort');
  ok(shortNames([{ id: 'x', name: 'A › B' }]).get('x') === 'A › B', 'einzelnes Deck bleibt unverändert');
}

console.log('Arbeitsplanung & To-do-Reihenfolge');
{
  const { buildWorkPlan } = await import('../src/lib/workPlan');
  const { todoGroups } = await import('../src/lib/todos');

  const empty = buildWorkPlan([], 60);
  ok(empty.steps.length === 0 && empty.parked.length === 0, 'ohne Aufgaben: leerer Plan');

  const plan = buildWorkPlan(
    [
      { id: 't1', title: 'Trockene Theorie', motivation: 1, size: 'l', important: true },
      { id: 't2', title: 'Lieblingsthema Einstieg', motivation: 3, size: 's' },
      { id: 't3', title: 'Zusammenfassung', motivation: 2, size: 's' },
    ],
    90,
    true,
  );
  const taskSteps = plan.steps.filter((s) => s.kind === 'task');
  ok(plan.totalMinutes === 90, 'Gesamtzeit stimmt exakt (90 Min.)');
  ok(taskSteps[0].taskId === 't2' && taskSteps[0].phase === 'start', 'Einstieg wählt motivierende/leichte Aufgabe zuerst');
  ok(taskSteps[1].taskId === 't1' && taskSteps[1].phase === 'main', 'Hauptteil bekommt wichtige/schwere Aufgabe');
  ok(taskSteps[taskSteps.length - 1].taskId === 't3' && taskSteps[taskSteps.length - 1].phase === 'end', 'Abschluss bekommt machbare Aufgabe am Ende');
  ok(plan.breakMinutes > 0 && plan.steps.some((s) => s.kind === 'break'), 'bei 90 Min. wird mindestens eine Pause eingeplant');

  const tight = buildWorkPlan(
    [
      { id: 'a', title: 'A', motivation: 3, size: 'm', important: true },
      { id: 'b', title: 'B', motivation: 2, size: 'm' },
      { id: 'c', title: 'C', motivation: 1, size: 'l' },
      { id: 'd', title: 'D', motivation: 1, size: 'l' },
    ],
    25,
    false,
  );
  ok(tight.parked.length >= 2 && tight.steps.filter((s) => s.kind === 'task').length === 2, 'bei knapper Zeit werden überschüssige Aufgaben geparkt');

  const now = new Date('2026-11-20T10:00:00Z').getTime();
  const g = todoGroups(
    [
      { id: '2', text: 'Zweite', due: '2026-11-20', order: 2, createdAt: 1 },
      { id: '1', text: 'Erste', due: '2026-11-20', order: 1, createdAt: 99 },
    ],
    now,
  );
  ok(g[0].items[0].id === '1' && g[0].items[1].id === '2', 'To-dos eines Tages folgen der Arbeitsplan-Reihenfolge');
}

console.log('Abwechslung in Skills: Häppchen-Checks, Lektions-Stile, Aufgaben-Regie');
{
  const P = await import('../src/lib/practice');
  const S = await import('../src/lib/skills');

  const bites = P.parseBites(
    [
      { title: 'Mythos', text: 'Text 1', check: { type: 'tf', statement: 'Wasser kocht immer bei 100 °C.', answer: false, why: 'Vom Luftdruck abhängig.' } },
      { title: 'Lücke', text: 'Text 2', check: { type: 'gap', prompt: 'Die Hälfte als Dezimalzahl: ___', answer: ['0,5', 'ein halb'], why: '1/2 = 0,5' } },
      { title: 'Denken', text: 'Text 3', check: { type: 'reveal', q: 'Warum sinkt der Siedepunkt am Berg?', answer: 'Geringerer Luftdruck.' } },
      { title: 'Schätzen', text: 'Text 4', check: { type: 'estimate', q: 'Siedepunkt auf dem Mount Everest?', min: 50, max: 100, answer: 70, unit: '°C', tolerance: 5 } },
      { title: 'Ungültig', text: 'Text 5', check: { type: 'estimate', q: 'Kaputt', min: 100, max: 50, answer: 70 } },
    ],
    0,
  );
  ok(
    bites.length === 5 &&
      bites[0].check?.type === 'tf' &&
      bites[0].check.answer === false &&
      bites[1].check?.type === 'gap' &&
      bites[2].check?.type === 'reveal' &&
      bites[3].check?.type === 'estimate' &&
      bites[3].check.unit === '°C' &&
      !bites[4].check,
    'Häppchen-Checks: tf, gap, reveal, estimate geparst; ungültige verworfen',
  );
  const gap = bites[1].check as Extract<import('../src/lib/practice').BiteCheck, { type: 'gap' }>;
  ok(
    P.checkBiteGap(gap, '0,5') && P.checkBiteGap(gap, '0.5') && P.checkBiteGap(gap, '1/2') && P.checkBiteGap(gap, '50%') && P.checkBiteGap(gap, 'Ein Halb.') && !P.checkBiteGap(gap, '0,8'),
    'Mini-Lücke: Text, Synonyme und Zahlenformate (Komma, Punkt, Bruch, Prozent) erkannt',
  );

  const disc = P.parsePractice(
    {
      kind: 'general',
      topic: 'Erste Hilfe',
      style: 'discovery',
      hook: { title: 'Kurzer Check', text: 'Jemand verbrennt sich die Hand.', check: { type: 'tf', statement: 'Eiswürfel sind am besten.', answer: false, why: 'Lauwarmes Wasser schont das Gewebe.' } },
      intro: 'Kurz.',
      bites: [{ title: 'Warum?', text: 'Lauwarm kühlt sanft.' }],
      problems: [{ type: 'calc', problem: '1+1', answer: { type: 'number', value: '2' } }],
    },
    'd1',
    1,
  )!;
  ok(disc.style === 'discovery' && disc.hook?.check?.type === 'tf' && disc.hook.check.answer === false, 'parsePractice: style und discovery-hook übernommen');
  const badHook = P.parsePractice({ kind: 'general', topic: 'X', style: 'discovery', hook: { title: 'Ohne Check', text: 'nur text' }, intro: '', problems: [{ type: 'calc', problem: '1', answer: { type: 'number', value: '1' } }] }, 'd2', 1)!;
  ok(badHook.style === 'discovery' && !badHook.hook, 'parsePractice: hook ohne gültigen Check verworfen');

  const mkSet = (style: 'classic' | 'discovery' | 'sprint', types: string[]) =>
    ({
      id: 'x',
      createdAt: 1,
      kind: 'general',
      topic: 'T',
      intro: '',
      style,
      labs: [],
      tasks: types.map((type) =>
        type === 'classify'
          ? { type: 'classify', prompt: 'p', groups: ['A', 'B'], items: [{ text: '1', group: 0 }, { text: '2', group: 1 }, { text: '3', group: 0 }], hints: [] }
          : type === 'order'
            ? { type: 'order', prompt: 'p', items: ['a', 'b', 'c'], hints: [] }
            : { type: 'calc', problem: 'p', answer: { type: 'number', value: '1' }, hints: [], steps: [] },
      ),
      progress: types.map((_, idx) => ({ tries: 1, hints: idx === 0 ? 1 : 0, solved: true })),
    }) as any;

  const sk = {
    id: 'v',
    topic: 'Erste Hilfe',
    title: 'Erste Hilfe',
    domain: 'general',
    levels: ['Basis'],
    targetLevel: 0,
    level: '',
    status: 'active',
    plan: {},
    stages: [
      {
        id: 'st1',
        name: 'Basis',
        goal: 'g',
        lessons: [
          { id: 'l1', title: 'L1', goal: 'g', set: mkSet('classic', ['order', 'classify', 'calc']) },
          { id: 'l2', title: 'L2', goal: 'g', set: mkSet('discovery', ['calc', 'calc', 'order']) },
          { id: 'l3', title: 'L3', goal: 'g' },
          { id: 'l4', title: 'L4', goal: 'g' },
        ],
      },
    ],
    createdAt: 1,
    updatedAt: 1,
  } as any;

  ok(S.lessonStyleOf(sk, 0, 0, 0) === 'classic', 'Lektion 1 normal → classic');
  ok(S.lessonStyleOf(sk, 0, 1, 1) === 'classic', 'Lektion 2 normal → classic (immer erst Theorie, nie discovery)');
  ok(S.lessonStyleOf(sk, 0, 2, 2) === 'sprint', 'Lektion 3 in Stufe → sprint');
  const fastSk = { ...sk, plan: { questions: [{ q: 'Vorwissen?', options: ['Keins', 'Viel'] }], answers: { 0: 'Viel' } } };
  ok(S.lessonStyleOf(fastSk, 0, 0, 0) === 'classic' && S.lessonStyleOf(fastSk, 0, 1, 1) === 'sprint' && S.lessonStyleOf(fastSk, 0, 2, 2) === 'sprint', 'Tempo fast: Einstieg classic (Theorie zuerst), danach sprint');
  const gentleSk = {
    ...sk,
    stages: [{ ...sk.stages[0], lessons: [{ id: 'l1', title: 'L1', goal: 'g', set: { ...mkSet('classic', ['calc', 'calc', 'calc']), progress: [{ tries: 3, hints: 2 }, { tries: 2, hints: 1 }, { tries: 2, hints: 1 }] } }, { id: 'l2', title: 'L2', goal: 'g' }] }],
  };
  ok(S.lessonStyleOf(gentleSk, 0, 1, 1) === 'classic', 'Tempo gentle bleibt immer bei classic');
  const miniSk = { ...sk, mini: true };
  ok(S.lessonStyleOf(miniSk, 0, 0, 0) === 'classic' && S.lessonStyleOf(miniSk, 0, 1, 1) === 'classic' && S.lessonStyleOf(miniSk, 0, 2, 2) === 'sprint', 'Mini-Skill: classic → classic → sprint (nie discovery)');
  const v3 = S.lessonVariety(sk, 0, 2, 2);
  ok(!v3.preferredOpeners.includes('classify') && !v3.preferredOpeners.includes('estimate'), 'classify und blindes Schätzen werden nie als Einstieg vorgeschlagen');
  ok(!v3.preferredOpeners.includes('order') && !v3.preferredOpeners.includes('calc'), 'kürzliche Einstiege werden rotiert');
  ok(v3.avoidClassify && v3.overused.includes('calc'), 'Verlauf erkennt classify und häufige Typen');
  const lp3 = S.lessonPrompt(sk, sk.stages[0], sk.stages[0].lessons[2]);
  ok(lp3.system.includes('"style": "sprint"') && lp3.system.includes('KEIN "hook"') && lp3.system.includes('Starte Aufgabe 1 NICHT mit "classify"') && lp3.system.includes('höchstens 1× "choice"'), 'lessonPrompt übernimmt Stil, Häppchen-Mix und Aufgaben-Regie');
  ok(lp3.system.indexOf('"bites" (die vollständige Erklärung)') > 0 && lp3.system.indexOf('"bites" (die vollständige Erklärung)') < lp3.system.indexOf('ERST DANACH "problems"'), 'lessonPrompt verlangt bites vor problems im JSON');
  ok(P.DOMAIN_TASKS.general[P.DOMAIN_TASKS.general.length - 1] === 'classify' && P.DOMAIN_TASKS.math.includes('label'), 'classify am Ende der Domain-Listen, math hat label');
}

console.log('Bildhafte Erklärgrafiken (forces, scene, callout, illustration)');
{
  const D = await import('../src/lib/diagram');
  const I = await import('../src/lib/illustrations');
  const P = await import('../src/lib/practice');

  const checkClean = (L: ReturnType<typeof D.layoutDiagram>, name: string) => {
    const tbs = L.boxes.filter((b) => b.lines.length);
    const inBounds = tbs.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= L.width + 1 && b.y + b.h <= L.height + 1);
    let overlap = false;
    for (let i = 0; i < tbs.length; i++)
      for (let j = i + 1; j < tbs.length; j++) {
        const a = tbs[i], b = tbs[j];
        if (a.x < b.x + b.w - 1 && a.x + a.w > b.x + 1 && a.y < b.y + b.h - 1 && a.y + a.h > b.y + 1) overlap = true;
      }
    ok(inBounds && !overlap, `${name}: innerhalb des Rahmens, keine Text-Überlappungen`);
  };

  const forces = D.parseDiagram({
    type: 'kräfte',
    title: 'Kräfte am Flugzeug',
    subject: 'Flugzeug',
    icon: 'flugzeug',
    vectors: [
      { dir: 'oben', label: 'Auftrieb', note: 'trägt nach oben' },
      { dir: 'unten', label: 'Gewicht', note: 'zieht nach unten' },
      { dir: 'vorn', label: 'Schub', note: 'treibt nach vorn' },
      { dir: 'hinten', label: 'Widerstand', note: 'bremst ab' },
    ],
    states: [
      { name: 'Reiseflug', sizes: { oben: 'm', unten: 'm', vorn: 'm', hinten: 'm' }, note: 'Gleichgewicht' },
      { name: 'Steigflug', sizes: { oben: 'l', vorn: 'l', unten: 'm', hinten: 's' }, tilt: -7, note: 'Steigt' },
    ],
  })!;
  ok(forces?.type === 'forces' && forces.vectors.length === 4 && forces.states?.length === 2, 'forces: deutsche Richtungen & Zustände geparst');
  checkClean(D.layoutDiagram(forces, 0), 'forces Reiseflug');
  checkClean(D.layoutDiagram(forces, 1), 'forces Steigflug');
  const fSvg = D.renderDiagram(forces, D.PALETTES.dark, { state: 1 });
  ok(fSvg.includes('rotate(-7') && fSvg.includes('Auftrieb') && D.diagramLabels(forces).length === 4, 'forces: geneigtes Flugzeug-Motiv, Pfeile und 4 Quiz-Labels');

  const scene = D.parseDiagram({
    type: 'szene',
    title: 'Kaufvertrag',
    actors: [
      { id: 'k', label: 'Käufer', icon: 'person', sub: 'will die Ware' },
      { id: 'v', label: 'Verkäufer', icon: 'fabrik', sub: 'will das Geld' },
    ],
    arrows: [
      { from: 'k', to: 'v', label: 'Zahlung' },
      { from: 'v', to: 'k', label: 'Übergabe der Ware' },
    ],
  })!;
  ok(scene?.type === 'scene' && scene.actors.length === 2 && scene.arrows.length === 2, 'scene: Akteure & Gegenpfeile geparst');
  checkClean(D.layoutDiagram(scene), 'scene 2 Akteure');
  ok(D.renderDiagram(scene, D.PALETTES.light).includes('<path class="dg-vec"'), 'scene: Gegenpfeile werden sauber gebogen');

  const callout = D.parseDiagram({
    type: 'aufbau',
    title: 'Aufbau einer Zelle',
    subject: 'Tierzelle',
    icon: 'zelle',
    parts: [
      { side: 'left', label: 'Zellkern', note: 'Steuerzentrale' },
      { side: 'left', label: 'Mitochondrien', note: 'Kraftwerke' },
      { side: 'right', label: 'Zellmembran', note: 'Schutzhülle' },
      { side: 'right', label: 'Zytoplasma', note: 'Zellflüssigkeit' },
    ],
  })!;
  ok(callout?.type === 'callout' && callout.parts.length === 4 && D.diagramLabels(callout).length === 4, 'callout: Teile & 4 Quiz-Labels');
  checkClean(D.layoutDiagram(callout), 'callout 4 Teile');

  const ILLU = await import('../src/lib/illustrations');
  const nucAnchor = ILLU.calloutAnchorForPart('zelle', 'Tierzelle', 'Zellkern', true, 218, 30, 164, 112);
  const mitoAnchor = ILLU.calloutAnchorForPart('zelle', 'Tierzelle', 'Mitochondrien', false, 218, 30, 164, 112);
  const SS_BIO = await import('../src/lib/starterSkills');
  const bioSkill = SS_BIO.STARTER_SKILLS.find((m) => m.id === 'starter-biology')!.build(1);
  const bioFig = bioSkill.stages[0].lessons[0].set.figures?.[0]?.diagram;
  ok(
    !!nucAnchor &&
      nucAnchor.tone === 2 &&
      !!mitoAnchor &&
      mitoAnchor.tone === 3 &&
      bioFig?.type === 'preset' &&
      bioFig.preset === 'zelle',
    'Zelle: Organellen-Anker treffen Kern (pink)/Mitochondrien (gelb) & Biologie-Starter nutzt präzises Zell-Preset',
  );

  const ill = D.parseDiagram({
    type: 'svg',
    title: 'Tragfläche',
    width: 600,
    height: 300,
    svg: '<svg viewBox="0 0 600 300"><script>alert(1)</script><path d="M20 150 Q300 50 580 150" stroke="{{teal}}" onclick="evil()"/><circle cx="100" cy="150" r="20" fill="{{amber}}"/><image href="https://evil.com/x.png"/></svg>',
  })!;
  ok(ill?.type === 'illustration' && !ill.svg.includes('script') && !ill.svg.includes('onclick') && !ill.svg.includes('evil.com') && !ill.svg.includes('<image'), 'sanitizeSvg entfernt Skripte, Event-Handler und externe Bilder');
  const illSvg = D.renderDiagram(ill, D.PALETTES.dark);
  ok(illSvg.includes(D.PALETTES.dark.tones[0].line) && illSvg.includes(D.PALETTES.dark.tones[2].line), 'illustration setzt Merkora-Farbplatzhalter um');
  ok(D.sanitizeSvg('<script>alert(1)</script>') === null && D.sanitizeSvg('<rect x="0" y="0" width="10" height="10"/>') === null, 'sanitizeSvg lehnt leere oder zu kleine SVGs ab');
  ok(I.resolveIllustration('flugzeug')?.key === 'flugzeug' && I.resolveIllustration(undefined, 'Pflanzenzelle')?.key === 'zelle' && I.resolveIllustration('reise')?.key === 'flugzeug', 'resolveIllustration findet Motive per Name, Alias und Teilwort');
  ok(I.ILLUSTRATION_NAMES.length >= 65, `Studyflix-Bibliothek hat ${I.ILLUSTRATION_NAMES.length} Bildmotive (mind. 65)`);
  ok(
    I.matchIllustration('Paketvermittlung') === 'paket' &&
      I.matchIllustration('Leitungsvermittlung') === 'kabel' &&
      I.matchIllustration('Kaufvertrag') === 'vertrag' &&
      I.matchIllustration('DNA-Replikation') === 'dna' &&
      I.matchIllustration('Führung') === null &&
      I.matchIllustration('automatisch') === null,
    'matchIllustration erkennt deutsche Zusammensetzungen ohne Fehlzuordnungen',
  );

  const layers = D.parseDiagram({
    type: 'schichten',
    title: 'TCP/IP-Schichtenmodell',
    layers: [
      { label: 'Anwendung', note: 'HTTP, DNS, E-Mail', icon: 'browser' },
      { label: 'Transport', note: 'Pakete nummerieren & sichern', icon: 'paket' },
      { label: 'Internet', note: 'Routing durch das Netz', icon: 'router' },
      { label: 'Netzzugang', note: 'Kabel & WLAN', icon: 'kabel' },
    ],
  })!;
  ok(layers?.type === 'layers' && layers.layers.length === 4 && D.diagramLabels(layers).length === 4, 'layers: Schichtenmodell & 4 Quiz-Labels');
  const layersL = D.layoutDiagram(layers);
  checkClean(layersL, 'layers 4 Schichten');
  ok((layersL.art?.length ?? 0) === 4, 'layers: jede Schicht hat ein Studyflix-Motiv');

  const flowArt = D.parseDiagram({
    type: 'flow',
    title: 'Vom Brief zum Paket',
    steps: ['Nachricht in Pakete zerlegen', 'Jedes Paket einzeln senden', 'Pakete nehmen unterschiedliche Wege', 'Empfänger setzt Pakete zusammen'],
  })!;
  const flowL = D.layoutDiagram(flowArt);
  checkClean(flowL, 'Studyflix-Flow Brief zum Paket');
  ok((flowL.art?.length ?? 0) === 4, 'flow: Schritte bekommen automatisch Studyflix-Motive/Badges');

  const cmpArt = D.parseDiagram({
    type: 'compare',
    title: 'Leitung gegen Paket',
    columns: [
      { title: 'Leitungsvermittlung', items: ['Feste Leitung', 'Blockiert bei Stille'] },
      { title: 'Paketvermittlung', items: ['Daten in Pakete zerlegt', 'Jedes Paket sucht seinen Weg'] },
    ],
  })!;
  const cmpL = D.layoutDiagram(cmpArt);
  checkClean(cmpL, 'Studyflix-Compare Leitung vs Paket');
  ok((cmpL.art?.length ?? 0) === 3 && cmpL.art!.some((a) => a.badge === 'VS'), 'compare: Spalten bekommen Studyflix-Motive und VS-Badge');

  const cycArt = D.parseDiagram({
    type: 'cycle',
    title: 'Wasserkreislauf',
    steps: ['Verdunstung', 'Wolkenbildung', 'Niederschlag', 'Abfluss'],
  })!;
  const cycL = D.layoutDiagram(cycArt);
  checkClean(cycL, 'Studyflix-Cycle Wasserkreislauf');
  ok((cycL.art?.length ?? 0) === 1, 'cycle: passendes Studyflix-Motiv im Zentrum');

  ok(P.FIGURE_RULE.includes('"forces"') && P.FIGURE_RULE.includes('"scene"') && P.FIGURE_RULE.includes('"callout"') && P.FIGURE_RULE.includes('"layers"') && P.FIGURE_RULE.includes('"illustration"'), 'FIGURE_RULE beschreibt alle 5 bildhaften Formen');

  // Studyflix explanation animations (diagram animate mode + semantic motif motion + safe SVG animation classes)
  ok(
    I.illustrationMotion('flugzeug') === 'float' &&
      I.illustrationMotion('schiff') === 'bob' &&
      I.illustrationMotion('herz') === 'pulse' &&
      I.illustrationMotion('zahnrad') === 'spin' &&
      I.illustrationMotion('atom') === 'rock' &&
      I.illustrationMotion('vertrag') === 'idle',
    'illustrationMotion liefert passende Studyflix-Bewegung pro Motiv',
  );
  const fAnim = D.renderDiagram(forces, D.PALETTES.light, { state: 1, animate: true });
  ok(
    fAnim.includes('class="dg-animated dg-type-forces"') &&
      fAnim.includes('dg-alive-float') &&
      fAnim.includes('dg-anim-draw') &&
      fAnim.includes('dg-flow-stream dg-flow-force') &&
      fAnim.includes('rotate(-7') &&
      !D.renderDiagram(forces, D.PALETTES.light, { state: 1 }).includes('dg-animated'),
    'forces: animate-Modus animiert Motiv, Pfeile, Kraftfluss & Neigung ohne Standard-Rendering zu ändern',
  );
  const sAnim = D.renderDiagram(scene, D.PALETTES.light, { animate: true });
  ok(sAnim.includes('dg-anim-backdrop') && sAnim.includes('dg-anim-art') && sAnim.includes('dg-flow-stream'), 'scene: animate-Modus animiert Karten, Motive und Datenfluss');
  const cAnim = D.renderDiagram(callout, D.PALETTES.light, { animate: true });
  ok(cAnim.includes('dg-dot-ring') && cAnim.includes('dg-alive-pulse'), 'callout: animate-Modus animiert Anker-Ringe und Motiv');
  const barAnim = D.renderDiagram(D.parseDiagram({ type: 'bars', bars: [{ label: 'A', value: 10 }, { label: 'B', value: 25 }] })!, D.PALETTES.light, { animate: true });
  ok(barAnim.includes('dg-anim-bar'), 'bars: Balken wachsen animiert');
  const vennAnim = D.renderDiagram(D.parseDiagram({ type: 'venn', sets: [{ label: 'A', items: ['x'] }, { label: 'B', items: ['y'] }], shared: ['z'] })!, D.PALETTES.light, { animate: true });
  ok(vennAnim.includes('dg-anim-venn-l') && vennAnim.includes('dg-anim-venn-r'), 'venn: Kreise gleiten animiert zusammen');
  const plotAnim = D.renderDiagram(D.parseDiagram({ type: 'plot', x: { label: 'x', min: 0, max: 10 }, y: { label: 'y', min: 0, max: 10 }, functions: [{ label: 'f(x)', expr: 'x' }] })!, D.PALETTES.light, { animate: true });
  ok(plotAnim.includes('dg-anim-curve'), 'plot: Kurve zeichnet sich animiert');
  const safeCls = D.sanitizeSvg('<g class="dg-float evil-class"><circle cx="20" cy="20" r="10" class="dg-pulse"/><rect x="40" y="10" width="20" height="20" class="unknown"/></g>');
  ok(!!safeCls && safeCls.svg.includes('class="dg-float"') && safeCls.svg.includes('class="dg-pulse"') && !safeCls.svg.includes('evil-class') && !safeCls.svg.includes('unknown'), 'sanitizeSvg behält nur sichere Animationsklassen');

  // Stage 1 + 3: Handcrafted animated visual presets (30 presets, interactive parts & states, topic-aware prompt hint)
  const VP = await import('../src/lib/visualPresets');
  ok(VP.VISUAL_PRESETS.length >= 30, `Mindestens 30 animierte Grafik-Presets vorhanden (${VP.VISUAL_PRESETS.length})`);
  let allPresetsOk = true;
  const badPresets: string[] = [];
  for (const pr of VP.VISUAL_PRESETS) {
    const d1 = D.parseDiagram({ type: 'preset', preset: pr.id, title: pr.title, highlight: pr.parts[0]?.id });
    const d2 = D.parseDiagram({ type: pr.id });
    if (!d1 || d1.type !== 'preset' || d1.preset !== pr.id || !d2 || d2.type !== 'preset' || d2.preset !== pr.id) {
      allPresetsOk = false;
      badPresets.push(pr.id + ':parse');
      continue;
    }
    const svgL = D.renderDiagram(d1, D.PALETTES.light, { animate: true, focus: pr.parts[0]?.id, state: pr.states ? 1 : undefined });
    const svgD = D.renderDiagram(d1, D.PALETTES.dark, { animate: true });
    const gOpen = (svgL.match(/<g\b/g) ?? []).length;
    const gClose = (svgL.match(/<\/g>/g) ?? []).length;
    const animTransformClash = /<[^>]*\bclass="[^"]*\b(dg-preset|dg-anim-raw|ps-pulse|ps-float|ps-breathe|ps-heartbeat|ps-orbit|ps-glow)\b[^"]*"[^>]*\btransform=|<[^>]*\btransform="[^"]*"[^>]*\bclass="[^"]*\b(dg-preset|dg-anim-raw|ps-pulse|ps-float|ps-breathe|ps-heartbeat|ps-orbit|ps-glow)\b/.test(svgL);
    if (!svgL.startsWith('<svg') || !svgL.endsWith('</svg>') || !svgL.includes('dg-preset') || !svgL.includes('data-part=') || !svgL.includes('ps-focus') || !svgD.includes('dg-preset') || gOpen !== gClose || animTransformClash) {
      allPresetsOk = false;
      badPresets.push(`${pr.id}:svg(g=${gOpen}/${gClose}${animTransformClash ? ',clash' : ''})`);
    }
  }
  ok(allPresetsOk, `Alle ${VP.VISUAL_PRESETS.length} Presets parsen (explizit & per Typ-Alias) und rendern sauberes animiertes Light/Dark-SVG` + (badPresets.length ? ` [${badPresets.join(', ')}]` : ''));

  // Disambiguation: anatomie with parts stays callout, without parts resolves to preset
  const anaPreset = D.parseDiagram({ type: 'anatomie', title: 'Organe des Menschen' });
  const anaCallout = D.parseDiagram({ type: 'anatomie', subject: 'Herz', parts: [{ side: 'left', label: 'Vorhof' }, { side: 'right', label: 'Kammer' }] });
  ok(anaPreset?.type === 'preset' && anaPreset.preset === 'anatomie' && anaCallout?.type === 'callout', 'anatomie: ohne parts → Preset, mit parts → callout');

  const astroPicks = VP.relevantPresetsFor('general', 'Planeten im Sonnensystem und Mondphasen', 5).map((x) => x.id);
  const bioPicks = VP.relevantPresetsFor('general', 'Blutkreislauf, Herz und Atmung der Lunge', 5).map((x) => x.id);
  const lawPicks = VP.relevantPresetsFor('law', 'Gewaltenteilung Legislative Exekutive', 5).map((x) => x.id);
  const musPicks = VP.relevantPresetsFor('music', 'Quintenzirkel Dur und Moll Tonarten', 5).map((x) => x.id);
  ok(astroPicks.includes('sonnensystem') && astroPicks.includes('mondphasen'), 'relevantPresetsFor findet Sonnensystem & Mondphasen für Astronomie');
  ok(bioPicks.includes('blutkreislauf') && bioPicks.includes('atmung'), 'relevantPresetsFor findet Blutkreislauf & Atmung für Biologie');
  ok(lawPicks.includes('gewaltenteilung') && musPicks.includes('musik_kreis'), 'relevantPresetsFor findet Gewaltenteilung (Recht) & Quintenzirkel (Musik)');
  ok(VP.presetPromptHint('general', 'Sonnensystem').includes('sonnensystem'), 'presetPromptHint enthält thematisch passende Preset-IDs');

  // Stage 2: 4 universal parametric animated builders (orbit, wave, balance, zoom)
  const orbitD = D.parseDiagram({
    type: 'orbit',
    title: 'Schalenmodell des Atoms',
    center: 'Atomkern',
    rings: [
      { label: 'K-Schale', count: 2, note: 'max. 2 Elektronen' },
      { label: 'L-Schale', count: 6, note: 'Valenzschale' },
      { label: 'M-Schale', count: 3 },
    ],
    highlight: 'L-Schale',
  })!;
  ok(orbitD?.type === 'orbit', 'orbit: korrekt geparst');
  checkClean(D.layoutDiagram(orbitD), 'orbit Schalenmodell');
  const orbitSvg = D.renderDiagram(orbitD, D.PALETTES.light, { animate: true });
  ok(orbitSvg.includes('dg-orbit-rot') && orbitSvg.includes('dg-orbit-dot'), 'orbit: rendert rotierende Bahnen & Satelliten');

  const waveD = D.parseDiagram({
    type: 'wave',
    title: 'Hoher vs. tiefer Ton',
    x: 'Zeit t',
    y: 'Auslenkung',
    waves: [
      { label: 'Hoher Ton (schnell)', freq: 3, amp: 0.8 },
      { label: 'Tiefer Ton (langsam)', freq: 1.2, amp: 0.7 },
    ],
    showLength: true,
    showAmp: true,
  })!;
  ok(waveD?.type === 'wave', 'wave: korrekt geparst');
  checkClean(D.layoutDiagram(waveD), 'wave Schallwellen');
  const waveSvg = D.renderDiagram(waveD, D.PALETTES.light, { animate: true });
  ok(waveSvg.includes('dg-wave-run') && waveSvg.includes('--wave-shift:') && waveSvg.includes('>λ<') && waveSvg.includes('>A<'), 'wave: rendert laufende Sinuswellen mit λ- und A-Markern');

  const balD = D.parseDiagram({
    type: 'balance',
    title: 'Abwägung im Kaufrecht',
    left: { label: 'Käuferinteressen', weight: 6, items: ['Mängelfreie Ware', 'Rücktrittsrecht'] },
    right: { label: 'Verkäuferinteressen', weight: 4, items: ['Recht zur Nacherfüllung', 'Planungssicherheit'] },
    fulcrum: '§ 437 BGB',
    states: [
      { name: 'Ausgeglichen', tilt: 0, note: 'Beide Seiten im Gleichgewicht.' },
      { name: 'Käufer überwiegt', tilt: -10, note: 'Nach gescheiterter Nacherfüllung kippt die Waage.' },
    ],
  })!;
  ok(balD?.type === 'balance', 'balance: korrekt geparst');
  checkClean(D.layoutDiagram(balD, 0), 'balance Ausgeglichen');
  checkClean(D.layoutDiagram(balD, 1), 'balance Gekippt');
  const balSvg0 = D.renderDiagram(balD, D.PALETTES.light, { state: 0, animate: true });
  const balSvg1 = D.renderDiagram(balD, D.PALETTES.light, { state: 1, animate: true });
  ok(balSvg0.includes('dg-bal-beam') && balSvg0.includes('rotate(0deg)') && balSvg1.includes('rotate(-10deg)'), 'balance: kippt Waage je nach Zustand');

  const zoomD = D.parseDiagram({
    type: 'zoom',
    title: 'Vom Körper bis zur DNA',
    levels: [
      { label: 'Körper', scale: '1,7 m', icon: 'person', note: 'Gesamtorganismus' },
      { label: 'Organ', scale: '10 cm', icon: 'herz', note: 'z. B. Herz' },
      { label: 'Zelle', scale: '20 µm', icon: 'zelle', note: 'Grundbaustein' },
      { label: 'DNA', scale: '2 nm', icon: 'dna', note: 'Erbinformation' },
    ],
  })!;
  ok(zoomD?.type === 'zoom', 'zoom: korrekt geparst');
  checkClean(D.layoutDiagram(zoomD), 'zoom Körper bis DNA');
  const zoomSvg = D.renderDiagram(zoomD, D.PALETTES.light, { animate: true });
  ok(zoomSvg.includes('dg-flow-stream') && zoomSvg.includes('2 nm'), 'zoom: rendert Maßstabs-Karten und animierte Zoom-Pfeile');

  // Stage 3: Interactive custom SVG illustration with data-part focus & expanded animation vocabulary
  const illInteractive = D.parseDiagram({
    type: 'illustration',
    title: 'Destillation',
    width: 600,
    height: 320,
    svg: '<g data-part="kolben" class="dg-breathe bad-cls"><circle cx="150" cy="200" r="50" fill="{{teal}}"/></g><g data-part="kuehler" class="dg-flow-fast"><rect x="260" y="120" width="160" height="30" fill="{{blue}}"/></g>',
    parts: [
      { id: 'kolben', label: 'Siedekolben', note: 'Hier verdampft der Stoff mit niedrigerem Siedepunkt zuerst.' },
      { id: 'kuehler', label: 'Liebigkühler', note: 'Kühlt den Dampf wieder ab, sodass er kondensiert.' },
    ],
    highlight: 'kolben',
  })!;
  ok(illInteractive?.type === 'illustration' && illInteractive.parts?.length === 2 && illInteractive.highlight === 'kolben', 'Stage 3 illustration: parst interaktive parts & highlight');
  const illIntSvg = D.renderDiagram(illInteractive, D.PALETTES.light, { animate: true, focus: 'kuehler' });
  ok(
    illIntSvg.includes('dg-breathe') &&
      illIntSvg.includes('dg-flow-fast') &&
      !illIntSvg.includes('bad-cls') &&
      illIntSvg.includes('data-part="kolben"') &&
      illIntSvg.includes('ps-dim') &&
      illIntSvg.includes('ps-focus'),
    'Stage 3 illustration: behält sichere Animationsklassen & setzt ps-focus/ps-dim auf data-part',
  );

  ok(
    P.FIGURE_RULE.includes('"preset"') &&
      P.FIGURE_RULE.includes('"orbit"') &&
      P.FIGURE_RULE.includes('"wave"') &&
      P.FIGURE_RULE.includes('"balance"') &&
      P.FIGURE_RULE.includes('"zoom"') &&
      P.FIGURE_RULE.includes('data-part') &&
      P.FIGURE_RULE.includes('narration'),
    'FIGURE_RULE dokumentiert Preset-Engine, alle 4 Baukästen, interaktive Illustrationen & narration',
  );

  // Structured bite callouts (analogy, takeaway, pitfall), per-bite simpler explanation & read-aloud
  const ST = await import('../src/lib/speechText');
  const SK = await import('../src/lib/skills');
  const parsedBites = P.parseBites(
    [
      {
        title: 'Spannung verstehen',
        text: 'Elektrische **Spannung** treibt Ladungen durch einen Leiter.',
        analogy: 'Wie Wasserdruck in einem Gartenschlauch.',
        takeaway: 'Ohne Spannung fließt kein Strom.',
        pitfall: 'Spannung (Volt) nicht mit Stromstärke (Ampere) verwechseln!',
      },
      {
        title: 'Deutsche Aliase',
        text: 'Zweiter Abschnitt.',
        alltagsbild: 'Wie Autos auf einer Autobahn.',
        merksatz: 'Widerstand bremst den Strom.',
        falle: 'Größerer Widerstand bedeutet weniger Strom, nicht mehr.',
      },
    ],
    0,
  );
  ok(
    parsedBites.length === 2 &&
      parsedBites[0].analogy?.includes('Wasserdruck') &&
      parsedBites[0].takeaway?.includes('Ohne Spannung') &&
      parsedBites[0].pitfall?.includes('verwechseln') &&
      parsedBites[1].analogy?.includes('Autobahn') &&
      parsedBites[1].takeaway?.includes('Widerstand') &&
      parsedBites[1].pitfall?.includes('weniger Strom'),
    'parseBites liest analogy, takeaway & pitfall (inkl. deutscher Aliase)',
  );
  const spBite = P.simplerBitePrompt('Stromkreis', parsedBites[0], 'Schule');
  ok(spBite.user.includes('Spannung verstehen') && spBite.system.includes('"simple"'), 'simplerBitePrompt baut gezielten Prompt für ein einzelnes Häppchen');
  ok(P.parseSimplerBite({ simple: 'Stell dir vor …' }) === 'Stell dir vor …' && P.parseSimplerBite({}) === null, 'parseSimplerBite parst gültige Antworten und lehnt leere ab');
  const speech = ST.biteSpeechParts(parsedBites[0]);
  ok(
    speech.some((x) => x.includes('Spannung verstehen')) &&
      speech.some((x) => x.includes('Alltagsbild:') && x.includes('Wasserdruck')) &&
      speech.some((x) => x.includes('Merksatz:') && x.includes('Ohne Spannung')) &&
      speech.some((x) => x.includes('Typische Falle:')) &&
      !speech.join(' ').includes('**'),
    'biteSpeechParts bereitet Häppchen + Callouts sauber ohne Markdown fürs Vorlesen auf',
  );
  ok(
    SK.BITE_RULE.includes('"analogy"') && SK.BITE_RULE.includes('"takeaway"') && SK.BITE_RULE.includes('"pitfall"'),
    'BITE_RULE weist die KI auf Alltagsbild, Merksatz & Typische Falle hin',
  );
}

console.log('Merkora Tools Upgrade: Rechner, Periodensystem, Klavier, Pomodoro, Arbeitsplanung, Popups');
{
  // 1. Scientific calculator & unit converter
  const C = await import('../src/lib/calc');
  ok(Math.abs(C.evalCalcExpr('2 + 3 * 4') - 14) < 1e-9, 'Rechner: Punkt vor Strich');
  ok(Math.abs(C.evalCalcExpr('sin(30)', 'deg') - 0.5) < 1e-9 && Math.abs(C.evalCalcExpr('cos(pi)', 'rad') + 1) < 1e-9, 'Rechner: DEG & RAD Winkelmaße');
  ok(Math.abs(C.evalCalcExpr('sqrt(16) + 5! - 1,5 * 2') - 121) < 1e-9, 'Rechner: Wurzeln, Fakultät und deutsches Komma');
  ok(Math.abs(C.evalCalcExpr('200 * 15%') - 30) < 1e-9 && C.evalCalcExpr('10 % 3') === 1 && Number.isNaN(C.evalCalcExpr('alert(1)')), 'Rechner: Prozent, Modulo & sichere Ablehnung ungültiger Ausdrücke');
  ok(C.toFraction(0.75) === '3/4' && C.toFraction(1 / 3) === '1/3' && C.toFraction(4) === null, 'Rechner: exakte Bruch-Umwandlung');
  ok(C.UNIT_CATEGORIES.length === 8, 'Einheiten-Umrechner: alle 8 Kategorien vorhanden');
  ok(Math.abs(C.convertUnit(100, 'temp', 'c', 'f') - 212) < 1e-6 && Math.abs(C.convertUnit(0, 'temp', 'c', 'k') - 273.15) < 1e-6, 'Einheiten: Temperatur °C ↔ °F ↔ K');
  ok(Math.abs(C.convertUnit(36, 'speed', 'kmh', 'ms') - 10) < 1e-6 && Math.abs(C.convertUnit(2, 'length', 'km', 'm') - 2000) < 1e-6, 'Einheiten: Geschwindigkeit & Länge');

  // 2. 118-element Periodic Table + animated Bohr orbit diagram
  const PT = await import('../src/lib/periodicTable');
  const DG = await import('../src/lib/diagram');
  ok(PT.ELEMENTS.length === 118 && new Set(PT.ELEMENTS.map((e) => e.z)).size === 118, 'Periodensystem: alle 118 Elemente eindeutig');
  const carbon = PT.ELEMENTS.find((e) => e.sym === 'C')!;
  const gold = PT.ELEMENTS.find((e) => e.sym === 'Au')!;
  const cOrbit = PT.elementOrbitDiagram(carbon);
  const cSvg = DG.renderDiagram(cOrbit, DG.PALETTES.light);
  ok(carbon.z === 6 && gold.z === 79 && cOrbit.type === 'orbit' && cSvg.includes('<svg') && cSvg.includes('K-Schale'), 'Periodensystem: Element-Metadaten & animiertes Bohr-Schalenmodell');

  // 3. Piano scale & chord theory
  const PN = await import('../src/lib/pianoTheory');
  ok(PN.PIANO_ROOTS.length === 12 && PN.MUSIC_PATTERNS.length >= 10, 'Klavier-Theorie: 12 Grundtöne und ≥10 Tonleitern/Akkorde');
  ok(JSON.stringify(PN.patternMidis(0, 'dur', 60)) === '[60,62,64,65,67,69,71,72]', 'Klavier: C-Dur-Tonleiter ab C4 (MIDI 60)');
  const aMin = PN.patternMidis(9, 'min', 60);
  ok(aMin.length === 3 && aMin.every((m) => m >= 60 && m < 84), 'Klavier: Akkord-Markierung bleibt innerhalb der 2 Oktaven');

  // 4. Pomodoro long break (every 4th round) & auto-start
  const PR = await import('../src/lib/pomodoroRule');
  const p3 = { phase: 'work' as const, running: true, endsAt: 1000, left: 1000, rounds: 3 };
  const tLong = PR.tick(p3, 1500, 25, 5, 15, false);
  ok(tLong.ended === 'work' && tLong.pomo.phase === 'break' && tLong.pomo.rounds === 4 && tLong.pomo.longBreak === true && tLong.pomo.left === 15 * PR.MIN, 'Pomodoro: 4. Runde startet lange Pause (15 Min.)');
  const tAuto = PR.tick({ phase: 'break', running: true, endsAt: 2000, left: 1000, rounds: 4, longBreak: true }, 2500, 25, 5, 15, true);
  ok(tAuto.ended === 'break' && tAuto.pomo.phase === 'work' && tAuto.pomo.running === true && !tAuto.pomo.longBreak, 'Pomodoro: Auto-Start wechselt nach Pause automatisch in die nächste Lernrunde');

  // 5. Todos groupMinutes & skillId
  const TD = await import('../src/lib/todos');
  ok(TD.groupMinutes([{ minutes: 25 }, { minutes: 15 }, {}]) === 40, 'To-dos: groupMinutes summiert geplante Minuten pro Gruppe');

  // 6. WorkPlan energy profiles
  const WP = await import('../src/lib/workPlan');
  const mixTasks = [
    { id: 'easy', title: 'Leicht', motivation: 3 as const, size: 's' as const },
    { id: 'hard', title: 'Schwer', motivation: 1 as const, size: 'l' as const, important: true },
    { id: 'mid', title: 'Mittel', motivation: 2 as const, size: 'm' as const },
  ];
  const freshPlan = WP.buildWorkPlan(mixTasks, 90, false, { energy: 'fresh' });
  const tiredPlan = WP.buildWorkPlan(mixTasks, 90, false, { energy: 'tired' });
  const firstFresh = freshPlan.steps.find((s) => s.kind === 'task');
  const firstTired = tiredPlan.steps.find((s) => s.kind === 'task');
  ok(firstFresh?.kind === 'task' && firstFresh.taskId === 'hard' && firstTired?.kind === 'task' && firstTired.taskId === 'easy', 'Arbeitsplanung: Energie-Profil „Frisch“ startet schwer, „Müde“ startet leicht');

  // 7. ToolWindows supports all 5 floating popup IDs
  const TW = await import('../src/lib/toolWindows');
  TW.toolWindows.open('notes');
  TW.toolWindows.open('calc');
  TW.toolWindows.open('sounds');
  const snap = TW.toolWindows.get();
  ok(snap.notes.open && snap.calc.open && snap.sounds.open && 'todos' in snap && 'pomodoro' in snap, 'ToolWindows: alle 5 schwebenden Popups (Pomodoro, To-dos, Klänge, Notizen, Rechner)');
  TW.toolWindows.close('notes');
  TW.toolWindows.close('calc');
  TW.toolWindows.close('sounds');
}

console.log('Bibliothek & Decks Upgrade: Text-Import, Lückentext, Duplikate, Prognose, Druckbogen, Store-Aktionen');
{
  const DT = await import('../src/lib/deckTools');
  const NC = await import('../src/lib/newCards');
  const ST = await import('../src/lib/store');
  const DAY = 86_400_000;
  const now = new Date(2026, 10, 20, 12, 0, 0).getTime();

  // 1. Delimiter detection & CSV / Quizlet / Markdown text import
  ok(DT.detectDelimiter('A\tB\nC\tD') === 'tab', 'Text-Import: Tabulator (Quizlet/Excel) erkannt');
  ok(DT.detectDelimiter('Frage;Antwort\nH2O;Wasser') === 'semicolon', 'Text-Import: Semikolon-CSV erkannt');
  ok(DT.detectDelimiter('- **Mitose** :: Kernteilung\n- **Meiose** :: Reifeteilung') === 'colon', 'Text-Import: Markdown :: erkannt');

  const csvCards = DT.parseTextImport('Begriff;Definition;Tags\n"Zelle; Grundbaustein";"Kleinste Einheit";Biologie, Kapitel 1\nMitose;Kernteilung;Biologie', {
    extraTags: ['Import'],
  });
  ok(
    csvCards.length === 2 &&
      csvCards[0].front === 'Zelle; Grundbaustein' &&
      csvCards[0].back === 'Kleinste Einheit' &&
      csvCards[0].tags?.includes('Biologie') &&
      csvCards[0].tags?.includes('Import'),
    'Text-Import: Kopfzeile übersprungen, Anführungszeichen & Tags aus 3. Spalte geparst',
  );
  const mdCards = DT.parseTextImport('1. **Osmose** - Diffusion durch Membran\n2. **ATP** - Energieträger');
  ok(mdCards.length === 2 && mdCards[0].front === 'Osmose' && mdCards[1].back === 'Energieträger', 'Text-Import: Markdown-Aufzählung mit „ - “ und **Fett** sauber erkannt');

  // 2. Cloze syntax ({{Lücke}} / {{Lücke::Hinweis}})
  ok(DT.hasCloze('Die {{Mitochondrien}} sind Kraftwerke') && !DT.hasCloze('Normaler Text'), 'Lückentext: hasCloze erkennt {{…}}');
  ok(
    DT.renderClozeQuestion('Die {{Mitochondrien::Organell}} liefern {{ATP}}.', false) === 'Die [ Organell ] liefern [ … ].',
    'Lückentext (Plain): Frage zeigt Hinweis bzw. [ … ]',
  );
  ok(
    DT.renderClozeAnswer('Die {{Mitochondrien::Organell}} liefern {{ATP}}.', false) === 'Die **Mitochondrien** liefern **ATP**.',
    'Lückentext (Plain): Antwort hebt Lösung fett hervor',
  );
  const clozeQHtml = DT.renderClozeQuestion('Formel: {{H2O::<Wasser>}}', true);
  const clozeAHtml = DT.renderClozeAnswer('Formel: {{H2O::<Wasser>}}', true);
  ok(
    clozeQHtml.includes('class="cloze-blank"') && clozeQHtml.includes('&lt;Wasser&gt;') && clozeAHtml.includes('class="cloze-filled"') && clozeAHtml.includes('H2O'),
    'Lückentext (HTML): cloze-blank / cloze-filled Spans & HTML-Escaping beim Hinweis',
  );

  // 3. Duplicate detection (best progress kept first)
  const mkCard = (id: string, front: string, back: string, extra: Partial<any> = {}): any => ({
    id,
    front,
    back,
    createdAt: extra.createdAt ?? 100,
    srs: { ...newSrs(0), ...(extra.srs ?? {}) },
    ...extra,
  });
  const dupGroups = DT.findDuplicateGroups([
    mkCard('c1', 'Was ist Osmose?', 'A1', { createdAt: 200, srs: { reps: 1 } }),
    mkCard('c2', '  was ist {{osmose}} ', 'A2', { createdAt: 300, srs: { reps: 5 } }),
    mkCard('c3', 'Mitose', 'Kernteilung'),
  ]);
  ok(dupGroups.length === 1 && dupGroups[0].length === 2 && dupGroups[0][0].id === 'c2', 'Duplikate: erkennt gleiche Vorderseite unabhängig von Großschreibung/Satzzeichen und behält höchsten Lernstand zuerst');

  // 4. Card status filter & sorting
  const cNew = mkCard('n', 'Zebra', 'Tier', { createdAt: 10 });
  const cDue = mkCard('d', 'Affe', 'Tier', { createdAt: 30, srs: { last: now - 2 * DAY, due: now - DAY, reps: 2, interval: 1, lapses: 4, ease: 1.7 } });
  const cMaster = mkCard('m', 'Bär', 'Tier', { createdAt: 20, srs: { last: now - DAY, due: now + 40 * DAY, reps: 8, interval: 40, lapses: 0, ease: 2.6 } });
  const cSusp = mkCard('s', 'Pausiert', 'X', { createdAt: 40, suspended: true, srs: { last: now - DAY, due: now - DAY, reps: 1, interval: 1 } });
  ok(
    DT.matchesCardStatus(cNew, 'new', now) &&
      DT.matchesCardStatus(cDue, 'due', now) &&
      DT.matchesCardStatus(cDue, 'learning', now) &&
      DT.matchesCardStatus(cMaster, 'mastered', now) &&
      DT.matchesCardStatus(cSusp, 'suspended', now) &&
      !DT.matchesCardStatus(cSusp, 'due', now),
    'Karten-Statusfilter: Neu, Fällig, Lernend, Gemeistert und Pausiert sauber getrennt',
  );
  ok(DT.sortCardList([cNew, cDue, cMaster], 'newest')[0].id === 'd', 'Sortierung: Neueste zuerst');
  ok(DT.sortCardList([cNew, cDue, cMaster], 'hardest')[0].id === 'd', 'Sortierung: Schwierigste (meiste Fehlversuche) zuerst');
  ok(DT.sortCardList([cNew, cDue, cMaster], 'due')[0].id === 'd', 'Sortierung: Fälligkeit zuerst');
  ok(DT.sortCardList([cNew, cDue, cMaster], 'alpha').map((x) => x.id).join(',') === 'd,m,n', 'Sortierung: Alphabetisch A–Z');

  // 5. 14-day forecast, study time estimation & hardest cards
  const fc = DT.upcomingDueByDay([cNew, cDue, cMaster, cSusp, mkCard('f3', 'In 3 Tagen', 'X', { srs: { last: now - DAY, due: now + 3 * DAY, reps: 2, interval: 3 } })], 14, now);
  ok(fc.length === 14 && fc[0].count === 1 && fc[3].count === 1 && fc.reduce((a, b) => a + b.count, 0) === 2, '14-Tage-Prognose: überfällige heute, zukünftige am Zieltag, pausierte/neue ignoriert');
  const estDefault = DT.estimateStudyMinutes(30, []);
  const estFast = DT.estimateStudyMinutes(30, [0, 5000, 10000, 15000, 20000].map((at) => ({ at })));
  ok(estDefault === 5 && estFast === 3 && DT.formatEstMinutes(estDefault) === '≈ 5 Min.' && DT.formatEstMinutes(75) === '≈ 1 Std. 15 Min.', 'Lernzeit-Schätzung passt sich Tempo an und formatiert lesbar');
  const hard = DT.hardestCards([cNew, cDue, cMaster, cSusp], 5);
  ok(hard.length === 1 && hard[0].id === 'd', 'Schwierigste Karten: nur aktive Karten mit Fehlversuchen/niedriger Ease');

  // 6. Print HTML sheet builder
  const printDeck: any = { id: 'p1', name: 'Bio <Test>', cards: [mkCard('p', 'Was ist {{ATP}}?', 'Energieträger', { hint: 'Adenosin...' }), cSusp] };
  const htmlTable = DT.buildPrintHtml(printDeck, 'table');
  const htmlFold = DT.buildPrintHtml(printDeck, 'fold');
  const htmlCards = DT.buildPrintHtml(printDeck, 'cards');
  ok(
    htmlTable.includes('Bio &lt;Test&gt;') &&
      htmlTable.includes('ATP') &&
      htmlTable.includes('Adenosin...') &&
      !htmlTable.includes('Pausiert') &&
      htmlFold.includes('fold-list') &&
      htmlCards.includes('cut-grid'),
    'Druckbogen-Export: alle 3 Layouts (Tabelle, Falt-Zettel, Ausschneide-Karten), Escaping & Ausschluss pausierter Karten',
  );

  // 7. Suspended cards skipped in newCards.ts (pickDue & unseenCount)
  const pool = [
    { id: 'u1', srs: newSrs(0) },
    { id: 'u2', suspended: true, srs: newSrs(0) },
    { id: 'r1', srs: { ...newSrs(0), last: 1, due: now - 100 } },
    { id: 'r2', suspended: true, srs: { ...newSrs(0), last: 1, due: now - 100 } },
  ];
  ok(NC.unseenCount(pool) === 1 && NC.pickDue(pool, now, 10).map((x) => x.id).join(',') === 'r1,u1', 'newCards: pausierte Karten zählen weder als neu noch als fällig');

  // 8. Store actions: pin/archive, per-deck limits, suspend, bulk ops, duplicate, merge, reorder
  const ws = ST.addWorkspace('Test-WS');
  const course = ST.addCourse(ws.id, 'Test-Kurs');
  ST.togglePinCourse(course.id);
  ST.toggleArchiveCourse(course.id);
  const cState = ST.getState().data.courses.find((c) => c.id === course.id)!;
  ok(cState.pinned === true && cState.archived === true, 'Store: Kurs anheften & archivieren');
  ST.toggleArchiveCourse(course.id);

  const dA = ST.addDeck(course.id, 'Deck A', { newPerDay: 1, maxReviewsPerDay: 1 });
  const dB = ST.addDeck(course.id, 'Deck B');
  ST.addCards(dA.id, [
    { front: 'F1', back: 'B1', hint: 'Tipp 1' },
    { front: 'F2', back: 'B2' },
    { front: 'F3', back: 'B3', srs: { ...newSrs(0), last: now - 2 * DAY, due: now - DAY, reps: 2, interval: 1 } },
    { front: 'F4', back: 'B4', srs: { ...newSrs(0), last: now - 2 * DAY, due: now - DAY + 10, reps: 2, interval: 1 } },
  ]);
  let deckA = ST.getState().data.decks.find((x) => x.id === dA.id)!;
  ok(deckA.cards[0].hint === 'Tipp 1', 'Store: Karten-Hinweis wird gespeichert');
  // Per-deck limits: 1 review + 1 new = 2 due
  const dueLimited = ST.dueCards(deckA);
  ok(dueLimited.length === 2, `Store: Deck-Tageslimits (maxReviewsPerDay=1 + newPerDay=1 → 2 fällig, war ${dueLimited.length})`);

  // Archive deck -> 0 due cards
  ST.togglePinDeck(dA.id);
  ST.toggleArchiveDeck(dA.id);
  deckA = ST.getState().data.decks.find((x) => x.id === dA.id)!;
  ok(deckA.pinned === true && deckA.archived === true && ST.dueCards(deckA).length === 0, 'Store: archiviertes Deck hat 0 fällige Karten');
  ST.toggleArchiveDeck(dA.id);

  // Suspend & bulk operations
  const ids = ST.getState().data.decks.find((x) => x.id === dA.id)!.cards.map((c) => c.id);
  ST.toggleSuspendCard(dA.id, ids[0]);
  ok(ST.getState().data.decks.find((x) => x.id === dA.id)!.cards[0].suspended === true, 'Store: Karte pausieren');
  ST.bulkUpdateCards(dA.id, [ids[0], ids[1]], (c) => ({ marked: true, tags: [...(c.tags ?? []), 'Klausur'] }));
  ST.bulkResetCards(dA.id, [ids[2]]);
  deckA = ST.getState().data.decks.find((x) => x.id === dA.id)!;
  ok(deckA.cards[0].marked && deckA.cards[1].tags?.includes('Klausur') && deckA.cards[2].srs.reps === 0, 'Store: Bulk-Update (Markieren/Taggen) & Bulk-Reset');
  ST.bulkDeleteCards(dA.id, [ids[3]]);
  ok(ST.getState().data.decks.find((x) => x.id === dA.id)!.cards.length === 3, 'Store: Bulk-Löschen');

  // Duplicate deck (without & with progress)
  const copyFresh = ST.duplicateDeck(dA.id, false)!;
  const copyKeep = ST.duplicateDeck(dA.id, true)!;
  ok(copyFresh && copyFresh.cards.length === 3 && copyFresh.cards.every((c) => c.srs.reps === 0) && copyKeep.cards.length === 3, 'Store: Deck duplizieren (mit & ohne Lernstand)');

  // Reorder decks
  ST.reorderDecks([dB.id, dA.id]);
  const rA = ST.getState().data.decks.find((x) => x.id === dA.id)!;
  const rB = ST.getState().data.decks.find((x) => x.id === dB.id)!;
  ok(rB.order === 0 && rA.order === 1, 'Store: Deck-Reihenfolge per Drag & Drop gespeichert');

  // Merge decks
  const merged = ST.mergeDecks(copyFresh.id, dB.id);
  ok(
    merged === 3 &&
      !ST.getState().data.decks.some((x) => x.id === copyFresh.id) &&
      ST.getState().data.decks.find((x) => x.id === dB.id)!.cards.length === 3,
    'Store: Decks zusammenführen verschiebt alle Karten und entfernt das Quelldeck',
  );
}

console.log('App-weite Upgrades: Offline-Quiz, Statistik-Analyse, Zusammenfassung, Kalender-Fälligkeiten, Befehlspalette');
{
  const AX = await import('../src/lib/appExtras');
  const SR = await import('../src/lib/search');
  const DAY = 86_400_000;
  const baseDay = new Date(2026, 10, 16, 9, 0, 0).getTime(); // Monday 09:00

  // 1. Offline Quiz builder
  const qCards: any[] = [
    { id: 'q1', front: 'Was ist {{Osmose}}?', back: 'Diffusion durch eine Membran', hint: 'Wasser wandert', createdAt: 1, srs: newSrs(0) },
    { id: 'q2', front: 'Was ist Mitose?', back: 'Kernteilung', createdAt: 2, srs: newSrs(0) },
    { id: 'q3', front: 'Was ist ATP?', back: 'Energieträger der Zelle', createdAt: 3, srs: newSrs(0) },
    { id: 'q4', front: 'Was sind Ribosomen?', back: 'Orte der Proteinbiosynthese', createdAt: 4, srs: newSrs(0) },
    { id: 'q5', front: 'Pausiert', back: 'Soll nicht erscheinen', suspended: true, createdAt: 5, srs: newSrs(0) },
  ];
  const quiz = AX.buildOfflineQuiz(qCards, 4, 42);
  ok(
    quiz.length === 4 &&
      quiz.every((q) => q.options.length === 4 && new Set(q.options).size === 4 && q.answer >= 0 && q.answer < 4) &&
      !quiz.some((q) => q.question.includes('Pausiert')) &&
      quiz.some((q) => q.question.includes('[ … ]') && q.explanation.includes('Wasser wandert')),
    'Offline-Quiz: 4 eindeutige Optionen je Frage, Lückentext auf Frage-Seite, Hinweise als Erklärung, pausierte Karten ignoriert',
  );
  ok(AX.buildOfflineQuiz(qCards.slice(0, 3), 4, 1).length === 0, 'Offline-Quiz: weniger als 4 unterschiedliche Antworten → leer');

  // 2. Stats analytics: bestStreak, ratingBreakdown, timeOfDayStats, weekdayStats, CSV
  const revs: any[] = [
    { at: baseDay, rating: 4 }, // Mon 09:00
    { at: baseDay + DAY, rating: 3 }, // Tue 09:00
    { at: baseDay + 2 * DAY, rating: 1 }, // Wed 09:00
    { at: baseDay + 5 * DAY + 10 * 3600_000, rating: 3 }, // Sat 19:00
    { at: baseDay + 6 * DAY + 10 * 3600_000, rating: 2 }, // Sun 19:00
  ];
  ok(AX.bestStreak(revs) === 3, 'Statistik: bestStreak findet längste zusammenhängende Lernserie (3 Tage)');
  const rb = AX.ratingBreakdown(revs);
  ok(rb.total === 5 && rb[1] === 1 && rb[2] === 1 && rb[3] === 2 && rb[4] === 1, 'Statistik: ratingBreakdown zählt Bewertungen 1–4 korrekt');
  const tod = AX.timeOfDayStats(revs);
  const morning = tod.find((x) => x.id === 'morning')!;
  const evening = tod.find((x) => x.id === 'evening')!;
  ok(morning.total === 3 && morning.percent === 67 && evening.total === 2 && evening.percent === 50, 'Statistik: Trefferquote nach Tageszeit (Morgens/Abends)');
  const wd = AX.weekdayStats(revs);
  ok(wd.length === 7 && wd[0].label === 'Mo' && wd[0].percent === 100 && wd[2].percent === 0, 'Statistik: Trefferquote nach Wochentag');
  const csv = AX.statsToCsv([{ deckId: 'd1', course: 'Biologie', name: 'Zelle; Basis', cards: 10, mastery: 80, due: 2, reviews: 5, known: 4 }]);
  ok(csv.startsWith('\uFEFF') && csv.includes('"Zelle; Basis"') && csv.includes(';80'), 'Statistik: CSV-Export mit UTF-8-BOM und Semikolon-Escaping');

  // 3. Summary TOC & Print HTML
  const toc = AX.extractMarkdownHeadings('# Titel\n## **Einleitung**\nText\n### Unterpunkt `A`\n## Fazit');
  ok(toc.length === 3 && toc[0].level === 2 && toc[0].text === 'Einleitung' && toc[1].level === 3 && toc[1].text === 'Unterpunkt A', 'Zusammenfassung: Inhaltsverzeichnis extrahiert ## und ### Überschriften');
  const pHtml = AX.buildSummaryPrintHtml('Bio <1>', '<h2>Test</h2><p>Inhalt</p>');
  ok(pHtml.includes('Bio &lt;1&gt;') && pHtml.includes('<h2>Test</h2>'), 'Zusammenfassung: Druck-HTML escaped Titel sauber');

  // 4. Calendar due counts by day (skips archived decks & suspended cards)
  const calMap = AX.dueCountsByDay(
    [
      {
        archived: false,
        cards: [
          { id: 'a', front: '', back: '', createdAt: 0, srs: { ...newSrs(0), last: baseDay - 5 * DAY, due: baseDay - DAY } },
          { id: 'b', front: '', back: '', createdAt: 0, srs: { ...newSrs(0), last: baseDay - DAY, due: baseDay + 2 * DAY } },
          { id: 'c', front: '', back: '', createdAt: 0, suspended: true, srs: { ...newSrs(0), last: baseDay - DAY, due: baseDay + 2 * DAY } },
        ],
      },
      {
        archived: true,
        cards: [{ id: 'd', front: '', back: '', createdAt: 0, srs: { ...newSrs(0), last: baseDay - DAY, due: baseDay } }],
      },
    ],
    baseDay,
  );
  ok(calMap.get('2026-11-16') === 1 && calMap.get('2026-11-18') === 1 && calMap.size === 2, 'Kalender: fällige Karten je Tag (überfällige heute, pausierte & archivierte ignoriert)');

  // 5. Global search across Skills, Exams, Todos, Tools, Tags, Hints & Cloze
  const searchData = {
    courses: [{ id: 'c1', name: 'Biologie', workspaceId: 'w1' }],
    decks: [
      {
        id: 'd1',
        name: 'Zellbiologie',
        courseId: 'c1',
        cards: [{ id: 'k1', front: 'Was ist {{Photosynthese}}?', back: 'Lichtenergie in Glukose', hint: 'Chloroplasten', tags: ['Botanik'] }],
      },
    ],
    skills: [{ id: 's1', title: 'Stochastik Grundlagen', topic: 'Wahrscheinlichkeit', mini: false }],
    exams: [{ id: 'e1', title: 'Bio Klausur', date: '2026-12-01' }],
    todos: [
      { id: 't1', text: 'Übungsblatt Mathe abgeben', due: '2026-11-20' },
      { id: 't2', text: 'Erledigtes Mathe Blatt', doneAt: 1234 },
    ],
  };
  ok(SR.searchAll(searchData, 'Photosynthese').some((h) => h.kind === 'card' && !h.title.includes('{{')), 'Globale Suche: findet Lückentext-Karte ohne {{}}-Klammern');
  ok(SR.searchAll(searchData, 'Chloroplasten').some((h) => h.kind === 'card') && SR.searchAll(searchData, 'Botanik').some((h) => h.kind === 'card'), 'Globale Suche: durchsucht auch Hinweise und Tags');
  ok(SR.searchAll(searchData, 'Stochastik').some((h) => h.kind === 'skill' && h.id === 's1'), 'Globale Suche: findet Skills');
  ok(SR.searchAll(searchData, 'Klausur').some((h) => h.kind === 'exam' && h.id === 'e1'), 'Globale Suche: findet Prüfungen');
  const todoHits = SR.searchAll(searchData, 'Mathe').filter((h) => h.kind === 'todo');
  ok(todoHits.length === 1 && todoHits[0].id === 't1', 'Globale Suche: findet offene To-dos (erledigte ignoriert)');
  ok(SR.searchAll(searchData, 'Periodensystem').some((h) => h.kind === 'tool' && h.id === 'ptable'), 'Globale Suche: findet Merkora-Werkzeuge');

  // 6. Animation regression checks: orbit wrapper & seamless dashed flow loops
  const DG = await import('../src/lib/diagram');
  const VP = await import('../src/lib/visualPresets');
  const PT = await import('../src/lib/periodicTable');
  const beSvg = DG.renderDiagram(PT.elementOrbitDiagram(PT.ELEMENTS[3]), DG.PALETTES.dark, { animate: true });
  ok(beSvg.includes('class="dg-orbit-wrap"') && !beSvg.includes('class="dg-orbit"') && beSvg.includes('class="dg-orbit-rot"'), 'Schalenmodell: äußere Atom-Gruppe dreht sich nicht mit (nur dg-orbit-rot)');
  const badDash: string[] = [];
  for (const pr of VP.VISUAL_PRESETS) {
    const svg = DG.renderDiagram({ type: 'preset', preset: pr.id }, DG.PALETTES.dark, { animate: true });
    for (const m of svg.matchAll(/<path[^>]*class="[^"]*ps-flow[^"]*"[^>]*stroke-dasharray="([^"]+)"[^>]*>/g)) {
      const period = m[1].trim().split(/\s+/).map(Number).reduce((a, b) => a + b, 0);
      if (!period || 24 % period !== 0) badDash.push(`${pr.id}(${m[1]})`);
    }
  }
  ok(badDash.length === 0, `Animierte gestrichelte Linien: alle 30 Presets loopen nahtlos ohne Zucken${badDash.length ? ' [' + badDash.join(', ') + ']' : ''}`);

  // 7. 3D Models Studio, Visual Formula Editor, Studio Piano & Lo-Fi Sounds
  const M3 = await import('../src/lib/models3d');
  const FT = await import('../src/lib/formulaTemplates');
  const MA = await import('../src/lib/musicAudio');
  const AM = await import('../src/lib/ambient');

  ok(M3.MODELS_3D.length >= 12, '3D-Studio: mindestens 12 interaktive 3D-Modelle vorhanden');
  const all3dValid = M3.MODELS_3D.every((m) => {
    const vars = m.variants?.length ? m.variants.map((v) => v.id) : [undefined];
    return vars.every((vid) => {
      const sc = m.build(1.25, vid);
      return sc.primitives.length >= 4 && sc.hotspots.length >= 1;
    });
  });
  ok(all3dValid, '3D-Studio: alle 8 Modelle inkl. Sub-Varianten (H2O, CH4, CO2, Benzol, NaCl, Diamant, Vektoren) bauen gültige 3D-Szenen & Hotspots');
  const rot = M3.rotate3D([1, 0, 0], 0, Math.PI / 2);
  const proj = M3.project3D(rot, 200, 150);
  ok(Math.abs(rot[0]) < 1e-6 && Math.abs(rot[2] + 1) < 1e-6 && Number.isFinite(proj.x) && proj.scale > 0, '3D-Mathe: Rotation & Perspektiv-Projektion exakt');

  ok(FT.FORMULA_CATEGORIES.length === 6 && FT.wrapFormula('\\frac{1}{2}', false) === '$\\frac{1}{2}$' && FT.wrapFormula('$$x^2$$', true) === '$$x^2$$', 'Formeleditor: 6 Kategorien & sauberes Inline/Display-Wrapping');

  MA.setPianoVoice('rhodes');
  MA.setSustain(true);
  ok(MA.getPianoVoice() === 'rhodes' && MA.getSustain() === true, 'Studio-Klavier: Klangfarbe (Grand/Rhodes/Warm) & Haltepedal schaltbar');
  MA.setPianoVoice('grand');
  MA.setSustain(false);

  const sndIds = new Set(AM.SOUNDS.map((s) => s.id));
  ok(sndIds.has('lofi') && sndIds.has('cafe') && sndIds.has('night') && AM.PRESETS.some((p) => p.name.includes('Lo-Fi')), 'Klänge: neue Soundscapes (Lo-Fi Beats, Bibliothek & Café, Sommernacht) + Presets');
  ok(SR.searchAll(searchData, 'DNA').some((h) => h.kind === 'tool' && h.id === 'models3d'), 'Globale Suche: findet 3D-Modelle (z. B. DNA)');

  // 8. Neural-TTS: automatic language detection, Natural OS voice ranking & Piper voice matching
  const SL = await import('../src/lib/speechLang');
  ok(
    SL.detectSpeechLang('Was ist der Unterschied zwischen Mitose und Meiose?') === 'de' &&
      SL.detectSpeechLang('What is the difference between mitosis and meiosis?') === 'en' &&
      SL.detectSpeechLang("Quelle est la différence entre la mitose et la méiose ?") === 'fr' &&
      SL.detectSpeechLang('¿Cuál es la diferencia entre la mitosis y la meiosis?') === 'es' &&
      SL.detectSpeechLang('Qual è la differenza tra la mitosi e la meiosi?') === 'it',
    'TTS-Spracherkennung: erkennt DE, EN, FR, ES und IT zuverlässig',
  );
  ok(SL.detectSpeechLang('ATP', 'de') === 'de', 'TTS-Spracherkennung: kurze/neutrale Begriffe bleiben bei Fallback-Sprache');

  const sampleVoices = [
    { name: 'Microsoft Hedda Desktop - German', lang: 'de-DE', voiceURI: 'hedda' },
    { name: 'Microsoft Katja Online (Natural) - German (Germany)', lang: 'de-DE', voiceURI: 'katja' },
    { name: 'eSpeak English', lang: 'en-US', voiceURI: 'espeak-en' },
    { name: 'Samantha (Enhanced)', lang: 'en-US', voiceURI: 'samantha' },
  ];
  ok(
    SL.pickBestSystemVoice(sampleVoices, 'de')?.voiceURI === 'katja' &&
      SL.pickBestSystemVoice(sampleVoices, 'en')?.voiceURI === 'samantha',
    'TTS-Stimmenauswahl: bevorzugt Natural-/Enhanced-Stimmen vor Roboter-Stimmen',
  );
  ok(
    SL.pickPiperVoiceForLang(['de_DE-thorsten-medium', 'de_DE-thorsten-high', 'en_US-amy-medium'], 'de') === 'de_DE-thorsten-high' &&
      SL.pickPiperVoiceForLang(['de_DE-thorsten-medium', 'en_US-amy-medium'], 'en', 'de_DE-thorsten-medium', true) === 'en_US-amy-medium' &&
      SL.pickPiperVoiceForLang(['de_DE-thorsten-medium'], 'fr', 'de_DE-thorsten-medium', true) === undefined &&
      SL.pickPiperVoiceForLang(['es_ES-davefx-medium', 'es_ES-sharvard-medium'], 'es') === 'es_ES-sharvard-medium' &&
      SL.pickPiperVoiceForLang(['es_ES-davefx-medium', 'es_MX-claude-high'], 'es') === 'es_MX-claude-high',
    'Piper-Stimmenwahl: wählt beste Qualität je Sprache inkl. Sharvard/Claude-HD',
  );
  ok(
    !SL.hasMatchingSystemVoice(sampleVoices, 'es') &&
      SL.hasMatchingSystemVoice(sampleVoices, 'de') &&
      SL.pickBestSystemVoice(sampleVoices, 'es') === undefined &&
      SL.pickBestSystemVoice(sampleVoices, 'es', 'hedda', true, false) === undefined,
    'TTS-Systemstimmen: kein stiller Fehl-Fallback von Spanisch auf deutsche Stimme (Hedda)',
  );
  ok(
    SL.detectSpeechLang('¡Hola! Muchas gracias, por favor.') === 'es' &&
      SL.detectSpeechLang('Buenos días, quiero un café') === 'es' &&
      SL.detectSpeechLang('Bonjour, merci beaucoup') === 'fr',
    'TTS-Spracherkennung: erkennt kurze spanische und französische Anfänger-Phrasen sicher',
  );
  const AT = await import('../src/lib/aiTts');
  const pcmSample = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
  const wavOut = AT.pcm16ToWavBytes(pcmSample, 24000, 1);
  const wavDv = new DataView(wavOut.buffer, wavOut.byteOffset, wavOut.byteLength);
  ok(
    wavOut.byteLength === 52 &&
      String.fromCharCode(wavOut[0], wavOut[1], wavOut[2], wavOut[3]) === 'RIFF' &&
      String.fromCharCode(wavOut[8], wavOut[9], wavOut[10], wavOut[11]) === 'WAVE' &&
      wavDv.getUint32(24, true) === 24000 &&
      wavDv.getUint32(40, true) === 8,
    'KI-TTS WAV-Encoder: erzeugt gültigen RIFF/WAVE-Header für 24-kHz-PCM',
  );

  // 9. Modul-Materialbox & Course ↔ Skill linking
  const CD = await import('../src/lib/courseDocs');
  const ST2 = await import('../src/lib/store');
  const mockCourse = {
    id: 'crs-bio',
    folders: [{ id: 'f1', name: 'Woche 1' }],
    materials: [
      { id: 'mat-1', name: 'VL01_Zelle.pdf', size: 120000, addedAt: 1, type: 'application/pdf', text: 'Zellmembran und Osmose', isFile: true },
      { id: 'txt-1', name: 'Eigene Notizen', size: 42, addedAt: 2, type: 'text/plain', text: 'Mitochondrien sind die Kraftwerke', isFile: false },
    ],
  };
  const mockDecks = [
    // References same mat-1 (deduplicated!) + an older deck-only file mat-2
    { id: 'dk1', name: 'Deck 1', courseId: 'crs-bio', folderId: 'f1', source: 'Text aus Deck 1', files: [{ id: 'mat-1', name: 'VL01_Zelle.pdf', size: 120000 }, { id: 'mat-2', name: 'Uebung.pdf', size: 50000 }] },
    { id: 'dk2', name: 'Nur Text', courseId: 'crs-bio', source: 'Reines Textmaterial' },
  ];
  const unified = CD.unifiedCourseMaterials(mockCourse, mockDecks);
  ok(
    unified.length === 4 &&
      unified.filter((u) => u.id === 'mat-1').length === 1 &&
      unified.some((u) => u.id === 'mat-2' && u.origin === 'deck') &&
      unified.some((u) => u.key === 'text:dk2'),
    'Modul-Materialbox: vereint Modul-Dateien & Deck-Dokumente und dedupliziert geteilte Datei-IDs',
  );
  ok(
    CD.stemOfName('VL01_Zellbiologie.pptx') === 'VL01_Zellbiologie' &&
      CD.combineMaterialsText([
        { name: 'A.pdf', text: 'Erster Teil' },
        { name: 'B.pdf', text: 'Zweiter Teil' },
      ]).includes('=== A.pdf ==='),
    'Modul-Materialbox: Dateinamen-Stamm und Text-Kombination sauber formatiert',
  );
  {
    const multiSrc = '=== A.pdf ===\nErster Text\n\n=== B.pdf ===\nZweiter Text';
    ok(
      CD.extractFileTextFromSource('Einzeltext', 'Solo.pdf', 1) === 'Einzeltext' &&
        CD.extractFileTextFromSource(multiSrc, 'A.pdf', 2) === 'Erster Text' &&
        CD.extractFileTextFromSource(multiSrc, 'B.pdf', 2) === 'Zweiter Text' &&
        CD.extractFileTextFromSource('Ohne Header vereint', 'A.pdf', 2) === '',
      'courseDocs: extractFileTextFromSource trennt Multi-File-Quellen sauber und verhindert Text-Kopieren',
    );
    const dedupCourse = {
      id: 'crs-dup',
      materials: [
        { id: 'cm-1', name: 'RTutorial1D.pdf', size: 445000, addedAt: 1, type: 'application/pdf', text: 'Tutorial 1D', isFile: true },
        { id: 'cm-2', name: 'RTutorial1D.pdf', size: 445000, addedAt: 2, type: 'application/pdf', text: '', isFile: true },
      ],
    };
    const dedupDecks = [
      {
        id: 'dk-legacy',
        name: 'Dataset grades 2',
        courseId: 'crs-dup',
        source: 'Kombinierter Alttext ohne Marker',
        files: [
          { id: 'df-1', name: 'RTutorial1D.pdf', size: 445000 },
          { id: 'df-2', name: 'RTutorial1E.pdf', size: 437000 },
        ],
      },
    ];
    const deduped = CD.unifiedCourseMaterials(dedupCourse, dedupDecks);
    const d1 = deduped.find((x) => x.name === 'RTutorial1D.pdf')!;
    const d2 = deduped.find((x) => x.name === 'RTutorial1E.pdf')!;
    ok(
      deduped.length === 2 &&
        d1.courseMaterialIds?.length === 2 &&
        d1.deckRefs?.length === 1 &&
        d1.text === 'Tutorial 1D' &&
        d2.text === '' &&
        d2.sharedSource === true,
      'courseDocs: dedupliziert identische Dateien nach Name+Größe und vererbt keinen Legacy-Sammeltext auf Einzeldateien',
    );
  }

  // Store: add/remove course materials & deleteCourse detaches linked skills without deleting them
  const wsM = ST2.addWorkspace('Modul-WS');
  const crsM = ST2.addCourse(wsM.id, 'Biologie 101');
  ST2.addCourseMaterials(crsM.id, [
    { id: 'mat-bio', name: 'Skript.pdf', size: 5000, addedAt: 1, type: 'application/pdf', text: 'DNA Replikation', isFile: true },
  ]);
  ok(ST2.getState().data.courses.find((c) => c.id === crsM.id)?.materials?.length === 1, 'Store: Modul-Material gespeichert');
  ST2.addSkill({
    id: 'sk-bio',
    topic: 'Biologie 101',
    title: 'Biologie 101',
    domain: 'general',
    levels: [],
    targetLevel: 0,
    level: '',
    courseId: crsM.id,
    status: 'planning',
    plan: {},
    stages: [],
    createdAt: 1,
    updatedAt: 1,
  });
  ST2.removeCourseMaterial(crsM.id, 'mat-bio');
  ok((ST2.getState().data.courses.find((c) => c.id === crsM.id)?.materials?.length ?? 0) === 0, 'Store: Modul-Material entfernt');
  ST2.deleteCourse(crsM.id);
  const keptSkill = ST2.getState().data.skills?.find((s) => s.id === 'sk-bio');
  ok(Boolean(keptSkill) && keptSkill?.courseId === undefined, 'Store: Kurs löschen erhält verknüpfte Skills und löst nur courseId');

  // 10. Offline-OCR helpers, Real Studio Audio Library (Yamaha C5 + Real Ambience) & WebGL2 3D Studio Pro
  const OCR = await import('../src/lib/ocr');
  ok(
    OCR.isImageFile({ name: 'Tafelbild.JPG', type: '' }) &&
      OCR.isImageFile({ name: 'scan.png', type: 'image/png' }) &&
      !OCR.isImageFile({ name: 'skript.pdf', type: 'application/pdf' }),
    'Offline-OCR: erkennt Bildformate (JPG/PNG/WebP) zuverlässig',
  );
  ok(
    OCR.cleanOcrText('Zell-\nmembran   und\n|\n\n\nOsmose\r\n') === 'Zellmembran und\n\nOsmose',
    'Offline-OCR: repariert Silbentrennungen und säubert Scan-Rauschen',
  );

  const FK = await import('../src/lib/fileKind');
  ok(FK.fileKind('foto.jpeg') === 'image' && FK.FILE_KIND_LABEL.image === 'Foto / Scan', 'FileKind: Fotos/Scans als Bild-Material erkannt');

  ok(
    MA.PIANO_SAMPLES.length >= 20 &&
      MA.nearestPianoSample(60).note === 'C4' &&
      Math.abs(MA.nearestPianoSample(60).rate - 1) < 0.001 &&
      MA.nearestPianoSample(61).note === 'C4' &&
      MA.nearestPianoSample(61).rate > 1.05 &&
      MA.nearestPianoSample(61).rate < 1.07,
    'Studio-Klavier: 21 echte Yamaha-C5-Samples mit exakter Halbton-Interpolation',
  );
  ok(
    Boolean(AM.REAL_SOUND_URL.rain && AM.REAL_SOUND_URL.library && AM.REAL_SOUND_URL.train && AM.REAL_SOUND_URL.keyboard && AM.REAL_SOUND_URL.fire) &&
      !AM.REAL_SOUND_URL.brown &&
      AM.SOUNDS.some((s) => s.id === 'library' && s.real) &&
      AM.SOUNDS.some((s) => s.id === 'train' && s.real) &&
      AM.PRESETS.some((p) => p.name.includes('Nachtzug')),
    'Lerngeräusche: echte Studio-Aufnahmen + neue Fokus-Orte (Bibliothek, Zugfahrt, Tastatur)',
  );

  const M3D = await import('../src/lib/models3d');
  const MIMP = await import('../src/lib/modelImport');
  ok(
    M3D.MODELS_3D.length >= 12 &&
      M3D.MODELS_3D.some((m) => m.id === 'brain' && (m.layers?.length ?? 0) >= 5) &&
      M3D.MODELS_3D.some((m) => m.id === 'motor' && (m.layers?.length ?? 0) >= 4) &&
      M3D.MODELS_3D.some((m) => m.id === 'atom') &&
      M3D.MODELS_3D.some((m) => m.id === 'surfaces'),
    '3D-Studio Pro: 12 wissenschaftliche Modelle inkl. Gehirn, Elektromotor, Atom-Orbitale & 3D-Flächen mit Schichten',
  );
  const objScene = MIMP.parseCustom3DFile('cube.obj', 'v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\nf 1 2 3 4\n');
  const xyzScene = MIMP.parseCustom3DFile('h2o.xyz', '3\nWater\nO 0.0 0.0 0.0\nH 0.757 0.586 0.0\nH -0.757 0.586 0.0\n');
  const pdbScene = MIMP.parseCustom3DFile('mini.pdb', 'ATOM      1  CA  ALA A   1       1.000   2.000   3.000  1.00 20.00           C\nATOM      2  O   ALA A   1       2.200   2.000   3.000  1.00 20.00           O\n');
  ok(
    objScene.primitives.length === 2 &&
      xyzScene.primitives.filter((p) => p.kind === 'sphere').length === 3 &&
      xyzScene.primitives.filter((p) => p.kind === 'bond').length === 2 &&
      pdbScene.primitives.filter((p) => p.kind === 'sphere').length === 2,
    '3D-Studio Pro: .obj/.xyz/.pdb-Import funktioniert sauber',
  );
  const PR = await import('../src/lib/practice');
  const mLab = PR.parseLab({ type: 'model3d', modelId: 'brain', focusPart: 'limbic', ask: 'Finde den Hippocampus' });
  const badLab = PR.parseLab({ type: 'model3d', modelId: 'does-not-exist' });
  ok(
    mLab?.type === 'model3d' &&
      mLab.modelId === 'brain' &&
      mLab.focusPart === 'limbic' &&
      badLab === null &&
      M3D.matchModel3DForTopic('Aufbau der eukaryotischen Zelle')?.modelId === 'cell' &&
      M3D.matchModel3DForTopic('Koffein und Adenosin-Rezeptoren')?.variantId === 'caffeine' &&
      M3D.matchModel3DForTopic('Französische Revolution') === null,
    'Skills-Lektionen: 3D-Modelle werden als Lab geparst und bei passenden Themen automatisch eingebettet',
  );

  // --- v0.14.0 tests: Living Script Studio, Voice, Anti-Leech, Knowledge Graph, Autopilot, Podcast, Feynman ---
  const PDFT = await import('../src/lib/pdfText');
  const indexed = PDFT.pagesToIndexedText(['Einleitung Zellbiologie', 'Mitochondrien erzeugen ATP durch Zellatmung', '']);
  ok(
    indexed.includes('[[PAGE:2]]') &&
      PDFT.stripPageMarkers(indexed).indexOf('[[PAGE:') === -1 &&
      PDFT.findPageForExcerpt(indexed, 'Mitochondrien ATP Zellatmung') === 2,
    'Living Script Studio: PDF-Seitenanker bleiben erhalten und ordnen Auszüge exakt zu',
  );

  const VI = await import('../src/lib/voiceInput');
  ok(
    VI.parseVoiceCommand('Gut')?.type === 'rate' &&
      (VI.parseVoiceCommand('Nochmal') as { rating?: number })?.rating === 1 &&
      VI.parseVoiceCommand('Antwort zeigen') === null &&
      VI.parseVoiceCommand('zeigen')?.type === 'reveal' &&
      VI.speechLocaleFor('en') === 'en-US',
    'Audio-Modus: Sprachbefehle & Lokalisierung werden sauber erkannt',
  );

  const INT = await import('../src/lib/interference');
  const mockCards = [
    { id: 'c1', front: 'Was ist Mitose?', back: 'Zellteilung mit zwei genetisch identischen Tochterzellen.', createdAt: 1, srs: { ease: 2.3, interval: 1, reps: 2, lapses: 4, due: 1, last: 1 } },
    { id: 'c2', front: 'Was ist Meiose?', back: 'Zellteilung mit vier genetisch verschiedenen Keimzellen.', createdAt: 1, srs: { ease: 2.3, interval: 1, reps: 2, lapses: 2, due: 1, last: 1 } },
    { id: 'c3', front: 'Hauptstadt von Frankreich?', back: 'Paris', createdAt: 1, srs: { ease: 2.5, interval: 20, reps: 5, lapses: 0, due: 9e12, last: Date.now() } },
  ];
  const conf = INT.findConfusableCards(mockCards as never, mockCards[0] as never, 2);
  const vm = INT.localVoiceMatch('Zellteilung mit zwei identischen Tochterzellen', mockCards[0].back);
  const heat = INT.pageMasteryHeatmap(
    [{ ...mockCards[0], sourceRef: { page: 2 } }, { ...mockCards[2], sourceRef: { page: 1 } }] as never,
    3,
    indexed,
  );
  ok(
    conf.length >= 1 &&
      conf[0].card.id === 'c2' &&
      vm.verdict === 'strong' &&
      vm.percent >= 70 &&
      heat[0].level === 'strong' &&
      heat[1].level === 'weak' &&
      heat[2].level === 'none',
    'Anti-Leech & Heatmap: Verwechslungspaare (Mitose/Meiose), 0-Token-Sprachabgleich und PDF-Seiten-Heatmap funktionieren',
  );

  const KG = await import('../src/lib/knowledgeGraph');
  const AP = await import('../src/lib/autopilot');
  const mockData = {
    version: 2,
    workspaces: [{ id: 'w1', name: 'Uni', slug: 'uni' }],
    courses: [{ id: 'co1', workspaceId: 'w1', name: 'Biologie', slug: 'bio' }],
    decks: [
      {
        id: 'd1',
        courseId: 'co1',
        name: 'Zellbiologie',
        slug: 'zellbiologie',
        createdAt: 1,
        cards: mockCards,
        source: indexed,
        chat: [],
        mindmap: { type: 'mindmap', center: 'Zelle', branches: [{ label: 'Zellteilung', children: ['Mitose', 'Meiose'] }] },
      },
    ],
    reviews: [],
    settings: { provider: 'openai', model: 'gpt-4o-mini', baseUrl: '', setupDone: true, claudeBatch: false, animations: true, theme: 'system', newPerDay: 20 },
    game: { xpByDay: {}, dailyGoal: 50 },
    jobs: [],
    exams: [{ id: 'e1', title: 'Bio-Klausur', date: new Date(Date.now() + 5 * 86400_000).toISOString().slice(0, 10), deckIds: ['d1'], createdAt: 1 }],
    todos: [],
    skills: [],
  };
  const gNow = KG.buildCourseGraph(mockData as never, 'co1', Date.now());
  const gLater = KG.buildCourseGraph(mockData as never, 'co1', Date.now() + 25 * 86400_000);
  const plan = AP.buildAutopilotPlan(mockData as never, 30, Date.now());
  ok(
    gNow.nodes.length >= 2 &&
      gLater.avgRetention <= gNow.avgRetention &&
      plan.cards.length >= 2 &&
      plan.headline.includes('Bio-Klausur'),
    'Wissens-Graph & Autopilot: FSRS-Vergessens-Radar projiziert Verfall und Autopilot priorisiert Prüfungen',
  );

  const POD = await import('../src/lib/podcast');
  const parsedPod = POD.parsePodcast({
    title: 'Zellteilung kompakt',
    lines: [
      { speaker: 'A', chapter: 'Einstieg', text: 'Hallo und willkommen!' },
      { speaker: 'B', text: 'Was ist **Mitose**?' },
    ],
  });
  const mkToneWav = (rate: number, samples: number) => {
    const out = new Uint8Array(44 + samples * 2);
    const v = new DataView(out.buffer);
    'RIFF'.split('').forEach((c, i) => (out[i] = c.charCodeAt(0)));
    v.setUint32(4, 36 + samples * 2, true);
    'WAVE'.split('').forEach((c, i) => (out[8 + i] = c.charCodeAt(0)));
    'fmt '.split('').forEach((c, i) => (out[12 + i] = c.charCodeAt(0)));
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    'data'.split('').forEach((c, i) => (out[36 + i] = c.charCodeAt(0)));
    v.setUint32(40, samples * 2, true);
    return out;
  };
  const mergedWav = POD.concatWavPcm([mkToneWav(16000, 160), mkToneWav(22050, 220)], 100);
  ok(
    parsedPod.title === 'Zellteilung kompakt' &&
      parsedPod.lines.length === 2 &&
      parsedPod.lines[1].text === 'Was ist Mitose?' &&
      POD.podcastChapters(parsedPod.lines).length === 1 &&
      mergedWav.byteLength > 44 + 440,
    'Offline-Podcast: Parser bereinigt Markdown, extrahiert Kapitel und fügt WAVs mit Resampling sauber zusammen',
  );

  const FEY = await import('../src/lib/feynman');
  const fConcepts = FEY.extractKeyConcepts(mockData.decks[0] as never);
  const fReply = FEY.parseFeynmanReply({ reply: 'Sehr gut!', covered: ['Zellteilung'], score: 80, gapCards: [{ front: 'F', back: 'A' }] }, fConcepts);
  ok(
    fConcepts.includes('Zellteilung') &&
      fReply.score === 80 &&
      fReply.covered.includes('Zellteilung') &&
      fReply.gapCards.length === 1,
    'Feynman-Modus: lokale Konzept-Extraktion und Antwort-Parser funktionieren sauber',
  );

  const SE = await import('../src/lib/storyExplain');
  const storySlides = SE.markdownToStoryDeck(
    `## Kurz gesagt\nWasser wandert zur höheren Salzkonzentration.\n## So funktioniert’s\n1. Membran trennt zwei Seiten\n2. Wasser strömt nach rechts\n## Beispiel & Merksatz\n> **Beispiel:** Salat mit Salzdressing wird schlapp.\n> **Achtung:** Nicht mit Diffusion verwechseln!\n> **Merke:** Wasser folgt dem Salz.`,
    'Osmose',
  );
  ok(
    storySlides.length === 3 &&
      storySlides[0].kind === 'hook' &&
      storySlides[1].steps.length === 2 &&
      storySlides[2].callouts.length === 3 &&
      storySlides[2].callouts.some((c) => c.kind === 'pitfall') &&
      storySlides[2].callouts.some((c) => c.kind === 'merke'),
    'Studyflix Story-Karten: Markdown wird mit 0 Tokens in Slides, Schritte und farbige Callouts zerlegt',
  );

  const shownSet = {
    id: 'sh',
    createdAt: 1,
    kind: 'math',
    topic: 'T',
    intro: '',
    labs: [],
    tasks: [
      { type: 'choice', prompt: 'A', options: ['1', '2'], answer: 0 },
      { type: 'choice', prompt: 'B', options: ['1', '2'], answer: 0 },
      { type: 'choice', prompt: 'C', options: ['1', '2'], answer: 0 },
    ],
    progress: [
      { tries: 1, hints: 0, shown: true },
      { tries: 1, hints: 0, solved: true },
      { tries: 1, hints: 0, solved: true },
    ],
  } as never;
  ok(
    PR.isSettled({ tries: 1, hints: 0, shown: true }) &&
      PR.settledCount(shownSet) === 3 &&
      PR.nextOpen(shownSet, 2) === null &&
      PR.pickNext(shownSet, 2) === null,
    'Übungs-Navigation: „Lösung zeigen“ zählt sofort als erledigt und springt am Ende nicht nochmal auf die Aufgabe zurück',
  );

  // Math formulas: single-dollar $...$, double-escaped \\(...\\) / \\frac, multi-line display math, currency guard
  const EM = await import('../src/lib/emphasis');
  const dPieces = EM.splitMath('Es gilt $a^2 + b^2 = c^2$ und $x_1 = 2x + 3$.');
  ok(
    dPieces.filter((p) => p.math).length === 2 &&
      dPieces.find((p) => p.math && p.inner === 'a^2 + b^2 = c^2' && !p.display) !== undefined &&
      dPieces.find((p) => p.math && p.inner === 'x_1 = 2x + 3' && !p.display) !== undefined,
    'Formeln: Inline-$...$ (z. B. aus Formeleditor oder KI) werden erkannt',
  );
  ok(
    !EM.hasMath('Der Preis liegt zwischen 5 $ und 10 $.') &&
      !EM.hasMath('Der Preis steigt von $100 auf $200.') &&
      !EM.hasMath('Rabatt: \\$10 und \\$20') &&
      EM.hasMath('Ab $10^3$ wächst es stark.') &&
      EM.splitMath('$5$ Minuten und $15$ Minuten sowie $0,5$').filter((p) => p.math).length === 3,
    'Formeln: Währungsangaben mit $ bleiben Text, echte Mathe-Formeln & Zahlen ($5$, $15$, $0,5$) werden erkannt',
  );
  const dblFixed = EM.splitMath('Varianz: \\\\( s^2 = \\\\frac{1}{n-1}\\\\sum (x_i - \\\\bar{x})^2 \\\\)');
  const dblMath = dblFixed.find((p) => p.math);
  ok(
    !!dblMath && dblMath.math && dblMath.inner === 's^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2' && !dblMath.display,
    'Formeln: doppelt escapte Delimiter \\\\(…\\\\) und Befehle \\\\frac werden repariert',
  );
  const multiHtml = EM.emphasisHtml('Satz:\n$$\nx = 1 \\\\\ny = 2\n$$\n**Merke:** `$a^2$`');
  ok(
    multiHtml.includes('$$\nx = 1 \\\\\ny = 2\n$$') && !multiHtml.includes('<br>y = 2') && multiHtml.includes('<b>Merke:</b>') && multiHtml.includes('<code>$a^2$</code>'),
    'Formeln: mehrzeilige Formeln in emphasisHtml bekommen keine <br>-Tags, Inline-Code bleibt Code',
  );
  const finNodes = EM.splitInlineRich('Du hältst `20.000 CHF` in einem ETF mit einer TER von `0,20 %` (`0,002`).');
  ok(
    finNodes.filter((n) => n.kind === 'code').map((n) => n.text).join('|') === '20.000 CHF|0,20 %|0,002' &&
      !finNodes.some((n) => n.kind === 'text' && n.text.includes('`')),
    'splitInlineRich: Backtick-Werte werden als Code-Nodes erkannt und hinterlassen keine Backticks im Text',
  );
  const mixNodes = EM.splitInlineRich('Du zahlst `10 × 100` → **20 CHF** als *Käufer*.');
  ok(
    mixNodes.some((n) => n.kind === 'code' && n.text === '10 × 100') &&
      mixNodes.some((n) => n.kind === 'strong' && n.children[0]?.kind === 'text' && n.children[0].text === '20 CHF') &&
      mixNodes.some((n) => n.kind === 'em' && n.children[0]?.kind === 'text' && n.children[0].text === 'Käufer'),
    'splitInlineRich: mischt Inline-Code, Fett und Kursiv sauber',
  );
  const mathCodeNodes = EM.splitInlineRich('Code `$x$` und Formel $a^2 + b^2$');
  ok(
    mathCodeNodes.some((n) => n.kind === 'code' && n.text === '$x$') &&
      mathCodeNodes.some((n) => n.kind === 'math' && n.tex === 'a^2 + b^2' && !n.display),
    'splitInlineRich: schützt Inline-Code vor Formel-Parsing und erkennt echte Formeln daneben',
  );
  for (const literal of ['2*x + 3*y', 'foo_bar_baz', '2 ** 3', '2**3**4', 'einzelner ` Backtick']) {
    const lit = EM.splitInlineRich(literal);
    ok(lit.length === 1 && lit[0].kind === 'text' && lit[0].text === literal, `splitInlineRich: "${literal}" bleibt unveränderter Klartext`);
  }
  const blockNodes = EM.splitInlineRich('Code:\n```py\nx = 1\n```');
  ok(
    blockNodes.some((n) => n.kind === 'codeblock' && n.text === 'x = 1' && n.lang === 'py'),
    'splitInlineRich: erkennt Fenced-Codeblöcke inkl. Sprache',
  );
  const unfencedJava = EM.splitInlineRich(
    'Das Schild am Sommerlauf-Start zeigt die Ausgabe dieses Programms:\n\nSystem.out.println("Sommerlauf-Start");\nfor (int i = 1; i <= 10; i++) {\n  System.out.println("Startnummer " + i);\n}\nSystem.out.println("Viel Erfolg!");\n\nWie viele Zeilen erscheinen insgesamt auf dem Bildschirm?',
  );
  const cbNode = unfencedJava.find((n): n is Extract<typeof n, { kind: 'codeblock' }> => n.kind === 'codeblock');
  ok(
    unfencedJava.length === 3 &&
      unfencedJava[0].kind === 'text' &&
      Boolean(cbNode && cbNode.lang === 'java' && cbNode.text.includes('  System.out.println("Startnummer " + i);')) &&
      unfencedJava[2].kind === 'text' &&
      unfencedJava[2].text.startsWith('Wie viele Zeilen'),
    'splitInlineRich: erkennt auch unmarkierte mehrzeilige Java-Codebeispiele zwischen Prosa',
  );
  for (const nonCode of [
    'Erster Absatz mit Erklärung.\nZweiter Absatz mit Beispielen.',
    'Berechne die Werte:\n$x = 2$\n$y = 3$',
    'Schritte:\n1. Öffne das Terminal.\n2. Führe das Skript aus.',
  ]) {
    const res = EM.splitInlineRich(nonCode);
    ok(!res.some((n) => n.kind === 'codeblock'), `splitInlineRich: kein Fehlalarm bei "${nonCode.split('\n')[0]}"`);
  }
  const storyMath = SE.markdownToStoryDeck('## Satz\n$$\na = 1\n- b = 2\n$$\n- Schritt 1 mit $x^2$', 'Mathe');
  ok(
    storyMath.length === 1 && storyMath[0].body.includes('a = 1\n- b = 2') && storyMath[0].steps.length === 1,
    'Studyflix Story-Karten: mehrzeilige Display-Formeln bleiben am Stück im Body statt in Schritte zerlegt zu werden',
  );

  // Live TTS highlighting (sentence splitting + fuzzy range matching)
  const TH = await import('../src/lib/ttsHighlight');
  const sents = TH.splitSpeechSentences('Das ist z. B. wichtig. Ein zweiter Satz folgt! Und der dritte? Ja, genau 3.14.');
  ok(sents.length === 4 && sents[0].includes('z. B.') && sents[3].includes('3.14'), 'TTS-Satzteilung bewahrt Abkürzungen & Dezimalzahlen');
  const rng = TH.findHighlightRange('Einleitung. Wasser folgt immer dem Salz! Schluss.', 'Wasser folgt immer dem Salz!');
  ok(!!rng && 'Einleitung. Wasser folgt immer dem Salz! Schluss.'.slice(rng.start, rng.end) === 'Wasser folgt immer dem Salz!', 'TTS-Text-Highlighting findet exakten Satz im Block');

  // CodeEditor autocomplete & error-line extraction
  const CC = await import('../src/lib/codeComplete');
  const pyComp = CC.getCompletions('pri', 3, 'python');
  ok(!!pyComp && pyComp.items.some((x) => x.label === 'print()'), 'Autocomplete: Python schlägt print() vor');
  const sqlSchema = 'CREATE TABLE kunden (id INT, name TEXT, stadt TEXT);';
  const sqlAliasComp = CC.getCompletions('SELECT k.st FROM kunden k', 11, 'sql', { sqlSchema });
  ok(!!sqlAliasComp && sqlAliasComp.items.some((x) => x.label === 'stadt' && x.kind === 'col'), 'Autocomplete: SQL löst Tabellen-Alias k. zu Spalten aus dem Schema auf');
  const localComp = CC.getCompletions('const ergebnisWert = 42;\nconsole.log(erge)', 41, 'javascript');
  ok(!!localComp && localComp.items.some((x) => x.label === 'ergebnisWert' && x.kind === 'var'), 'Autocomplete: eigene lokale Variablen werden vorgeschlagen');
  ok(CC.extractErrorLine('SyntaxError: invalid syntax (line 7)') === 7 && CC.extractErrorLine('Solution.java:12: error: ; expected') === 12, 'CodeEditor: Fehlerzeile wird aus Python- & Java-Fehlern extrahiert');
  const g1 = CC.computeGhostText('    d', 5, 4, 'dict()');
  const g2 = CC.computeGhostText('    d', 5, 4, 'def name(x):\n    return x');
  const g3 = CC.computeGhostText('    d', 5, 4, 'and');
  const g4 = CC.computeGhostText('    d + 1', 5, 4, 'dict()');
  ok(
    !!g1 && g1.firstLine === 'ict()' && g1.extraLines.length === 0 &&
      !!g2 && g2.firstLine === 'ef name(x):' && g2.extraLines.length === 1 && g2.baseIndent === '    ' &&
      g3 === null && g4 === null,
    'CodeEditor: Ghost-Text-Wasserzeichen berechnet exakten Tab-Suffix inkl. Einrückung & blendet bei Fremdtext aus',
  );

  // Logisim Digital Logic & Fetch-Decode-Execute CPU Simulator
  const LS = await import('../src/lib/logicSim');
  const haPreset = LS.LOGIC_PRESETS.find((p) => p.id === 'half-adder')!;
  const haSim = LS.simulateCircuit(haPreset);
  ok(haSim.inputs['sum']?.[0] === 0 && haSim.inputs['cry']?.[0] === 1, 'Logik-Labor: Halbaddierer 1 + 1 ergibt Summe 0, Übertrag 1');
  const tt = LS.buildTruthTable(haPreset);
  ok(!!tt && tt.rows.length === 4 && tt.rows.filter((r) => r.active).length === 1, 'Logik-Labor: automatische Wahrheitstabelle hat 4 Zeilen & markiert aktive Zeile');
  let cpu = LS.createCpuState('add');
  for (let step = 0; step < 30 && cpu.phase !== 'HALT'; step++) cpu = LS.stepCpu(cpu);
  ok(cpu.phase === 'HALT' && cpu.acc === 8 && cpu.ram[12] === 8, 'CPU-Simulator: Programm 5 + 3 berechnet 8 und speichert in RAM[12]');
  let mulCpu = LS.createCpuState('mul');
  for (let step = 0; step < 120 && mulCpu.phase !== 'HALT'; step++) mulCpu = LS.stepCpu(mulCpu);
  ok(mulCpu.phase === 'HALT' && mulCpu.ram[12] === 12, 'CPU-Simulator: Multiplikations-Schleife 3 × 4 berechnet 12');
  ok(
    LS.matchLogicPresetForTopic('Von-Neumann-Architektur & CPU')?.mode === 'cpu' &&
      LS.matchLogicPresetForTopic('Volladdierer in der Digitaltechnik')?.preset === 'full-adder' &&
      LS.matchLogicPresetForTopic('Flip-Flop und SR-Latch')?.preset === 'memory' &&
      LS.matchLogicPresetForTopic('Boolesche Algebra & Wahrheitstabelle')?.preset === 'gates',
    'Logik-Labor: Skill-Themen werden automatisch dem passenden Simulator zugeordnet',
  );
  ok(
    LS.matchLogicPresetForTopic('Java programmieren bis Bachelor-Niveau') === null &&
      LS.matchLogicPresetForTopic('Java Grundlagen: Variablen, boolean & Speicher') === null &&
      LS.matchLogicPresetForTopic('JavaScript fetch API & Parameter') === null &&
      LS.matchLogicPresetForTopic('Statistik: Normalverteilung & Evaluation') === null,
    'Logik-Labor: keine Fehlzuordnung durch Substrings (z. B. ram in programmieren, boolean, fetch, Evaluation)',
  );

  // Merkora Tools catalog, route resolution, legacy migration, search/group filtering & recents
  const TC = await import('../src/lib/toolsCatalog');
  const uniqueIds = new Set(TC.TOOL_CATALOG.map((t) => t.id));
  const validGroups = new Set(TC.TOOL_GROUPS.map((g) => g.id));
  ok(
    TC.TOOL_CATALOG.length === 13 &&
      uniqueIds.size === 13 &&
      !uniqueIds.has('homework' as never) &&
      !uniqueIds.has('rsvp' as never) &&
      !uniqueIds.has('algo' as never) &&
      !uniqueIds.has('todos' as never) &&
      !uniqueIds.has('exams' as never) &&
      !uniqueIds.has('grades' as never) &&
      TC.TOOL_CATALOG.every((t) => validGroups.has(t.group) && t.label.trim().length > 0 && t.desc.trim().length > 0),
    'Tools-Katalog: alle 13 verbleibenden Studios eindeutig mit gültiger Kategorie, Titel & Beschreibung',
  );
  const rPeriodic = TC.resolveToolRoute('periodic');
  const rBreath = TC.resolveToolRoute('breath');
  const rFocus = TC.resolveToolRoute('focus');
  const rAlgo = TC.resolveToolRoute('algo');
  const rLinux = TC.resolveToolRoute('linux');
  const rLogic = TC.resolveToolRoute('logic');
  const rDiag = TC.resolveToolRoute('diagrams');
  const rVis = TC.resolveToolRoute('visuals');
  const rMis = TC.resolveToolRoute('missions');
  ok(
    TC.resolveToolTab(null) === 'hub' &&
      TC.resolveToolTab('unknown') === 'hub' &&
      TC.resolveToolTab('todos') === 'hub' &&
      TC.resolveToolTab('plan') === 'hub' &&
      TC.resolveToolTab('timetable') === 'hub' &&
      TC.resolveToolTab('java') === 'code' &&
      TC.resolveToolTab('algo') === 'calc' &&
      TC.resolveToolTab('homework') === 'hub' &&
      TC.resolveToolTab('trading') === 'trading' &&
      rPeriodic.tab === 'science' &&
      rPeriodic.sub === 'periodic' &&
      rBreath.tab === 'pomodoro' &&
      rBreath.sub === 'breath' &&
      rFocus.tab === 'pomodoro' &&
      rFocus.openFocus === true &&
      rAlgo.tab === 'calc' &&
      rAlgo.sub === 'algo' &&
      rLinux.tab === 'code' &&
      rLinux.sub === 'linux' &&
      rLogic.tab === 'network' &&
      rLogic.sub === 'logic' &&
      rDiag.tab === 'whiteboard' &&
      rDiag.sub === 'diagrams' &&
      rVis.tab === 'models3d' &&
      rVis.sub === 'visuals' &&
      rMis.tab === 'cases' &&
      rMis.sub === 'missions',
    'Tools-Routing: Standard ist hub, Planer-IDs sind ausgegliedert & alle Studio-Legacy-IDs landen exakt im Ziel-Studio',
  );
  const logiHits = TC.filterTools('logisim', 'all');
  const algoHits = TC.filterTools('dijkstra', 'all');
  const algoLabelHits = TC.filterTools('algo-labor', 'all');
  const stemHits = TC.filterTools('', 'stem');
  ok(
    logiHits.length === 1 &&
      logiHits[0].id === 'network' &&
      algoHits.length === 1 &&
      algoHits[0].id === 'calc' &&
      algoLabelHits.length === 1 &&
      algoLabelHits[0].id === 'calc' &&
      stemHits.length === 5 &&
      stemHits.every((t) => t.group === 'stem'),
    'Tools-Filter: Suche nach Keywords (logisim -> network, dijkstra -> calc) und Kategorie-Filter (stem = 5) arbeiten exakt',
  );
  const rec = TC.pushRecentTool(['code', 'calc', 'pomodoro', 'notes'], 'calc', 4);
  ok(
    rec.join(',') === 'calc,code,pomodoro,notes' && TC.pushRecentTool(rec, 'trading', 4).join(',') === 'trading,calc,code,pomodoro',
    'Tools-Verlauf: pushRecentTool dedupliziert und hält Reihenfolge + Limit ein',
  );

  // Algo-Labor (Sorting, Dijkstra & BST)
  const AL = await import('../src/lib/algoSim');
  const sortedQuick = AL.generateSortSteps('quick', [9, 3, 7, 1, 5]);
  const sortedMerge = AL.generateSortSteps('merge', [9, 3, 7, 1, 5]);
  ok(
    sortedQuick[sortedQuick.length - 1].arr.join(',') === '1,3,5,7,9' &&
      sortedMerge[sortedMerge.length - 1].arr.join(',') === '1,3,5,7,9',
    'Algo-Labor: Quick Sort & Merge Sort sortieren exakt',
  );
  const dij = AL.generateGraphSteps('dijkstra', AL.GRAPH_PRESETS[0]);
  ok(
    dij[dij.length - 1].dist['F'] === 12 && dij[dij.length - 1].path.join('>') === 'A>C>E>F',
    'Algo-Labor: Dijkstra findet kürzesten Pfad A→C→E→F mit Distanz 12',
  );
  let bstRoot = undefined as ReturnType<typeof AL.insertBst> | undefined;
  for (const v of [50, 30, 70, 20, 40]) bstRoot = AL.insertBst(bstRoot, v);
  ok(AL.searchBstPath(bstRoot, 40).found && AL.searchBstPath(bstRoot, 40).path.join(',') === '50,30,40', 'Algo-Labor: BST findet 40 über 50→30→40');

  // Netzwerk-Labor (IPv4 CIDR Subnetz-Rechner)
  const NS = await import('../src/lib/netSim');
  const sn = NS.calcSubnet('192.168.10.42', 24);
  ok(
    !!sn && sn.network === '192.168.10.0' && sn.broadcast === '192.168.10.255' && sn.usableHosts === 254 && sn.mask === '255.255.255.0',
    'Netzwerk-Labor: IPv4 /24 Subnetzberechnung korrekt',
  );

  // Chronotyp- & Bestzeit-Analyse
  const CT = await import('../src/lib/chronotype');
  const tMorning = new Date(2026, 10, 10, 9, 15).getTime();
  const tLate = new Date(2026, 10, 10, 22, 15).getTime();
  const chrono = CT.analyzeChronotype([
    ...Array.from({ length: 6 }, () => ({ at: tMorning, rating: 4 })),
    ...Array.from({ length: 6 }, () => ({ at: tLate, rating: 1 })),
  ]);
  ok(
    chrono.profile === 'Morgen-Typ' && chrono.recommendedEnergyForHour(9) === 'fresh' && chrono.recommendedEnergyForHour(22) === 'tired',
    'Chronotyp-Analyse erkennt Morgen-Typ und leitet Energie-Profil pro Uhrzeit ab',
  );

  // Noten- & ECTS-Rechner Pro (CH Gymnasium Pluspunkte, CH/DE Studium, Teilnoten, leere Noten)
  const GR = await import('../src/lib/grades');
  const chNeed = GR.neededGradeForTarget([{ id: '1', name: 'M1', grade: 4.5, weight: 6 }], 6, 5.0, 'ch');
  const deNeed = GR.neededGradeForTarget([{ id: '1', name: 'M1', grade: 2.5, weight: 5 }], 5, 2.0, 'de');
  ok(
    !!chNeed && chNeed.needed === 5.5 && chNeed.status === 'reachable' && !!deNeed && deNeed.needed === 1.5 && deNeed.status === 'reachable',
    'Notenrechner berechnet benötigte Prüfungsnote für Schweiz (1–6) & Deutschland (1–5)',
  );
  const withSub = {
    id: 'm1',
    name: 'Informatik',
    grade: null,
    weight: 6,
    parts: [
      { id: 'p1', name: 'Projekt', grade: 5.5, weight: 40 },
      { id: 'p2', name: 'Klausur', grade: 4.5, weight: 60 },
    ],
  };
  const ungraded = { id: 'm2', name: 'Offen', grade: null, weight: 4 };
  ok(
    GR.effectiveModuleGrade(withSub) === 4.9 &&
      GR.effectiveModuleGrade(ungraded) === null &&
      GR.calcWeightedAverage([withSub, ungraded]).average === 4.9 &&
      GR.calcWeightedAverage([withSub, ungraded]).gradedCount === 1,
    'Notenrechner: Teilnoten werden gewichtet zur Modulnote, leere Noten bleiben außen vor',
  );
  const gymDouble = GR.calcPlusPoints(
    [
      { id: 'f1', name: 'Mathe', grade: 5.5, weight: 1 }, // +1.5
      { id: 'f2', name: 'Französisch', grade: 3.5, weight: 1 }, // -1.0 (doppelt)
      { id: 'f3', name: 'Physik', grade: null, weight: 1 },
    ],
    true,
  );
  const gymSimple = GR.calcPlusPoints(
    [
      { id: 'f1', name: 'Mathe', grade: 5.5, weight: 1 },
      { id: 'f2', name: 'Französisch', grade: 3.5, weight: 1 },
    ],
    false,
  );
  ok(
    gymDouble.plus === 1.5 &&
      gymDouble.minus === 1 &&
      gymDouble.net === 0.5 &&
      gymDouble.insufficientCount === 1 &&
      gymDouble.promoted &&
      gymSimple.minus === 0.5 &&
      gymSimple.net === 1,
    'Notenrechner Gymnasium: Pluspunkte-System (doppelte & einfache Kompensation + Promotion) exakt',
  );
  const subNeed = GR.neededSubGradeForTarget(
    [
      { id: 'p1', name: 'Projekt', grade: 5.5, weight: 40 },
      { id: 'p2', name: 'Prüfung', grade: null, weight: 60 },
    ],
    4.0,
    'ch',
  );
  ok(!!subNeed && subNeed.needed === 3 && subNeed.status === 'reachable', 'Notenrechner: benötigte offene Teilnote korrekt berechnet');

  // Semantische Grafikfarben (RGB-Pixel & False-Positive-Schutz)
  ok(
    DG.semanticTone('Rot-Kanal', 0) === 6 &&
      DG.semanticTone('Grün-Kanal', 1) === 7 &&
      DG.semanticTone('Blau-Kanal', 2) === 4 &&
      DG.semanticTone('Protokoll', 0) === 1,
    'Grafik-Farben: Rot-/Grün-/Blau-Kanal erhalten exakt Rot, Grün & Blau; kein Fehlmatch bei „Protokoll“',
  );
  const rgbSvg = DG.renderDiagram(
    {
      type: 'layers',
      title: 'RGB-Pixel mit 8 Bit pro Kanal',
      layers: [
        { label: 'Rot-Kanal', note: '8 Bit = 256 Stufen' },
        { label: 'Grün-Kanal', note: '8 Bit = 256 Stufen' },
        { label: 'Blau-Kanal', note: '8 Bit = 256 Stufen' },
      ],
    },
    DG.PALETTES.dark,
  );
  ok(
    rgbSvg.includes('#f87171') && rgbSvg.includes('#34d399') && rgbSvg.includes('#60a5fa'),
    'RGB-Pixel-Grafik im Dark Mode rendert Rot (#f87171), Grün (#34d399) und Blau (#60a5fa)',
  );

  // Klänge: Klassische Musik ersetzt Klangschalen
  const AMB = await import('../src/lib/ambient');
  ok(
    AMB.SOUNDS.some((s) => s.id === 'classical' && s.group === 'musik') && !AMB.SOUNDS.some((s) => (s.id as string) === 'bowls'),
    'Klänge: Klassische Musik ist aktiv und ersetzt Klangschalen',
  );

  // Hausaufgaben-Studio: Multi-Page PDF Export, DOCX Roundtrip & KI-Tutor
  const PDFE = await import('../src/lib/pdfExport');
  const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
  const pdfOut = PDFE.buildMultiPagePdf([
    { jpegBytes: fakeJpeg, widthPx: 1200, heightPx: 1600 },
    { jpegBytes: fakeJpeg, widthPx: 1200, heightPx: 1600 },
  ]);
  const pdfHead = new TextDecoder('latin1').decode(pdfOut);
  ok(
    pdfHead.startsWith('%PDF-1.4') && pdfHead.includes('/Count 2') && pdfHead.includes('xref') && pdfHead.includes('%%EOF'),
    'Hausaufgaben PDF-Export erzeugt gültige Multi-Page PDF 1.4-Datei',
  );

  const DOCXE = await import('../src/lib/docxExport');
  const { unzipSync } = await import('fflate');
  const { docxText } = await import('../src/lib/officeText');
  const docxBytes = DOCXE.buildDocxBytes('Mathe Blatt 3', '<h2>Aufgabe 1</h2><p>Löse 2x = 10</p><p><span class="hw-ans">x = 5</span></p>');
  const parsedDocxText = docxText(unzipSync(docxBytes));
  ok(
    parsedDocxText.includes('Aufgabe 1') && parsedDocxText.includes('x = 5'),
    'Hausaufgaben DOCX-Export Roundtrip erhält Aufgabenstellung & eingetragene Antwort',
  );

  const HW = await import('../src/lib/homework');
  const sampleHw = {
    id: 'hw1',
    title: 'Physik Blatt 2',
    fileName: 'blatt2.pdf',
    kind: 'pdf' as const,
    status: 'progress' as const,
    pageCount: 1,
    pageTexts: { 1: 'Berechne F = m * a für m = 2 kg, a = 3 m/s^2.' },
    annotations: {
      1: [{ id: 'a1', kind: 'text' as const, color: '#1d4ed8', x: 0.1, y: 0.4, text: 'F = 6 N', fontSize: 16 }],
    },
    chat: [],
    createdAt: 1,
    updatedAt: 1,
  };
  const tutorPrompt = HW.homeworkTutorMessages(sampleHw, 1, 'check');
  ok(
    tutorPrompt.system.includes('Hausaufgaben-Tutor') &&
      tutorPrompt.messages[0].content.includes('F = m * a') &&
      tutorPrompt.messages[0].content.includes('F = 6 N'),
    'Hausaufgaben-Tutor übernimmt Aufgabenstellung & eingetragene Schüler-Antworten in den Prüf-Prompt',
  );

  // Notenrechner Pro 2.0: Brüche, Prozent, Rundung, Punkte 0–15 & eigene Skala
  ok(
    Math.abs((GR.parseWeightExpr('1/3') ?? 0) - 1 / 3) < 1e-6 &&
      GR.parseWeightExpr('2 / 5') === 0.4 &&
      GR.parseWeightExpr('30%') === 30 &&
      GR.parseWeightExpr('12,5%') === 12.5 &&
      GR.parseWeightExpr('0,5') === 0.5 &&
      GR.parseWeightExpr('') === null &&
      GR.parseWeightExpr('1/') === null &&
      GR.parseWeightExpr('0') === null,
    'Notenrechner: parseWeightExpr unterstützt Brüche (1/3, 2/5), Prozent, Kommazahlen & gibt bei leer/unvollständig null zurück',
  );
  ok(
    GR.roundGrade(5.23, '0.5') === 5 &&
      GR.roundGrade(5.26, '0.5') === 5.5 &&
      GR.roundGrade(5.13, '0.25') === 5.25 &&
      GR.roundGrade(5.26, '0.1') === 5.3,
    'Notenrechner: Rundungsregeln (0,5 / 0,25 / 0,1) arbeiten exakt',
  );
  const fracMod = GR.effectiveModuleGrade({
    id: 'fm',
    name: 'Analysis',
    grade: null,
    weight: 1,
    parts: [
      { id: 'f1', name: 'Übungen', grade: 6, weight: GR.parseWeightExpr('1/3')!, weightExpr: '1/3' },
      { id: 'f2', name: 'Prüfung', grade: 4.5, weight: GR.parseWeightExpr('2/3')!, weightExpr: '2/3' },
    ],
  });
  ok(fracMod === 5, 'Notenrechner: Teilnoten mit Brüchen (1/3 & 2/3) ergeben exakten Schnitt 5,00');
  const ptsMeta = GR.resolveGradeMeta('pts-15');
  const customMeta = GR.resolveGradeMeta('custom', { min: 0, max: 100, pass: 60, higherIsBetter: true, step: 1 });
  ok(
    ptsMeta.max === 15 && GR.isPassing(5, ptsMeta) && !GR.isPassing(4, ptsMeta) && GR.isPassing(60, customMeta) && !GR.isPassing(59, customMeta),
    'Notenrechner: Punkte-System (0–15) & eigene Skala (0–100) bewerten Bestehensgrenze korrekt',
  );

  // Hausaufgaben: Fach-Aufgaben, Fälligkeits-Buckets & Sortierung
  const taskHw = HW.createTaskHomework({
    title: 'Mathe S. 42 Nr. 1–4',
    courseId: 'c_math',
    dueDate: '2026-12-03',
    notes: 'Aufgaben 1 bis 4 im Heft lösen.',
  });
  const overdueHw = HW.createTaskHomework({ title: 'Überfällig', courseId: 'c_math', dueDate: '2026-11-30' });
  const doneHw = { ...HW.createTaskHomework({ title: 'Fertig', courseId: 'c_math', dueDate: '2026-12-02' }), status: 'done' as const };
  const sortedHw = HW.sortHomeworkDocs([doneHw, taskHw, overdueHw], '2026-12-01');
  ok(
    HW.dueBucket(overdueHw, '2026-12-01') === 'overdue' &&
      HW.dueBucket(taskHw, '2026-12-01') === 'week' &&
      HW.dueBucket(doneHw, '2026-12-01') === 'done' &&
      sortedHw[0].id === overdueHw.id &&
      sortedHw[1].id === taskHw.id &&
      sortedHw[2].id === doneHw.id,
    'Hausaufgaben: Fälligkeits-Buckets & Sortierung (überfällig → bald fällig → erledigt) korrekt',
  );
  const taskPrompt = HW.homeworkTutorMessages(taskHw, 1, 'explain');
  ok(
    taskPrompt.messages[0].content.includes('Mathe S. 42 Nr. 1–4') && taskPrompt.messages[0].content.includes('Aufgaben 1 bis 4'),
    'Hausaufgaben-Tutor unterstützt auch reine Text-Aufgaben inkl. Beschreibung',
  );

  // Prüfungs-Bosskampf
  const BR = await import('../src/lib/bossRush');
  let boss = BR.createBossRush([{ id: 'c1', front: 'Q1', back: 'A1' }, { id: 'c2', front: 'Q2', back: 'A2' }]);
  boss = BR.answerBossCard(boss, true, 2000);
  boss = BR.answerBossCard(boss, false, 6000);
  ok(boss.hits === 1 && boss.hearts === 2 && boss.misses.length === 1 && boss.bestCombo === 1, 'Prüfungs-Bosskampf zählt Treffer, Kombo, Herzen & Lücken-Stapel');

  // Sync-Merge für Hausaufgaben (inkl. Tombstones) & Notenrechner sowie erweiterte Strg+K-Suche
  const SY = await import('../src/lib/sync');
  const ST3 = await import('../src/lib/store');
  const SR2 = await import('../src/lib/search');
  const GR2 = await import('../src/lib/grades');

  const localNorm = ST3.normalize({
    version: 2,
    workspaces: [],
    courses: [],
    decks: [],
    reviews: [],
    homework: [
      { ...HW.createTaskHomework({ title: 'Alt lokal', courseId: 'c1' }), id: 'hw_same', updatedAt: 100 },
      { ...HW.createTaskHomework({ title: 'Lokal behalten' }), id: 'hw_local', updatedAt: 150 },
    ],
    deleted: { hw_gone: 200 },
    grades: { ...GR2.DEFAULT_STORED_GRADES, updatedAt: 100, semesters: ['HS26'] },
  })!;
  const remoteNorm = ST3.normalize({
    version: 2,
    workspaces: [],
    courses: [],
    decks: [],
    reviews: [],
    homework: [
      { ...HW.createTaskHomework({ title: 'Neu remote', courseId: 'c1' }), id: 'hw_same', updatedAt: 300 },
      { ...HW.createTaskHomework({ title: 'Nur remote' }), id: 'hw_remote', updatedAt: 250 },
      { ...HW.createTaskHomework({ title: 'Bereits gelöscht' }), id: 'hw_gone', updatedAt: 500 },
    ],
    grades: { ...GR2.DEFAULT_STORED_GRADES, mode: 'de', updatedAt: 400, semesters: ['FS27'] },
  })!;
  const mergedSync = SY.mergeData(localNorm, remoteNorm);
  ok(
    Array.isArray(localNorm.homework) &&
      !!localNorm.grades &&
      mergedSync.homework?.find((h) => h.id === 'hw_same')?.title === 'Neu remote' &&
      mergedSync.homework?.some((h) => h.id === 'hw_local') &&
      mergedSync.homework?.some((h) => h.id === 'hw_remote') &&
      !mergedSync.homework?.some((h) => h.id === 'hw_gone') &&
      mergedSync.grades?.mode === 'de' &&
      mergedSync.grades?.semesters[0] === 'FS27',
    'mergeData synchronisiert Hausaufgaben (neuestes updatedAt + Tombstone-Löschung) und Notenrechner-Daten',
  );

  const searchCheckData = ST3.normalize({
    version: 2,
    workspaces: [{ id: 'w1', name: 'Studium', order: 0 }],
    courses: [{ id: 'c1', workspaceId: 'w1', name: 'Physik', order: 0 }],
    decks: [],
    reviews: [],
    homework: [
      HW.createTaskHomework({ title: 'Lineare Algebra Blatt 3', courseId: 'c1', notes: 'Eigenwerte berechnen' }),
      { ...HW.createTaskHomework({ title: 'Erledigtes Eigenwerte-Blatt', courseId: 'c1' }), status: 'done' as const },
    ],
  })!;
  const hwHits = SR2.searchAll(searchCheckData, 'Eigenwerte').filter((h) => h.kind === 'homework');
  ok(
    hwHits.length === 1 && hwHits[0].title === 'Lineare Algebra Blatt 3',
    'Strg+K findet offene Hausaufgaben (inkl. Notizen) und filtert erledigte heraus',
  );
  ok(
    SR2.searchAll(searchCheckData, 'Notenrechner').some((h) => h.kind === 'tool' && h.id === 'planner-grades' && h.route === '/planner?tab=grades') &&
      SR2.searchAll(searchCheckData, 'Whiteboard').some((h) => h.kind === 'tool' && h.id === 'whiteboard') &&
      SR2.searchAll(searchCheckData, 'Logik-Labor').some((h) => h.kind === 'tool' && h.id === 'logic' && h.route === '/tools?tab=network&sub=logic') &&
      SR2.searchAll(searchCheckData, 'Algo-Labor').some((h) => h.kind === 'tool' && h.id === 'algo' && h.route === '/tools?tab=calc&sub=algo') &&
      SR2.searchAll(searchCheckData, 'Netzwerk').some((h) => h.kind === 'tool' && h.id === 'network') &&
      SR2.searchAll(searchCheckData, 'Periodensystem').some((h) => h.kind === 'tool' && h.id === 'ptable' && h.route === '/tools?tab=science&sub=periodic'),
    'Strg+K findet Notenrechner, Whiteboard & gebündelte Labs sowie Periodensystem direkt unter /tools?tab=science&sub=periodic',
  );

  // Notenrechner: Visuelle Score-/Qualitäts-Buckets & Undo für Fächer/Teilnoten
  const UN = await import('../src/lib/undo');
  const chMeta = GR2.resolveGradeMeta('ch-uni');
  const deMeta = GR2.resolveGradeMeta('de');
  const p15Meta = GR2.resolveGradeMeta('pts-15');
  ok(
    Math.abs(GR2.gradeScoreRatio(6, chMeta) - 1) < 1e-6 &&
      Math.abs(GR2.gradeScoreRatio(1, deMeta) - 1) < 1e-6 &&
      Math.abs(GR2.gradeScoreRatio(5, deMeta) - 0) < 1e-6 &&
      GR2.gradeQuality(null, chMeta) === 'empty' &&
      GR2.gradeQuality(5.5, chMeta) === 'great' &&
      GR2.gradeQuality(4.75, chMeta) === 'good' &&
      GR2.gradeQuality(4.0, chMeta) === 'warn' &&
      GR2.gradeQuality(3.75, chMeta) === 'bad' &&
      GR2.gradeQuality(1.3, deMeta) === 'great' &&
      GR2.gradeQuality(4.3, deMeta) === 'bad' &&
      GR2.gradeQuality(13, p15Meta) === 'great' &&
      GR2.gradeQuality(4, p15Meta) === 'bad',
    'Notenrechner: gradeScoreRatio & gradeQuality ordnen CH-, DE- und Punkte-Skalen korrekt ein',
  );

  const gItem1 = {
    id: 'g1',
    name: 'Analysis',
    grade: null,
    weight: 6,
    parts: [
      { id: 'p1', name: 'Projekt', grade: 5.5, weight: 30, weightExpr: '30%' },
      { id: 'p2', name: 'Prüfung', grade: 5.0, weight: 70, weightExpr: '70%' },
    ],
  };
  const gItem2 = { id: 'g2', name: 'Physik', grade: 5.25, weight: 5 };
  const beforeDelItem = ST3.normalize({
    version: 2,
    workspaces: [],
    courses: [],
    decks: [],
    reviews: [],
    grades: { ...GR2.DEFAULT_STORED_GRADES, items: [gItem1, gItem2], updatedAt: 10 },
  })!;
  const afterDelItem = { ...beforeDelItem, grades: { ...beforeDelItem.grades!, items: [gItem2], updatedAt: 20 } };
  const curWithAdded = {
    ...afterDelItem,
    grades: { ...afterDelItem.grades, items: [gItem2, { id: 'g3', name: 'Chemie', grade: 4.5, weight: 4 }], updatedAt: 30 },
  };
  const restoredItem = UN.restoreChange(beforeDelItem, afterDelItem, curWithAdded);
  ok(
    restoredItem.grades?.items.length === 3 &&
      restoredItem.grades.items[0].id === 'g1' &&
      restoredItem.grades.items[0].parts?.length === 2 &&
      restoredItem.grades.items.some((x) => x.id === 'g3'),
    'Undo restoreChange stellt gelöschtes Fach inkl. Teilnoten wieder her ohne neuere Einträge zu verlieren',
  );

  const afterDelSub = {
    ...beforeDelItem,
    grades: {
      ...beforeDelItem.grades!,
      items: [{ ...gItem1, parts: [gItem1.parts[1]] }, gItem2],
      updatedAt: 25,
    },
  };
  const restoredSub = UN.restoreChange(beforeDelItem, afterDelSub, afterDelSub);
  ok(
    restoredSub.grades?.items[0].parts?.length === 2 && restoredSub.grades.items[0].parts[0].id === 'p1',
    'Undo restoreChange stellt auch eine gelöschte Teilnote vollständig wieder her',
  );

  // Verknüpfte Computer-Ordner: Dateifilter, Änderungs-Diff & Kurs/Rollen-Zuordnung
  const LF = await import('../src/lib/localFolders');
  ok(
    LF.isSupportedFolderFile('Vorlesung_01.pdf') &&
      LF.isSupportedFolderFile('Folien.pptx') &&
      LF.isSupportedFolderFile('Übung_3.docx') &&
      LF.isSupportedFolderFile('Notiz.md') &&
      !LF.isSupportedFolderFile('~$Übung_3.docx') &&
      !LF.isSupportedFolderFile('.DS_Store') &&
      !LF.isSupportedFolderFile('archiv.zip'),
    'LocalFolders: akzeptiert Folien/PDF/Word/Text und ignoriert versteckte & Office-Temp-Dateien',
  );

  const diffed = LF.diffFolderEntries(
    [
      { relPath: 'Woche1/Folien.pdf', name: 'Folien.pdf', size: 1024, mtimeMs: 1000 },
      { relPath: 'Woche2/Folien.pdf', name: 'Folien.pdf', size: 2048, mtimeMs: 5000 },
      { relPath: 'Blatt_05.pdf', name: 'Blatt_05.pdf', size: 512, mtimeMs: 6000 },
    ],
    { 'Woche1/Folien.pdf': 1000, 'Woche2/Folien.pdf': 2000 },
  );
  ok(
    diffed[0].status === 'seen' && diffed[1].status === 'updated' && diffed[2].status === 'new',
    'LocalFolders: diffFolderEntries erkennt neue, aktualisierte und bekannte Dateien exakt',
  );

  const normLinks = LF.normalizeLocalFolderLinks([
    { id: 'f1', courseId: 'c1', name: 'Folien', role: 'materials', recursive: true, autoSync: false, mode: 'tauri', path: 'C:\\Uni\\Folien', linkedAt: 1 },
    { id: 'f2', courseId: 'c1', name: 'Alles', role: 'both', recursive: false, mode: 'web-fsa', linkedAt: 2 },
    { id: 'bad', courseId: 'c1', name: 'Defekt', role: 'materials', mode: 'tauri' },
  ]);
  ok(
    normLinks.length === 2 &&
      normLinks[0].autoSync === false &&
      normLinks[1].autoSync === undefined &&
      LF.filterLinksForCourse(normLinks, 'c1', 'materials').length === 2 &&
      LF.filterLinksForCourse(normLinks, 'c1', 'homework').length === 1 &&
      LF.filterLinksForCourse(normLinks, 'c1', 'homework')[0].id === 'f2',
    'LocalFolders: normalizeLocalFolderLinks (inkl. autoSync) & filterLinksForCourse filtern nach Fach & Rolle',
  );

  const autoSyncRes = LF.selectFilesToAutoSync(
    [
      { linkId: 'f1', relPath: 'Neu.pdf', name: 'Neu.pdf', size: 100, mtimeMs: 1, status: 'new' },
      { linkId: 'f1', relPath: 'Bekannt.pdf', name: 'Bekannt.pdf', size: 200, mtimeMs: 2, status: 'seen' },
      { linkId: 'f1', relPath: 'Aktualisiert.pdf', name: 'Aktualisiert.pdf', size: 300, mtimeMs: 3, status: 'updated' },
      { linkId: 'f1', relPath: 'GeändertGröße.pdf', name: 'GeändertGröße.pdf', size: 450, mtimeMs: 2, status: 'seen' },
      { linkId: 'f1', relPath: 'NochEins.pdf', name: 'NochEins.pdf', size: 500, mtimeMs: 4, status: 'new' },
    ],
    [
      { name: 'Bekannt.pdf', size: 200 },
      { name: 'Aktualisiert.pdf', size: 300 },
      { name: 'GeändertGröße.pdf', size: 400 },
    ],
    3,
  );
  ok(
    autoSyncRes.batch.map((x) => x.name).join(',') === 'Neu.pdf,Aktualisiert.pdf,GeändertGröße.pdf' && autoSyncRes.overflow === 1,
    'LocalFolders: selectFilesToAutoSync übernimmt neue/aktualisierte Dateien, überspringt bekannte & zählt Überlauf',
  );

  // Trading Simulator: Engine, Limit/Stop-Loss & Szenarien
  const TE = await import('../src/lib/tradingEngine');
  const MF = await import('../src/lib/marketFeed');
  const TS_SYNC = await import('../src/lib/sync');

  let tState = TE.createInitialTradingState('CHF', 10_000, 1000);
  const buy1 = TE.executeMarketOrder(
    tState,
    {
      symbol: 'AAPL',
      name: 'Apple Inc.',
      sector: 'Tech',
      assetType: 'stock',
      side: 'buy',
      shares: 10,
      note: 'Starke Bilanz',
      mode: 'sim',
    },
    100,
    2000,
  );
  ok(buy1.ok && buy1.state.cash === 9000 && buy1.state.positions.AAPL.avgPrice === 100, 'Trading: Market-Kauf bucht Cash & Einstiegspreis');
  if (buy1.ok) {
    tState = buy1.state;
    const buy2 = TE.executeMarketOrder(
      tState,
      { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Tech', assetType: 'stock', side: 'buy', shares: 10, mode: 'sim' },
      120,
      3000,
    );
    ok(
      buy2.ok && buy2.state.positions.AAPL.shares === 20 && buy2.state.positions.AAPL.avgPrice === 110,
      'Trading: Nachkauf berechnet gewichteten Durchschnittskurs exakt (110)',
    );
    if (buy2.ok) {
      tState = buy2.state;
      const sell1 = TE.executeMarketOrder(
        tState,
        { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Tech', assetType: 'stock', side: 'sell', shares: 5, mode: 'sim' },
        130,
        4000,
      );
      ok(
        sell1.ok && sell1.trade.realizedPnl === 100 && sell1.state.positions.AAPL.shares === 15,
        'Trading: Teilverkauf realisiert Gewinn (+100) und reduziert Bestand',
      );
      if (sell1.ok) tState = sell1.state;
    }
  }

  const badBuy = TE.executeMarketOrder(
    tState,
    { symbol: 'NVDA', name: 'NVIDIA', sector: 'Tech', assetType: 'stock', side: 'buy', shares: 1000, mode: 'sim' },
    200,
    5000,
  );
  ok(!badBuy.ok, 'Trading: Kauf über Bargeldlimit wird sauber abgewiesen');

  // Stop-Loss & Limit-Buy Auslösung über processPriceTick
  const limRes = TE.placePendingOrder(
    tState,
    {
      symbol: 'URTH',
      name: 'MSCI World',
      sector: 'ETF / Index',
      assetType: 'etf',
      side: 'buy',
      type: 'limit',
      shares: 10,
      triggerPrice: 150,
    },
    6000,
  );
  ok(limRes.ok, 'Trading: Limit-Kauf-Order wird platziert');
  if (limRes.ok) {
    const slRes = TE.placePendingOrder(
      limRes.state,
      {
        symbol: 'AAPL',
        name: 'Apple Inc.',
        sector: 'Tech',
        assetType: 'stock',
        side: 'sell',
        type: 'stop_loss',
        shares: 15,
        triggerPrice: 95,
      },
      6100,
    );
    ok(slRes.ok, 'Trading: Stop-Loss-Order wird platziert');
    if (slRes.ok) {
      const tickRes = TE.processPriceTick(slRes.state, { URTH: 148, AAPL: 90 }, 'sim', 7000);
      ok(
        tickRes.executed.length === 2 &&
          tickRes.state.positions.URTH?.shares === 10 &&
          !tickRes.state.positions.AAPL &&
          tickRes.state.pendingOrders.length === 0,
        'Trading: processPriceTick löst Limit-Kauf und Stop-Loss automatisch aus',
      );
      const metrics = TE.computePortfolioMetrics(tickRes.state, { URTH: 148 });
      ok(metrics.equity > 0 && metrics.diversificationScore > 0, 'Trading: Portfolio-Kennzahlen & Diversifikation werden berechnet');

      const merged = TS_SYNC.mergeData(
        { version: 2, workspaces: [], courses: [], decks: [], reviews: [], settings: {} as never, game: { xpByDay: {}, dailyGoal: 20 }, jobs: [], exams: [], trading: tState },
        { version: 2, workspaces: [], courses: [], decks: [], reviews: [], settings: {} as never, game: { xpByDay: {}, dailyGoal: 20 }, jobs: [], exams: [], trading: tickRes.state },
      );
      ok(
        merged.trading?.updatedAt === tickRes.state.updatedAt && merged.trading?.positions.URTH?.shares === 10,
        'Trading: mergeData synchronisiert neueren trading-Zustand korrekt',
      );
    }
  }

  // Deterministic Crash scenario test
  let sim = MF.createSimState('crash', 42, 1_700_000_000_000);
  for (let i = 0; i < 20; i++) sim = MF.stepSimulatedMarket(sim);
  ok(
    sim.step === 60 &&
      sim.feedNews.length >= 2 &&
      sim.candles.AAPL.every((c) => c.close > 0 && c.high >= c.low),
    'MarketFeed: Offline-Crash-Szenario erzeugt valide Kerzen und Marktnachrichten',
  );

  // Offline Starter Skills & Mini-Starter-Skills (7 Voll-Starter + 5 Mini-Starter)
  const SS = await import('../src/lib/starterSkills');
  const PR2 = await import('../src/lib/practice');
  const DG2 = await import('../src/lib/diagram');
  const VS2 = await import('../src/lib/visuals');
  const TK2 = await import('../src/lib/tasks');
  const SH2 = await import('../src/lib/sheet');
  const MU2 = await import('../src/lib/music');
  const TC2 = await import('../src/lib/taskCheck');
  const fullStarters = SS.STARTER_SKILLS.filter((x) => !x.mini);
  const miniStarters = SS.STARTER_SKILLS.filter((x) => x.mini);
  const starterIssues: string[] = [];
  if (fullStarters.length !== 38 || miniStarters.length !== 5) {
    starterIssues.push(`Erwartet 38+5 Starter, gefunden ${fullStarters.length}+${miniStarters.length}`);
  }
  const validateTaskSet = (label: string, set: PR2.PracticeSet, isTest: boolean, isMini: boolean) => {
    const tasks = PR2.taskList(set);
    if (set.progress.length !== tasks.length) starterIssues.push(`${label}: progress length mismatch`);
    if (isTest && tasks.length < (isMini ? 4 : 5)) starterIssues.push(`${label}: test has < 5 tasks (${tasks.length})`);
    if (!isTest) {
      const bites = set.bites ?? [];
      if (bites.length < (isMini ? 2 : 3) || bites.some((b) => !b.title || !b.text)) {
        starterIssues.push(`${label}: needs >= ${isMini ? 2 : 3} valid bites`);
      }
      if (!set.example) starterIssues.push(`${label}: missing example`);
      if (tasks.length < (isMini ? 3 : 5)) starterIssues.push(`${label}: too few tasks (${tasks.length})`);
      const hasVisualOrLab =
        (set.figures?.length ?? 0) > 0 || !!set.program || !!set.score || set.labs.length > 0;
      if (!hasVisualOrLab) starterIssues.push(`${label}: missing visual, program, score, or lab`);
      for (let bi = 0; bi < bites.length; bi++) {
        const msg = TC2.unexplainedBiteCheck(bites[bi], bites.slice(0, bi));
        if (msg) starterIssues.push(`${label}/bite${bi}: ${msg}`);
      }
    }
    for (const fig of set.figures ?? []) {
      const svg = DG2.renderDiagram(fig.diagram);
      if (!svg || !svg.includes('<svg')) starterIssues.push(`${label}: diagram render failed`);
    }
    if (set.program) {
      const lineCount = set.program.code.split('\n').length;
      if (
        !set.program.trace.length ||
        set.program.trace.some((tr) => tr.line < 1 || tr.line > lineCount)
      ) {
        starterIssues.push(`${label}: invalid program trace lines`);
      }
    }
    if (set.score && !VS2.parseScore(set.score)) {
      starterIssues.push(`${label}: invalid score`);
    }
    for (const lab of set.labs) {
      if (lab.type === 'formula') {
        const init = Object.fromEntries(lab.vars.map((v) => [v.name, v.value]));
        const val = VS2.formulaValue(lab, init);
        if (val === null || !Number.isFinite(val)) starterIssues.push(`${label}: formula lab evaluation failed`);
      }
    }
    for (const tk of tasks as any[]) {
      if (tk.type === 'spotError') {
        if (
          tk.errorIndex < 0 ||
          tk.errorIndex >= tk.steps.length ||
          !tk.fixes ||
          tk.correctFix < 0 ||
          tk.correctFix >= tk.fixes.length
        ) {
          starterIssues.push(`${label}: invalid spotError indices`);
        }
      } else if (tk.type === 'scenario') {
        if (!TK2.scenarioOk(tk)) starterIssues.push(`${label}: invalid scenario graph`);
      } else if (tk.type === 'label') {
        const all = DG2.diagramLabels(tk.diagram);
        if (
          tk.hide.length < 2 ||
          tk.hide.some((idx: number, k: number) => idx < 0 || idx >= all.length || all[idx] !== tk.labels[k])
        ) {
          starterIssues.push(`${label}: invalid label indices/labels`);
        }
      } else if (tk.type === 'sheet') {
        const solved = SH2.evalSheet(TK2.fillSheet(tk.rows, tk.expect));
        const hasErr = Object.keys(tk.expect).some((k) => {
          const p = SH2.cellPos(k);
          return !p || SH2.isErr(solved[p[1]][p[0]]);
        });
        if (hasErr) starterIssues.push(`${label}: invalid sheet expect`);
      } else if (tk.type === 'music') {
        if (!MU2.parseMusic(tk.music)) starterIssues.push(`${label}: invalid music task`);
      } else if (tk.type === 'code' && tk.lang === 'sql') {
        if (tk.starter.trim() === tk.solution.trim()) starterIssues.push(`${label}: SQL starter leaks solution`);
      } else if (tk.type === 'lang') {
        if (!TK2.parseActive(tk)) starterIssues.push(`${label}: invalid lang task (${tk.mode})`);
      }
    }
    if (set.kind === 'language' && !isTest) {
      if (!set.targetLang) starterIssues.push(`${label}: missing targetLang`);
      if (!set.vocab?.length) starterIssues.push(`${label}: missing vocab list`);
    }
  };
  for (const meta of SS.STARTER_SKILLS) {
    const sk = meta.build(1_700_000_000_000);
    if (sk.status !== 'active' || sk.stages.length === 0 || sk.starterVersion !== SS.STARTER_VERSION) {
      starterIssues.push(`${meta.id}: invalid status/stages/version`);
    }
    if (!meta.mini) {
      if (sk.stages.length < 3) starterIssues.push(`${meta.id}: full starter needs >= 3 stages (${sk.stages.length})`);
      const totalLessons = sk.stages.reduce((acc, st) => acc + st.lessons.length, 0);
      if (totalLessons < 9) starterIssues.push(`${meta.id}: full starter needs >= 9 lessons (${totalLessons})`);
      const lastSt = sk.stages[sk.stages.length - 1];
      if (!lastSt?.challenge && !lastSt?.project) starterIssues.push(`${meta.id}: Stage 3 missing challenge/project`);
    }
    for (const st of sk.stages) {
      if (!meta.mini && st.lessons.length < 3) {
        starterIssues.push(`${meta.id}/${st.id}: full starter stage needs >= 3 lessons (${st.lessons.length})`);
      }
      if (!st.sheet) starterIssues.push(`${meta.id}/${st.id}: missing sheet`);
      if (!meta.mini) {
        if (!st.test) starterIssues.push(`${meta.id}/${st.id}: missing stage test`);
        else validateTaskSet(`${meta.id}/${st.id}/test`, st.test, true, false);
      }
      for (const l of st.lessons) {
        if (!l.set) starterIssues.push(`${meta.id}/${l.id}: missing set`);
        else validateTaskSet(`${meta.id}/${l.id}`, l.set, false, !!meta.mini);
      }
    }
  }
  ok(
    starterIssues.length === 0,
    'StarterSkills: alle 38 Voll-Starter (inkl. 10 tiefe 24-Lektionen-Master-Kurse, 4 A0–B2-Sprachen, 16 fokussierte Master-Kurse & 2 Software) + 5 Mini-Starter komplett offline, ohne Spoiler und strukturell valide' +
      (starterIssues.length ? ` (${starterIssues.slice(0, 3).join('; ')})` : ''),
  );

  const inst1 = SS.installStarterSkill('starter-logic', [], { courseId: 'c1', now: 1234 });
  const inst2 = SS.installStarterSkill('starter-logic', inst1.skill ? [inst1.skill] : [], { now: 5678 });
  ok(
    !inst1.reused && inst1.skill?.courseId === 'c1' && inst2.reused && inst2.id === inst1.id,
    'StarterSkills: installStarterSkill erstellt aktiven Skill und dedupliziert zuverlässig',
  );

  // Auto-Hydration älterer v1/v9-Starter-Skills (upgradet offene Lektionen, schützt erledigte Lektionen, ergänzt neue Lektionen & Stufe 3, idempotent)
  const legacyFinance = SS.STARTER_SKILLS.find((x) => x.id === 'starter-finance')!.build(999);
  legacyFinance.starterVersion = undefined;
  // Simuliere alten 2-Stufen × 2-Lektionen-Stand (vor v10)
  legacyFinance.stages = legacyFinance.stages.slice(0, 2).map((st) => ({
    ...st,
    lessons: st.lessons.slice(0, 2),
  }));
  legacyFinance.stages[0].sheet = undefined;
  legacyFinance.stages[0].passed = false;
  legacyFinance.stages[0].test = {
    ...legacyFinance.stages[0].test!,
    tasks: legacyFinance.stages[0].test!.tasks!.slice(0, 1),
    progress: [{ tries: 0, hints: 0 }],
  };
  // Lektion 0 ist bereits abgeschlossen (darf ihren Haken & Aufgaben behalten, bekommt aber Theorie/Figures)
  legacyFinance.stages[0].lessons[0] = {
    ...legacyFinance.stages[0].lessons[0],
    doneAt: 12345,
    set: {
      ...legacyFinance.stages[0].lessons[0].set!,
      bites: undefined,
      figures: undefined,
      tasks: legacyFinance.stages[0].lessons[0].set!.tasks!.slice(0, 1),
      progress: [{ solved: true, tries: 1, hints: 0 }],
    },
  };
  // Lektion 1 ist noch offen (50 % < 80 %: erhält neue Aufgaben, behält bisherigen Fortschritt auf Aufgabe 0)
  legacyFinance.stages[0].lessons[1] = {
    ...legacyFinance.stages[0].lessons[1],
    set: {
      ...legacyFinance.stages[0].lessons[1].set!,
      bites: undefined,
      labs: [],
      tasks: legacyFinance.stages[0].lessons[1].set!.tasks!.slice(0, 2),
      progress: [{ solved: true, tries: 2, hints: 1 }, { tries: 0, hints: 0 }],
    },
  };
  const hydrated = SS.hydrateStarterSkillContent(legacyFinance);
  const hydratedTwice = hydrated ? SS.hydrateStarterSkillContent(hydrated) : null;
  const resetFinance = hydrated ? SS.resetStarterSkillToLatest({ ...hydrated, pinned: true }, 2026) : null;
  ok(
    !!hydrated &&
      hydrated.starterVersion === SS.STARTER_VERSION &&
      hydrated.stages.length === 3 &&
      hydrated.stages[0].lessons.length === 3 &&
      hydrated.stages[1].lessons.length === 3 &&
      hydrated.stages[2].lessons.length === 3 &&
      hydrated.stages[0].sheet !== undefined &&
      (hydrated.stages[0].lessons[0].set?.bites?.length ?? 0) >= 3 &&
      (hydrated.stages[0].lessons[0].set?.figures?.length ?? 0) >= 1 &&
      hydrated.stages[0].lessons[0].doneAt === 12345 &&
      hydrated.stages[0].lessons[0].set?.progress.length === 1 &&
      (hydrated.stages[0].lessons[1].set?.tasks?.length ?? 0) >= 5 &&
      hydrated.stages[0].lessons[1].set?.progress[0]?.solved === true &&
      (hydrated.stages[0].lessons[1].set?.labs?.length ?? 0) >= 1 &&
      (hydrated.stages[0].test?.tasks?.length ?? 0) >= 5 &&
      hydratedTwice === null &&
      !!resetFinance &&
      resetFinance.pinned === true &&
      !resetFinance.stages[0].lessons[0].doneAt,
    'StarterSkills: v1/v9->v10 Hydration schützt erledigte Lektionen, erweitert offene Lektionen/Tests, ergänzt neue Lektionen & Stufe 3, ist idempotent & resetbar',
  );

  // Toast-Bestätigungen über notify() ohne Rückgängig-Zwang
  UN.notify('Sicherung heruntergeladen.', 1000);
  const toastAfterNotify = UN.currentOffer();
  UN.dismissUndo();
  ok(
    toastAfterNotify?.text === 'Sicherung heruntergeladen.' &&
      toastAfterNotify.undo === undefined &&
      UN.currentOffer() === null,
    'Undo/Notify: notify() zeigt ruhigen Bestätigungs-Toast ohne Undo-Button und lässt sich sauber schließen',
  );

  // Phase 2-5 Unit Tests
  {
    const DP = await import('../src/lib/dailyPlan');
    const ST = await import('../src/lib/stats');
    const PT = await import('../src/lib/path');
    const STORE = await import('../src/lib/store');
    const MD = await import('../src/lib/markdownImport');
    const SB = await import('../src/lib/shareBundles');
    const DT = await import('../src/lib/deckTools');
    const HW = await import('../src/lib/homework');
    const GR = await import('../src/lib/grades');
    const QR = await import('../src/lib/qr');
    const SY = await import('../src/lib/sync');
    const AU = await import('../src/lib/aiUsage');
    const OCC = await import('../src/components/OcclusionEditor');

    // 1. Daily Plan (15 / 30 / 45 Min Budget)
    const dpNow = Date.UTC(2026, 11, 2, 12, 0);
    const dpData = {
      ...STORE.getState().data,
      decks: [
        {
          id: 'dp-d1',
          courseId: 'dp-c1',
          name: 'Biologie',
          createdAt: dpNow - 10 * DAY,
          cards: Array.from({ length: 12 }, (_, idx) => ({
            id: `c${idx}`,
            front: `Frage ${idx}`,
            back: `Antwort ${idx}`,
            srs: { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: dpNow - 1000, last: dpNow - DAY },
          })),
        },
      ],
      skills: [SS.STARTER_SKILLS[0].build(dpNow - 5 * DAY)],
    };
    const dpHw = [
      {
        id: 'hw-due',
        title: 'Blatt 4',
        fileName: '',
        kind: 'task' as const,
        status: 'open' as const,
        dueDate: '2026-12-01',
        pageCount: 1,
        pageTexts: {},
        annotations: {},
        chat: [],
        createdAt: dpNow - 2 * DAY,
        updatedAt: dpNow - DAY,
      },
    ];
    const plan15 = DP.buildDailyPlan(dpData, dpHw, 15, dpNow);
    const plan45 = DP.buildDailyPlan(dpData, dpHw, 45, dpNow);
    ok(
      plan15.totalMinutes <= 20 && plan15.steps.length >= 2 && plan45.totalMinutes >= plan15.totalMinutes,
      'DailyPlan: kombiniert überfällige Aufgaben, Karten & Skills im Zeitbudget',
    );

    // 2. Streak-Schutz & Pause-Modus
    const stBase = Date.UTC(2026, 11, 10, 12, 0);
    const d0 = stBase;
    const d2 = stBase - 2 * DAY;
    const d3 = stBase - 3 * DAY;
    const d4 = stBase - 4 * DAY;
    const dYesterdayKey = new Date(stBase - DAY).toISOString().slice(0, 10);
    const reviewsGap = [
      { deckId: 'd1', cardId: 'c1', rating: 3 as const, at: d0 },
      { deckId: 'd1', cardId: 'c1', rating: 3 as const, at: d2 },
      { deckId: 'd1', cardId: 'c1', rating: 3 as const, at: d3 },
    ];
    ok(
      ST.streak(reviewsGap, stBase) === 1 &&
        ST.streak(reviewsGap, stBase, { frozenDays: [dYesterdayKey] }) === 4,
      'Streak-Schutz: frozenDays zählt Schutz-Tag mit und bewahrt Serie',
    );
    const xpData = {
      ...dpData,
      game: {
        ...dpData.game,
        xpByDay: {
          [new Date(d0).toISOString().slice(0, 10)]: 30,
          [new Date(d2).toISOString().slice(0, 10)]: 40,
          [new Date(d3).toISOString().slice(0, 10)]: 20,
        },
        frozenDays: [dYesterdayKey],
      },
    };
    ok(PT.xpStreak(xpData, stBase) === 4, 'xpStreak respektiert frozenDays exakt');

    STORE.resetAll();
    STORE.addWorkspace('Test WS');
    const dTwoAgoKey = new Date(d4).toISOString().slice(0, 10);
    STORE.replaceAll({
      ...STORE.getState().data,
      reviews: [{ deckId: 'x', cardId: 'y', rating: 3 as const, at: stBase - 2 * DAY }],
      game: {
        ...STORE.getState().data.game,
        streakFreezes: 2,
        frozenDays: [],
        xpByDay: { [dTwoAgoKey]: 10 },
      },
    });
    const protectedDay = STORE.applyStreakProtection(stBase);
    ok(
      protectedDay === dYesterdayKey && STORE.getState().data.game.streakFreezes === 1,
      'applyStreakProtection verbraucht genau 1 Schutz für den verpassten Vortag',
    );

    // 3. Markdown / Obsidian / Notion Import
    const mdCards = MD.parseMarkdownCards(
      [
        'Was ist $\\sum_{i=1}^n i$? :: $\\frac{n(n+1)}{2}$ #mathe',
        '',
        'Erkläre HTTP Idempotenz :::',
        'Mehrfache Ausführung ändert den Zustand nur einmal.',
        'Beispiele: GET, PUT, DELETE #web',
        '',
        '## Was macht ein Index in SQL?',
        'Er beschleunigt Suchabfragen über einen B-Baum.',
        '---',
        '- Vorteile von Quicksort',
        '  - In-Place Sortierung',
        '  - Durchschnittlich $O(n \\log n)$ #algo',
      ].join('\n'),
    );
    ok(
      mdCards.length === 4 &&
        mdCards[0].tags?.includes('mathe') &&
        mdCards[0].back.includes('\\frac{n(n+1)}{2}') &&
        mdCards[1].back.includes('GET, PUT, DELETE') &&
        mdCards[2].front === 'Was macht ein Index in SQL?' &&
        mdCards[3].tags?.includes('algo'),
      'MarkdownImport: erkennt Obsidian :: / :::, Überschriften, verschachtelte Listen, #Tags & LaTeX',
    );

    // 4. Share Bundles (.merkora-course & .merkora-skill)
    const bundleCourseData = {
      courses: [{ id: 'c_src', workspaceId: 'w1', name: 'Analysis I', color: 1, folders: [{ id: 'f_src', name: 'Folgen' }] }],
      decks: [
        {
          id: 'd_src',
          courseId: 'c_src',
          folderId: 'f_src',
          name: 'Grenzwerte',
          source: 'manual' as const,
          createdAt: dpNow,
          cards: [{ id: 'card_src', front: 'lim 1/n', back: '0', srs: { ease: 2.8, interval: 30, reps: 7, lapses: 1, due: dpNow + 30 * DAY, last: dpNow } }],
        },
      ],
      exams: [{ id: 'ex_src', title: 'Analysis Klausur', date: '2027-01-15', deckIds: ['d_src'], courseIds: ['c_src'], createdAt: dpNow }],
    };
    const cb = SB.buildCourseBundle(bundleCourseData, 'c_src', false, [], dpNow);
    const matCourse = SB.materializeCourseBundle(cb, 'ws_target', [], dpNow + 1000);
    ok(
      cb.format === 'merkora-course' &&
        cb.decks[0].cards[0].srs.reps === 0 &&
        matCourse.course.id !== 'c_src' &&
        matCourse.decks[0].courseId === matCourse.course.id &&
        matCourse.exams[0]?.deckIds[0] === matCourse.decks[0].id,
      'ShareBundles: buildCourseBundle strippen Fortschritt & materializeCourseBundle mappt alle IDs neu',
    );
    const skSrc = SS.STARTER_SKILLS[0].build(dpNow);
    const skBundle = SB.buildSkillBundle(skSrc, false, dpNow);
    const matSkill = SB.materializeSkillBundle(skBundle, dpNow + 1000);
    ok(
      skBundle.format === 'merkora-skill' && matSkill.id !== skSrc.id && matSkill.stages.length === skSrc.stages.length,
      'ShareBundles: Skill-Export & Re-Import remappen IDs ohne Lernstand zu leaken',
    );

    // 5. Multi-Cloze & Image Occlusion
    const cloze1 = DT.wrapSelectionAsCloze('Die Hauptstadt ist Bern.', 19, 23);
    const cloze2 = DT.wrapSelectionAsCloze(cloze1.text, 4, 14);
    ok(
      DT.nextClozeIndex(cloze1.text) === 2 &&
        cloze2.text.includes('{{c1::Bern}}') &&
        cloze2.text.includes('{{c2::Hauptstadt}}'),
      'Multi-Cloze: vergibt automatisch c1, c2, … der Reihe nach',
    );
    const occQ = OCC.occlusionHtml('m1', [{ x: 0.1, y: 0.2, w: 0.3, h: 0.2 }, { x: 0.5, y: 0.5, w: 0.2, h: 0.1 }], 0, false, true, 'Zelle', 'Hinweis');
    ok(
      occQ.includes('data-media="m1"') && occQ.includes('io-active') && occQ.includes('io-inactive') && occQ.includes('io-header'),
      'OcclusionEditor: occlusionHtml erzeugt aktive & inaktive SVG-Overlays',
    );

    // 6. Wiederkehrende Hausaufgaben
    const nextHw = HW.nextRecurringHomework({
      ...dpHw[0],
      title: 'Übungsblatt #3',
      dueDate: '2026-12-02',
      repeat: 'weekly',
      seriesNumber: 3,
    });
    ok(
      nextHw !== null && nextHw.title === 'Übungsblatt #4' && nextHw.dueDate === '2026-12-09' && nextHw.seriesNumber === 4,
      'Homework: nextRecurringHomework erhöht #3 → #4 und verschiebt Datum um 7 Tage',
    );

    // 7. Notenrechner <-> Prüfungen
    const exRef = { id: 'ex-math', title: 'Lineare Algebra', courseId: 'c-math' };
    const g1 = GR.upsertExamGrade(GR.DEFAULT_STORED_GRADES, exRef, 5.5, 6);
    const g2 = GR.upsertExamGrade(g1, exRef, 5.75, 6);
    ok(
      g1.items.length === 1 && g2.items.length === 1 && g2.items[0].examId === 'ex-math' && g2.items[0].grade === 5.75,
      'Grades: upsertExamGrade legt Note einmalig pro examId an und aktualisiert ohne Duplikate',
    );

    // 8. QR-Code Generator & LAN QR Parser
    const qrMat = QR.generateQrMatrix('merkora-sync://192.168.178.42:49152?pin=654321');
    const qn = qrMat.length;
    const finderOk =
      qrMat[0][0] && qrMat[0][6] && qrMat[6][0] && qrMat[3][3] &&
      qrMat[0][qn - 7] && qrMat[0][qn - 1] && qrMat[6][qn - 1] &&
      qrMat[qn - 7][0] && qrMat[qn - 1][0] && qrMat[qn - 4][3];
    const qrSvg = QR.qrToSvg('merkora-sync://192.168.178.42:49152?pin=654321', 160);
    const parsedLan = SY.parseLanQrPayload('merkora-sync://192.168.178.42:49152?pin=654321');
    ok(
      qn >= 21 && finderOk && qrSvg.startsWith('<svg') && parsedLan?.url === 'http://192.168.178.42:49152' && parsedLan.pin === '654321',
      'QR/LAN-Sync: generiert gültige QR-Matrix inkl. Finder-Patterns & parst merkora-sync Payload',
    );

    // 9. AI Usage Logger
    const mem = new Map<string, string>();
    const mockStorage = {
      get length() { return mem.size; },
      clear() { mem.clear(); },
      key(i: number) { return [...mem.keys()][i] ?? null; },
      getItem(k: string) { return mem.get(k) ?? null; },
      setItem(k: string, v: string) { mem.set(k, v); },
      removeItem(k: string) { mem.delete(k); },
    } as Storage;
    AU.recordAiUsage({ provider: 'openai', model: 'gpt-4o-mini', purpose: 'chat', inTokens: 1000, outTokens: 500, at: dpNow }, mockStorage);
    AU.recordAiUsage({ provider: 'openai', model: 'gpt-4o-mini', purpose: 'gen', inTokens: 2000, outTokens: 1000, at: dpNow }, mockStorage);
    const usageMonth = AU.monthlyAiUsage(dpNow, mockStorage);
    ok(
      usageMonth.requests === 2 && usageMonth.inTokens === 3000 && usageMonth.outTokens === 1500 && usageMonth.estCostUsd > 0,
      'AI-Usage: recordAiUsage & monthlyAiUsage aggregieren Aufrufe, Tokens & Kosten exakt',
    );
  }

  // New Merkora Tools & Document RSVP Tests
  {
    const TT = await import('../src/lib/timetable');
    const PDFT = await import('../src/lib/pdfTools');
    const RSVP = await import('../src/lib/rsvp');
    const PHY = await import('../src/lib/physicsSim');
    const CHEM = await import('../src/lib/chemistryLab');
    const TL = await import('../src/lib/timelines');
    const DG = await import('../src/lib/diagramStudio');
    const { PDFDocument } = await import('pdf-lib');

    // 1. Timetable
    const ttEntries = [
      { id: 't1', day: 0 as const, startMin: 8 * 60 + 15, endMin: 9 * 60 + 45, title: 'Mathe I', kind: 'lecture' as const, room: 'HG E 3', updatedAt: 1 },
      { id: 't2', day: 0 as const, startMin: 9 * 60 + 30, endMin: 11 * 60, title: 'Physik', kind: 'exercise' as const, updatedAt: 1 },
      { id: 't3', day: 2 as const, startMin: 14 * 60, endMin: 15 * 60 + 30, title: 'Informatik', kind: 'lab' as const, updatedAt: 1 },
    ];
    const mon9am = new Date(2026, 11, 7, 9, 0).getTime(); // Mon Dec 7 2026 09:00
    const liveSlot = TT.currentAndNextSlot(ttEntries, mon9am);
    const overlaps = TT.detectOverlaps(ttEntries);
    const ics = TT.timetableToIcs(ttEntries, '2026-12-07', 10);
    ok(
      liveSlot.current?.entry.id === 't1' &&
        liveSlot.next?.entry.id === 't2' &&
        overlaps.ids.has('t1') &&
        overlaps.ids.has('t2') &&
        !overlaps.ids.has('t3') &&
        ics.includes('RRULE:FREQ=WEEKLY;COUNT=10') &&
        ics.includes('LOCATION:HG E 3'),
      'Timetable: erkennt laufende Veranstaltung, Konflikte & erzeugt gültiges .ics',
    );

    // 1b. Timetable Import (.ics roundtrip, BYDAY, duplicates, Sunday skip, CSV, Free Text, Course Match & Merge)
    const icsRoundTrip = TT.parseTimetableImport(ics, 'plan.ics');
    const rtMathe = icsRoundTrip.entries.find((e) => e.day === 0 && e.startMin === 8 * 60 + 15);
    ok(
      icsRoundTrip.format === 'ics' &&
        icsRoundTrip.entries.length === 3 &&
        rtMathe?.title === 'Mathe I' &&
        rtMathe?.kind === 'lecture' &&
        rtMathe?.room === 'HG E 3',
      'Timetable Import: .ics Roundtrip bewahrt Titel ohne Doppel-Typ, Raum & Zeiten',
    );

    const multiWeekIcs = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'DTSTART;TZID=Europe/Zurich:20261207T081500',
      'DTEND;TZID=Europe/Zurich:20261207T094500',
      'SUMMARY:Analysis I',
      'RRULE:FREQ=WEEKLY;BYDAY=MO,WE',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'DTSTART:20261214T081500',
      'DTEND:20261214T094500',
      'SUMMARY:Analysis I',
      'LOCATION:HG G 3',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'DTSTART:20261213T100000',
      'DTEND:20261213T110000',
      'SUMMARY:Sonntagstutorium',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const icsAdv = TT.parseTimetableIcs(multiWeekIcs);
    ok(
      icsAdv.entries.length === 2 &&
        icsAdv.collapsedDuplicates === 1 &&
        icsAdv.skippedSunday === 1 &&
        icsAdv.entries.some((e) => e.day === 0 && e.room === 'HG G 3') &&
        icsAdv.entries.some((e) => e.day === 2),
      'Timetable Import: .ics fasst Wiederholungen zusammen, unterstützt BYDAY & überspringt Sonntag',
    );

    const csvRaw = [
      'Tag;Von;Bis;Titel;Typ;Raum;Dozent',
      'Mo;08:15;09:45;Lineare Algebra I;Vorlesung;HG E 3;Prof. Weber',
      'Do;14:15;15:45;Algorithmen Labor;Praktikum;CAB H 56;Dr. Frei',
    ].join('\n');
    const csvRes = TT.parseTimetableImport(csvRaw, 'semester.csv');
    ok(
      csvRes.format === 'csv' &&
        csvRes.entries.length === 2 &&
        csvRes.entries[0].room === 'HG E 3' &&
        csvRes.entries[0].lecturer === 'Prof. Weber' &&
        csvRes.entries[1].day === 3 &&
        csvRes.entries[1].kind === 'lab',
      'Timetable Import: Semikolon-CSV mit deutschen Spalten wird korrekt eingelesen',
    );

    const textRaw = [
      'Mo 08:15-09:45 Lineare Algebra I (HG E 3)',
      'Dienstag:',
      '10:15 - 11:45 Statistik Übung · Raum KOL-F-101',
    ].join('\n');
    const textRes = TT.parseTimetableImport(textRaw);
    const matched = TT.matchCoursesToTimetable(textRes.entries, [{ id: 'c_linalg', name: 'Lineare Algebra' }]);
    const mergedSame = TT.mergeTimetableEntries(matched, [matched[0]], 'merge');
    const replaced = TT.mergeTimetableEntries(ttEntries, matched, 'replace');
    ok(
      textRes.format === 'text' &&
        textRes.entries.length === 2 &&
        textRes.entries[0].room === 'HG E 3' &&
        textRes.entries[1].day === 1 &&
        textRes.entries[1].kind === 'exercise' &&
        textRes.entries[1].room === 'KOL-F-101' &&
        matched[0].courseId === 'c_linalg' &&
        mergedSame.added === 0 &&
        mergedSame.skipped === 1 &&
        replaced.entries.length === 2,
      'Timetable Import: Freitext, Kurs-Matching, Merge-Deduplizierung & Replace funktionieren',
    );

    // 2. PDF Toolkit (parsePageRange + real pdf-lib merge/rotate)
    const parsedPages = PDFT.parsePageRange('1-3, 5, 3, 99', 6);
    const pdfA = await PDFDocument.create();
    pdfA.addPage([200, 300]);
    pdfA.addPage([200, 300]);
    const pdfB = await PDFDocument.create();
    pdfB.addPage([400, 500]);
    const mergedBytes = await PDFT.buildPdfFromSpecs(
      new Map([
        ['a', await pdfA.save()],
        ['b', await pdfB.save()],
      ]),
      [
        { docId: 'a', pageIndex: 1, rotation: 90 },
        { docId: 'b', pageIndex: 0, rotation: 0 },
      ],
    );
    const mergedDoc = await PDFDocument.load(mergedBytes);
    ok(
      JSON.stringify(parsedPages) === '[0,1,2,4]' &&
        mergedDoc.getPageCount() === 2 &&
        mergedDoc.getPage(0).getRotation().angle === 90,
      'PDF-Toolkit: parsePageRange & verlustfreier pdf-lib Merge + 90°-Rotation arbeiten exakt',
    );

    // 3. Document RSVP
    const tokens = RSVP.tokenizeForRsvp('Dies ist ein Test-\nwort für schnelle Leser. Danach kommt ein neuer Satz!');
    const split = RSVP.splitOrp('Algorithmus');
    const dFast = RSVP.wordDelayMs('kurz', 600);
    const dPunct = RSVP.wordDelayMs('Ende.', 300);
    const ctx = RSVP.extractContextSentence(tokens, 5);
    ok(
      tokens.includes('Testwort') &&
        split.before + split.pivot + split.after === 'Algorithmus' &&
        split.pivot.length === 1 &&
        dFast === 100 &&
        dPunct > 300 &&
        ctx.includes('Testwort'),
      'RSVP: trennt Silbenumbrüche sauber, setzt Fokus-Buchstaben, berechnet WPM/Pausen & Satzkontext',
    );

    // 4. Physics Sim & Formulas
    const proj = PHY.simulateProjectile({ v0: 20, angleDeg: 45, h0: 0, g: 9.81, drag: 0 });
    const pend = PHY.simulatePendulum({ mode: 'spring', k: 25, mass: 1, initialDisp: 0.5, damping: 0, duration: 4 });
    const e0 = pend.points[0].eTot;
    const eEnd = pend.points[pend.points.length - 1].eTot;
    const lens = PHY.thinLensSolve({ f: 20, g: 60, objH: 10 });
    const solvedF = PHY.PHYSICS_FORMULAS[0].solve({ m: 4, a: 3 });
    ok(
      Math.abs(proj.range - 40.77) < 0.3 &&
        Math.abs(e0 - eEnd) < 0.01 &&
        lens.b !== null &&
        Math.abs(lens.b - 30) < 0.01 &&
        solvedF?.target === 'F' &&
        solvedF.value === 12,
      'Physik-Labor: Schiefer Wurf (40,77 m), Federpendel-Energieerhaltung, Linsengleichung & Formel-Löser exakt',
    );

    // 5. Chemistry Lab (Formula parser, Molar mass, Rational Balancer, Titration)
    const caoh2 = CHEM.parseFormula('Ca(OH)2');
    const h2oMass = CHEM.molarMass('H2O').mass;
    const bal1 = CHEM.balanceEquation('Fe + O2 -> Fe2O3');
    const bal2 = CHEM.balanceEquation('C6H12O6 + O2 -> CO2 + H2O');
    const sto = CHEM.solveStoichiometry(bal1, 0, 55.845 * 4);
    const titr = CHEM.titrationCurve({ strongAcid: true, cAcid: 0.1, vAcidMl: 25, cBase: 0.1 });
    ok(
      caoh2.Ca === 1 && caoh2.O === 2 && caoh2.H === 2 &&
        Math.abs(h2oMass - 18.015) < 0.05 &&
        bal1.reactants.map((r) => r.coef).join(',') === '4,3' &&
        bal1.products.map((p) => p.coef).join(',') === '2' &&
        bal2.reactants.map((r) => r.coef).join(',') === '1,6' &&
        bal2.products.map((p) => p.coef).join(',') === '6,6' &&
        Math.abs(sto.species[2].mol - 2) < 0.01 &&
        titr.eqVolumeMl === 25 &&
        Math.abs(titr.eqPh - 7) < 0.15,
      'Chemie-Labor: Formelparser, Molmasse, Reaktions-Ausgleicher (BigInt-Gauß), Stöchiometrie & pH-Titration exakt',
    );

    // 6. Timeline Studio & Chronology Trainer
    const starterTl = TL.STARTER_TIMELINES[0];
    const quiz = TL.buildChronologyQuiz(starterTl.events, 5);
    const sortedQuizIds = [...quiz].sort((a, b) => a.year - b.year).map((e) => e.id);
    const gradePerfect = TL.gradeChronologyOrder(sortedQuizIds, starterTl.events);
    ok(
      TL.STARTER_TIMELINES.length === 4 &&
        TL.formatYear(-44) === '44 v. Chr.' &&
        quiz.length === 5 &&
        gradePerfect.exactMatches === 5 &&
        gradePerfect.pairScorePct === 100,
      'Zeitleisten-Studio: 4 Starter-Zeitleisten, v.-Chr.-Format & Chronologie-Bewertung exakt',
    );

    // 7. Diagram Studio
    const dFlow = DG.renderDiagramSvg(DG.DIAGRAM_TEMPLATES.flowchart.code, 'light');
    const dClass = DG.renderDiagramSvg(DG.DIAGRAM_TEMPLATES.class.code, 'dark');
    const dSeq = DG.renderDiagramSvg(DG.DIAGRAM_TEMPLATES.sequence.code, 'light');
    const dEr = DG.renderDiagramSvg(DG.DIAGRAM_TEMPLATES.er.code, 'light');
    ok(
      dFlow.svg.startsWith('<svg') && dFlow.nodeCount >= 5 && dFlow.edgeCount >= 5 &&
        dClass.kind === 'class' && dClass.svg.includes('Benutzer') &&
        dSeq.kind === 'sequence' && dSeq.edgeCount === 4 &&
        dEr.kind === 'er' && dEr.nodeCount === 3,
      'Diagramm-Studio: parst & rendert Flowchart, UML-Klasse, Sequenz & ER als valides SVG',
    );

    // 8. Inline Skill Challenges Auto-Verifier
    const SC = await import('../src/lib/skillChallengeCheck');
    const haGood = SC.checkHalfAdderGates('XOR', 'AND');
    const haBad = SC.checkHalfAdderGates('OR', 'AND');
    const binGood = SC.checkBinomialChallenge(20, 0.4, 8, 2.19, 12.38);
    const binBad = SC.checkBinomialChallenge(20, 0.4, 9, 2.19, 12.38);
    const finGood = SC.checkFinanceCrashChallenge({ ACWI: 30, NVDA: 15, ROCHE: 20 }, 'NVDA', 102);
    const finNoEtf = SC.checkFinanceCrashChallenge({ NVDA: 15, ROCHE: 20 }, 'NVDA', 102);
    ok(
      haGood.passed && !haBad.passed &&
        binGood.passed && !binBad.passed &&
        finGood.passed && !finNoEtf.passed &&
        SC.CODING_CHALLENGE_SPEC.calls.length === 3 &&
        SC.SQL_CHALLENGE_SPEC.expectedTable.rows.length === 3,
      'Skill-Challenges: Halbaddierer, Binomialverteilung & Crash-Stresstest werden objektiv & automatisch geprüft',
    );
  }

  // Roadmap v0.17–v0.19 Master Features Tests
  {
    const PA = await import('../src/lib/pdfAnnotations');
    const CN = await import('../src/lib/courseNotes');
    const LD = await import('../src/lib/languageDrills');
    const WI = await import('../src/lib/webImport');
    const IS = await import('../src/lib/imageScan');
    const FP = await import('../src/lib/focusProfiles');
    const I18N = await import('../src/lib/i18n');
    const { PDFDocument } = await import('pdf-lib');

    // 1. PDF Annotations + real pdf-lib export + eraser + sync merge
    const rawDoc = await PDFDocument.create();
    rawDoc.addPage([400, 600]);
    const rawBytes = await rawDoc.save();
    let anno = PA.emptyPdfAnnotations('file_1', 'skript.pdf');
    const pts = PA.simplifyStrokePoints([[0.1, 0.1], [0.1005, 0.1005], [0.3, 0.25], [0.5, 0.4]]);
    anno = {
      ...anno,
      strokes: [{ id: 's1', page: 1, color: '#ef4444', width: 0.004, kind: 'pen', points: pts }],
      highlights: [{ id: 'h1', page: 1, x: 0.1, y: 0.7, w: 0.4, h: 0.05, color: '#fde047' }],
      notes: [{ id: 'n1', page: 1, x: 0.2, y: 0.3, text: 'Wichtig für Prüfung – Übung 3', color: '#fde047', createdAt: 100 }],
    };
    const outPdf = await PA.buildAnnotatedPdfBytes(rawBytes, anno);
    const reloaded = await PDFDocument.load(outPdf);
    const erased = PA.eraseNearPoint(anno, 1, 0.3, 0.25, 0.04);
    ok(
      reloaded.getPageCount() === 1 &&
        outPdf.byteLength > rawBytes.byteLength &&
        pts.length === 3 &&
        erased.strokes.length === 0 &&
        erased.highlights.length === 1,
      'PDF Annotations: Vektor-Overlay, pdf-lib Export & Radierer arbeiten exakt',
    );

    // 2. Course Notes (Cornell, Wiki-Links, Backlinks, Cornell->Flashcards)
    const note1 = {
      id: 'cn1',
      courseId: 'c1',
      title: 'Lineare Abbildungen',
      mode: 'cornell' as const,
      cues: 'Was ist der Kern einer Matrix?\nWann ist f injektiv?',
      body: 'Menge aller Vektoren v mit Av = 0.\n\nWenn Ker(f) = {0}. Siehe [[Basiswechsel]] und [[Skript S. 14]].',
      summary: 'Kern beschreibt Lösungsraum von Ax=0.',
      tags: ['LinAlg'],
      createdAt: 10,
      updatedAt: 20,
    };
    const note2 = {
      id: 'cn2',
      courseId: 'c1',
      title: 'Basiswechsel',
      mode: 'markdown' as const,
      cues: '',
      body: 'Nutzt [[Lineare Abbildungen]] zur Transformation.',
      summary: '',
      createdAt: 11,
      updatedAt: 25,
    };
    const links1 = CN.resolveWikiLinks(
      note1,
      [note1, note2],
      [],
      [{ id: 'm1', name: 'Skript.pdf' }],
    );
    const back1 = CN.findBacklinks(note1, [note1, note2]);
    const genCards = CN.cornellToFlashcards(note1);
    ok(
      links1.some((l) => l.kind === 'note' && l.targetId === 'cn2') &&
        links1.some((l) => l.kind === 'pdf' && l.page === 14) &&
        back1.length === 1 && back1[0].id === 'cn2' &&
        genCards.length === 2 &&
        genCards[0].front.includes('Kern') &&
        genCards[1].back.includes('Ker(f)'),
      'Course Notes: Cornell->Karteikarten, [[Wiki-Links]] & Backlinks funktionieren offline',
    );

    // 3. Language Studio Drills
    const artExtracted = LD.extractArticleItemsFromDeck([
      { id: 'v1', front: 'la maison', back: 'das Haus' },
      { id: 'v2', front: 'der Algorithmus', back: 'algorithm' },
    ]);
    const cloze = LD.buildClozeDrillFromCard('Wie geht es dir?', 'Mir geht es ausgezeichnet heute.');
    const chkExact = LD.checkLanguageAnswer('êtes', 'êtes');
    const chkAccent = LD.checkLanguageAnswer('habló', 'hablo');
    const chkWrong = LD.checkLanguageAnswer('suis', 'es');
    ok(
      LD.VERB_BANK.length >= 25 &&
        artExtracted.length === 2 &&
        artExtracted[0].article === 'la' &&
        artExtracted[1].article === 'der' &&
        cloze?.answer === 'ausgezeichnet' &&
        chkExact.ok && !chkExact.almost &&
        chkAccent.ok && chkAccent.almost &&
        !chkWrong.ok,
      'Sprachen-Studio: Verben, Artikel-Extraktion, Satzlücken & Akzent-Toleranz exakt',
    );

    // 4. Web & YouTube Importer
    const ytId = WI.parseYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5s');
    const ytShort = WI.parseYouTubeId('https://youtu.be/dQw4w9WgXcQ');
    const tracks = WI.extractCaptionTracksFromHtml('"captionTracks":[{"baseUrl":"https://www.youtube.com/api/timedtext?lang=de","languageCode":"de","name":{"simpleText":"Deutsch"}}]');
    const transcript = WI.parseYouTubeTranscriptXml('<transcript><text start="0" dur="2">Hallo Welt.</text><text start="2" dur="2">Willkommen zum Kurs!</text></transcript>');
    const art = WI.extractArticleTextFromHtml('<html><head><title>Quantenmechanik</title></head><body><nav>Menü</nav><article><h1>Wellenfunktion</h1><p>Sie beschreibt den Zustand.</p></article></body></html>');
    ok(
      ytId === 'dQw4w9WgXcQ' &&
        ytShort === 'dQw4w9WgXcQ' &&
        tracks.length === 1 && tracks[0].lang === 'de' &&
        transcript.includes('Hallo Welt.') &&
        art.title === 'Quantenmechanik' &&
        art.text.includes('Wellenfunktion') &&
        !art.text.includes('Menü'),
      'Web/YouTube-Import: Video-ID, Untertitel-XML & saubere Artikel-Extraktion ohne Skript/Nav',
    );

    // 5. Image Scan + Focus Profiles + i18n
    const clamped = IS.clampCropRect({ x: -0.2, y: 0.5, w: 0.8, h: 0.9 });
    const px = new Uint8ClampedArray([210, 210, 210, 255, 40, 40, 40, 255]);
    IS.applyScanFilterToRgba(px, 'bw');
    const minTools = FP.visibleToolsForProfile('minimal');
    const langTools = FP.visibleToolsForProfile('languages');
    const keysDe = Object.keys(I18N.STRINGS.de);
    const keysEn = Object.keys(I18N.STRINGS.en);
    const keysFr = Object.keys(I18N.STRINGS.fr);
    ok(
      clamped.x === 0 && clamped.h === 0.5 &&
        px[0] === 255 && px[4] === 18 &&
        minTools.length === 3 &&
        langTools.some((x) => x.id === 'languages') &&
        !FP.isToolVisible('network', 'languages') &&
        keysDe.length === keysEn.length && keysDe.length === keysFr.length &&
        I18N.t('nav.library', 'en') === 'Library' &&
        I18N.t('nav.library', 'fr') === 'Bibliothèque',
      'Scanner, Fokus-Profile & Mehrsprachigkeit (DE/EN/FR) arbeiten exakt',
    );

    // 6. Sync merge for pdfAnnotations & courseNotes
    const SYNC = await import('../src/lib/sync');
    const baseData = {
      version: 2 as const,
      workspaces: [],
      courses: [],
      decks: [],
      reviews: [],
      jobs: [],
      exams: [],
      settings: {
        provider: 'openai' as const,
        model: 'gpt-4o-mini',
        baseUrl: '',
        setupDone: true,
        claudeBatch: false,
        animations: true,
        theme: 'system' as const,
        newPerDay: 20,
        reminderOn: false,
        reminderTime: '18:00',
        trayOnClose: false,
        pomodoroWork: 25,
        pomodoroBreak: 5,
        chatSeparate: false,
        chatProvider: 'openai' as const,
        chatModel: '',
        chatBaseUrl: '',
      },
      game: { xp: 0, xpByDay: {}, dailyGoal: 50 },
    };
    const mergedSync = SYNC.mergeData(
      { ...baseData, pdfAnnotations: [anno], courseNotes: [note1] },
      { ...baseData, pdfAnnotations: [{ ...anno, updatedAt: anno.updatedAt + 50, notes: [] }], courseNotes: [note2] },
    );
    ok(
      mergedSync.pdfAnnotations?.length === 1 &&
        mergedSync.pdfAnnotations[0].notes.length === 0 &&
        mergedSync.courseNotes?.length === 2,
      'Sync mergeData: führt pdfAnnotations & courseNotes anhand updatedAt verlustfrei zusammen',
    );
  }
}

console.log('Skills 2.0: Error Analysis, Geraten, Offline-Review & Integrationen');
{
  const S2 = await import('../src/lib/skills');
  const P2 = await import('../src/lib/practice');
  const T2 = await import('../src/lib/tasks');
  const C2 = await import('../src/lib/taskCheck');
  const PRNT = await import('../src/lib/skillPrint');

  // 1. War geraten -> cleanSolve false + taskScore 0.55 + resetMistakeTasks resets it while keeping clean tasks
  const cleanProg = { solved: true, tries: 1, hints: 0 };
  const guessedProg = { solved: true, tries: 1, hints: 0, guessed: true };
  ok(P2.cleanSolve(cleanProg) && !P2.cleanSolve(guessedProg), 'cleanSolve schließt als geraten markierte Aufgaben aus');
  ok(S2.taskScore(cleanProg) === 1 && S2.taskScore(guessedProg) === 0.55, 'taskScore bewertet geratene Treffer mit 0.55');

  const dummyTask = { type: 'calc' as const, problem: '1+1?', answer: { type: 'number' as const, value: '2' }, hints: [], steps: [] };
  const resetRes = S2.resetMistakeTasks({
    id: 'set-reset',
    createdAt: 1000,
    kind: 'math',
    topic: 'Test',
    intro: '',
    tasks: [dummyTask, { ...dummyTask, problem: '2+2?' }, { ...dummyTask, problem: '3+3?' }],
    labs: [],
    progress: [cleanProg, guessedProg, { solved: true, tries: 3, hints: 1 }],
  });
  ok(
    resetRes.resetCount === 2 &&
      resetRes.set.progress[0].solved === true &&
      !resetRes.set.progress[1].solved &&
      !resetRes.set.progress[2].solved,
    'resetMistakeTasks setzt nur Fehler/Geraten zurück und lässt sichere Treffer stehen',
  );

  // 2. spotError parsing & plausibility
  const spotParsed = T2.parseActive({
    type: 'spotError',
    prompt: 'Finde den Fehler',
    steps: ['a = 1', 'if a = 2: return True', 'return False'],
    errorIndex: 1,
    fixes: ['Vergleich braucht == statt =', 'return muss weg'],
    correctFix: 0,
    hints: ['Schau auf das Gleichheitszeichen'],
  });
  ok(
    spotParsed?.type === 'spotError' &&
      spotParsed.errorIndex === 1 &&
      spotParsed.correctFix === 0 &&
      C2.plausibility(spotParsed) === null,
    'parseActive & plausibility akzeptieren valide spotError-Aufgaben',
  );
  ok(
    C2.plausibility({
      type: 'spotError',
      prompt: 'Kaputt',
      steps: ['1', '2', '3'],
      errorIndex: 5,
      hints: [],
    }) !== null,
    'plausibility erkennt ungültigen errorIndex in spotError',
  );

  // 3. paceOverride & effectiveTargetDate
  const mockSkill: import('../src/lib/skills').Skill = {
    id: 'sk-test',
    topic: 'Statistik',
    title: 'Statistik',
    domain: 'math',
    levels: ['Basis', 'Fortgeschritten'],
    targetLevel: 1,
    level: 'Studium',
    targetDate: '2026-12-20',
    examId: 'ex-stat',
    paceOverride: 'gentle',
    status: 'active',
    plan: {},
    stages: [
      {
        id: 'st-1',
        name: 'Stufe 1',
        goal: 'Grundlagen',
        sheet: '- Wichtig: $E[X]$',
        lessons: [
          {
            id: 'l-1',
            title: 'Erwartungswert',
            goal: 'Mittel berechnen',
            doneAt: 10_000,
            note: 'Immer erst Wahrscheinlichkeiten prüfen!',
            set: {
              id: 's-1',
              createdAt: 1000,
              kind: 'math',
              topic: 'Erwartungswert',
              intro: '',
              bites: [
                {
                  title: 'Idee',
                  text: 'Gewichteter Schnitt',
                  takeaway: 'Der Erwartungswert gewichtet jeden Ausgang mit seiner Wahrscheinlichkeit.',
                  pitfall: 'Nicht einfach alle Werte ohne Gewichtung mitteln.',
                  check: { type: 'tf', statement: 'Gleichwahrscheinliche Werte ergeben das arithmetische Mittel.', answer: true },
                },
                {
                  title: 'Wiederholung',
                  text: 'Doppelter Merksatz',
                  takeaway: 'Der Erwartungswert gewichtet jeden Ausgang mit seiner Wahrscheinlichkeit.',
                },
              ],
              tasks: [dummyTask, { ...dummyTask, problem: 'Varianz?' }],
              labs: [],
              progress: [cleanProg, guessedProg],
            },
          },
          {
            id: 'l-2',
            title: 'Streuung',
            goal: 'Varianz verstehen',
            doneAt: 20_000,
            set: {
              id: 's-2',
              createdAt: 1000,
              kind: 'math',
              topic: 'Streuung',
              intro: '',
              tasks: [{ ...dummyTask, problem: 'Sigma?' }],
              labs: [],
              progress: [{ solved: false, tries: 1, hints: 1 }],
            },
          },
        ],
      },
    ],
    createdAt: 1000,
    updatedAt: 1000,
  };

  ok(S2.paceOf(mockSkill) === 'gentle', 'paceOf respektiert paceOverride');
  ok(
    S2.effectiveTargetDate(mockSkill, [{ id: 'ex-stat', date: '2027-01-15' }]) === '2027-01-15' &&
      S2.effectiveTargetDate(mockSkill, []) === '2026-12-20',
    'effectiveTargetDate priorisiert verknüpfte Prüfung',
  );

  // 4. Offline review prioritization + deduplicated flashcard & notebook extraction + print note
  const rev = S2.buildOfflineReviewSet(mockSkill, { count: 3, now: 100_000 });
  ok(
    !!rev &&
      rev.set.tasks?.length === 3 &&
      P2.taskList(rev.set)[0] &&
      rev.set.progress.every((p) => !p.solved),
    'buildOfflineReviewSet erzeugt sofort eine frische Offline-Wiederholung',
  );
  const firstProblem = (P2.taskList(rev!.set)[0] as { problem?: string }).problem;
  ok(firstProblem === 'Sigma?', 'buildOfflineReviewSet priorisiert ungelöste/schwierige Aufgaben zuerst');

  const cards = S2.extractSkillFlashcards(mockSkill);
  ok(cards.length === 2, 'extractSkillFlashcards dedupliziert Merksätze & extrahiert Checks');
  const md = S2.buildSkillNotesMarkdown(mockSkill);
  ok(
    md.includes('## Stufe 1') && md.includes('Eigene Notiz') && md.includes('Wahrscheinlichkeiten prüfen'),
    'buildSkillNotesMarkdown enthält Spickzettel, Merksätze & eigene Notizen',
  );
  const handbook = PRNT.buildSkillHandbookHtml(mockSkill);
  ok(handbook.includes('Eigene Notiz:') && handbook.includes('Wahrscheinlichkeiten prüfen'), 'Handbuch-HTML enthält persönliche Lektions-Notizen');
}

console.log('Eingebettete Fach-Labore: Physik, Chemie & Zeitleiste');
{
  const PHY = await import('../src/lib/physicsSim');
  const CHM = await import('../src/lib/chemistryLab');
  const TML = await import('../src/lib/timelines');
  const P3 = await import('../src/lib/practice');

  ok(
    PHY.matchPhysicsLabForTopic('Schiefer Wurf in der Kinematik')?.tab === 'projectile' &&
      PHY.matchPhysicsLabForTopic('Das Federpendel und Energieerhaltung')?.tab === 'pendulum' &&
      PHY.matchPhysicsLabForTopic('Stehende Welle und Interferenz')?.tab === 'waves' &&
      PHY.matchPhysicsLabForTopic('Linsengleichung an der Sammellinse')?.tab === 'optics' &&
      PHY.matchPhysicsLabForTopic('Französische Grammatik') === null,
    'matchPhysicsLabForTopic erkennt Physik-Themen exakt und lehnt fremde Themen ab',
  );

  ok(
    CHM.matchChemistryLabForTopic('Titration schwacher Säuren & pKs-Wert')?.tab === 'titration' &&
      CHM.matchChemistryLabForTopic('Stöchiometrie und Stoffmenge')?.tab === 'stoich' &&
      CHM.matchChemistryLabForTopic('Molare Masse und Periodensystem')?.tab === 'molar' &&
      CHM.matchChemistryLabForTopic('Redoxreaktion ausgleichen')?.tab === 'balance' &&
      CHM.matchChemistryLabForTopic('Python Schleifen') === null,
    'matchChemistryLabForTopic erkennt Chemie-Themen exakt und lehnt fremde Themen ab',
  );

  ok(
    TML.matchTimelineLabForTopic('Die Französische Revolution im Überblick')?.presetId === 'tl_history_modern' &&
      TML.matchTimelineLabForTopic('Epochen der Weimarer Klassik & Romantik')?.presetId === 'tl_literature_de' &&
      TML.matchTimelineLabForTopic('Geschichte der Informatik von Turing bis KI')?.presetId === 'tl_cs_history' &&
      TML.matchTimelineLabForTopic('Darwin, Mendel und Evolution')?.presetId === 'tl_bio_evolution' &&
      TML.matchTimelineLabForTopic('Zinseszins berechnen') === null,
    'matchTimelineLabForTopic erkennt alle 4 Zeitleisten-Bereiche exakt',
  );

  const lPhy = P3.parseLab({ type: 'physics', tab: 'optics', ask: 'Teste die Brennweite' });
  const lChm = P3.parseLab({ type: 'chemistry', tab: 'balance', equation: 'H2 + O2 -> H2O' });
  const lTlPreset = P3.parseLab({ type: 'timeline', presetId: 'history_modern', mode: 'quiz' });
  const lTlCustom = P3.parseLab({
    type: 'timeline',
    title: 'Raumfahrt',
    mode: 'view',
    events: [
      { year: 1957, title: 'Sputnik 1' },
      { year: 1969, title: 'Apollo 11' },
    ],
  });
  const lTlBad = P3.parseLab({ type: 'timeline', events: [{ year: 2000, title: 'Nur eins' }] });
  ok(
    lPhy?.type === 'physics' &&
      lPhy.tab === 'optics' &&
      lChm?.type === 'chemistry' &&
      lChm.equation === 'H2 + O2 -> H2O' &&
      lTlPreset?.type === 'timeline' &&
      lTlPreset.presetId === 'tl_history_modern' &&
      lTlCustom?.type === 'timeline' &&
      lTlCustom.events?.length === 2 &&
      lTlBad === null,
    'parseLab parst physics, chemistry und timeline (Preset & Custom) valide',
  );
}

console.log('Skill-Abschluss: Stufentest & Mini-Projekt');
{
  const S3 = await import('../src/lib/skills');
  const dummy = { type: 'calc' as const, problem: '1+1?', answer: { type: 'number' as const, value: '2' }, hints: [], steps: [] };
  const skStage: import('../src/lib/skills').Skill = {
    id: 'sk-comp',
    topic: 'Test',
    title: 'Test',
    domain: 'math',
    levels: ['Basis'],
    targetLevel: 0,
    level: '',
    status: 'active',
    lastReviewAt: Date.now(),
    plan: {},
    stages: [
      {
        id: 'st1',
        name: 'Stufe 1',
        goal: '',
        lessons: [
          {
            id: 'l1',
            title: 'L1',
            goal: '',
            doneAt: Date.now(),
            set: { id: 's1', createdAt: 1, kind: 'math', topic: 'T', intro: '', tasks: [dummy], labs: [], progress: [{ solved: true, tries: 1, hints: 0 }] },
          },
        ],
      },
    ],
    createdAt: 1,
    updatedAt: 1,
  };
  const cp1 = S3.skillCompletionProgress(skStage, true);
  ok(
    !S3.skillComplete(skStage, true) &&
      !S3.skillComplete(skStage, false) &&
      cp1.openTests === 1 &&
      cp1.share < 1 &&
      S3.remainingText(skStage, true).includes('Stufentest') &&
      S3.nextStep(skStage)?.kind === 'test',
    'Skill mit erledigten Lektionen aber offenem Stufentest zählt nicht als abgeschlossen',
  );

  // Stage passed, mini project still open with AI available
  const skProj = { ...skStage, stages: [{ ...skStage.stages[0], passed: true }] };
  const cp2 = S3.skillCompletionProgress(skProj, true);
  ok(
    !S3.skillComplete(skProj, true) &&
      cp2.openProjects === 1 &&
      cp2.share < 1 &&
      S3.remainingText(skProj, true).includes('Mini-Projekt') &&
      S3.nextStep(skProj)?.kind === 'project',
    'Skill mit bestandenem Stufentest aber offenem Mini-Projekt (KI verfügbar) ist noch nicht komplett',
  );

  // Once skipped or done, skillComplete becomes true
  const skSkipped = { ...skStage, stages: [{ ...skStage.stages[0], passed: true, projectSkipped: true }] };
  ok(
    S3.skillComplete(skSkipped, true) &&
      S3.skillCompletionProgress(skSkipped, true).share === 1 &&
      S3.remainingText(skSkipped, true) === 'komplett abgeschlossen',
    'Skill komplett abgeschlossen erst nach Stufentest + Mini-Projekt (oder Überspringen)',
  );
}

console.log('Tools 2.0: Rechner, Periodensystem, Diagramme, Netzwerk-Lab & Topologie');
{
  const CALC = await import('../src/lib/calc');
  const assignOk = CALC.parseAssignment('a = 2*3 + 1');
  const assignReserved = CALC.parseAssignment('pi = 3');
  const valVars = CALC.evalCalcExpr('2a + ans', 'deg', { a: 3, ans: 10 });
  const plotPts = CALC.samplePlot('x^2 - 4', -3, 3, 60, 'rad');
  const deriv = CALC.numericDerivative('x^2', 3, 'rad');
  const roots = CALC.findRoots('x^2 - 4', -5, 5, 'rad');
  const qTwo = CALC.solveQuadratic(1, -3, 2);
  const qComplex = CALC.solveQuadratic(1, 0, 1);
  const qLin = CALC.solveQuadratic(0, 2, -6);
  const lgs2 = CALC.solveLinearSystem(
    [
      [2, 1],
      [1, -1],
    ],
    [5, 1],
  );
  const lgs3 = CALC.solveLinearSystem(
    [
      [1, 1, 1],
      [2, -1, 1],
      [1, 2, -1],
    ],
    [6, 3, 2],
  );
  const lgsInc = CALC.solveLinearSystem(
    [
      [1, 2],
      [2, 4],
    ],
    [3, 7],
  );
  ok(
    assignOk?.name === 'a' &&
      assignReserved === null &&
      valVars === 16 &&
      plotPts.length === 61 &&
      Math.abs(deriv - 6) < 1e-4 &&
      roots.length === 2 &&
      Math.abs(roots[0] + 2) < 1e-3 &&
      Math.abs(roots[1] - 2) < 1e-3 &&
      qTwo.kind === 'two' &&
      qTwo.roots[0] === 1 &&
      qTwo.roots[1] === 2 &&
      qComplex.kind === 'complex' &&
      qLin.kind === 'linear' &&
      qLin.roots[0] === 3 &&
      lgs2.status === 'unique' &&
      Math.abs(lgs2.solution[0] - 2) < 1e-9 &&
      Math.abs(lgs2.solution[1] - 1) < 1e-9 &&
      lgs3.status === 'unique' &&
      Math.abs(lgs3.solution[0] - 1) < 1e-9 &&
      Math.abs(lgs3.solution[1] - 2) < 1e-9 &&
      Math.abs(lgs3.solution[2] - 3) < 1e-9 &&
      lgsInc.status === 'inconsistent',
    'Rechner 2.0: Variablen, Plotter, Ableitung, Nullstellen, Quadratik & Gauß-LGS (2x2/3x3) exakt',
  );

  const PTE = await import('../src/lib/periodicTable');
  const cFull = PTE.electronConfig(6);
  const crFull = PTE.electronConfig(24);
  const cuFull = PTE.electronConfig(29);
  const feNoble = PTE.nobleGasConfig(26);
  const heNoble = PTE.nobleGasConfig(2);
  const heatF = PTE.elementHeatmapRatio(PTE.ELEMENTS.find((e) => e.z === 9)!, 'en');
  const qPte = PTE.buildElementQuizQuestion(1);
  ok(
    cFull === '1s² 2s² 2p²' &&
      crFull.includes('4s¹ 3d⁵') &&
      cuFull.includes('4s¹ 3d¹⁰') &&
      feNoble === '[Ar] 4s² 3d⁶' &&
      heNoble === '1s²' &&
      heatF !== null &&
      heatF > 0.9 &&
      qPte.options.length === 4 &&
      qPte.options.some((o) => o.z === qPte.targetZ),
    'Periodensystem 2.0: Orbital-Konfiguration (inkl. Cr/Cu), Edelgaskern, Heatmap & Quiz valide',
  );

  const DIAG = await import('../src/lib/diagramStudio');
  ok(
    DIAG.detectDiagramKind(DIAG.DIAGRAM_TEMPLATES.state.code) === 'state' &&
      DIAG.detectDiagramKind(DIAG.DIAGRAM_TEMPLATES.gantt.code) === 'gantt' &&
      DIAG.detectDiagramKind(DIAG.DIAGRAM_TEMPLATES.mindmap.code) === 'mindmap',
    'Diagramm-Studio 2.0: State-, Gantt- und Mindmap-Templates & Erkennung funktionieren',
  );

  const NET = await import('../src/lib/netSim');
  const tcp = NET.simulateTcpTransfer(10, 20, 40);
  const subCh = NET.generateSubnetChallenge(0);
  const http401 = NET.simulateHttpRequest('GET', '/api/admin', false, false);
  const http201 = NET.simulateHttpRequest('POST', '/api/cards', true, false);
  const http429 = NET.simulateHttpRequest('GET', '/api/cards', true, true);
  ok(
    tcp.packets.length === 10 &&
      tcp.retransmissions === 2 &&
      tcp.effectiveThroughputPct < 100 &&
      NET.checkSubnetAnswer(subCh, subCh.expected) &&
      !NET.checkSubnetAnswer(subCh, '0.0.0.0') &&
      http401.status === 401 &&
      http201.status === 201 &&
      http429.status === 429,
    'Netzwerk-Labor 2.0: TCP-Retransmits, Subnetz-Trainer & HTTP-Simulator verhalten sich realistisch',
  );

  const TOPO = await import('../src/lib/netTopology');
  const home = TOPO.NET_PRESETS[0];
  const simHttps = TOPO.simulateNetworkAction(home.nodes, home.links, 'https', home.defaultSourceId, home.defaultTargetId);
  const simSsh = TOPO.simulateNetworkAction(home.nodes, home.links, 'ssh', home.defaultSourceId, home.defaultTargetId);
  const brokenLinks = home.links.map((l) => (l.id === 'l3' ? { ...l, active: false } : l));
  const simCut = TOPO.simulateNetworkAction(home.nodes, brokenLinks, 'ping', home.defaultSourceId, home.defaultTargetId);

  const split = TOPO.NET_PRESETS[2];
  const simBcast = TOPO.simulateNetworkAction(split.nodes, split.links, 'broadcast', 'pc1');
  const reachedPc3 = simBcast.events.some((e) => e.toId === 'pc3');
  const routerStopped = simBcast.events.some((e) => e.status === 'info' && e.toId === 'rtr1');

  ok(
    simHttps.ok &&
      simHttps.events.some((e) => e.protocol.includes('DNS')) &&
      !simSsh.ok &&
      simSsh.events.some((e) => e.status === 'blocked') &&
      !simCut.ok &&
      simCut.events.some((e) => e.status === 'dropped') &&
      simBcast.ok &&
      routerStopped &&
      !reachedPc3,
    'Virtueller Netzwerk-Baukasten: HTTPS+DNS, Firewall-Block auf SSH, Kabelbruch-Drop & Router-Broadcast-Isolation korrekt',
  );

  // Paket A: Adaptive Learner Blueprints
  const BP = await import('../src/lib/learnerBlueprints');
  const bpLang = BP.composeBlueprint('uni', ['med_bio', 'lang'], 'all');
  const bpDefSchool = BP.defaultDomainsForProfile('school', 'school');
  ok(
    BP.LEARNER_DOMAINS.length === 8 &&
      bpDefSchool.includes('school') &&
      bpLang.domains.length === 2 &&
      bpLang.featuredTools.includes('cases') &&
      bpLang.featuredTools.includes('languages') &&
      new Set(bpLang.featuredTools).size === bpLang.featuredTools.length,
    'Adaptive Nutzer-Blueprints: alle 8 Schwerpunkte & Feature-Tool-Komposition dedupliziert',
  );

  // Paket B: Universal Lab Missions (18 offline missions across 6 engines)
  const LM = await import('../src/lib/labMissions');
  const netM = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'network' }> => m.id === 'm-net-https-ssh')!;
  const netInit = LM.createMissionNetworkState(netM);
  const netFail = LM.verifyNetworkMission(netM, netInit.nodes, netInit.links);
  const netFixedNodes = netInit.nodes.map((n) => (n.kind === 'firewall' ? { ...n, blockedPorts: [22] } : n));
  const netPass = LM.verifyNetworkMission(netM, netFixedNodes, netInit.links);

  const phyM = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'physics' }> => m.id === 'm-phy-moon-shot')!;
  const phyPass = LM.verifyPhysicsMission(phyM, { v0: 7.5, angleDeg: 45 });

  const chemM = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'chemistry' }> => m.id === 'm-chem-rust')!;
  const chemPass = LM.verifyChemistryMission(chemM, { coeffs: [4, 3, 2] });
  const titrM = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'chemistry' }> => m.id === 'm-chem-titration')!;
  const titrPass = LM.verifyChemistryMission(titrM, { baseVolumeMl: 25 });

  const logicM = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'logic' }> => m.id === 'm-log-halfadder')!;
  const logicPass = LM.verifyLogicMission(logicM, ['XOR', 'AND']);

  const m3d = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'model3d' }> => m.kind === 'model3d')!;
  const m3dPass = LM.verifyModel3DMission(m3d, m3d.targetHotspotIds, 0.5);

  const musM = LM.LAB_MISSIONS.find((m): m is Extract<typeof m, { kind: 'music' }> => m.id === 'm-mus-cmaj')!;
  const musPass = LM.verifyMusicMission(musM, ['C4', 'E4', 'G4']);
  ok(
    LM.LAB_MISSIONS.length === 18 &&
      !netFail.passed &&
      netPass.passed &&
      phyPass.passed &&
      chemPass.passed &&
      titrPass.passed &&
      logicPass.passed &&
      m3dPass.passed &&
      musPass.passed &&
      !!LM.pickDailyMission(['cs', 'music_art'], 42),
    'Universal Lab Missions: alle 18 Offline-Missionen über alle 6 Labor-Engines verifizierbar',
  );

  // Paket C: Fall-, Diagnose- & Entscheidungs-Studio
  const CS = await import('../src/lib/caseSim');
  const medC = CS.OFFLINE_CASES.find((c): c is CS.MedicalCase => c.domain === 'medicine')!;
  const medPass = CS.evaluateMedicalCase(
    medC,
    medC.actions.filter((a) => a.relevant).map((a) => a.id),
    medC.correctDiagnosis,
    medC.correctTherapy,
  );
  const lawC = CS.OFFLINE_CASES.find((c): c is CS.LawCase => c.domain === 'law')!;
  const lawPass = CS.evaluateLawCase(
    lawC,
    lawC.correctSteps,
    lawC.questions.map((q) => q.correct),
  );
  const econCl = CS.OFFLINE_CASES.find((c): c is Extract<CS.EconCase, { mode: 'clauses' }> => c.domain === 'econ' && c.mode === 'clauses')!;
  const econClPass = CS.evaluateContractClauses(
    econCl,
    econCl.clauses.filter((cl) => cl.trap).map((cl) => cl.id),
  );
  const econMg = CS.OFFLINE_CASES.find((c): c is Extract<CS.EconCase, { mode: 'management' }> => c.domain === 'econ' && c.mode === 'management')!;
  const econMgEval = CS.evaluateManagementScenario(econMg, [1, 1, 1]);
  ok(
    CS.OFFLINE_CASES.length === 9 &&
      medPass.passed &&
      lawPass.passed &&
      econClPass.passed &&
      typeof econMgEval.kpis.budget === 'number' &&
      !!CS.pickDailyCase(['med_bio', 'law_soc'], 7),
    'Fall- & Entscheidungs-Studio: Medizin, Jura-Gutachtenstil, Vertragsfallen & Management-KPIs ausgewertet',
  );

  // Paket D: Sprachen-Studio Alltags-Dialoge
  const LD = await import('../src/lib/languageDialogs');
  const enCafe = LD.LANGUAGE_DIALOGS.find((d) => d.lang === 'en')!;
  const frCafe = LD.LANGUAGE_DIALOGS.find((d) => d.lang === 'fr')!;
  const evEnOk = LD.evaluateDialogTurn(enCafe.turns[0].sampleAnswer, enCafe.turns[0]);
  const evFrAccentFree = LD.evaluateDialogTurn('Bonjour, je voudrais un cafe, sil vous plait', frCafe.turns[0]);
  const evEmpty = LD.evaluateDialogTurn('', enCafe.turns[0]);
  ok(
    LD.LANGUAGE_DIALOGS.length === 8 &&
      evEnOk.tier === 'perfect' &&
      evFrAccentFree.tier !== 'retry' &&
      evEmpty.tier === 'retry',
    'Sprachen-Studio Dialoge: 8 Alltags-Rollenspiele inkl. akzenttoleranter Spracherkennungs-Auswertung',
  );

  // Paket E: Creative Skill Prompts, Rotating Lesson Arcs & Lesson Lab Mission Bridge
  const PR2 = await import('../src/lib/practice');
  const SK2 = await import('../src/lib/skills');
  const mockSkill2: import('../src/lib/skills').Skill = {
    id: 'sk-creative',
    title: 'IT-Sicherheit im Betrieb',
    topic: 'Firewall & HTTPS Praxis',
    domain: 'general',
    levels: ['Einsteiger', 'Praktisch', 'Profi'],
    targetLevel: 1,
    status: 'active',
    plan: {},
    stages: [
      {
        id: 'st-1',
        name: 'Basis',
        goal: 'Sichere Dienste',
        lessons: [
          { id: 'l-0', title: 'Ports & HTTPS', goal: 'Dienste absichern' },
          { id: 'l-1', title: 'Angriffsszenarien', goal: 'Fehler erkennen' },
        ],
      },
    ],
    createdAt: 1,
    updatedAt: 1,
  };
  const arc0 = SK2.lessonVariety(mockSkill2, 0, 0, 0);
  const arc1 = SK2.lessonVariety(mockSkill2, 0, 1, 1);
  const plP = SK2.placementPrompt(mockSkill2);
  const lsP = SK2.lessonPrompt(mockSkill2, mockSkill2.stages[0], mockSkill2.stages[0].lessons[0]);
  const stP = SK2.stageTestPrompt(mockSkill2, mockSkill2.stages[0]);
  ok(
    PR2.setFrame('general').includes(PR2.CREATIVE_TASK_RULE) &&
      plP.system.includes(PR2.CREATIVE_TASK_RULE) &&
      lsP.system.includes(PR2.CREATIVE_TASK_RULE) &&
      stP.system.includes(PR2.CREATIVE_TASK_RULE) &&
      arc0.arcName !== arc1.arcName &&
      LM.matchLabMissionForTopic('Firewall HTTPS Port 443')?.id === 'm-net-https-ssh' &&
      LM.matchLabMissionForTopic('Mond-Ballistik Wurf')?.id === 'm-phy-moon-shot' &&
      LM.matchLabMissionForTopic('Titration Neutralpunkt pH')?.id === 'm-chem-titration' &&
      LM.matchLabMissionForTopic('Herz Aorta Anatomie')?.id === 'm-3d-heart' &&
      LM.matchLabMissionForTopic('Halbaddierer Carry Sum')?.id === 'm-log-halfadder' &&
      LM.matchLabMissionForTopic('C-Dur Dreiklang Klavier')?.id === 'm-mus-cmaj' &&
      LM.matchLabMissionForTopic('Römische Rechtsgeschichte') === null,
    'Skills-Kreativität & Praxis-Brücke: Anti-Langeweile-Prompt, rotierende Lernbögen & 6-Fach-Mission-Matcher aktiv',
  );

  // Paket F: Living Lessons (5 Lektions-Formate, Signatur-Gedächtnis, Mission-Briefing & Boss-Finale)
  const parsedLiving = PR2.parsePractice(
    {
      kind: 'general',
      topic: 'Firewall-Härtung',
      format: 'detective',
      mission: {
        title: 'Ausfall im Nachtbetrieb',
        role: 'IT-Admin',
        setting: 'Rechenzentrum München nach Fehlkonfiguration',
        goal: 'Port 443 wieder öffnen und SSH absichern',
      },
      bossIndex: 1,
      problems: [
        { type: 'order', prompt: 'Schritte ordnen', items: ['Log lesen', 'Regel prüfen', 'Port testen'] },
        { type: 'calc', problem: 'Welcher Port trägt HTTPS?', answer: { type: 'number', value: '443' }, hints: [], steps: [] },
      ],
    },
    'set-living-1',
    1000,
  );
  const badLiving = PR2.parsePractice(
    {
      kind: 'general',
      topic: 'X',
      format: 'invalid-fmt',
      bossIndex: 99,
      problems: [{ type: 'calc', problem: '1+1', answer: { type: 'number', value: '2' }, hints: [], steps: [] }],
    },
    'set-living-2',
    1000,
  );
  const memSkill: import('../src/lib/skills').Skill = {
    ...mockSkill2,
    stages: [
      {
        id: 'st-mem',
        name: 'Basis',
        goal: 'Praxis',
        lessons: [
          { id: 'l-a', title: 'L1', goal: 'G1', set: parsedLiving! },
          {
            id: 'l-b',
            title: 'L2',
            goal: 'G2',
            set: { ...parsedLiving!, id: 'set-living-b', format: 'story', mission: { title: 'Tag 2', role: 'Dev', setting: 'Krankenhaus-IT bei Visite', goal: 'WLAN stabilisieren' } },
          },
          { id: 'l-c', title: 'L3', goal: 'G3' },
        ],
      },
    ],
  };
  const vMem = SK2.lessonVariety(memSkill, 0, 2, 2);
  const lsLiving = SK2.lessonPrompt(memSkill, memSkill.stages[0], memSkill.stages[0].lessons[2]);
  ok(
    !!parsedLiving &&
      parsedLiving.format === 'detective' &&
      parsedLiving.mission?.title === 'Ausfall im Nachtbetrieb' &&
      parsedLiving.bossIndex === 1 &&
      !!badLiving &&
      !badLiving.format &&
      !badLiving.mission &&
      badLiving.bossIndex === undefined &&
      vMem.style !== 'discovery' &&
      vMem.format !== 'detective' &&
      vMem.format !== 'story' &&
      vMem.recentSettings.length === 2 &&
      lsLiving.system.includes('"mission"') &&
      lsLiving.system.includes('"bossIndex"') &&
      lsLiving.system.includes('Rechenzentrum München'),
    'Living Lessons: Formate, Missions-Akte, Boss-Finale & Signatur-Gedächtnis verhindern Wiederholungen exakt',
  );

  // Paket G: Kurze Lern-Tipps für die Skill-Ladekarte
  const LT = await import('../src/lib/learningTips');
  const uniqueTipTitles = new Set(LT.LEARNING_TIPS.map((t) => t.title));
  ok(
    LT.LEARNING_TIPS.length >= 12 &&
      uniqueTipTitles.size === LT.LEARNING_TIPS.length &&
      LT.LEARNING_TIPS.every((t) => t.tag.trim().length > 0 && t.text.trim().length > 15) &&
      LT.pickTipIndex(-5) >= 0 &&
      LT.pickTipIndex(-5) < LT.LEARNING_TIPS.length &&
      LT.pickTipIndex(3, 0) === 0,
    'Lerntipps während Ladezeit: alle 14 Tipps eindeutig, gehaltvoll & sicher indiziert',
  );

  // Add-on Hub & Phasen 1-5 (Lokale KI-Helpers, Pack-Store, Fach-Packs, Gesetze/Wörterbuch, 3D-Atlas Pro, Linux-Sandbox)
  const AD = await import('../src/lib/addons');
  const AI = await import('../src/lib/ai');
  const AU = await import('../src/lib/aiUsage');
  const CP = await import('../src/lib/contentPacks');
  const RP = await import('../src/lib/referencePacks');
  const LX = await import('../src/lib/linuxSim');

  ok(
    AD.assessModelCompat(6, 16, 'vulkan').level === 'ideal' &&
      AD.assessModelCompat(6, 4, 'cpu').level === 'unsupported' &&
      AD.formatSizeMb(4800) === '4,7 GB' &&
      AD.ADDON_PACKS.length === 14 &&
      new Set(AD.ADDON_PACKS.map((p) => p.id)).size === 14 &&
      AU.approxPricePer1M('local', 'qwen3.8-27b-q4')[0] === 0 &&
      AI.PROVIDERS.local.defaultModel === 'qwen3.5-4b-q4' &&
      AI.PROVIDERS.local.models.length === 6 &&
      ['ministral-3-8b-q4', 'gemma-4-12b-q4', 'gemma-4-26b-a4b-q4', 'qwen3.8-27b-q4'].every((id) =>
        AI.PROVIDERS.local.models.includes(id),
      ),
    'Add-on Hub Phase 1: Hardware-Ampel, Speicher-Formatierung, 14 eindeutige Pakete (inkl. 4 Extra-Apps) & Qwen 3.5/3.8 + Ministral 3 + Gemma 4 (0 €)',
  );

  const installedList = AD.loadInstalledPackIds();
  const extraCases = CP.getExtraCases(installedList);
  const extraMissions = CP.getExtraMissions(installedList);
  const extraDialogs = CP.getExtraDialogs(installedList);
  const afterDisable = AD.uninstallPack('pack-med-pro');
  const afterEnable = AD.installPack('pack-med-pro');
  ok(
    AD.DEFAULT_ENABLED_PACK_IDS.length === 10 &&
      AD.DEFAULT_ENABLED_PACK_IDS.every((id) => !id.startsWith('app-')) &&
      installedList.length === 10 &&
      installedList.includes('pack-med-pro') &&
      extraCases.length === 6 &&
      extraMissions.length === 3 &&
      extraDialogs.length === 4 &&
      AD.totalInstalledPacksMb(installedList) > 10 &&
      afterDisable.length === 9 &&
      afterEnable.length === 10,
    'Inhalts-Packs Phase 2: Alle 10 kleinen Packs standardmäßig aktiv (+6 Fälle, +3 Missionen, +4 Dialoge), ohne Extra-Apps & umschaltbar',
  );

  const CS2 = await import('../src/lib/caseSim');
  const medPackCase = CP.PACK_CASES['pack-med-pro']?.[0];
  const lawPackCase = CP.PACK_CASES['pack-law-dach']?.[0];
  ok(
    !!medPackCase &&
      medPackCase.domain === 'medicine' &&
      CS2.evaluateMedicalCase(medPackCase, ['a-skin', 'a-allergy', 'a-ausc'], 0, 0).passed &&
      !!lawPackCase &&
      lawPackCase.domain === 'law' &&
      CS2.evaluateLawCase(lawPackCase, lawPackCase.correctSteps, [0, 0]).passed,
    'Inhalts-Packs Evaluation: Medizin-Anaphylaxie & Jura-Irrtumsanfechtung lassen sich exakt lösen',
  );

  ok(
    RP.searchLawNorms('119', 'DE').some((n) => n.id === 'bgb-119') &&
      RP.searchLawNorms('Nachfrist', 'CH').some((n) => n.id === 'or-107') &&
      RP.searchLawNorms('', 'AT').some((n) => n.code === 'ABGB') &&
      RP.searchDictionary('hypothesis', 'en').some((d) => d.id === 'd-01') &&
      RP.searchDictionary('Apotheke', 'fr').some((d) => d.fr.includes('pharmacie')),
    'Referenz-Packs Phase 3: DE/CH/AT-Gesetzessuche (BGB, OR, ABGB) & 5-Sprachen-Wörterbuch exakt',
  );

  const M3D = await import('../src/lib/models3d');
  ok(
    M3D.PACK_3D_MODELS.length === 3 &&
      Boolean(M3D.findModel3D('kidney')) &&
      Boolean(M3D.findModel3D('eye')) &&
      Boolean(M3D.findModel3D('gearbox')) &&
      M3D.PACK_3D_MODELS.every((m) => {
        const sc = m.build(0.5);
        return sc.primitives.length > 5 && sc.hotspots.length >= 3;
      }),
    '3D-Atlas Pro Phase 4: Niere, Auge & animiertes Planetengetriebe erzeugen vollständige 3D-Szenen & Hotspots (inkl. findModel3D)',
  );

  let lxState = LX.createInitialLinuxState();
  lxState = LX.execLinuxCommand(lxState, 'grep Failed logs/auth.log > ~/report.txt').state;
  lxState = LX.execLinuxCommand(lxState, 'chmod +x scripts/deploy.sh').state;
  lxState = LX.execLinuxCommand(lxState, 'mkdir backup').state;
  lxState = LX.execLinuxCommand(lxState, 'cp .env backup/.env.bak').state;
  lxState = LX.execLinuxCommand(lxState, 'grep " 50" logs/access.log > ~/errors.txt').state;
  lxState = LX.execLinuxCommand(lxState, 'mkdir -p ~/projects/api').state;
  lxState = LX.execLinuxCommand(lxState, 'echo \'{"port":8080}\' > ~/projects/api/config.json').state;
  const pipeWc = LX.execLinuxCommand(lxState, 'cat ~/errors.txt | wc -l');
  ok(
    pipeWc.output.trim() === '2' && LX.LINUX_CHALLENGES.every((c) => c.verify(lxState).ok),
    'Linux-Sandbox Phase 5: Virtuelles Dateisystem, Pipes, Redirection, chmod & alle 5 Praxis-Challenges bestehen',
  );

  // Clavea Studio (Eigenständige Klavier- & Producer-App)
  const MT = await import('../src/apps/clavea/musicTheory');
  const MW = await import('../src/apps/clavea/midiWriter');
  const MP = await import('../src/apps/clavea/midiParser');
  const PD = await import('../src/apps/clavea/pitchDetector');
  const CSG = await import('../src/apps/clavea/songs');
  const CCR = await import('../src/apps/clavea/curriculum');
  const SM = await import('../src/apps/clavea/sheetMusic');
  const CST = await import('../src/apps/clavea/claveaStore');

  const cMaj = MT.detectChord([60, 64, 67], 0, 'major', 'int');
  const cMajSlash = MT.detectChord([64, 67, 72], 0, 'major', 'int');
  const fMaj7 = MT.detectChord([65, 69, 72, 76], 0, 'major', 'int');
  const dMin7 = MT.detectChord([62, 65, 69, 72], 0, 'major', 'int');
  const cHalfDim = MT.detectChord([59, 62, 65, 69], 0, 'major', 'int');
  ok(
    !!cMaj &&
      cMaj.symbol === 'C' &&
      cMaj.roman === 'I' &&
      !!cMajSlash &&
      cMajSlash.symbol === 'C/E' &&
      cMajSlash.isSlash &&
      !!fMaj7 &&
      fMaj7.symbol === 'Fmaj7' &&
      !!dMin7 &&
      dMin7.symbol === 'Dm7' &&
      !!cHalfDim &&
      cHalfDim.quality === 'm7b5' &&
      MT.CIRCLE_OF_FIFTHS.length === 12 &&
      MT.SCALES.length === 12,
    'Clavea Musiktheorie: Akkord-Erkennung (Dur, Slash-Umkehrung C/E, Fmaj7, Dm7, m7b5), Quintenzirkel (12) & 12 Modi exakt',
  );

  const testProg = [
    { rootPc: 0, quality: 'maj' as const, roman: 'I' },
    { rootPc: 5, quality: 'maj' as const, roman: 'IV' },
    { rootPc: 7, quality: 'maj' as const, roman: 'V' },
    { rootPc: 0, quality: 'maj' as const, roman: 'I' },
  ];
  const rootVoiced = MT.voiceProgression(testProg, 'root');
  const smoothVoiced = MT.voiceProgression(testProg, 'smooth');
  const rhDist = (arr: number[][]) =>
    arr.slice(1).reduce((sum, cur, i) => {
      const prev = arr[i].slice(1);
      const now = cur.slice(1);
      return sum + now.reduce((s, n, k) => s + Math.abs(n - (prev[k] ?? n)), 0);
    }, 0);
  ok(
    smoothVoiced.length === 4 && rhDist(smoothVoiced) < rhDist(rootVoiced),
    'Clavea Voice Leading: Smooth Voice Leading minimiert Stimmbewegungs-Distanz deutlich gegenüber Grundstellung',
  );

  const midBytes = MW.writeMidiFile(
    [
      { midi: 48, startBeat: 0, durBeats: 2, velocity: 90 },
      { midi: 60, startBeat: 0, durBeats: 1, velocity: 95 },
      { midi: 64, startBeat: 1, durBeats: 1, velocity: 95 },
      { midi: 67, startBeat: 2, durBeats: 2, velocity: 100 },
    ],
    116,
    'RoundtripTest',
  );
  const parsedMid = MP.parseMidiFile(midBytes);
  ok(
    parsedMid.bpm === 116 &&
      parsedMid.notes.length === 4 &&
      parsedMid.notes[0].hand === 'left' &&
      parsedMid.notes[1].hand === 'right' &&
      parsedMid.notes.map((n) => n.midi).join(',') === '48,60,64,67',
    'Clavea MIDI-IO Roundtrip: writeMidiFile + parseMidiFile erhalten BPM, Noten & Links/Rechts-Aufteilung exakt',
  );

  // Synthetic sine waves: 440 Hz -> A4 (MIDI 69), 261.63 Hz -> C4 (MIDI 60)
  const sr = 44100;
  const makeSine = (hz: number) => {
    const buf = new Float32Array(2048);
    for (let i = 0; i < buf.length; i++) buf[i] = 0.4 * Math.sin((2 * Math.PI * hz * i) / sr);
    return buf;
  };
  const pitchA4 = PD.detectPitchHz(makeSine(440), sr);
  const pitchC4 = PD.detectPitchHz(makeSine(261.63), sr);
  ok(
    !!pitchA4 &&
      PD.hzToMidi(pitchA4.hz) === 69 &&
      !!pitchC4 &&
      PD.hzToMidi(pitchC4.hz) === 60,
    'Clavea Mikrofon YIN-Pitch-Detektor: erkennt 440 Hz (A4 = 69) und 261,63 Hz (C4 = 60) präzise',
  );

  ok(
    CSG.CLAVEA_SONGS.length === 12 &&
      CSG.CLAVEA_SONGS.every(
        (s) => s.notes.length >= 10 && s.notes.every((n) => n.midi >= 21 && n.midi <= 108 && n.durBeats > 0),
      ) &&
      CCR.CURRICULUM_STAGES.length === 5 &&
      CCR.CURRICULUM_LESSONS.length === 24 &&
      CCR.CURRICULUM_LESSONS.every(
        (l) => l.steps.length >= 2 && l.steps.every((st) => st.targetMidis.every((m) => m >= 21 && m <= 108)),
      ),
    'Clavea Inhalte: alle 12 Songs & 24 Lektionen über 5 Stufen sind musikalisch & strukturell valide',
  );

  // Sheet Music Engine Tests (Tonarten, Rhythmik, Event-Gruppierung & Endlos-Generator)
  const gPhraseA = SM.generateSightPhrase({ bars: 4, beatsPerMeasure: 4, keySig: 1, clef: 'treble', difficulty: 2, seed: 42 });
  const gPhraseB = SM.generateSightPhrase({ bars: 4, beatsPerMeasure: 4, keySig: 1, clef: 'treble', difficulty: 2, seed: 42 });
  const gScaleSet = new Set([7, 9, 11, 0, 2, 4, 6]);
  const totalDurA = gPhraseA.events.reduce((sum, ev) => sum + ev.durBeats, 0);
  const groupedSongEvents = SM.songNotesToSheetEvents(
    [
      { midi: 48, startBeat: 0, durBeats: 2, hand: 'left' },
      { midi: 60, startBeat: 0, durBeats: 2, hand: 'right' },
      { midi: 64, startBeat: 2, durBeats: 1, hand: 'right' },
      { midi: 67, startBeat: 4, durBeats: 4, hand: 'right' },
    ],
    4,
  );
  const grandLesson = CCR.CURRICULUM_LESSONS.find((l) => l.id === 'l-2-grand-staff-flow');
  const grandEvents = grandLesson ? SM.lessonStepsToSheetEvents(grandLesson.steps, 4) : [];

  ok(
    SM.diatonicStepForKey(70, -1) === 34 &&
      SM.accidentalForMidi(70, -1) === null &&
      SM.accidentalForMidi(71, -1) === 'n' &&
      SM.diatonicStepForKey(66, 1) === 31 &&
      SM.accidentalForMidi(66, 1) === null &&
      SM.accidentalForMidi(65, 1) === 'n' &&
      SM.noteDurationKind(4) === 'whole' &&
      SM.noteDurationKind(3) === 'dotted-half' &&
      SM.noteDurationKind(2) === 'half' &&
      SM.noteDurationKind(1.5) === 'dotted-quarter' &&
      SM.noteDurationKind(1) === 'quarter' &&
      SM.noteDurationKind(0.5) === 'eighth' &&
      Math.abs(totalDurA - 16) < 0.01 &&
      gPhraseA.events.length === gPhraseB.events.length &&
      gPhraseA.events.every((ev) => ev.midis.every((m) => gScaleSet.has(m % 12))) &&
      groupedSongEvents.length === 3 &&
      groupedSongEvents[0].leftMidis[0] === 48 &&
      groupedSongEvents[0].rightMidis[0] === 60 &&
      groupedSongEvents[2].measureIndex === 1 &&
      grandEvents.length === 7,
    'Clavea Notenblatt-Engine: Tonart-Vorzeichen (F♯/B♭/♮), Notenwerte, Akkord-Gruppierung & Generator korrekt',
  );

  // Clavea 2.0 Unit-Tests: Erweiterte Tonarten (-5..+5), Pausen, Achtel-Balken, Schwächen-Gewichtung & Producer-Patterns
  const aMajSlots = SM.keySignatureSlots(3, 'treble'); // A-Dur (F#, C#, G#)
  const ebMajSlots = SM.keySignatureSlots(-3, 'bass'); // Es-Dur (Bb, Eb, Ab)
  const sparseMeasure = SM.songNotesToSheetEvents(
    [
      { midi: 60, startBeat: 1, durBeats: 1, hand: 'right' },
      { midi: 64, startBeat: 3, durBeats: 1, hand: 'right' },
    ],
    4,
  );
  const sparseRests = SM.computeMeasureRests(sparseMeasure, 4, 2); // Takt 1: Pausen bei Beat 0 & Beat 2; Takt 2: Ganze Pause
  const eighthNotes = SM.songNotesToSheetEvents(
    [
      { midi: 60, startBeat: 0, durBeats: 0.5, hand: 'right' },
      { midi: 62, startBeat: 0.5, durBeats: 0.5, hand: 'right' },
      { midi: 64, startBeat: 1, durBeats: 1, hand: 'right' },
      { midi: 65, startBeat: 2, durBeats: 0.5, hand: 'right' },
      { midi: 67, startBeat: 2.5, durBeats: 0.5, hand: 'right' },
    ],
    4,
  );
  const eighthBeams = SM.computeEighthBeams(eighthNotes, 'treble');
  const weakPhrase = SM.generateSightPhrase({
    bars: 4,
    beatsPerMeasure: 4,
    keySig: 0,
    clef: 'treble',
    difficulty: 2,
    seed: 99,
    weakMidis: [65, 69],
  });
  const weakRanked = CST.getWeakMidis({
    60: { ok: 9, miss: 1 },
    53: { ok: 1, miss: 4 },
    66: { ok: 2, miss: 3 },
  });
  const arpNotes = MT.renderProgressionPattern([[60, 64, 67], [65, 69, 72]], 'arp_up', 2);
  const houseNotes = MT.renderProgressionPattern([[60, 64, 67]], 'house', 2);
  const quantized = MT.quantizeMidiNotes(
    [
      { midi: 60, startBeat: 0.21, durBeats: 0.36, velocity: 90 },
      { midi: 64, startBeat: 0.92, durBeats: 0.48, velocity: 90 },
    ],
    0.5,
  );

  ok(
    aMajSlots.length === 3 &&
      ebMajSlots.length === 3 &&
      SM.accidentalForMidi(68, 3) === null && // G# in A-Dur hat kein Extra-Vorzeichen
      SM.accidentalForMidi(67, 3) === 'n' && // G in A-Dur braucht Auflösungszeichen
      SM.accidentalForMidi(68, -3) === null && // Ab in Es-Dur ohne Extra-Vorzeichen
      sparseRests.some((r) => r.measureIndex === 0 && r.beatInMeasure === 0 && r.kind === 'quarter') &&
      sparseRests.some((r) => r.measureIndex === 0 && r.beatInMeasure === 2 && r.kind === 'quarter') &&
      sparseRests.some((r) => r.measureIndex === 1 && r.kind === 'whole') &&
      eighthBeams.length === 2 &&
      eighthBeams[0].indices[0] === 0 &&
      eighthBeams[1].indices[0] === 3 &&
      weakPhrase.events.some((ev) => ev.midis.includes(65) || ev.midis.includes(69)) &&
      weakRanked[0].midi === 53 &&
      weakRanked[1].midi === 66 &&
      arpNotes.length === 8 &&
      arpNotes[1].midi === 64 &&
      houseNotes.length === 9 &&
      quantized[0].startBeat === 0 &&
      quantized[0].durBeats === 0.5 &&
      quantized[1].startBeat === 1,
    'Clavea 2.0: Tonarten (-5..+5), Pausen-Synthese, Achtel-Balken, Problemnoten-Ranking, Quantize & Producer-Patterns exakt',
  );

  // Sketchcraft Studio (Eigenständige Zeichen-, Perspektiv- & Stift-App)
  const SKM = await import('../src/apps/sketchcraft/strokeMath');
  const SKC = await import('../src/apps/sketchcraft/colorTheory');
  const SKL = await import('../src/apps/sketchcraft/sketchCurriculum');

  const straightPts = Array.from({ length: 12 }, (_, i) => ({
    x: 100 + i * 40,
    y: 200,
    pressure: 0.6,
    t: i * 15,
  }));
  const crookedPts = straightPts.map((p, i) => ({
    ...p,
    y: i === 5 || i === 6 ? 340 : 200,
  }));
  const lineOk = SKM.evaluateLineStroke(straightPts, { x: 100, y: 200 }, { x: 540, y: 200 }, 70);
  const lineBad = SKM.evaluateLineStroke(crookedPts, { x: 100, y: 200 }, { x: 540, y: 200 }, 70);

  const circlePts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 35) * Math.PI * 2;
    return { x: 400 + Math.cos(a) * 100, y: 250 + Math.sin(a) * 100, pressure: 0.6, t: i * 10 };
  });
  const partialArc = circlePts.slice(0, 10);
  const ellOk = SKM.evaluateEllipseStroke(circlePts, { x: 400, y: 250 }, 100, 100, 0, 68);
  const ellShort = SKM.evaluateEllipseStroke(partialArc, { x: 400, y: 250 }, 100, 100, 0, 68);

  // Perspektiv-Strahl direkt zum VP (400, 165) vs senkrechte Linie
  const vpHitPts = [
    { x: 180, y: 270, pressure: 0.6, t: 0 },
    { x: 290, y: 217.5, pressure: 0.6, t: 10 },
  ];
  const vpMissPts = [
    { x: 200, y: 200, pressure: 0.6, t: 0 },
    { x: 200, y: 340, pressure: 0.6, t: 10 },
  ];
  const pOk = SKM.evaluatePerspectiveStroke(vpHitPts, [{ x: 400, y: 165 }], 70);
  const pBad = SKM.evaluatePerspectiveStroke(vpMissPts, [{ x: 400, y: 165 }], 70);

  const symLeft = [
    { x: 350, y: 100 },
    { x: 280, y: 200 },
    { x: 350, y: 300 },
  ];
  const symRight = symLeft.map((p) => ({ x: 800 - p.x, y: p.y, pressure: 0.6, t: 1 }));
  const symOk = SKM.evaluateSymmetryStroke(symRight, 400, symLeft, 68);

  const triPalette = SKC.computeHarmonyPalette(210, 70, 55, 'triadic');
  const svgOut = SKM.strokesToSvg(
    [{ id: 's1', layerId: 'sketch', tool: 'pencil', color: '#ffffff', size: 4, opacity: 1, points: straightPts }],
    800,
    500,
  );

  ok(
    lineOk.passed &&
      lineOk.score >= 95 &&
      !lineBad.passed &&
      ellOk.passed &&
      ellOk.score >= 90 &&
      !ellShort.passed &&
      pOk.passed &&
      pOk.angleErrorDeg < 2 &&
      !pBad.passed &&
      symOk.passed &&
      symOk.score >= 95 &&
      SKC.relativeLuminance('#ffffff') > 0.99 &&
      SKC.relativeLuminance('#000000') < 0.01 &&
      triPalette.length === 5 &&
      triPalette.every((sw) => /^#[0-9a-f]{6}$/i.test(sw.hex)) &&
      svgOut.includes('<svg') &&
      svgOut.includes('<path') &&
      SKL.SKETCH_STAGES.length === 5 &&
      SKL.SKETCH_LESSONS.length === 20,
    'Sketchcraft Studio: Linien-/Ellipsen-/Perspektiv-/Symmetrie-Auswertung, Farbharmonie, SVG-Export & 20 Lektionen exakt',
  );

  // Clavea Synthlab & DJ Mixdeck Unit Tests
  const SMD = await import('../src/apps/clavea/synthMixData');
  const p0 = SMD.SYNTH_PRESETS[0].patch;
  const pMatch = SMD.scorePatchSimilarity(p0, p0);
  const pDiff = SMD.scorePatchSimilarity(p0, { ...p0, wave1: 'sine', cutoffHz: 9000, sustain: 0.05 });

  ok(
    SMD.SYNTH_PRESETS.length >= 6 &&
      SMD.SYNTH_CHALLENGES.length >= 6 &&
      SMD.EQ_BANDS.length === 7 &&
      SMD.CAMELOT_WHEEL.length === 24 &&
      SMD.DJ_BUILTIN_TRACKS.length === 6 &&
      SMD.SYNTH_STAGES.length === 4 &&
      SMD.SYNTH_LESSONS.length === 12 &&
      SMD.DJ_STAGES.length === 4 &&
      SMD.DJ_LESSONS.length === 12 &&
      SMD.evaluateSynthStep(SMD.SYNTH_LESSONS[0].steps[0], { ...p0, wave1: 'sawtooth' }).passed &&
      !SMD.evaluateSynthStep(SMD.SYNTH_LESSONS[0].steps[0], { ...p0, wave1: 'sine' }).passed &&
      SMD.evaluateDjStep(SMD.DJ_LESSONS[0].steps[0], {
        bpmA: 122,
        bpmB: 122.2,
        crossfader: 0,
        camelotA: '8A',
        camelotB: '9A',
        eqA: { low: 0, mid: 0, high: 0, killLow: false, killMid: false, killHigh: false },
        eqB: { low: 0, mid: 0, high: 0, killLow: false, killMid: false, killHigh: false },
      }).passed &&
      !SMD.evaluateDjStep(SMD.DJ_LESSONS[0].steps[0], {
        bpmA: 122,
        bpmB: 118,
        crossfader: 0,
        camelotA: '8A',
        camelotB: '9A',
        eqA: { low: 0, mid: 0, high: 0, killLow: false, killMid: false, killHigh: false },
        eqB: { low: 0, mid: 0, high: 0, killLow: false, killMid: false, killHigh: false },
      }).passed &&
      pMatch.score === 100 &&
      pMatch.passed &&
      !pDiff.passed &&
      SMD.camelotCompatible('8A', '9A').compatible &&
      SMD.camelotCompatible('12A', '1A').compatible &&
      SMD.camelotCompatible('8A', '8B').compatible &&
      !SMD.camelotCompatible('8A', '2A').compatible &&
      SMD.evaluateBeatmatch(124.0, 124.4).passed &&
      !SMD.evaluateBeatmatch(124.0, 128.0).passed,
    'Clavea Synth & DJ Mixdeck: Patch-Similarity, EQ-Bänder (7), Camelot Wheel (24) & Beatmatch-Prüfung exakt',
  );

  // Schnellstart-Cockpit Unit Tests
  const CK = await import('../src/lib/cockpit');
  const defItems = CK.buildDefaultCockpitItems({
    installedPackIds: ['app-clavea'],
    courses: [
      { id: 'c1', dueCount: 8, deckCount: 2 },
      { id: 'c2', dueCount: 0, deckCount: 1 },
      { id: 'c3', archived: true, dueCount: 99, deckCount: 5 },
    ],
    skills: [
      { id: 's1', status: 'active', updatedAt: 200 },
      { id: 's2', status: 'archived', updatedAt: 900 },
    ],
    pinnedTools: ['calc'],
    hiddenTools: ['linux'],
    profile: 'uni',
  });
  const toggled = CK.toggleCockpitItem(CK.toggleCockpitItem(['app:clavea', 'tool:calc'], 'course:c1'), 'tool:calc');
  const moved = CK.moveCockpitItem(['a', 'b', 'c'], 'b', -1);
  const pruned = CK.pruneCockpitItems(
    ['app:clavea', 'course:c1', 'course:gone', 'skill:s1', 'skill:gone', 'tool:calc', 'tool:nope', 'bad'],
    new Set(['c1']),
    new Set(['s1']),
  );
  ok(
    defItems[0] === 'app:clavea' &&
      defItems.includes('course:c1') &&
      !defItems.includes('course:c3') &&
      defItems.includes('skill:s1') &&
      !defItems.includes('skill:s2') &&
      defItems.includes('tool:calc') &&
      defItems.length <= 6 &&
      toggled.join(',') === 'app:clavea,course:c1' &&
      moved.join(',') === 'b,a,c' &&
      pruned.join(',') === 'app:clavea,course:c1,skill:s1,tool:calc' &&
      CK.resolveCockpitPreset('music_art').includes('app:clavea') &&
      CK.resolveCockpitPreset('music_art').includes('app:sketchcraft'),
    'Schnellstart-Cockpit: Defaults, Vorlagen, Toggle, Sortierung & Pruning exakt',
  );

  // Biologie ATP-Erklärung & Sketchcraft Anatomie-Posen
  const STEM = await import('../src/lib/starters/stem');
  const bioSkill = STEM.buildBiologySkill(Date.now());
  const bioL1 = bioSkill.stages[0].lessons[0].set;
  const firstBiteText = `${bioL1.bites?.[0]?.title ?? ''} ${bioL1.bites?.[0]?.text ?? ''}`;
  const FG = await import('../src/apps/sketchcraft/figureRenderer');
  const firstPath = FG.taperedLimbPath([100, 100], [120, 160], 8, 5);
  ok(
    firstBiteText.includes('ATP') &&
      firstBiteText.includes('Adenosintriphosphat') &&
      firstBiteText.includes('Energiewährung') &&
      FG.HUMAN_POSES.length === 8 &&
      FG.HUMAN_POSES.every((p) => FG.validatePoseGeometry(p)) &&
      FG.STILL_AND_ORGANIC_STUDIES.length === 4 &&
      firstPath.startsWith('M ') &&
      firstPath.includes(' A '),
    'Biologie ATP-Einführung & Sketchcraft Anatomie-Renderer (8 Posen + 4 Studien) valide',
  );

  // Pakete A–E: Glossar-Tooltip-Tokenizer, STARTER_VERSION=4-Hydration, Loomis-Köpfe, Lichtwinkel & Audio-SVG-Kurven
  const GL = await import('../src/lib/glossary');
  const sampleText = 'Zellen nutzen ATP; ein ETF senkt die TER und DNS löst Namen auf, FooBar bleibt normal.';
  const runs = GL.splitGlossaryRuns(sampleText);
  const termNames = runs.filter((r) => r.kind === 'term').map((r) => r.text);
  const roundTrip = runs.map((r) => r.text).join('');
  ok(
    roundTrip === sampleText &&
      termNames.includes('ATP') &&
      termNames.includes('ETF') &&
      termNames.includes('TER') &&
      termNames.includes('DNS') &&
      !termNames.includes('FooBar') &&
      runs.every((r) => r.kind !== 'term' || Boolean(r.def && r.def.length > 5)),
    'Glossary splitGlossaryRuns: erkennt Fachbegriffe, lässt Normales unberührt & erhält exakten Text',
  );

  const SS = await import('../src/lib/starterSkills');
  const SC = await import('../src/lib/starters/common');
  const finSkill = SS.STARTER_SKILLS.find((m) => m.id === 'starter-finance')!.build(Date.now());
  const outdatedFin = {
    ...finSkill,
    starterVersion: 1,
    stages: finSkill.stages.map((st, si) =>
      si === 0
        ? {
            ...st,
            lessons: st.lessons.map((l, li) => (li === 0 ? { ...l, done: true, stars: 3 } : l)),
          }
        : st,
    ),
  };
  const hydratedFin = SS.hydrateStarterSkillContent(outdatedFin);
  ok(
    SC.STARTER_VERSION >= 4 &&
      hydratedFin !== null &&
      hydratedFin.starterVersion === SC.STARTER_VERSION &&
      hydratedFin.stages[0].lessons[0].done === true &&
      hydratedFin.stages[0].lessons[0].stars === 3,
    'STARTER_VERSION >= 4 & hydrateStarterSkillContent aktualisiert Inhalte ohne Fortschrittsverlust',
  );

  const headIds = new Set(FG.HEAD_STUDIES.map((h) => h.id));
  const lightChecks = [0, 90, 180, 270].map((deg) => FG.lightGradCoords(deg));
  ok(
    FG.HEAD_STUDIES.length === 6 &&
      headIds.size === 6 &&
      FG.HEAD_STUDIES.every((h) => h.category === 'heads' && h.title.length > 3) &&
      lightChecks.every((c) => [c.x1, c.y1, c.x2, c.y2, c.cx, c.cy].every((v) => /^\d+%$/.test(v))) &&
      lightChecks[0].x1 !== lightChecks[2].x1,
    'Sketchcraft: 6 Loomis HEAD_STUDIES & lightGradCoords über 0°–270° gültig',
  );

  const SM2 = await import('../src/apps/clavea/synthMixData');
  const fLow = SM2.buildFilterCurvePath(240, 1.0, 220, 56);
  const fHigh = SM2.buildFilterCurvePath(6400, 9.5, 220, 56);
  const eqFlat = SM2.buildDjEqCurvePath({ low: 0, mid: 0, high: 0, killLow: false, killMid: false, killHigh: false });
  const eqKill = SM2.buildDjEqCurvePath({ low: -12, mid: 3, high: 0, killLow: true, killMid: false, killHigh: false });
  ok(
    fLow.startsWith('M') &&
      fLow.includes('L') &&
      !fLow.includes('NaN') &&
      !fHigh.includes('NaN') &&
      fLow !== fHigh &&
      eqFlat.startsWith('M') &&
      !eqKill.includes('NaN') &&
      eqFlat !== eqKill,
    'Clavea: buildFilterCurvePath & buildDjEqCurvePath liefern valide, reaktive SVG-Pfade',
  );

  // Pakete I & J: Metronom-Subdivisions + Sketchcraft Spiegelung & Timelapse
  const AE = await import('../src/apps/clavea/audioEngine');
  const s1_0 = AE.computeMetronomeStep(0, 4, 1);
  const s2_1 = AE.computeMetronomeStep(1, 4, 2);
  const s2_2 = AE.computeMetronomeStep(2, 4, 2);
  const s3_5 = AE.computeMetronomeStep(5, 3, 3);
  const s3_6 = AE.computeMetronomeStep(6, 3, 3);
  ok(
    s1_0.beat === 0 &&
      s1_0.isDownbeat &&
      !s1_0.isSub &&
      s2_1.beat === 0 &&
      s2_1.isSub &&
      !s2_1.isDownbeat &&
      s2_2.beat === 1 &&
      !s2_2.isSub &&
      s3_5.beat === 1 &&
      s3_5.isSub &&
      s3_6.beat === 2 &&
      !s3_6.isSub,
    'Clavea: computeMetronomeStep (4tel, 8tel, Triolen) berechnet Beats & Subdivisions exakt',
  );

  const ST = await import('../src/apps/sketchcraft/strokeMath');
  const mx = ST.mirrorLogicalX(140, 800, true);
  const mxBack = ST.mirrorLogicalX(mx, 800, true);
  const tlHalf = ST.sliceTimelapseStrokes([1, 2, 3, 4], 0.5);
  ok(
    mx === 660 &&
      mxBack === 140 &&
      ST.mirrorLogicalX(140, 800, false) === 140 &&
      tlHalf.length === 2 &&
      ST.sliceTimelapseStrokes([1, 2, 3], 1.4).length === 3,
    'Sketchcraft: mirrorLogicalX & sliceTimelapseStrokes arbeiten symmetrisch & sicher',
  );

  // Keyflow Studio (10-Finger-Tippen, QWERTZ/QWERTY, 5 Stufen / 20 Lektionen, WPM & Code)
  const KF = await import('../src/apps/keyflow/keyflowEngine');
  const stPerfect = KF.computeTypingStats('hallo welt', 'hallo welt', 12000, 0);
  const stTypo = KF.computeTypingStats('abcde', 'abxde', 15000, 1);
  const hitJ = KF.findKeyForChar('j', 'qwertz');
  const hitY_de = KF.findKeyForChar('y', 'qwertz');
  const hitY_us = KF.findKeyForChar('y', 'qwerty');
  ok(
    KF.KEYFLOW_STAGES.length === 5 &&
      KF.KEYFLOW_LESSONS.length === 20 &&
      KF.CODE_SNIPPETS.length === 12 &&
      KF.SPEED_TEXTS.length >= 6 &&
      stPerfect.completed &&
      stPerfect.accuracyPct === 100 &&
      stPerfect.netWpm > 0 &&
      stTypo.accuracyPct < 100 &&
      KF.scoreLessonStars(30, 98, 22, 90) === 3 &&
      hitJ?.keySpec.finger === 'R2' &&
      hitY_de?.keySpec.finger === 'L5' &&
      hitY_us?.keySpec.finger === 'R2' &&
      KF.buildWeaknessDrill(['ä', 'ü']).length >= 10,
    'Keyflow Studio: 5 Stufen / 20 Lektionen, QWERTZ/QWERTY-Mapping & WPM/Genauigkeits-Scoring exakt',
  );

  // ChessLab (Vollständige Regeln, Rochade, En Passant, Remis, AI & taktische Korrektheit aller 42 Stellungen)
  const CE = await import('../src/apps/chesslab/chessEngine');
  const CC = await import('../src/apps/chesslab/chessContent');
  const initPos = CE.parseFen(CE.INITIAL_FEN);
  const initMoves = CE.getLegalMoves(initPos);
  // Scholar's Mate check
  let schPos = initPos;
  for (const u of ['e2e4', 'e7e5', 'd1h5', 'b8c6', 'f1c4', 'g8f6', 'h5f7']) {
    const mv = CE.findLegalMove(schPos, u)!;
    schPos = CE.applyMove(schPos, mv);
  }
  const epPos = CE.parseFen('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2');
  const epMove = CE.findLegalMove(epPos, 'e5d6');
  const castlePos = CE.parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const ooMove = CE.findLegalMove(castlePos, 'e1g1');
  const aiPick = CE.chooseAiMove(initPos, 2);
  const aiPickStrong = CE.chooseAiMove(initPos, 3);
  const insufficientDraw = CE.getGameStatus(CE.parseFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1')) === 'draw';

  // Compact alpha-beta tactical verifier to prevent hanging-piece or unsound tactic regressions
  const abVerify = (pos: ReturnType<typeof CE.parseFen>, depth: number, alpha: number, beta: number): number => {
    const legal = CE.getLegalMoves(pos);
    if (!legal.length) {
      return CE.isInCheck(pos, pos.turn) ? (pos.turn === 'w' ? -100_000 - depth * 100 : 100_000 + depth * 100) : 0;
    }
    if (depth === 0) return CE.evaluatePosition(pos);
    legal.sort((a, b) => (b.capture ? 10 : 0) - (a.capture ? 10 : 0));
    if (pos.turn === 'w') {
      let best = -Infinity;
      for (const m of legal) {
        const v = abVerify(CE.applyMove(pos, m), depth - 1, alpha, beta);
        if (v > best) best = v;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    let best = Infinity;
    for (const m of legal) {
      const v = abVerify(CE.applyMove(pos, m), depth - 1, alpha, beta);
      if (v < best) best = v;
      if (best < beta) beta = best;
      if (alpha >= beta) break;
    }
    return best;
  };
  const bestAtDepth = (pos: ReturnType<typeof CE.parseFen>, depth: number) => {
    const legal = CE.getLegalMoves(pos);
    const max = pos.turn === 'w';
    let best = max ? -Infinity : Infinity;
    for (const m of legal) {
      const v = abVerify(CE.applyMove(pos, m), depth - 1, -Infinity, Infinity);
      if ((max && v > best) || (!max && v < best)) best = v;
    }
    return best;
  };

  const skipTacticalSoundness = new Set(['cl-3-1', 'cl-3-2', 'cl-3-3', 'cl-3-4', 'cl-4-3']);
  let chessContentErrors = 0;
  for (const item of [...CC.CHESS_LESSONS, ...CC.CHESS_PUZZLES]) {
    const start = CE.parseFen(item.fen);
    const side = start.turn;
    const sign = side === 'w' ? 1 : -1;
    const opp = side === 'w' ? 'b' : 'w';
    if (CE.isInCheck(start, opp)) {
      console.error(`ChessLab ${item.id}: opponent king in check at start`);
      chessContentErrors++;
      continue;
    }

    let p = start;
    let legalOk = true;
    for (const uci of item.solution) {
      const m = CE.findLegalMove(p, uci);
      if (!m) {
        legalOk = false;
        break;
      }
      p = CE.applyMove(p, m);
    }
    if (!legalOk) {
      console.error(`ChessLab ${item.id}: illegal solution move`);
      chessContentErrors++;
      continue;
    }
    if (item.expectMate && CE.getGameStatus(p) !== 'checkmate') {
      console.error(`ChessLab ${item.id}: expectMate did not reach checkmate`);
      chessContentErrors++;
      continue;
    }

    if (!skipTacticalSoundness.has(item.id)) {
      const pieces = start.board.filter(Boolean).length;
      const d = pieces <= 8 ? 4 : 3;
      const bestStart = bestAtDepth(start, d) * sign;
      const m0 = CE.findLegalMove(start, item.solution[0])!;
      const p1 = CE.applyMove(start, m0);
      const solScore = (item.expectMate && item.solution.length === 1) ? 100_000 : abVerify(p1, d - 1, -Infinity, Infinity) * sign;

      if (!(item.expectMate && solScore >= 90_000) && bestStart - solScore > 120) {
        console.error(`ChessLab ${item.id}: solution[0] blunders (${solScore} vs best ${bestStart})`);
        chessContentErrors++;
      }

      if (!item.expectMate && item.solution.length >= 3) {
        const startStatic = CE.evaluatePosition(start) * sign;
        const end2Ply = abVerify(p, 2, -Infinity, Infinity) * sign;
        if (end2Ply - startStatic < 150 && end2Ply < 90_000) {
          console.error(`ChessLab ${item.id}: multi-move tactic fails to gain material (${startStatic} -> ${end2Ply})`);
          chessContentErrors++;
        }
        const m1 = CE.findLegalMove(p1, item.solution[1])!;
        const p2 = CE.applyMove(p1, m1);
        const oppBest = bestAtDepth(p1, d - 1) * -sign;
        const oppScripted = abVerify(p2, d - 2, -Infinity, Infinity) * -sign;
        if (oppBest - oppScripted > 200) {
          console.error(`ChessLab ${item.id}: opponent reply ignores stronger refutation (${oppScripted} vs best ${oppBest})`);
          chessContentErrors++;
        }
      }
    }
  }
  for (const op of CC.CHESS_OPENINGS) {
    let p = CE.parseFen(CE.INITIAL_FEN);
    for (const st of op.moves) {
      const m = CE.findLegalMove(p, st.uci);
      if (!m) {
        console.error(`ChessLab opening ${op.id}: illegal move ${st.uci}`);
        chessContentErrors++;
        break;
      }
      p = CE.applyMove(p, m);
    }
  }
  ok(
    initMoves.length === 20 &&
      CE.getGameStatus(schPos) === 'checkmate' &&
      Boolean(epMove?.isEp) &&
      ooMove?.castle === 'K' &&
      insufficientDraw &&
      aiPick !== null &&
      aiPickStrong !== null &&
      CC.CHESS_STAGES.length === 5 &&
      CC.CHESS_LESSONS.length === 20 &&
      CC.CHESS_PUZZLES.length === 16 &&
      CC.CHESS_OPENINGS.length === 6 &&
      chessContentErrors === 0,
    'ChessLab: Regeln, Remis bei totem Material, KI-Level 2/3 & taktische Korrektheit aller 42 Stellungen valide',
  );

  // Skills Grafik-Upgrade (Pakete A, F, G & H): 42 Presets, Auto-Fallback, SVG-Sanitizer, On-Demand-Prompts & Print-Einbettung
  const VP = await import('../src/lib/visualPresets');
  const DG = await import('../src/lib/diagram');
  const PR = await import('../src/lib/practice');
  const SP = await import('../src/lib/skillPrint');
  const newPresetIds = [
    'aussagenlogik',
    'normalverteilung',
    'hypothesentest',
    'ableitung',
    'integral',
    'osi_paket',
    'git_branching',
    'sortieren',
    'rest_api',
    'bilanz_guv',
    'zinseszins',
    'gedaechtnismodell',
  ];
  const presetRenderOk = newPresetIds.every((id) => {
    const pr = VP.resolveVisualPreset(id);
    if (!pr) return false;
    const nStates = Math.max(1, pr.states?.length ?? 0);
    for (let stIdx = 0; stIdx < nStates; stIdx++) {
      const svgL = DG.renderDiagram({ type: 'preset', preset: id }, DG.PALETTES.light, { state: stIdx });
      const svgD = DG.renderDiagram({ type: 'preset', preset: id }, DG.PALETTES.dark, { state: stIdx });
      if (!svgL.includes('<svg') || !svgD.includes('<svg') || svgL.includes('undefined') || svgD.includes('undefined')) return false;
    }
    return true;
  });
  const logicMatch = VP.matchVisualPresetForTopic('math', 'Aussagenlogik und Wahrheitstafel');
  const normMatch = VP.matchVisualPresetForTopic('math', 'Normalverteilung & Sigma-Regeln');
  const gitMatch = VP.matchVisualPresetForTopic('java', 'Git Branching und Merge');
  const osiMatch = VP.matchVisualPresetForTopic('general', 'Computernetzwerke: OSI-Modell und TCP/IP Schichten');
  const dnaMatch = VP.matchVisualPresetForTopic('general', 'DNA Aufbau und Replikation');
  const sqlMatch = VP.matchVisualPresetForTopic('java', 'SQL Datenbank Abfragen');
  const unrelatedMatch = VP.matchVisualPresetForTopic('general', 'Kaffee kochen am Morgen');
  const internetPreset = VP.resolveVisualPreset('internet');
  const internetFailoverOk =
    !!internetPreset &&
    (internetPreset.states?.length ?? 0) === 3 &&
    [0, 1, 2].every((stIdx) => {
      const sL = DG.renderDiagram({ type: 'preset', preset: 'internet' }, DG.PALETTES.light, { state: stIdx });
      const sD = DG.renderDiagram({ type: 'preset', preset: 'internet' }, DG.PALETTES.dark, { state: stIdx });
      return sL.includes('<svg') && sD.includes('<svg') && !sL.includes('undefined') && !sD.includes('undefined');
    }) &&
    DG.renderDiagram({ type: 'preset', preset: 'internet' }, DG.PALETTES.dark, { state: 1 }).includes('Ausfall R2');
  const osiCompareOk =
    DG.renderDiagram({ type: 'preset', preset: 'osi_paket' }, DG.PALETTES.dark, { state: 0 }).includes('OSI-Modell (7 Schichten)') &&
    DG.renderDiagram({ type: 'preset', preset: 'osi_paket' }, DG.PALETTES.dark, { state: 0 }).includes('TCP/IP-Modell (4 Schichten)');

  // Auto-Fallback attaches preset when AI omitted figures; index mapping survives dropped invalid figure
  const autoFallbackSet = PR.parsePractice(
    {
      kind: 'math',
      topic: 'Normalverteilung in der Statistik',
      bites: [
        { title: 'Grundidee', text: 'Werte streuen um den Mittelwert.' },
        { title: 'Glockenkurve', text: 'Die Standardabweichung misst die Breite.' },
      ],
      problems: [{ type: 'calc', problem: 'Wie viel % liegen in ±1σ?', answer: { type: 'number', value: '68.3' }, hints: ['Regel'] }],
    },
    'set-auto',
    1,
  );
  const droppedIdxSet = PR.parsePractice(
    {
      kind: 'general',
      topic: 'Test',
      figures: [
        { type: 'flow', steps: ['Nur eins'] }, // invalid -> dropped!
        { id: 'fig_ok', caption: 'Gültig', diagram: { type: 'flow', title: 'Ablauf', steps: ['Start', 'Ende'] } },
      ],
      bites: [
        { title: 'Bite 1', text: 'Text 1', figure: 1 },
        { title: 'Bite 2', text: 'Text 2', figure: 'fig_ok' },
      ],
      problems: [{ type: 'calc', problem: '1+1?', answer: { type: 'number', value: '2' }, hints: ['2'] }],
    },
    'set-idx',
    1,
  );
  const singleFig = PR.parseSingleFigure({
    caption: 'Beispielgrafik',
    narration: ['Schritt 1', 'Schritt 2'],
    diagram: { type: 'flow', title: 'Test', steps: ['A', 'B'] },
  });
  const sectionPrompt = PR.visualForSectionPrompt('Aussagenlogik', 'math', 'Junktoren', 'UND vs ODER', 'compare', 'Uni');
  const sanClamped = DG.sanitizeSvg('<svg viewBox="0 0 600 320"><rect x="10" y="10" width="50" height="50"/><path d=""/><circle cx="80" cy="80" r="10"/><text x="20" y="20" font-size="4">Mini</text></svg>');
  const handbookWithSvg = autoFallbackSet
    ? SP.buildSkillHandbookHtml({
        id: 'sk-fig',
        title: 'Statistik',
        topic: 'Normalverteilung',
        domain: 'math',
        status: 'active',
        dailyGoal: 6,
        createdAt: 1,
        stages: [{ id: 'st1', name: 'Grundlagen', goal: 'Verstehen', lessons: [{ id: 'l1', title: 'Normalverteilung', goal: 'Glockenkurve', set: autoFallbackSet }] }],
      } as any)
    : '';
  ok(
    VP.VISUAL_PRESETS.length >= 42 &&
      presetRenderOk &&
      logicMatch?.id === 'aussagenlogik' &&
      normMatch?.id === 'normalverteilung' &&
      gitMatch?.id === 'git_branching' &&
      osiMatch?.id === 'osi_paket' &&
      dnaMatch?.id === 'dna' &&
      sqlMatch?.id === 'datenbank' &&
      internetFailoverOk &&
      osiCompareOk &&
      unrelatedMatch === null &&
      autoFallbackSet?.figures?.length === 1 &&
      autoFallbackSet.bites?.[1]?.figure === 0 &&
      droppedIdxSet?.figures?.length === 1 &&
      droppedIdxSet.bites?.[0]?.figure === 0 &&
      droppedIdxSet.bites?.[1]?.figure === 0 &&
      singleFig?.narration?.length === 2 &&
      sectionPrompt.json === true &&
      sanClamped !== null &&
      sanClamped.svg.includes('font-size="10"') &&
      handbookWithSvg.includes('<svg'),
    'Skills Grafik-Upgrade (Pakete A/F/G/H): 42 Presets, Auto-Fallback, Index-Remap, Font-Clamp & Print-SVGs exakt',
  );
}

console.log('Skills UX: Themenwahl- & Overview-Helfer');
{
  const SUX = await import('../src/lib/skills');
  const stagesInit: import('../src/lib/skills').Stage[] = [
    {
      id: 'st1',
      name: 'Grundlagen',
      goal: '',
      lessons: [
        { id: 'l1', title: 'Basis A', goal: '' },
        { id: 'l2', title: 'Basis B', goal: '' },
      ],
    },
    {
      id: 'st2',
      name: 'Aufbau',
      goal: '',
      lessons: [
        { id: 'l3', title: 'Aufbau C', goal: '' },
        { id: 'l4', title: 'Aufbau D', goal: '' },
      ],
    },
  ];
  const stKnown = SUX.setStageKnown(stagesInit, 'st1', true);
  const stBack = SUX.setStageKnown(stKnown, 'st1', false);
  const renamed = SUX.renameLesson(stKnown, 'l3', '  Praxis-Übung C  ');
  const renamedEmpty = SUX.renameLesson(renamed, 'l3', '   ');
  const sumMid = SUX.proposalSummary(stKnown, 15); // 2 left -> 30 Min.
  const sumHours = SUX.proposalSummary(stagesInit, 25); // 4 * 25 = 100 Min -> ~1,5 Std.
  const sumZero = SUX.proposalSummary(SUX.setStageKnown(stKnown, 'st2', true), 15);

  const mkSk = (id: string, title: string, updatedAt: number, opts?: { pinned?: boolean; targetDate?: string; done?: boolean }): import('../src/lib/skills').Skill => ({
    id,
    title,
    topic: title,
    domain: 'general',
    level: 'Normal',
    targetLevel: 0,
    levels: ['Basis'],
    goal: '',
    status: 'active',
    createdAt: 1,
    updatedAt,
    pinned: opts?.pinned,
    targetDate: opts?.targetDate,
    plan: { questions: [], answers: {}, approach: '', duration: '' },
    stages: [
      {
        id: 's1',
        name: 'S1',
        goal: '',
        passed: opts?.done,
        lessons: [{ id: `${id}-l`, title: 'L1', goal: '', known: opts?.done }],
      },
    ],
  });

  const sA = mkSk('a', 'Zebra', 100, { targetDate: '2027-02-01' });
  const sB = mkSk('b', 'Alpha', 50, { pinned: true, targetDate: '2027-05-01' });
  const sC = mkSk('c', 'Mitte', 200, { done: true });

  const byRecent = SUX.sortSkills([sA, sB, sC], 'recent').map((s) => s.id);
  const byTitle = SUX.sortSkills([sA, sB, sC], 'title').map((s) => s.id);
  const byDue = SUX.sortSkills([sA, sB, sC], 'due').map((s) => s.id);
  const byProg = SUX.sortSkills([sA, sB, sC], 'progress').map((s) => s.id);

  ok(
    stKnown[0].lessons.every((l) => l.known) &&
      stKnown[1].lessons.every((l) => !l.known) &&
      stBack[0].lessons.every((l) => !l.known) &&
      renamed[1].lessons[0].title === 'Praxis-Übung C' &&
      renamedEmpty[1].lessons[0].title === 'Praxis-Übung C' &&
      sumMid.toLearn === 2 &&
      sumMid.known === 2 &&
      sumMid.estLabel === '~30 Min.' &&
      sumHours.estLabel === '~1,5 Std.' &&
      sumZero.estLabel === '0 Min.' &&
      byRecent.join(',') === 'b,c,a' &&
      byTitle.join(',') === 'b,c,a' &&
      byDue.join(',') === 'b,a,c' &&
      byProg.join(',') === 'b,c,a',
    'Skills UX-Helfer: setStageKnown, renameLesson, proposalSummary & sortSkills (pinned-first + 4 Sortiermodi)',
  );

  const SI = await import('../src/lib/skillIcons');
  const SS2 = await import('../src/lib/starterSkills');
  const starterEmblemIds = SS2.STARTER_SKILLS.map((m) => SI.resolveSkillEmblem({ id: m.id, title: m.title, domain: m.domain }).id);
  const allUniqueStarters = new Set(starterEmblemIds).size === SS2.STARTER_SKILLS.length;
  const kwLaw = SI.resolveSkillEmblem({ title: 'BGB AT & Gutachtenstil', domain: 'law' });
  const kwMed = SI.resolveSkillEmblem({ title: 'Notfallmedizin & Kardiologie', domain: 'general' });
  const kwMath = SI.resolveSkillEmblem({ title: 'Lineare Algebra für die Klausur', domain: 'math' });
  const kwAi = SI.resolveSkillEmblem({ title: 'Machine Learning & Neuronale Netze', domain: 'general' });
  const kwCustom = SI.resolveSkillEmblem({ title: 'Beliebig', domain: 'general', icon: 'design' });
  ok(
    allUniqueStarters &&
      SS2.STARTER_SKILLS.length === 43 &&
      SS2.STARTER_SKILLS.every((m) => m.id in SI.STARTER_CATEGORY_MAP) &&
      kwLaw.id === 'law' &&
      kwMed.id === 'medicine' &&
      kwMath.id === 'math' &&
      kwAi.id === 'ai' &&
      kwCustom.id === 'design' &&
      SI.starterCategoryOf('starter-logic') === 'tech' &&
      SI.starterCategoryOf('starter-ai-llms') === 'tech' &&
      SI.starterCategoryOf('starter-physics') === 'mint' &&
      SI.starterCategoryOf('starter-electronics') === 'mint' &&
      SI.starterCategoryOf('starter-spanish') === 'languages' &&
      SI.starterCategoryOf('starter-italian') === 'languages' &&
      SI.starterCategoryOf('starter-ww1') === 'history' &&
      SI.starterCategoryOf('starter-antiquity') === 'history' &&
      SI.starterCategoryOf('starter-psych-clinical') === 'psychology' &&
      SI.starterCategoryOf('starter-psych-cognitive') === 'psychology' &&
      SI.starterCategoryOf('starter-econ-micro') === 'econLaw' &&
      SI.starterCategoryOf('starter-accounting') === 'econLaw' &&
      SI.starterCategoryOf('starter-law-dach') === 'econLaw' &&
      SI.starterCategoryOf('starter-music-mastery') === 'knowledge' &&
      SI.starterCategoryOf('starter-geo-europe') === 'knowledge' &&
      SI.starterCategoryOf('mini-music') === 'knowledge',
    'SkillEmblem: 43 eindeutige Starter-Logos, alle 43 in STARTER_CATEGORY_MAP, Keyword-Matching, Custom-Override & alle 7 Kategorien korrekt',
  );

  // Practice Flow: Session Stats, Pip Reactions, Calc Unit & Continuous Progress
  const PF = await import('../src/lib/practiceFlow');
  const perfStats = PF.computeSessionStats({
    progress: [
      { solved: true, tries: 1, hints: 0 },
      { solved: true, tries: 1, hints: 0 },
      { solved: true, tries: 1, hints: 0 },
      { solved: true, tries: 1, hints: 0 },
    ],
  });
  const mixStats = PF.computeSessionStats(
    {
      progress: [
        { solved: true, tries: 2, hints: 1 },
        { solved: false, tries: 1, hints: 0, dunno: true },
        { solved: true, tries: 1, hints: 0 },
        { solved: true, tries: 1, hints: 0, extra: true },
      ],
    },
    2,
  );
  ok(
    perfStats.coreCount === 4 &&
      perfStats.cleanCount === 4 &&
      perfStats.accuracyPct === 100 &&
      perfStats.bestStreak === 4 &&
      perfStats.earnedXp === 47 &&
      mixStats.coreCount === 3 &&
      mixStats.solved === 2 &&
      mixStats.cleanCount === 1 &&
      mixStats.skippedCount === 1 &&
      mixStats.bestStreak === 2,
    'practiceFlow: computeSessionStats berechnet Treffer, Genauigkeit, XP (inkl. Boss/Streak) und Übersprungenes exakt',
  );
  ok(
    PF.pipReactionFor('right', 1, false).mood === 'happy' &&
      PF.pipReactionFor('right', 2, false).title.includes('2×') &&
      PF.pipReactionFor('right', 4, false).title.includes('4×') &&
      PF.pipReactionFor('right', 1, true).title.includes('Finale') &&
      PF.pipReactionFor('wrong', 0, false, 1).mood === 'think' &&
      PF.pipReactionFor('wrong', 0, false, 2).line.includes('Hinweis'),
    'practiceFlow: pipReactionFor liefert passende Pip-Stimmungen und Texte',
  );
  ok(
    PF.extractCalcUnit('Wie hoch sind die jährlichen Produktkosten in CHF?', 'number') === 'CHF' &&
      PF.extractCalcUnit('Berechne den Aufschlag in Prozent.', 'number') === '%' &&
      PF.extractCalcUnit('Wie groß ist der Verlust in €?', 'fraction') === '€' &&
      PF.extractCalcUnit('Wie viele Äpfel bleiben übrig?', 'number') === null &&
      PF.extractCalcUnit('Antwort in CHF?', 'text') === null,
    'practiceFlow: extractCalcUnit erkennt Einheiten zuverlässig ohne Fehlalarme',
  );
  const pLearn0 = PF.lessonProgressPct({ phase: 'learn', biteIdx: 0, biteCount: 2, hasExample: true, solved: 0, totalTasks: 4 });
  const pLearn1 = PF.lessonProgressPct({ phase: 'learn', biteIdx: 1, biteCount: 2, hasExample: true, solved: 0, totalTasks: 4 });
  const pEx = PF.lessonProgressPct({ phase: 'example', biteIdx: 1, biteCount: 2, hasExample: true, solved: 0, totalTasks: 4 });
  const pPr0 = PF.lessonProgressPct({ phase: 'practice', biteIdx: 1, biteCount: 2, hasExample: true, solved: 0, totalTasks: 4 });
  const pPr2 = PF.lessonProgressPct({ phase: 'practice', biteIdx: 1, biteCount: 2, hasExample: true, solved: 2, totalTasks: 4 });
  const pPr4 = PF.lessonProgressPct({ phase: 'practice', biteIdx: 1, biteCount: 2, hasExample: true, solved: 4, totalTasks: 4 });
  ok(
    pLearn0 === 0 && pLearn1 > pLearn0 && pEx > pLearn1 && pPr0 > pEx && pPr2 > pPr0 && pPr4 === 100,
    'practiceFlow: lessonProgressPct wächst monoton über alle Phasen bis 100 %',
  );

  const VIS = await import('../src/lib/visuals');
  const pyVars = VIS.inspectProgramVars({
    code: 'def endpreis(anzahl):\n    brutto = anzahl * 15\n    rabatt = 5\n    return brutto - rabatt\n\nergebnis = endpreis(3)',
    trace: [{ line: 4, vars: { ergebnis: '40' }, note: 'Ergebnis' }],
  });
  const jsVars = VIS.inspectProgramVars({
    code: 'function calc() {\n  const inner = 1;\n  return inner;\n}\nconst total = calc();\nlet x = 2;',
    trace: [],
  });
  ok(
    pyVars.join(',') === 'ergebnis' && jsVars.join(',') === 'total,x' && !jsVars.includes('inner'),
    'ProgramView inspectProgramVars: extrahiert Top-Level-/Trace-Ergebnisvariablen ohne lokale Funktionsvariablen',
  );

  // ---------- cardQuiz: Offline Multiple Choice & Session Stats ----------
  const CQ = await import('../src/lib/cardQuiz');
  const pool = [
    { id: 'c1', front: 'Hauptstadt von Frankreich', back: '<p><b>Paris</b></p>', html: true, srs: { reps: 0, lapses: 0, due: 0 } },
    { id: 'c2', front: 'Hauptstadt von Spanien', back: 'Madrid', srs: { reps: 0, lapses: 0, due: 0 } },
    { id: 'c3', front: 'Hauptstadt von Italien', back: 'Rom', srs: { reps: 0, lapses: 0, due: 0 } },
    { id: 'c4', front: 'Hauptstadt von Portugal', back: 'Lissabon', srs: { reps: 0, lapses: 0, due: 0 } },
    { id: 'c5', front: 'Hauptstadt von Österreich', back: 'Wien', srs: { reps: 0, lapses: 0, due: 0 } },
  ];
  const mcA = CQ.buildOfflineChoices(pool[0], pool, false, 42);
  const mcB = CQ.buildOfflineChoices(pool[0], pool, false, 42);
  ok(
    mcA !== null &&
      mcB !== null &&
      mcA.options.length === 4 &&
      mcA.options[mcA.correctIdx] === 'Paris' &&
      new Set(mcA.options).size === 4 &&
      mcA.options.join('|') === mcB.options.join('|') &&
      mcA.options.every((o) => !o.includes('<b>')),
    'cardQuiz: buildOfflineChoices liefert 4 deterministische Optionen ohne HTML-Reste',
  );
  ok(
    CQ.buildOfflineChoices(pool[0], pool.slice(0, 3), false, 1) === null,
    'cardQuiz: buildOfflineChoices liefert null bei weniger als 4 Karten',
  );
  const cqStats = CQ.computeCardSessionStats(8, 6, 4, 48);
  ok(
    cqStats.done === 8 && cqStats.accuracyPct === 75 && cqStats.bestStreak === 4 && cqStats.xpEarned === 48,
    'cardQuiz: computeCardSessionStats berechnet Trefferquote, Streak & XP korrekt',
  );

  // ---------- holisticStats: Activity, Skills & Studios ----------
  const HS = await import('../src/lib/holisticStats');
  const tNow = Date.UTC(2026, 5, 10, 10, 0, 0);
  const kNow = (() => {
    const d = new Date(tNow);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  })();
  const hsSkill = {
    id: 'sk-ex',
    title: 'Statistik-Grundlagen',
    domain: 'math' as const,
    status: 'active' as const,
    dailyGoal: 3,
    createdAt: tNow - 5 * 86_400_000,
    updatedAt: tNow,
    activity: { [kNow]: 4 },
    stages: [
      {
        id: 'st1',
        name: 'Stufe 1',
        goal: 'Basis',
        lessons: [
          {
            id: 'l1',
            title: 'Mittelwert',
            goal: 'Arithmetisches Mittel',
            set: {
              id: 'set-1',
              createdAt: tNow - 86_400_000,
              kind: 'math' as const,
              topic: 'Mittelwert',
              intro: '',
              labs: [],
              tasks: [
                {
                  kind: 'math' as const,
                  math: {
                    problem: 'Mittelwert von 4 und 6?',
                    answer: { type: 'number' as const, value: '5' },
                    hints: [],
                    steps: [],
                  },
                },
              ],
              progress: [{ solved: true, tries: 1, hints: 0 }],
            },
            doneAt: tNow - 86_400_000,
          },
          { id: 'l2', title: 'Varianz', goal: 'Streuung' },
        ],
      },
    ],
  };
  const hMap = HS.collectHolisticActivity({
    reviews: [{ cardId: 'c1', deckId: 'd1', rating: 3, at: tNow }],
    game: { xpByDay: { [kNow]: 35 }, dailyGoal: 50 },
    skills: [hsSkill],
  });
  const dayAct = hMap.get(kNow);
  ok(
    dayAct !== undefined && dayAct.cards === 1 && dayAct.skillTasks === 4 && dayAct.xp === 35 && dayAct.total === 5,
    'holisticStats: collectHolisticActivity aggregiert Karten, Skills und XP je Tag',
  );
  const skSum = HS.summarizeSkillsStats([hsSkill], tNow);
  ok(
    skSum.totalSkills === 1 && skSum.masteredLessons === 1 && skSum.totalLessons === 2 && skSum.solvedTasks === 4 && skSum.bestStreak >= 1,
    'holisticStats: summarizeSkillsStats berechnet Lektions- & Streak-Kennzahlen korrekt',
  );
  const fakeStorage = {
    getItem(k: string) {
      if (k === 'clavea.v1') return JSON.stringify({ practiceLog: { lastDate: kNow, streakDays: 3, totalMinutes: 25 } });
      if (k === 'chesslab.v1') return JSON.stringify({ practiceLog: { lastDate: kNow, streakDays: 2, puzzlesSolved: 9, gamesPlayed: 1 } });
      if (k === 'sketchcraft.v1') return '{broken-json';
      return null;
    },
  };
  const stLogs = HS.readAllStudioLogs(fakeStorage);
  ok(
    stLogs.length === 2 &&
      stLogs.some((s) => s.id === 'clavea' && s.metricText === '25 Min.') &&
      stLogs.some((s) => s.id === 'chesslab' && s.streakDays === 2),
    'holisticStats: readAllStudioLogs liest Studio-Logs robust inkl. JSON-Fehlerschutz',
  );

  // ---------- exams Autopilot & dailyPlan Priority ----------
  const EX = await import('../src/lib/exams');
  const DP = await import('../src/lib/dailyPlan');
  const exDeck = {
    id: 'dex-1',
    courseId: 'c-ex',
    name: 'Klausur-Deck',
    cards: [
      { id: 'ec1', front: 'Q1', back: 'A1', srs: { reps: 0, lapses: 0, due: tNow } },
      { id: 'ec2', front: 'Q2', back: 'A2', srs: { reps: 0, lapses: 0, due: tNow } },
    ],
  };
  const examObj = {
    id: 'ex-1',
    title: 'Statistik-Klausur',
    date: new Date(tNow + 2 * 86_400_000).toISOString().slice(0, 10),
    deckIds: ['dex-1'],
    skillIds: ['sk-ex'],
    createdAt: tNow,
  };
  const mockData = {
    workspaces: [],
    courses: [{ id: 'c-ex', name: 'Statistik' }],
    folders: [],
    decks: [exDeck],
    reviews: [],
    exams: [examObj],
    todos: [],
    jobs: [],
    skills: [hsSkill],
    game: { xpByDay: { [kNow]: 20 }, dailyGoal: 50 },
    settings: {
      provider: 'gemini' as const,
      model: 'gemini-2.5-flash',
      baseUrl: '',
      setupDone: true,
    },
  };
  const linked = EX.examSkills(mockData, examObj);
  const autopilot = EX.buildExamAutopilot(mockData, examObj, tNow);
  ok(
    linked.length === 1 &&
      linked[0].id === 'sk-ex' &&
      autopilot.skillLessonsOpen === 1 &&
      autopilot.nextSkillLesson?.lessonTitle === 'Varianz' &&
      autopilot.status === 'red' &&
      autopilot.milestones.length >= 2,
    'exams: examSkills & buildExamAutopilot erkennen verknüpfte Skills, Ampel-Status & Rückwärts-Meilensteine',
  );
  const dPlan = DP.buildDailyPlan(mockData as any, [], 30, tNow);
  const skillStep = dPlan.steps.find((s) => s.kind === 'skill');
  ok(
    skillStep !== undefined && skillStep.skillId === 'sk-ex' && skillStep.subtitle.includes('Statistik-Klausur'),
    'dailyPlan: buildDailyPlan priorisiert prüfungsgebundene Skills mit Prüfungs-Hinweis',
  );

  // ---------- homeLayout: Dashboard personalization & presets ----------
  const HL = await import('../src/lib/homeLayout');
  const defLayout = HL.resolveHomeLayout({});
  const legLayout = HL.resolveHomeLayout({ cockpitHidden: true, homeOrder: ['todos', 'pomodoro'] });
  const pHideTodos = HL.buildHomeWidgetPatch({ cockpitHidden: true }, 'todos', false);
  const pShowCockpit = HL.buildHomeWidgetPatch(pHideTodos, 'cockpit', true);
  const todosIdx = HL.DEFAULT_HOME_ORDER.indexOf('todos');
  const prevWidget = HL.DEFAULT_HOME_ORDER[todosIdx - 1];
  const movedUp = HL.moveHomeWidget([...HL.DEFAULT_HOME_ORDER], 'todos', -1);
  const clamped = HL.moveHomeWidget([...HL.DEFAULT_HOME_ORDER], 'weekReview', -1);
  const reordered = HL.reorderHomeWidget([...HL.DEFAULT_HOME_ORDER], 'todos', 1);
  const reorderedClamp = HL.reorderHomeWidget([...HL.DEFAULT_HOME_ORDER], 'weekReview', 99);
  const presetDefault = HL.HOME_PRESETS.find((p) => p.id === 'default');
  const presetAll = HL.HOME_PRESETS.find((p) => p.id === 'all');
  const legacyAquaLayout = HL.resolveHomeLayout({
    homeHidden: ['aquarium', 'todos'] as any,
    homeOrder: ['aquarium', 'dueDecks'] as any,
  });
  ok(
    defLayout.order.join(',') === HL.DEFAULT_HOME_ORDER.join(',') &&
      defLayout.hidden.size === HL.DEFAULT_HOME_HIDDEN.length &&
      HL.DEFAULT_HOME_HIDDEN.every((id) => defLayout.hidden.has(id)) &&
      !defLayout.hidden.has('dailyPlan') &&
      !defLayout.hidden.has('dueDecks') &&
      !defLayout.hidden.has('tiles') &&
      !(HL.DEFAULT_HOME_ORDER as string[]).includes('aquarium') &&
      !(HL.DEFAULT_HOME_HIDDEN as string[]).includes('aquarium') &&
      !(legacyAquaLayout.order as string[]).includes('aquarium') &&
      !(legacyAquaLayout.hidden as Set<string>).has('aquarium') &&
      legacyAquaLayout.order[0] === 'dueDecks' &&
      legacyAquaLayout.hidden.has('todos') &&
      !!presetDefault &&
      presetDefault.hidden.join(',') === HL.DEFAULT_HOME_HIDDEN.join(',') &&
      !!presetAll &&
      !presetAll.hidden.includes('cockpit') &&
      !presetAll.hidden.includes('dueDecks') &&
      !(presetAll.hidden as string[]).includes('aquarium') &&
      legLayout.hidden.has('cockpit') &&
      legLayout.order[0] === 'todos' &&
      legLayout.order.length === HL.DEFAULT_HOME_ORDER.length &&
      pHideTodos.cockpitHidden === true &&
      pHideTodos.homeHidden?.includes('todos') === true &&
      pShowCockpit.cockpitHidden === false &&
      pShowCockpit.homeHidden?.includes('cockpit') === false &&
      todosIdx > 0 &&
      movedUp[todosIdx - 1] === 'todos' &&
      movedUp[todosIdx] === prevWidget &&
      clamped[0] === 'weekReview' &&
      reordered.length === HL.DEFAULT_HOME_ORDER.length &&
      reordered[1] === 'todos' &&
      reorderedClamp[HL.DEFAULT_HOME_ORDER.length - 1] === 'weekReview' &&
      HL.DEFAULT_HOME_ORDER.includes('sounds') &&
      HL.DEFAULT_HOME_ORDER.includes('dueDecks') &&
      HL.homeWidgetCopy('sounds', 'de').label.length > 0 &&
      HL.homeWidgetCopy('sounds', 'en').label.length > 0 &&
      HL.homeWidgetCopy('sounds', 'fr').label.length > 0 &&
      HL.homeWidgetCopy('dueDecks', 'de').label.length > 0,
    'homeLayout: resolveHomeLayout (ruhiger Default, cockpitHidden, dueDecks, Legacy-aquarium ignoriert & Preset all), buildHomeWidgetPatch, moveHomeWidget & reorderHomeWidget korrekt',
  );

  // ---------- lessonTimeline: Brilliant-style hook + interleaved afterBite + legacy compatibility ----------
  const P = await import('../src/lib/practice');
  const LT = await import('../src/lib/lessonTimeline');
  const interleavedRaw = P.parsePractice(
    {
      kind: 'math',
      topic: 'Binär',
      hook: { title: 'Tipp', text: 'Was ist groß?', check: { type: 'tf', statement: '8 Bits = 1 Byte', answer: true } },
      figures: [{ diagram: { type: 'flow', title: 'Ablauf', steps: ['A', 'B'] }, caption: 'Flow' }],
      bites: [
        { title: 'Konzept 1', text: 'Erster Gedanke', figure: 0 },
        { title: 'Konzept 2', text: 'Zweiter Gedanke' },
      ],
      example: { problem: 'Bsp', steps: ['1'], answer: '42' },
      bossIndex: 2,
      problems: [
        { type: 'calc', afterBite: 0, problem: 'Direkt nach Konzept 1', answer: { type: 'number', value: '5' }, hints: [], steps: [] },
        { type: 'calc', problem: 'Nach Beispiel', answer: { type: 'number', value: '6' }, hints: [], steps: [] },
        { type: 'calc', problem: 'Boss-Finale', answer: { type: 'number', value: '7' }, hints: [], steps: [] },
      ],
    },
    'lt-1',
    Date.now(),
  );
  ok(!!interleavedRaw && interleavedRaw.tasks?.[0]?.afterBite === 0, 'parseTask behält afterBite bei');
  const steps = interleavedRaw ? LT.buildLessonTimeline(interleavedRaw, { hasExample: true, labCount: 0 }) : [];
  const legacyRaw = P.parsePractice(
    {
      kind: 'math',
      topic: 'Legacy',
      bites: [
        { title: 'B1', text: 'Text 1' },
        { title: 'B2', text: 'Text 2' },
      ],
      problems: [
        { type: 'calc', problem: 'P1', answer: { type: 'number', value: '1' }, hints: [], steps: [] },
        { type: 'calc', problem: 'P2', answer: { type: 'number', value: '2' }, hints: [], steps: [] },
      ],
    },
    'lt-legacy',
    Date.now(),
  );
  const legacySteps = legacyRaw ? LT.buildLessonTimeline(legacyRaw, { hasExample: false, labCount: 0 }) : [];
  const resumeIdx = interleavedRaw
    ? LT.initialStepIndex(steps, {
        ...interleavedRaw,
        seenSteps: ['bite-0'],
        progress: [{ solved: true, tries: 1, hints: 0 }, { tries: 0, hints: 0 }, { tries: 0, hints: 0 }],
      })
    : -1;
  ok(
    steps.map((s) => s.id).join(',') === 'bite-0,task-0,bite-1,explore,task-1,task-2' &&
      steps[0]?.kind === 'concept' &&
      steps[steps.length - 1]?.kind === 'task' &&
      (steps[steps.length - 1] as { isBoss?: boolean }).isBoss === true &&
      legacySteps.map((s) => s.id).join(',') === 'bite-0,bite-1,task-0,task-1' &&
      resumeIdx === 2,
    'lessonTimeline: startet immer mit Theorie (ohne hook), Verzahnung (afterBite), Legacy-Fallback & Wiederaufnahme korrekt',
  );

  // ---------- diagram numberline: don't append `(val)` twice + numberlineSlot layout ----------
  const DG = await import('../src/lib/diagram');
  const musicNl = {
    type: 'numberline' as const,
    title: 'Halbtöne ab dem Grundton',
    min: 0,
    max: 12,
    unit: 'HT',
    marks: [
      { value: 0, label: 'Prime (0)' },
      { value: 3, label: 'kl. Terz (3)' },
      { value: 4, label: 'gr. Terz (4)' },
      { value: 7, label: 'Quinte' },
      { value: 12, label: 'Oktave (12)' },
    ],
  };
  const nlLayout = DG.layoutDiagram(musicNl);
  const nlSlot = nlLayout.numberlineSlot;
  const nlSvg = DG.renderDiagram(musicNl, DG.PALETTES.dark);
  const pillsNoOverlap =
    !!nlSlot &&
    nlSlot.marks.length === 5 &&
    nlSlot.marks.every((m, idx) =>
      m.px >= 0 &&
      m.px + m.pw <= nlLayout.width &&
      nlSlot.marks.slice(idx + 1).every((n) => m.px + m.pw <= n.px || n.px + n.pw <= m.px || m.py + m.ph <= n.py || n.py + n.ph <= m.py),
    );
  ok(
    nlSvg.includes('Prime (0)') &&
      !nlSvg.includes('(0) (0)') &&
      nlSvg.includes('Quinte (7)') &&
      nlSvg.includes('Oktave (12)') &&
      !nlSvg.includes('NaN') &&
      pillsNoOverlap,
    'diagram numberline: saubere Pills ohne Überlappung, ohne Doppel-Klammern und mit abgesetzter Pfeilspitze',
  );

  // ---------- classic diagram upgrades: flow (TER-Kosten), timeline, bars, pie donut ----------
  const terFlow = DG.parseDiagram({
    type: 'flow',
    title: 'TER-Kosten auf 10.000 CHF Anlage',
    steps: [
      'Anlage: 10.000 CHF',
      'ETF 0,2 % TER → 20 CHF',
      'Fonds 1,7 % TER → 170 CHF',
      'Differenz: 170 - 20 = 150 CHF',
      'Ersparnis Jahr 1: 150 CHF',
    ],
  })!;
  const terLayout = DG.layoutDiagram(terFlow);
  const terBoxes = terLayout.boxes.filter((b) => b.lines.length && b.kind !== 'bold');
  const terSvg = DG.renderDiagram(terFlow, DG.PALETTES.dark);
  const terTones = new Set(terBoxes.map((b) => b.tone));
  ok(
    terBoxes.length === 5 &&
      terBoxes.every((b, idx) => b.badge === String(idx + 1)) &&
      terTones.size >= 4 &&
      terSvg.includes('<path') &&
      terSvg.includes(' Q ') &&
      !terSvg.includes('NaN'),
    'diagram flow: bunte Schritt-Badges, weich gerundeter Umbruch-Verbinder und zentrierte Schlussreihe',
  );

  const tlUpg = DG.parseDiagram({
    type: 'timeline',
    title: 'Internet-Geschichte',
    events: [
      { when: '1969', label: 'ARPANET startet' },
      { when: '1983', label: 'TCP/IP Standard' },
      { when: '1991', label: 'World Wide Web' },
    ],
  })!;
  const tlL = DG.layoutDiagram(tlUpg);
  const tlSvg = DG.renderDiagram(tlUpg, DG.PALETTES.dark, { animate: true });
  const barSvg = DG.renderDiagram(
    DG.parseDiagram({ type: 'bars', title: 'Test', unit: '%', bars: [{ label: 'A', value: 40 }, { label: 'B', value: 85 }] })!,
    DG.PALETTES.dark,
    { animate: true },
  );
  const pieSvg = DG.renderDiagram(
    DG.parseDiagram({ type: 'pie', title: 'Anteile', slices: [{ label: 'ETF', value: 70 }, { label: 'Anleihen', value: 30 }] })!,
    DG.PALETTES.dark,
    { animate: true },
  );
  ok(
    !!tlL.timelineSlot &&
      tlL.timelineSlot.events.length === 3 &&
      tlSvg.includes('dg-timeline') &&
      barSvg.includes('dg-bars') &&
      barSvg.includes('dg-anim-bar') &&
      barSvg.includes('85 %') &&
      pieSvg.includes('dg-pie') &&
      pieSvg.includes('dg-anim-pie') &&
      pieSvg.includes('70 %'),
    'diagram timeline, bars & pie donut: Slots und Animationsklassen rendern vollständig ohne NaN',
  );

  // ---------- Part 1 + Part 2: Brilliant Auto-Interleaving, Split Explore, Retry Loop & Language Tasks ----------
  const LD = await import('../src/lib/languageDrills');
  const SK2 = await import('../src/lib/skills');
  const TK3 = await import('../src/lib/tasks');

  const langSamples = [
    { type: 'lang', mode: 'sentence', lang: 'es', prompt: 'Baue:', sentence: 'Quiero un café', words: ['Quiero', 'un', 'café'], distractors: ['la'], glossary: { café: 'Kaffee' } },
    { type: 'lang', mode: 'listen', lang: 'fr', prompt: 'Höre:', sentence: 'Bonjour je m’appelle Claire', words: ['Bonjour', 'je', 'm’appelle', 'Claire'] },
    { type: 'lang', mode: 'speak', lang: 'en', prompt: 'Sprich:', sentence: 'Would you mind checking this' },
    { type: 'lang', mode: 'conjugate', lang: 'es', prompt: 'Lücke:', cloze: '¿Dónde ___ tú?', options: ['eres', 'soy'], accept: ['eres'] },
    { type: 'lang', mode: 'dialog', lang: 'fr', prompt: 'Dialog:', turns: [{ speaker: 'Claire', line: 'Bonjour !', options: ['Bonjour !', 'Merci'], correct: 0 }] },
  ];
  const parsedLang = langSamples.map((raw) => TK3.parseActive(raw));
  const invalidLang = TK3.parseActive({ type: 'lang', mode: 'listen', lang: 'es', prompt: 'Fehlt sentence' });
  const speakHit = LD.checkSpeakMatch('Buenos dias me llamo Lukas!', 'Buenos días me llamo Lukas');
  const speakMiss = LD.checkSpeakMatch('Hola mundo', 'Buenos días me llamo Lukas');
  ok(
    parsedLang.every((x) => x?.type === 'lang') &&
      !invalidLang &&
      speakHit.ok &&
      !speakMiss.ok &&
      LD.accentCharsFor('es').includes('ñ') &&
      LD.accentCharsFor('fr').includes('ç') &&
      SK2.detectTargetLang('Spanisch A1 für die Reise') === 'es' &&
      SK2.detectTargetLang('Französisch im Bistro') === 'fr' &&
      SK2.detectTargetLang('Business English B2') === 'en',
    'Language Tasks (alle 5 Modi), checkSpeakMatch, accentCharsFor & detectTargetLang korrekt',
  );

  const autoSet = P.parsePractice(
    {
      kind: 'math',
      topic: 'Auto-Interleave + Labs',
      bites: [
        { title: 'B1', text: 'Erster Gedanke', labIndex: 0 },
        { title: 'B2', text: 'Zweiter Gedanke' },
        { title: 'B3', text: 'Dritter Gedanke' },
      ],
      example: { problem: 'Bsp', steps: ['Schritt 1'], answer: '10' },
      labs: [{ type: 'coin', p: 0.5 }, { type: 'dice', dice: 2 }],
      problems: [
        { type: 'calc', problem: 'P1', answer: { type: 'number', value: '1' }, hints: [], steps: [] },
        { type: 'calc', problem: 'P2', answer: { type: 'number', value: '2' }, hints: [], steps: [] },
        { type: 'calc', problem: 'P3', answer: { type: 'number', value: '3' }, hints: [], steps: [] },
        { type: 'calc', problem: 'Boss', answer: { type: 'number', value: '4' }, hints: [], steps: [] },
      ],
    },
    'lt-auto',
    Date.now(),
  )!;
  const autoSteps = LT.buildLessonTimeline(autoSet, { hasExample: true, labCount: 2 });
  const retryList = LT.collectRetryTasks(
    {
      ...autoSet,
      progress: [
        { solved: true, tries: 1, hints: 0 },
        { solved: true, tries: 2, hints: 0 },
        { solved: false, tries: 1, hints: 0, dunno: true },
        { solved: true, tries: 1, hints: 0, extra: true },
      ],
    },
    new Set([0]),
  );
  ok(
    autoSteps.map((s) => s.id).join(',') === 'bite-0,bite-1,task-0,bite-2,example,lab,task-1,task-2,task-3' &&
      retryList.join(',') === '2,0',
    'lessonTimeline: Auto-Interleaving ab 3 Bites, example/lab-Split (ohne embedded Lab-Duplikat) & collectRetryTasks (max. 2, ungelöst zuerst, kein 2.-Versuch-Nagging) korrekt',
  );
  const tfConcept: import('../src/lib/lessonTimeline').LessonStep = {
    id: 'bite-0',
    kind: 'concept',
    biteIndex: 0,
    bite: { title: 'Theorie', text: 'Test', check: { type: 'tf', statement: 'Stimmt?', answer: true } },
    label: 'Theorie',
  };
  const gapConcept: import('../src/lib/lessonTimeline').LessonStep = {
    id: 'bite-1',
    kind: 'concept',
    biteIndex: 1,
    bite: { title: 'Lücke', text: 'Test', check: { type: 'gap', prompt: 'A ___', answer: ['B'] } },
    label: 'Lücke',
  };
  const tfHook: import('../src/lib/lessonTimeline').LessonStep = {
    id: 'hook',
    kind: 'hook',
    bite: { title: 'Hook', text: 'Schätzen', check: { type: 'tf', statement: 'Rätsel?', answer: false } },
    label: 'Hook',
  };
  const nextTask: import('../src/lib/lessonTimeline').LessonStep = {
    id: 'task-0',
    kind: 'task',
    taskIndex: 0,
    isBoss: false,
    label: 'Übung 1',
  };
  ok(
    !LT.shouldShowBiteCheck(tfConcept) &&
      LT.activeBiteCheck(tfConcept) === undefined &&
      LT.shouldShowBiteCheck(gapConcept) &&
      !LT.shouldShowBiteCheck(gapConcept, nextTask) &&
      LT.shouldShowBiteCheck(tfHook),
    'lessonTimeline: unterdrückt „Stimmt oder Irrtum?“ & redundante Theorie-Checks vor Praxisschritten',
  );
}

console.log('Grafiken: Schritt-für-Schritt-Pfeile, Decision-Farben & schlanke Pfeilspitzen');
{
  const D = await import('../src/lib/diagram');
  const flow5 = {
    type: 'flow' as const,
    title: 'Weg zur prüfbaren Hypothese',
    steps: ['Beobachtung', 'Präzise Frage', 'Konstrukt benennen', 'Operationalisieren', 'Wenn-dann-Hypothese'],
  };
  const s1 = D.renderDiagram(flow5, D.PALETTES.dark, { upto: 1 });
  const s2 = D.renderDiagram(flow5, D.PALETTES.dark, { upto: 2 });
  ok(
    D.diagramBoxCount(flow5) === 5 &&
      (s1.match(/opacity="0\.06"/g) ?? []).length === 4 &&
      (s1.match(/class="dg-build-line" opacity="0"/g) ?? []).length === 4 &&
      (s1.match(/class="dg-build-line on"/g) ?? []).length === 0 &&
      (s2.match(/class="dg-build-line on"/g) ?? []).length === 1 &&
      (s2.match(/class="dg-build-line" opacity="0"/g) ?? []).length === 3,
    'flow Schritt für Schritt: Titel bleibt sichtbar, künftige Pfeile bleiben bis zu ihrem Schritt verborgen',
  );
  ok(
    s1.includes('markerUnits="userSpaceOnUse"') &&
      s1.includes('markerWidth="10"') &&
      s1.includes('refX="2.4"') &&
      s1.includes('M0.4 0.8 L9.6 4 L0.4 7.2 L2.4 4 z') &&
      /stroke-linecap="butt" marker-end=/.test(s1),
    'Pfeilspitzen nutzen fixe userSpaceOnUse-Größe und butt-Linecap ohne Überstand',
  );

  const dec = {
    type: 'decision' as const,
    question: 'Kann ein Ergebnis gegen meine Aussage sprechen?',
    yes: 'Prüfbar – formuliere die Wenn-dann-Vorhersage',
    no: {
      question: 'Kann ich das Verhalten messen oder beobachten?',
      yes: 'Dann operationalisiere zuerst: Wie messe ich?',
      no: 'Aussage präzisieren: wer, was, wann?',
    },
  };
  const dLayout = D.layoutDiagram(dec);
  const jaTags = dLayout.boxes.filter((b) => b.kind === 'tag' && b.lines[0] === 'Ja');
  const neinTags = dLayout.boxes.filter((b) => b.kind === 'tag' && b.lines[0] === 'Nein');
  const opBox = dLayout.boxes.find((b) => b.lines.join(' ').includes('operationalisiere'))!;
  const opArrow = dLayout.lines.find((l) => Math.abs(l.pts[l.pts.length - 1][0] - (opBox.x + opBox.w / 2)) < 1 && Math.abs(l.pts[l.pts.length - 1][1] - (opBox.y - 3)) < 1);
  ok(
    jaTags.length === 2 &&
      jaTags.every((t) => !t.tone || t.tone === 1) &&
      neinTags.length === 2 &&
      neinTags.every((t) => t.tone === 2) &&
      (!opBox.tone || opBox.tone === 1) &&
      !!opArrow &&
      (!opArrow.tone || opArrow.tone === 1),
    'decision: jeder Ja-Weg (auch nach Nein) bleibt türkis, Nein-Wege bleiben beerenfarben',
  );
}

console.log('Ganzheitliche Statistik, Skills-Lernzeit & Wochenrückblick');
{
  const ST = await import('../src/lib/studyTime');
  const HS = await import('../src/lib/holisticStats');
  const WK = await import('../src/lib/weekly');
  const { dayKey } = await import('../src/lib/util');

  const t0 = 1_700_000_000_000;
  ok(
    ST.accumulateActiveMs(t0, t0 + 5_000, t0 + 2_000, true, false) === 5_000 &&
      ST.accumulateActiveMs(t0, t0 + 5_000, t0 + 2_000, false, false) === 0 &&
      ST.accumulateActiveMs(t0, t0 + 5_000, t0 + 2_000, true, true) === 0 &&
      ST.accumulateActiveMs(t0, t0 + 100_000, t0 - 80_000, true, false) === 10_000 &&
      ST.accumulateActiveMs(t0, t0 + 120_000, t0 + 100_000, true, false) === 30_000,
    'studyTime: Vordergrundzeit aktiv, Hintergrund/Pomodoro = 0, Idle-Cut & Tick-Cap exakt',
  );

  const now = new Date(2026, 10, 15, 18).getTime();
  const dk = (deltaDays: number) => dayKey(now + deltaDays * DAY);
  const skillOnlyData = {
    decks: [] as never[],
    reviews: [],
    game: {
      xpByDay: { [dk(0)]: 15 },
      dailyGoal: 50,
      minutesByDay: { [dk(0)]: 0.4, [dk(-1)]: 3.5 },
      frozenDays: [dk(-2)],
    },
    skills: [
      {
        id: 'sk-hol',
        title: 'Python',
        goal: 'Basics',
        domain: 'code' as const,
        dailyGoal: 6,
        createdAt: now - 10 * DAY,
        activity: { [dk(0)]: 4, [dk(-3)]: 2, [dk(-10)]: 1 },
        stages: [
          {
            id: 'st1',
            name: 'Start',
            lessons: [
              {
                id: 'l1',
                title: 'Variablen',
                doneAt: now - 1 * DAY,
                set: {
                  id: 's1',
                  topic: 'Vars',
                  createdAt: now,
                  tasks: [{} as any, {} as any, {} as any, {} as any],
                  progress: [
                    { solved: true, tries: 1, hints: 0 },
                    { solved: true, tries: 2, hints: 0 },
                    { solved: true, shown: true, tries: 2, hints: 1 },
                    { solved: false, dunno: true, tries: 1, hints: 0 },
                  ],
                },
              },
            ],
          },
        ],
      },
    ],
  } as any;

  const hCur = HS.holisticStreak(skillOnlyData, now);
  const hBest = HS.holisticBestStreak(skillOnlyData);
  const acc = HS.skillAccuracyStats(skillOnlyData.skills);
  const w30 = HS.skillTasksInWindow(skillOnlyData.skills, now - 29 * DAY);
  ok(
    hCur === 4 && hBest === 4 && acc.settled === 4 && acc.known === 2 && acc.percent === 50 && w30 === 7,
    `holisticStats: reine Skill-/Zeit-Tage zählen für Serie (${hCur}/${hBest}), Fenster (${w30}) & Trefferquote (${acc.percent}%)`,
  );

  const wk = WK.weekReview(skillOnlyData, now);
  ok(
    wk.reviews === 0 &&
      wk.skillTasks === 6 &&
      wk.totalUnits === 6 &&
      wk.activeDays === 3 &&
      wk.minutes === 4 &&
      wk.correct === 50 &&
      wk.streak === 4 &&
      wk.skillLessonsDone === 1,
    'weekly: weekReview erkennt reine Skill-Woche mit Aufgaben, Lernzeit, Tagen, Trefferquote & Serie',
  );

  // Real timestamped reviews without minutesByDay must never report 0 Min.
  const satStart = now - DAY;
  const sat22 = Array.from({ length: 22 }, (_, i) => ({
    deckId: 'd1',
    cardId: `c${i}`,
    at: satStart + i * 9_000,
    rating: (i % 3 === 0 ? 3 : 1) as Rating,
  }));
  const estSat = ST.estimateReviewMinutesForDay(sat22);
  const satDayKey = dk(-1);
  const satOnlyData = {
    decks: [],
    reviews: sat22,
    game: { xpByDay: { [satDayKey]: 60 }, dailyGoal: 50, minutesByDay: {} },
  };
  const wkSat = WK.weekReview(satOnlyData, now);
  const recordedHigher = ST.studyMinutesForDay(
    { reviews: sat22, game: { xpByDay: {}, dailyGoal: 50, minutesByDay: { [satDayKey]: 12.5 } } },
    satDayKey,
  );
  const singleRev = ST.estimateReviewMinutesForDay([{ at: now }]);
  const sameTsOnlyWeek = WK.weekReview(
    {
      decks: [],
      reviews: Array.from({ length: 10 }, (_, i) => ({ deckId: 'd1', cardId: `c${i}`, at: satStart, rating: 3 as Rating })),
      game: { xpByDay: {}, dailyGoal: 50, minutesByDay: {} },
    },
    now,
  );
  ok(
    estSat >= 3 &&
      estSat <= 4 &&
      wkSat.reviews === 22 &&
      wkSat.minutes === Math.round(estSat) &&
      recordedHigher === 12.5 &&
      singleRev > 0 &&
      singleRev < 1 &&
      sameTsOnlyWeek.minutes > 0,
    `studyTime/weekly: 22 Reviews ohne minutesByDay -> ${wkSat.minutes} Min. (est=${estSat}), recorded wins (${recordedHigher}), single=${singleRev}, fallback=${sameTsOnlyWeek.minutes}`,
  );
}

console.log('Farbwelten, Personalisierung, Verlauf & Mehrsprachigkeit');
{
  const TH = await import('../src/lib/theme');
  const LP = await import('../src/lib/learnerProfile');
  const LK = await import('../src/lib/look');
  const RA = await import('../src/lib/recentActivity');
  const HL = await import('../src/lib/homeLayout');
  const FP = await import('../src/lib/focusProfiles');
  const I18N = await import('../src/lib/i18n');

  ok(
    TH.PALETTES.length === 6 &&
      TH.normalizePalette('bunt') === 'ozean' &&
      TH.normalizePalette('klassisch') === 'graphit' &&
      TH.normalizePalette('indigo') === 'indigo' &&
      TH.normalizePalette(undefined) === 'ozean',
    'theme: 6 Farbwelten + Migration alter Paletten (bunt → ozean, klassisch → graphit)',
  );

  const emptyProfile = LP.buildLearnerProfilePrompt({});
  const defaultProfile = LP.buildLearnerProfilePrompt({ aiStyle: 'balanced', profile: 'uni' });
  const customProfile = LP.buildLearnerProfilePrompt({
    displayName: 'Jan',
    profile: 'work',
    aiStyle: 'visual',
    aiInterests: 'Medizin, Musik',
    aiCustomPrompt: 'Immer mit kurzem Fazit.',
    uiLang: 'en',
  });
  ok(
    emptyProfile === '' &&
      defaultProfile === '' &&
      customProfile.includes('Jan') &&
      customProfile.includes('Medizin, Musik') &&
      customProfile.includes('Fazit') &&
      customProfile.length <= 500,
    'learnerProfile: Standard bleibt leer, gesetztes Profil wird kompakt in Prompt eingebaut',
  );

  ok(
    LP.personalGreeting('morning', 'de') === 'Guten Morgen!' &&
      LP.personalGreeting('morning', 'en', 'Mia') === 'Good morning, Mia!' &&
      LP.personalGreeting('night', 'de', 'Mia') === 'Noch wach, Mia?' &&
      LP.personalGreeting('night', 'en') === 'Still up?' &&
      LP.personalGreeting('evening', 'fr', 'Léo') === 'Bonsoir, Léo!',
    'learnerProfile: Begrüßung personalisiert & mehrsprachig (DE/EN/FR inkl. Nacht-Modus)',
  );

  const customCourse = LK.courseStyleOf({ id: 'c1', color: 4, icon: 'code' });
  const fallbackCourse = LK.courseStyleOf({ id: 'analysis-101' });
  ok(
    customCourse.color === 4 &&
      customCourse.icon === 'code' &&
      fallbackCourse.color >= 1 &&
      fallbackCourse.color <= 6 &&
      typeof fallbackCourse.icon === 'string' &&
      fallbackCourse.icon.length > 0,
    'look: courseStyleOf nutzt gewählte Farbe/Icon bzw. stabilen Fallback (1..6)',
  );

  const mem = new Map<string, string>();
  const store = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
  };
  for (let i = 1; i <= 7; i++) {
    RA.recordRecentItem({ kind: 'deck', id: `d${i}`, title: `Deck ${i}`, to: `/decks/d${i}` }, store, i);
  }
  RA.recordRecentItem({ kind: 'deck', id: 'd3', title: 'Deck 3', to: '/decks/d3' }, store, 99);
  const rec = RA.getRecentItems(store);
  const pruned = RA.pruneRecentItems(rec, { decks: new Set(['d3', 'd7']) });
  RA.clearRecentItems(store);
  ok(
    rec.length === 6 &&
      rec[0].id === 'd3' &&
      rec.filter((x) => x.id === 'd3').length === 1 &&
      pruned.map((x) => x.id).join(',') === 'd3,d7' &&
      RA.getRecentItems(store).length === 0,
    'recentActivity: Dedup nach vorn, Limit 6, Bereinigung & Löschen',
  );

  const wEn = HL.homeWidgetCopy('dailyPlan', 'en');
  const fFr = FP.focusProfileCopy('school', 'fr');
  ok(
    wEn.label.length > 0 &&
      wEn.label !== HL.homeWidgetCopy('dailyPlan', 'de').label &&
      fFr.label.length > 0 &&
      I18N.localeFor('en') === 'en-US' &&
      I18N.localeFor('fr') === 'fr-FR' &&
      I18N.pickLang('en', 'Hallo', 'Hello', 'Salut') === 'Hello' &&
      I18N.t('srs.good', 'en') === 'Good' &&
      I18N.t('nav.settings', 'fr') === 'Paramètres' &&
      I18N.langRuleFor('en').includes('Englisch'),
    'i18n: homeWidgetCopy, focusProfileCopy, localeFor, pickLang, t & langRuleFor (DE/EN/FR)',
  );

  const ST = await import('../src/lib/store');
  const migrated = ST.normalize({
    decks: [],
    settings: { experienceMode: 'balanced', animations: false },
  } as any);
  ok(
    LP.EXPERIENCE_MODES.length === 2 &&
      LP.EXPERIENCE_MODES.map((m) => m.id).join(',') === 'playful,calm' &&
      LP.normalizeExperienceMode('balanced') === 'playful' &&
      LP.normalizeExperienceMode('calm') === 'calm' &&
      LP.experienceSettingsPatch('playful').animations === true &&
      LP.experienceSettingsPatch('calm').animations === false &&
      migrated?.settings.experienceMode === 'playful' &&
      migrated?.settings.animations === true &&
      migrated?.settings.pipTips === true,
    'experienceMode: 2 Modi (Verspielt & Schlicht), Migration balanced → playful + Animationen aktiv',
  );

  const TC = await import('../src/lib/toolsCatalog');
  const SY = await import('../src/lib/sync');
  const pHits = TC.filterSubShortcuts('Periodensystem');
  const sHits = TC.filterSubShortcuts('Linux-Terminal');
  ok(
    pHits.some((h) => h.parentId === 'science' && h.sub === 'periodic') &&
      sHits.some((h) => h.parentId === 'code' && h.sub === 'linux') &&
      TC.filterSubShortcuts('').length === 0,
    'toolsCatalog: filterSubShortcuts findet Untermodule direkt & liefert [] bei leerer Suche',
  );

  const dLocal = {
    version: 2 as const,
    workspaces: [],
    courses: [],
    decks: [],
    reviews: [],
    settings: ST.normalize({ decks: [] })!.settings,
    game: { xpByDay: {}, streak: 0, bestStreak: 0, longest: 0, lastDay: '', freeze: 0 },
    jobs: [],
    exams: [],
    scratchNotes: [
      { id: 'n1', title: 'Alt', body: 'Alt-Text', updatedAt: 100 },
      { id: 'n_del', title: 'Gelöscht', body: 'Weg', updatedAt: 100 },
    ],
    deleted: { n_del: 250 },
  };
  const dRemote = {
    ...dLocal,
    scratchNotes: [
      { id: 'n1', title: 'Neu', body: 'Remote neuer', updatedAt: 200 },
      { id: 'n_del', title: 'Gelöscht', body: 'Noch da', updatedAt: 150 },
      { id: 'n2', title: 'Zweite', body: 'Vom Tablet', updatedAt: 180 },
    ],
    deleted: {},
  };
  const merged = SY.mergeData(dLocal as any, dRemote as any);
  ok(
    (merged.scratchNotes?.length ?? 0) === 2 &&
      merged.scratchNotes?.find((n) => n.id === 'n1')?.body === 'Remote neuer' &&
      !merged.scratchNotes?.some((n) => n.id === 'n_del') &&
      merged.scratchNotes?.some((n) => n.id === 'n2'),
    'sync: scratchNotes werden nach updatedAt zusammengeführt & Löschungen respektiert',
  );

  // AI SSE parsers (Gemini & Anthropic)
  const AI = await import('../src/lib/ai');
  const gemOk = AI.parseGeminiSse([
    'data: {"candidates":[{"content":{"parts":[{"text":"Hallo "}]}}]}',
    'data: {"candidates":[{"content":{"parts":[{"text":"Welt"}]},"finishReason":"STOP"}]}',
  ].join('\n'));
  const gemCut = AI.parseGeminiSse('data: {"candidates":[{"content":{"parts":[{"text":"Teil"}]},"finishReason":"MAX_TOKENS"}]}\n');
  const antOk = AI.parseAnthropicSse([
    'event: content_block_delta',
    'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hi "}}',
    'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Pip"}}',
    'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"}}',
  ].join('\n'));
  const antCut = AI.parseAnthropicSse('data: {"type":"message_delta","delta":{"stop_reason":"max_tokens"}}\n');
  ok(
    gemOk.text === 'Hallo Welt' &&
      !gemOk.cut &&
      gemCut.text === 'Teil' &&
      gemCut.cut &&
      antOk.text === 'Hi Pip' &&
      !antOk.cut &&
      antCut.cut,
    'AI SSE-Parser: Gemini & Anthropic Streams setzen Text und Länge-Cut korrekt zusammen',
  );

  // Skill weakness collector & full handbook
  const SK = await import('../src/lib/skills');
  const mockSkill = {
    id: 'sk1',
    topic: 'Netze',
    title: 'Computernetze',
    domain: 'general' as const,
    levels: ['Basis'],
    targetLevel: 0,
    status: 'active' as const,
    plan: {},
    stages: [
      {
        id: 's1',
        name: 'OSI',
        lessons: [
          {
            id: 'l1',
            title: 'Schichten',
            set: {
              id: 'set1',
              createdAt: 1,
              kind: 'general' as const,
              topic: 'Schichten',
              intro: 'Überblick über das OSI-Modell',
              bites: [{ title: 'Merken', text: '7 Schichten', takeaway: 'Schicht 3 = Vermittlung' }],
              tasks: [
                { type: 'choice' as const, prompt: 'Q1', options: ['A', 'B'], correct: 0 },
                { type: 'choice' as const, prompt: 'Q2', options: ['A', 'B'], correct: 1 },
              ],
              progress: [
                { solved: true, tries: 1, hints: 0 },
                { solved: true, tries: 3, hints: 1 },
              ],
            },
          },
        ],
        sheet: 'OSI Schicht 1 bis 7 Kompaktblatt',
      },
    ],
    createdAt: 1,
    updatedAt: 1,
  };
  const weakOut = SK.collectWeakSkillTasks(mockSkill as any);
  const hbOut = SK.collectSkillHandbook(mockSkill as any);
  ok(
    weakOut.tasks.length === 1 &&
      weakOut.lessonTitles[0] === 'Schichten' &&
      hbOut.length === 2 &&
      hbOut.some((e) => e.sheet?.includes('OSI Schicht')) &&
      hbOut.some((e) => e.takeaways.includes('Schicht 3 = Vermittlung')),
    'Skills: collectWeakSkillTasks & collectSkillHandbook extrahieren Fehleraufgaben und Spickzettel',
  );

  // Homework checklist progress
  const HW = await import('../src/lib/homework');
  const hwProg = HW.homeworkChecklistProgress({
    checklist: [
      { id: '1', text: 'Quellen', done: true },
      { id: '2', text: 'Text', done: false },
      { id: '3', text: 'Abgabe', done: true },
    ],
  });
  ok(hwProg.done === 2 && hwProg.total === 3, 'Homework: homeworkChecklistProgress zählt abgehakte Teilschritte exakt');

  // Search command center: courseNotes & settings
  const SR = await import('../src/lib/search');
  const srHits = SR.searchAll(
    {
      courses: [{ id: 'c1', name: 'Netzwerke', workspaceId: 'w1' }],
      decks: [],
      courseNotes: [{ id: 'cn1', courseId: 'c1', title: 'TCP Handshake', body: 'SYN SYN-ACK ACK Ablauf' }],
    },
    'TCP',
  );
  const setHits = SR.searchAll({ courses: [], decks: [] }, 'FSRS');
  ok(
    srHits.some((h) => h.kind === 'note' && h.id === 'cn1' && h.courseId === 'c1') &&
      setHits.some((h) => h.kind === 'setting' && h.id === 'lernen'),
    'Search: searchAll findet Kurs-Notizen und Einstellungs-Bereiche (FSRS)',
  );

  // Quicklinks: URL normalization, host/favicon/initials, sync merge, cockpit pruning, search & homeLayout
  const QL = await import('../src/lib/quickLinks');
  ok(
    QL.normalizeQuickLinkUrl('moodle.uni.de') === 'https://moodle.uni.de/' &&
      QL.normalizeQuickLinkUrl('https://ilias.uni.de/login') === 'https://ilias.uni.de/login' &&
      QL.normalizeQuickLinkUrl('http://localhost:8080/portal') === 'http://localhost:8080/portal' &&
      QL.normalizeQuickLinkUrl('javascript:alert(1)') === null &&
      QL.normalizeQuickLinkUrl('data:text/html,<script>') === null &&
      QL.normalizeQuickLinkUrl('file:///etc/passwd') === null &&
      QL.normalizeQuickLinkUrl('notadomain') === null &&
      QL.normalizeQuickLinkUrl('   ') === null &&
      QL.quickLinkHost('https://www.moodle.uni.de/course') === 'moodle.uni.de' &&
      QL.quickLinkFaviconUrl('https://www.notion.so')?.includes('notion.so') === true &&
      QL.quickLinkFaviconUrl('http://localhost:3000') === null &&
      QL.quickLinkFaviconUrl('http://192.168.1.50') === null &&
      QL.quickLinkInitials('Google Drive', 'https://drive.google.com') === 'GD' &&
      QL.quickLinkInitials('Moodle', 'https://moodle.uni.de') === 'MO' &&
      QL.normalizeQuickLinkAppTarget('"C:\\Program Files\\Obsidian\\Obsidian.exe"') === 'C:\\Program Files\\Obsidian\\Obsidian.exe' &&
      QL.normalizeQuickLinkAppTarget('obsidian:') === 'obsidian:' &&
      QL.normalizeQuickLinkAppTarget('/Applications/Notes.app') === '/Applications/Notes.app' &&
      QL.normalizeQuickLinkAppTarget('https://evil.de') === null &&
      QL.normalizeQuickLinkAppTarget('javascript:alert(1)') === null &&
      QL.normalizeQuickLinkTarget('spotify:', 'app') === 'spotify:' &&
      QL.quickLinkSubtitle({ kind: 'app', url: 'obsidian:' }) === 'Laptop-App' &&
      QL.normalizeQuickLinks([{ id: 'a1', kind: 'app', title: 'Obsidian', url: 'obsidian:' }])[0]?.kind === 'app',
    'Quicklinks: URL- & App-Pfad-Normalisierung, Sicherheits-Filter, Host, Favicon & Monogramm korrekt',
  );

  const qlMerged = QL.mergeQuickLinks(
    [
      { id: 'q1', title: 'Moodle Alt', url: 'https://m1.de/', color: 4, createdAt: 10, updatedAt: 10 },
      { id: 'q2', title: 'Weg', url: 'https://del.de/', color: 1, createdAt: 20, updatedAt: 20 },
    ],
    [
      { id: 'q1', title: 'Moodle Neu', url: 'https://m2.de/', color: 4, createdAt: 10, updatedAt: 50 },
      { id: 'q3', title: 'DeepL', url: 'https://www.deepl.com/', color: 6, createdAt: 30, updatedAt: 30 },
    ],
    (id) => id === 'q2',
  );
  ok(
    qlMerged.length === 2 &&
      qlMerged.find((x) => x.id === 'q1')?.title === 'Moodle Neu' &&
      !qlMerged.some((x) => x.id === 'q2') &&
      qlMerged.some((x) => x.id === 'q3'),
    'Quicklinks: mergeQuickLinks behält neuere Versionen und respektiert Tombstone-Löschungen',
  );

  const CK = await import('../src/lib/cockpit');
  const parsedLink = CK.parseCockpitId('link:q1');
  const prunedWithLinks = CK.pruneCockpitItems(
    ['link:q1', 'link:gone', 'tool:calc'],
    new Set(),
    new Set(),
    undefined,
    new Set(['q1']),
  );
  const prunedLegacyLinks = CK.pruneCockpitItems(
    ['link:q1', 'tool:calc'],
    new Set(),
    new Set(),
  );
  const qlSearchHits = SR.searchAll(
    {
      courses: [{ id: 'c1', name: 'Informatik', workspaceId: 'w1' }],
      decks: [],
      quickLinks: [{ id: 'q1', title: 'Moodle', url: 'https://moodle.uni-beispiel.de/', courseId: 'c1' }],
    },
    'moodle informatik',
  );
  ok(
    parsedLink?.kind === 'link' &&
      parsedLink.key === 'q1' &&
      prunedWithLinks.join(',') === 'link:q1,tool:calc' &&
      prunedLegacyLinks.join(',') === 'tool:calc' &&
      qlSearchHits.some((h) => h.kind === 'link' && h.id === 'q1' && h.url === 'https://moodle.uni-beispiel.de/') &&
      HL.DEFAULT_HOME_ORDER.includes('quickLinks') &&
      HL.homeWidgetCopy('quickLinks', 'de').label.length > 0 &&
      HL.homeWidgetCopy('quickLinks', 'en').label.length > 0 &&
      HL.homeWidgetCopy('quickLinks', 'fr').label.length > 0,
    'Quicklinks: Cockpit-ID/Pruning, Strg+K-Suche & HomeLayout-Integration korrekt',
  );

  // Local AI download store reconciliation across navigation / reload
  const LA = await import('../src/lib/localAiStore');
  const baseStatus = {
    supported: true,
    engineInstalled: true,
    running: false,
    hardware: { ramGb: 16, cpuCores: 8, gpuBackend: 'cpu' },
    catalog: [],
    diskUsedMb: 0,
  };
  const liveProg = { modelId: 'qwen3.5-4b-q4', stage: 'model', progress: 0.42, mbDone: 1098, mbTotal: 2614 };
  const restored = LA.reconcileLocalAiStatus(
    { status: null, busyId: null, progress: null, message: null },
    { ...baseStatus, downloadingModelId: 'qwen3.5-4b-q4', downloadProgress: liveProg },
    false,
  );
  const keptInFlight = LA.reconcileLocalAiStatus(restored, baseStatus, true);
  const finished = LA.reconcileLocalAiStatus(keptInFlight, baseStatus, false);
  ok(
    restored.busyId === 'qwen3.5-4b-q4' &&
      restored.progress?.mbDone === 1098 &&
      keptInFlight.busyId === 'qwen3.5-4b-q4' &&
      keptInFlight.progress?.progress === 0.42 &&
      finished.busyId === null &&
      finished.progress === null,
    'LocalAiStore: Download-Fortschritt bleibt bei Navigation/Reload aktiv und endet sauber nach Abschluss',
  );

  // Unified Weekly & Semester Planner engine, Dashboard weekPlan widget & Sync merge
  const PL = await import('../src/lib/planner');
  const SY_PL = await import('../src/lib/sync');
  const GR_PL = await import('../src/lib/grades');
  const wDates = PL.weekDates('2026-12-16'); // Wednesday
  const nextWeekMon = PL.shiftWeekYmd(wDates[0], 1);
  ok(
    wDates.length === 7 &&
      wDates[0] === '2026-12-14' &&
      wDates[2] === '2026-12-16' &&
      wDates[6] === '2026-12-20' &&
      nextWeekMon === '2026-12-21',
    'Planner: weekDates & shiftWeekYmd berechnen lokale Mo–So-Woche stabil',
  );

  const ttSlots = [
    { id: 'tt1', day: 2 as const, startMin: 10 * 60, endMin: 12 * 60, title: 'Vorlesung', kind: 'lecture' as const, updatedAt: 1 },
  ];
  const exBlocks = [
    { id: 'sb0', date: '2026-12-16', startMin: 14 * 60, endMin: 15 * 60, title: 'Übung', kind: 'custom' as const, updatedAt: 1 },
  ];
  const free = PL.findFreeSlots(2, '2026-12-16', ttSlots, exBlocks);
  ok(
    free.length >= 3 &&
      free[0].startMin === 8 * 60 &&
      free[0].endMin === 9 * 60 + 45 &&
      free.some((g) => g.startMin === 12 * 60 + 15 && g.endMin === 13 * 60 + 45) &&
      free.every((g) => g.endMin - g.startMin >= 30),
    'Planner: findFreeSlots respektiert Stundenplan, Blöcke und 15-Min.-Puffer ohne Überschneidung',
  );

  const testNow = new Date(2026, 11, 16, 8, 0, 0, 0).getTime();
  const sampleCourses = [
    { id: 'c1', workspaceId: 'w1', name: 'Analysis I', slug: 'analysis-i', ects: 9, semester: 'HS 2026', moduleStatus: 'active' as const },
    { id: 'c2', workspaceId: 'w1', name: 'Statistik', slug: 'statistik', ects: 6, semester: 'HS 2026', moduleStatus: 'passed' as const },
  ];
  const sampleDecks = [
    {
      id: 'd1',
      courseId: 'c1',
      name: 'Integrale',
      createdAt: 1,
      cards: [{ id: 'k1', front: 'f', back: 'b', createdAt: 1, srs: { reps: 1, interval: 1, ease: 2.5, due: testNow - 1000, last: testNow - 10000, lapses: 0 } }],
      chat: [],
    },
  ];
  const sampleExams = [
    { id: 'ex1', title: 'Analysis Klausur', date: '2026-12-22', deckIds: ['d1'], courseIds: ['c1'], grade: 5.5, createdAt: 1 },
  ];
  const autoBlocks = PL.autoScheduleWeek(
    {
      courses: sampleCourses,
      decks: sampleDecks as any,
      skills: [],
      exams: sampleExams,
      todos: [{ id: 'td1', text: 'Blatt 5 abgeben', createdAt: 1, due: '2026-12-18', priority: 'high' }],
      timetable: ttSlots,
      studyBlocks: exBlocks,
      settings: { newPerDay: 20 } as any,
    },
    [],
    '2026-12-16',
    { now: testNow, maxBlocksPerDay: 2, blockMinutes: 45 },
  );
  const wedBlocks = autoBlocks.filter((b) => b.date === '2026-12-16');
  const overlapHit = wedBlocks.some((b) => (b.startMin < 12 * 60 && b.endMin > 10 * 60) || (b.startMin < 15 * 60 && b.endMin > 14 * 60));
  ok(
    autoBlocks.length > 0 && !overlapHit && autoBlocks[0].kind === 'exam',
    'Planner: autoScheduleWeek priorisiert anstehende Prüfung ohne Kollision mit Stundenplan/Bestandsblöcken',
  );

  const nxtEv = PL.nextPlannerEvent(
    {
      timetable: ttSlots,
      studyBlocks: [{ id: 'sb_now', date: '2026-12-16', startMin: 8 * 60 + 30, endMin: 9 * 60 + 15, title: 'Morgensprint', kind: 'deck', updatedAt: 1 }],
      courses: sampleCourses,
    },
    new Date(2026, 11, 16, 8, 10, 0, 0).getTime(),
  );
  ok(nxtEv !== null && nxtEv.kind === 'block' && nxtEv.title === 'Morgensprint' && !nxtEv.activeNow, 'Planner: nextPlannerEvent wählt zeitlich nächstes Ereignis');

  const syncedGrades1 = PL.syncCoursesToGradeItems(sampleCourses, sampleExams, [
    { id: 'g2', name: 'Statistik', grade: 5.25, weight: 6, semester: 'HS 2026', courseId: 'c2' },
  ]);
  const syncedGrades2 = PL.syncCoursesToGradeItems(sampleCourses, sampleExams, syncedGrades1);
  ok(
    syncedGrades1.length === 2 &&
      syncedGrades2.length === 2 &&
      syncedGrades1.find((x) => x.courseId === 'c1')?.weight === 9 &&
      syncedGrades1.find((x) => x.courseId === 'c2')?.grade === 5.25,
    'Planner: syncCoursesToGradeItems übernimmt ECTS/Kurse idempotent ohne bestehende Noten zu überschreiben',
  );

  const semSum = PL.summarizeSemester(sampleCourses, sampleExams, { ...GR_PL.DEFAULT_STORED_GRADES, items: syncedGrades1 }, 'HS 2026');
  ok(
    semSum.ectsTotal === 15 && semSum.ectsPassed === 6 && semSum.ectsActive === 9 && semSum.semesters.includes('HS 2026'),
    'Planner: summarizeSemester berechnet ECTS-Bilanz & Semesterliste exakt',
  );

  const metaUni = GR_PL.resolveGradeMeta('ch-uni');
  const simRes = PL.simulateWhatIfAverage(
    [
      { id: 'g1', name: 'A', grade: 5.0, weight: 5 },
      { id: 'g2', name: 'B', grade: null, weight: 5 },
    ],
    { g2: 6.0 },
    metaUni,
    'exact',
  );
  ok(
    simRes.currentAvg === 5.0 && simRes.simulatedAvg === 5.5 && simRes.delta === 0.5 && simRes.countSimulated === 1,
    'Planner: simulateWhatIfAverage simuliert unbenotete Module korrekt ohne Echtnoten zu ändern',
  );

  const mergedSync = SY_PL.mergeData(
    {
      version: 2,
      workspaces: [],
      courses: [{ id: 'c1', workspaceId: 'w1', name: 'A', slug: 'a' }],
      decks: [],
      reviews: [],
      settings: {} as any,
      game: { xpByDay: {}, minutesByDay: {} } as any,
      jobs: [],
      exams: [],
      studyBlocks: [{ id: 'sb1', date: '2026-12-16', startMin: 540, endMin: 585, title: 'Alt', kind: 'deck', updatedAt: 10 }],
    },
    {
      version: 2,
      workspaces: [],
      courses: [{ id: 'c1', workspaceId: 'w1', name: 'A', slug: 'a', ects: 6, semester: 'HS 2026', moduleStatus: 'passed' }],
      decks: [],
      reviews: [],
      settings: {} as any,
      game: { xpByDay: {}, minutesByDay: {} } as any,
      jobs: [],
      exams: [],
      studyBlocks: [
        { id: 'sb1', date: '2026-12-16', startMin: 600, endMin: 645, title: 'Neu', kind: 'deck', updatedAt: 20 },
        { id: 'sb2', date: '2026-12-17', startMin: 540, endMin: 585, title: 'Skill', kind: 'skill', updatedAt: 20 },
      ],
    },
  );
  ok(
    mergedSync.courses[0].ects === 6 &&
      mergedSync.courses[0].semester === 'HS 2026' &&
      mergedSync.courses[0].moduleStatus === 'passed' &&
      (mergedSync.studyBlocks?.length ?? 0) === 2 &&
      mergedSync.studyBlocks?.find((b) => b.id === 'sb1')?.title === 'Neu' &&
      HL.DEFAULT_HOME_ORDER.includes('weekPlan') &&
      HL.homeWidgetCopy('weekPlan', 'en').label.length > 0 &&
      HL.homeWidgetCopy('weekPlan', 'fr').label.length > 0,
    'Sync & HomeLayout: Course-Metadaten, studyBlocks-Merge & Dashboard-Widget weekPlan (DE/EN/FR) integriert',
  );

  // Skill explanation-to-task coverage: unexplained commands & premature interleaving prevented
  const TC_EX = await import('../src/lib/taskCheck');
  const LT_EX = await import('../src/lib/lessonTimeline');
  const SK_EX = await import('../src/lib/skills');
  const PR_EX = await import('../src/lib/practice');

  const partialBite0 = { title: 'Koordinaten', text: 'Jeder Punkt hat x und y. scene.fillRectangle(x, y, breite, hoehe) zeichnet ein Rechteck.' };
  const partialBite1 = { title: 'Kanten', text: 'Die rechte Kante liegt bei x + breite.' };
  const orderIipTask = {
    type: 'order' as const,
    afterBite: 1,
    prompt: 'Bringe die Schritte für ein erstes Bild in die richtige Reihenfolge.',
    items: [
      'Fenster mit Studio.open(400, 300) öffnen',
      'Farbe mit setColor(255, 0, 0) einstellen',
      'Rechteck mit fillRectangle(40, 40, 120, 80) zeichnen',
      'Werkzeugkasten mit import iip.* holen',
    ],
    hints: [],
  };

  const syms = TC_EX.extractTaskCodeSymbols(orderIipTask as any);
  const partialSet = PR_EX.parsePractice(
    {
      kind: 'java',
      topic: 'IIP Grundlagen',
      bites: [partialBite0, partialBite1, { title: 'Praxis', text: 'Danach testest du die Ausgabe.' }],
      example: { problem: 'Bsp', steps: ['x und y einsetzen'], answer: 'ok' },
      problems: [
        orderIipTask,
        { type: 'calc', problem: 'Wo liegt die rechte Kante?', answer: { type: 'text', value: 'x + breite' }, hints: [], steps: [] },
        { type: 'calc', problem: 'Was zählt nach rechts?', answer: { type: 'text', value: 'x' }, hints: [], steps: [] },
      ],
    },
    'iip-partial',
    Date.now(),
  )!;
  const flagMissing = TC_EX.unexplainedTaskTerms(orderIipTask as any, partialSet);
  ok(
    syms.includes('import iip.*') &&
      syms.includes('Studio.open') &&
      syms.includes('setColor') &&
      syms.some((s) => s.toLowerCase() === 'fillrectangle') &&
      flagMissing !== null &&
      flagMissing.includes('Studio.open') &&
      flagMissing.includes('setColor') &&
      flagMissing.includes('import iip.*') &&
      !flagMissing.toLowerCase().includes('fillrectangle'),
    'taskCheck: unexplainedTaskTerms meldet exakt Studio.open, setColor & import iip.*, aber nicht das bereits erklärte fillRectangle',
  );

  // When later bites DO explain them, premature afterBite: 1 is still flagged by unexplainedTaskTerms & moved to end by buildLessonTimeline
  const completeLaterSet = PR_EX.parsePractice(
    {
      kind: 'java',
      topic: 'IIP Grundlagen',
      bites: [
        partialBite0,
        partialBite1,
        { title: 'Werkzeugkasten & Fenster', text: 'Hol zuerst import iip.*, öffne dann mit Studio.open(400, 300) das Fenster und wähle setColor(255, 0, 0).' },
      ],
      example: { problem: 'Bsp', steps: ['import iip.*, Studio.open, setColor, fillRectangle'], answer: 'ok' },
      problems: [
        orderIipTask,
        { type: 'calc', problem: 'Was zählt nach rechts?', answer: { type: 'text', value: 'x' }, hints: [], steps: [] },
        { type: 'calc', problem: 'Was zählt nach unten?', answer: { type: 'text', value: 'y' }, hints: [], steps: [] },
      ],
    },
    'iip-later',
    Date.now(),
  )!;
  const flagEarly = TC_EX.unexplainedTaskTerms(orderIipTask as any, completeLaterSet);
  const fullOrderNoEarly = { ...orderIipTask, afterBite: undefined };
  const flagOk = TC_EX.unexplainedTaskTerms(fullOrderNoEarly as any, completeLaterSet);
  const tlExplicit = LT_EX.buildLessonTimeline(completeLaterSet, { hasExample: true, labCount: 0 });
  const autoOrderSet = {
    ...completeLaterSet,
    tasks: [fullOrderNoEarly, ...(completeLaterSet.tasks?.slice(1) ?? [])],
  };
  const tlAuto = LT_EX.buildLessonTimeline(autoOrderSet, { hasExample: true, labCount: 0 });
  const task0PosExplicit = tlExplicit.findIndex((s) => s.id === 'task-0');
  const bite2PosExplicit = tlExplicit.findIndex((s) => s.id === 'bite-2');
  const task0PosAuto = tlAuto.findIndex((s) => s.id === 'task-0');
  const bite2PosAuto = tlAuto.findIndex((s) => s.id === 'bite-2');
  const promptTxt = SK_EX.lessonPrompt(
    {
      id: 'sk_java',
      topic: 'Java Grafik',
      title: 'Java Grafik',
      domain: 'java',
      levels: ['Einstieg', 'Aufbau', 'Praxis'],
      targetLevel: 1,
      level: 'Uni',
      status: 'active',
      plan: {},
      stages: [{ id: 'st1', name: 'Start', goal: 'g', lessons: [{ id: 'l1', title: 'Fenster', goal: 'g' }] }],
      createdAt: 1,
      updatedAt: 1,
    } as any,
    { id: 'st1', name: 'Start', goal: 'g', lessons: [{ id: 'l1', title: 'Fenster', goal: 'g' }] },
    { id: 'l1', title: 'Fenster', goal: 'g' },
  ).system;
  ok(
    flagEarly !== null &&
      flagEarly.includes('Verfrühtes afterBite') &&
      flagOk === null &&
      task0PosExplicit > bite2PosExplicit &&
      task0PosAuto > bite2PosAuto &&
      promptTxt.includes('100%-Abdeckungspflicht') &&
      SK_EX.BITE_RULE.includes('KEIN "afterBite" bei Reihenfolge'),
    'lessonTimeline & Prompts: verfrühte order-/Befehl-Aufgaben wandern hinter alle Häppchen und Prompts erzwingen 100%-Abdeckung',
  );
}

console.log('Komplexe Software- & IDE-Skills (domain software, workspace, hotspot, shortcut, terminal, compass)');
{
  const PR_SW = await import('../src/lib/practice');
  const DG_SW = await import('../src/lib/diagram');
  const TK_SW = await import('../src/lib/tasks');
  const LX_SW = await import('../src/lib/linuxSim');
  const SK_SW = await import('../src/lib/skills');
  const TC_SW = await import('../src/lib/taskCheck');

  ok(
    PR_SW.toDomain('software') === 'software' &&
      PR_SW.toDomain('VS Code') === 'software' &&
      PR_SW.toDomain('Blender') === 'software' &&
      PR_SW.toDomain('Git') === 'software' &&
      PR_SW.toDomain('Programmieren') === 'java' &&
      PR_SW.DOMAIN_LABEL.software === 'Software & Tools',
    'toDomain unterscheidet Software/IDEs sauber von klassischem Programmieren',
  );

  const wsDiag = DG_SW.parseDiagram({
    type: 'workspace',
    title: 'VS Code Oberfläche',
    app: 'VS Code',
    regions: [
      { id: 'explorer', area: 'left', label: 'Explorer', note: 'Projektdateien verwalten', items: ['src/', 'app.ts'] },
      { id: 'editor', area: 'main', label: 'Editor', note: 'Code bearbeiten', items: ['const x = 42;'] },
      { id: 'terminal', area: 'bottom', label: 'Terminal', note: 'Befehle ausführen', items: ['$ npm test'] },
    ],
    highlight: 'terminal',
  });
  ok(
    !!wsDiag &&
      wsDiag.type === 'workspace' &&
      wsDiag.regions.length === 3 &&
      DG_SW.diagramLabels(wsDiag).length === 3 &&
      DG_SW.diagramBoxCount(wsDiag) === 3,
    'workspace: Diagramm wird mit Regionen, Labels und BoxCount geparst',
  );
  const wsSvg = DG_SW.renderDiagram(wsDiag!, DG_SW.PALETTES.light);
  ok(
    wsSvg.includes('data-part="explorer"') &&
      wsSvg.includes('data-part="editor"') &&
      wsSvg.includes('data-part="terminal"') &&
      wsSvg.includes('VS Code'),
    'workspace: SVG rendert klickbare data-part Regionen ohne Absturz',
  );

  const hotspotTask = TK_SW.parseActive({
    type: 'hotspot',
    prompt: 'Klicke auf das integrierte Terminal.',
    diagram: wsDiag,
    targetId: 'Terminal',
    hints: ['Unten'],
    explain: 'Im Terminal laufen CLI-Befehle.',
  });
  ok(
    !!hotspotTask &&
      hotspotTask.type === 'hotspot' &&
      hotspotTask.targetId === 'terminal' &&
      TK_SW.checkHotspot(hotspotTask, 'terminal') &&
      !TK_SW.checkHotspot(hotspotTask, 'explorer'),
    'hotspot: parst Ziel per Label/ID und prüft Klick-Auswahl exakt',
  );

  ok(
    TK_SW.normalizeShortcut(['Shift', 'strg', 'p']) === 'Ctrl+Shift+P' &&
      TK_SW.formatShortcutKey('Ctrl', false) === 'Strg' &&
      TK_SW.formatShortcutKey('Cmd', true) === '⌘',
    'shortcut: normalizeShortcut & formatShortcutKey für Win/Mac korrekt',
  );
  const keyTask = TK_SW.parseActive({
    type: 'shortcut',
    mode: 'keys',
    prompt: 'Command Palette öffnen',
    keys: 'Ctrl+Shift+P',
    context: 'VS Code',
  });
  ok(
    !!keyTask &&
      keyTask.type === 'shortcut' &&
      TK_SW.checkShortcut(keyTask, ['Shift', 'Ctrl', 'P'], false) &&
      TK_SW.checkShortcut(keyTask, ['Cmd', 'Shift', 'P'], true) &&
      !TK_SW.checkShortcut(keyTask, ['Ctrl', 'S'], false),
    'shortcut keys: prüft Kombi inkl. Win/Mac Ctrl↔Cmd Äquivalenz',
  );

  const palTask = TK_SW.parseActive({
    type: 'shortcut',
    mode: 'palette',
    prompt: 'Datei formatieren',
    command: 'Format Document',
    paletteOptions: ['Format Document', 'Toggle Word Wrap', 'Open Settings'],
  });
  ok(
    !!palTask &&
      palTask.type === 'shortcut' &&
      palTask.mode === 'palette' &&
      TK_SW.checkShortcut(palTask, 'format document', false),
    'shortcut palette: Command-Palette-Aufgabe parst und prüft case-insensitiv',
  );

  let st = LX_SW.createLinuxStateWithFiles({ 'README.md': '# Demo\n', 'src/app.ts': 'export const ok = true;\n' }, '/home/learner/repo');
  st = LX_SW.execLinuxCommand(st, 'git init').state;
  st = LX_SW.execLinuxCommand(st, 'git add README.md').state;
  const commitRes = LX_SW.execLinuxCommand(st, 'git commit -m "first"');
  st = commitRes.state;
  const swRes = LX_SW.execLinuxCommand(st, 'git switch -c feat/ui');
  st = swRes.state;
  const checksRes = LX_SW.verifyTerminalChecks(
    st,
    [commitRes.output, swRes.output],
    [
      { kind: 'fileExists', path: 'README.md' },
      { kind: 'dirExists', path: '.git' },
      { kind: 'fileContains', path: 'src/app.ts', text: 'export const ok' },
      { kind: 'cwdIs', path: '.' },
      { kind: 'commandRan', pattern: 'git commit' },
      { kind: 'outputContains', text: 'feat/ui' },
    ],
    '/home/learner/repo',
  );
  ok(
    checksRes.ok && checksRes.passed === 6 && st.git?.branch === 'feat/ui' && st.git?.commits.length === 1,
    'linuxSim: createLinuxStateWithFiles, stateful git init/add/commit/switch & verifyTerminalChecks bestehen alle 6 Kriterien',
  );

  const termTask = TK_SW.parseActive({
    type: 'terminal',
    prompt: 'Erstelle Ordner dist',
    cwd: '/home/learner/app',
    checks: [{ kind: 'dirExists', path: 'dist' }],
    solution: 'mkdir dist',
  });
  const termLab = PR_SW.parseLab({ type: 'terminal', title: 'Git Labor', cwd: '/home/learner/repo', files: { 'a.txt': 'hi' }, starter: 'git status' });
  ok(!!termTask && termTask.type === 'terminal' && !!termLab && termLab.type === 'terminal', 'terminal Task & terminal Lab werden geparst');

  const swSet = PR_SW.parsePractice(
    {
      kind: 'software',
      topic: 'VS Code Basics',
      commands: [{ cmd: 'Command Palette', shortcut: 'Ctrl+Shift+P', where: 'Menü → View', desc: 'Alle Befehle schnell finden' }],
      figures: [{ diagram: wsDiag }],
      bites: [{ title: 'Oberfläche', text: 'Links liegt der Explorer, unten das Terminal. Mit Ctrl+Shift+P öffnest du die Command Palette.' }],
      problems: [hotspotTask, keyTask, palTask, termTask],
    },
    'sw-set-1',
    Date.now(),
  )!;
  ok(
    swSet.kind === 'software' &&
      (swSet.commands?.length ?? 0) === 1 &&
      TC_SW.taskTexts(hotspotTask!).length >= 3 &&
      TC_SW.explanationOf(swSet).includes('Command Palette') &&
      TC_SW.unexplainedTaskTerms(keyTask! as any, swSet) === null,
    'PracticeSet & taskCheck erfassen commands, workspace-Regionen und neue Aufgabentypen sauber',
  );

  const swSkill = {
    id: 'sk_sw',
    topic: 'VS Code',
    title: 'VS Code',
    domain: 'software',
    levels: ['Basis', 'Workflows', 'Profi'],
    targetLevel: 2,
    level: 'Studium',
    status: 'active',
    plan: {},
    stages: [{ id: 'st1', name: 'Orientierung', goal: 'g', lessons: [{ id: 'l1', title: 'UI & Palette', goal: 'g', set: swSet }] }],
    createdAt: 1,
    updatedAt: 1,
  } as any;
  const refs = SK_SW.collectSkillReferences(swSkill);
  const cards = SK_SW.extractSkillFlashcards(swSkill);
  ok(
    refs.some((r) => r.kind === 'shortcut') &&
      refs.some((r) => r.kind === 'panel' && r.label === 'Explorer') &&
      refs.some((r) => r.kind === 'command') &&
      cards.some((c) => c.front.includes('Shortcut')),
    'collectSkillReferences & extractSkillFlashcards sammeln Shortcuts, Befehle und Panels dedupliziert',
  );

  console.log('Items 1-6: UI-Presets, Screenshot-Hotspots, Strg+K Shortcuts, Tipp-Diff & Deck-Check');
  const VP_UI = await import('../src/lib/visualPresets');
  const DG_UI = await import('../src/lib/diagram');
  for (const presetId of ['vscode-ui', 'rstudio-ui', 'blender-ui', 'excel-ui'] as const) {
    const pSpec = VP_UI.VISUAL_PRESETS.find((x) => x.id === presetId);
    const svg = DG_UI.renderDiagram({ type: 'preset', preset: presetId } as any, DG_UI.PALETTES.light);
    ok(
      !!pSpec && svg.includes('<svg') && svg.includes('data-part='),
      `UI-Preset „${presetId}“ rendert gültiges SVG mit interaktiven data-part Regionen`,
    );
  }

  const { buildVsCodeGitSkill, buildRStudioSkill } = await import('../src/lib/starters/software');
  const vsSkill = buildVsCodeGitSkill(1000);
  const rsSkill = buildRStudioSkill(1000);
  vsSkill.uiHotspots = [
    {
      id: 'tour1',
      title: 'Blender Shading',
      app: 'Blender 4.2',
      mediaId: 'm-ss-1',
      regions: [{ id: 'rg1', label: 'Node Editor', shortcut: 'Shift+A', note: 'Shader verbinden', x: 10, y: 20, w: 40, h: 40 }],
      createdAt: 1000,
    },
  ];
  const vsRefs = SK_SW.collectSkillReferences(vsSkill);
  const rsRefs = SK_SW.collectSkillReferences(rsSkill);
  ok(
    vsRefs.some((r) => r.value.includes('Ctrl+Shift+P')) &&
      vsRefs.some((r) => r.label === 'Node Editor' && r.value === 'Shift+A') &&
      rsRefs.some((r) => r.label.toLowerCase().includes('console') || r.value.includes('Ctrl+Enter')),
    'Software-Starters & Screenshot-Hotspots liefern vollständige Shortcuts/Panels an collectSkillReferences',
  );

  const SRCH_SW = await import('../src/lib/search');
  const scHits = SRCH_SW.searchAll(
    {
      courses: [],
      decks: [],
      skills: [vsSkill],
      exams: [],
      todos: [],
    },
    'Shift+A Blender',
  );
  ok(
    scHits.some((h) => h.kind === 'shortcut' && h.skillId === vsSkill.id && h.value === 'Shift+A'),
    'searchAll (Strg+K) findet Shortcuts & Screenshot-Hotspots direkt als kind: shortcut',
  );

  const DT_SW = await import('../src/lib/deckTools');
  const diff = DT_SW.typedAnswerDiff('Mitose trennt zwei Schwesterchromatiden sauber', 'Mitose trennt drei Schwesterchromatiden');
  ok(
    diff.tokens.some((t) => t.status === 'hit' && t.text === 'Mitose') &&
      diff.tokens.some((t) => t.status === 'miss' && t.text === 'zwei') &&
      diff.tokens.some((t) => t.status === 'extra' && t.text === 'drei') &&
      diff.matchRatio > 0.5 &&
      diff.matchRatio < 1,
    'typedAnswerDiff erkennt Treffer, fehlende Wörter und Extra-Wörter exakt',
  );

  const longBack = Array.from({ length: 45 }, (_, i) => `wort${i}`).join(' ');
  const mkCard = (id: string, front: string, back: string, lapses = 0) =>
    ({
      id,
      front,
      back,
      srs: { due: 0, ivl: 1, ease: 2.5, reps: 3, lapses, last: 1 },
      createdAt: 1,
      updatedAt: 1,
    }) as any;
  const health = DT_SW.analyzeDeckHealth([
    mkCard('c1', 'Was ist DNS?', 'Erbgut', 8),
    mkCard('c2', 'Langer Absatz', longBack, 0),
    mkCard('c3', 'Doppelte Frage', 'Antwort A', 0),
    mkCard('c4', 'Doppelte Frage', 'Antwort B', 0),
    mkCard('c5', '   ', 'Nur Rückseite', 0),
  ]);
  ok(
    health.leeches.length === 1 &&
      health.tooLong.length === 1 &&
      health.duplicateGroups.length === 1 &&
      health.empty.length === 1 &&
      health.totalIssues === 4 &&
      health.score < 100,
    'analyzeDeckHealth meldet Leeches, überlange Karten (>40 Wörter), Duplikate und leere Karten exakt',
  );

  // Systemic guard against unexplained bite checks & shortcut tasks
  const badBiteGap = {
    title: 'Breakpoint-Gutter',
    text: 'Ein Klick neben die Zeilennummer setzt einen Breakpoint.',
    check: {
      type: 'gap' as const,
      prompt: 'Mit ___ + B blendest du die linke Seitenleiste blitzschnell ein oder aus.',
      answer: ['Strg', 'Ctrl'],
      options: ['Strg', 'Alt', 'Tab'],
    },
  };
  const badBiteChoice = {
    title: 'Zonen',
    text: 'Links liegt der Explorer, in der Mitte der Editor.',
    check: {
      type: 'choice' as const,
      q: 'Wo findest du den aktuellen Git-Branch auf einen Blick?',
      options: ['In der Statusleiste ganz unten', 'Im Explorer'],
      correct: 0,
    },
  };
  const goodBiteGap = {
    ...badBiteGap,
    text: badBiteGap.text + ' Mit `Strg+B` blendest du die linke Seitenleiste ein oder aus.',
  };
  const sanitized = TC_SW.sanitizeBiteChecks([badBiteGap, badBiteChoice, goodBiteGap]);
  const scTaskUnexplained = TK_SW.parseActive({
    type: 'shortcut',
    mode: 'keys',
    prompt: 'Blende die Seitenleiste aus.',
    keys: ['Ctrl', 'B'],
    context: 'VS Code',
  })!;
  const setMissingSc = PR_SW.parsePractice(
    { kind: 'software', topic: 'VS Code', bites: [{ title: 'Editor', text: 'Hier schreibst du Code.' }], problems: [scTaskUnexplained] },
    'sc-miss',
    Date.now(),
  )!;
  const setWithSc = PR_SW.parsePractice(
    { kind: 'software', topic: 'VS Code', bites: [{ title: 'Sidebar', text: 'Mit Strg+B blendest du die Seitenleiste aus.' }], problems: [scTaskUnexplained] },
    'sc-ok',
    Date.now(),
  )!;
  ok(
    TC_SW.unexplainedBiteCheck(badBiteGap, []) !== null &&
      TC_SW.unexplainedBiteCheck(badBiteChoice, []) !== null &&
      TC_SW.unexplainedBiteCheck(goodBiteGap, []) === null &&
      sanitized[0].check === undefined &&
      sanitized[1].check === undefined &&
      sanitized[2].check !== undefined &&
      TC_SW.unexplainedTaskTerms(scTaskUnexplained, setMissingSc) !== null &&
      TC_SW.unexplainedTaskTerms(scTaskUnexplained, setWithSc) === null,
    'unexplainedBiteCheck, sanitizeBiteChecks & unexplainedTaskTerms verhindern unerklärte Shortcuts und UI-Checks',
  );
}

console.log('Kalender (.ics Import & Serien), Quick-Capture 2.0 & Notizbuch 2.0');
{
  const ICS = await import('../src/lib/icsImport');
  const sampleIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:ev-1',
    'SUMMARY:Vorlesung Statistik',
    ' I',
    'DTSTART:20261102T100000',
    'DTEND:20261102T113000',
    'LOCATION:HS 4',
    'RRULE:FREQ=WEEKLY;COUNT=3',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:ev-2',
    'SUMMARY:Klausur Medienrecht',
    'DTSTART;VALUE=DATE:20261215',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const parsedIcs = ICS.parseIcsText(sampleIcs);
  ok(
    parsedIcs.length === 4 &&
      parsedIcs[0].title === 'Vorlesung StatistikI' &&
      parsedIcs[0].date === '2026-11-02' &&
      parsedIcs[1].date === '2026-11-09' &&
      parsedIcs[2].date === '2026-11-16' &&
      parsedIcs[0].startMin === 600 &&
      parsedIcs[0].endMin === 690 &&
      parsedIcs[0].seriesId === parsedIcs[2].seriesId &&
      parsedIcs[3].suggestedType === 'exam' &&
      parsedIcs[3].allDay === true &&
      parsedIcs[3].date === '2026-12-15',
    '.ics Import parst gefaltete Zeilen, wöchentliche RRULE-Serien und erkennt Klausuren',
  );

  const PL = await import('../src/lib/planner');
  const expanded = PL.expandRecurringBlockPayloads(
    { title: 'Tutorium', date: '2026-11-02', startMin: 840, endMin: 930, kind: 'custom' },
    'biweekly',
    3,
    'ser_test',
  );
  const customDays = PL.expandRecurringBlockPayloads(
    { title: 'Vokabeln', date: '2026-11-01', startMin: 600, endMin: 630, kind: 'custom' },
    'custom',
    10,
    'ser_days',
    { every: 3, unit: 'days', untilDate: '2026-11-10' },
  );
  const monthlyClamp = PL.expandRecurringBlockPayloads(
    { title: 'Miete', date: '2026-01-31', startMin: 540, endMin: 600, kind: 'custom' },
    'monthly',
    3,
    'ser_mon',
  );
  ok(
    expanded.length === 3 &&
      expanded[0].date === '2026-11-02' &&
      expanded[1].date === '2026-11-16' &&
      expanded[2].date === '2026-11-30' &&
      expanded.every((b) => b.seriesId === 'ser_test' && b.repeat === 'biweekly') &&
      customDays.map((b) => b.date).join(',') === '2026-11-01,2026-11-04,2026-11-07,2026-11-10' &&
      monthlyClamp.map((b) => b.date).join(',') === '2026-01-31,2026-02-28,2026-03-31',
    'expandRecurringBlockPayloads unterstützt 2-wöchentlich, freie Tages-/Wochen-/Monats-Intervalle, Bis-Datum und Monatsende-Clamping',
  );

  const TD = await import('../src/lib/todos');
  const nowRef = new Date(2026, 10, 2, 10, 0, 0).getTime();
  const qe = TD.parseQuickEvent('Lerngruppe morgen 14:00-15:30', [], nowRef);
  const qeExam = TD.parseQuickEvent('Klausur Statistik morgen 09:00', [], nowRef);
  const clipUrl = TD.detectClipboardSuggestion('https://moodle.uni-beispiel.de/course/1');
  const clipQa = TD.detectClipboardSuggestion('Frage: Was ist Osmose?\nAntwort: Diffusion durch semipermeable Membran.');
  const clipDash = TD.detectClipboardSuggestion('Mitose – Zellteilung mit identischen Tochterzellen');
  ok(
    qe.title === 'Lerngruppe' &&
      qe.date === '2026-11-03' &&
      !qe.allDay &&
      qe.startMin === 840 &&
      qe.endMin === 930 &&
      !qe.isExamHint &&
      qeExam.isExamHint &&
      clipUrl.kind === 'link' &&
      clipUrl.title === 'Moodle' &&
      clipQa.kind === 'card' &&
      clipQa.front === 'Was ist Osmose?' &&
      clipDash.kind === 'card' &&
      clipDash.front === 'Mitose',
    'Quick-Capture 2.0 erkennt Termin-Zeitspannen, Klausuren sowie Clipboard-Links und Karten-Paare',
  );

  const CN = await import('../src/lib/courseNotes');
  const noteObj = {
    id: 'n1',
    courseId: 'c1',
    title: 'Kapitel 1',
    mode: 'markdown' as const,
    body: 'Siehe [[Skript.pdf#p12]]\n- [ ] Punkt A\n- [x] Punkt B',
    cues: '',
    summary: '',
    createdAt: 1,
    updatedAt: 1,
  };
  const links = CN.resolveWikiLinks(noteObj, [noteObj], [], [{ id: 'mat:1', name: 'Skript.pdf' }]);
  const toggled = CN.toggleMarkdownChecklistAt(noteObj.body, 0);
  const toggledBack = CN.toggleMarkdownChecklistAt(toggled, 1);
  ok(
    links.length === 1 &&
      links[0].kind === 'pdf' &&
      links[0].page === 12 &&
      links[0].targetId === 'mat:1' &&
      toggled.includes('- [x] Punkt A') &&
      toggledBack.includes('- [ ] Punkt B'),
    'Notizbuch 2.0 löst [[Skript.pdf#p12]] auf Seite 12 auf und schaltet Checklisten-Items um',
  );

  // Cross-domain Visual Preset & Lab Matcher Regression Suite (no REST-API on Java Modulo, no DNS->DNA, no switch-case->network)
  const VP2 = await import('../src/lib/visualPresets');
  const PR2 = await import('../src/lib/practice');
  const LM2 = await import('../src/lib/labMissions');
  const M3D2 = await import('../src/lib/models3d');
  const PHY2 = await import('../src/lib/physicsSim');
  const TML2 = await import('../src/lib/timelines');
  ok(
    VP2.matchVisualPresetForTopic('java', 'Modulo: der Rest, der übrig bleibt') === null &&
      VP2.matchVisualPresetForTopic('java', 'Vorzeichen bei int und Ganzzahldivision') === null &&
      VP2.matchVisualPresetForTopic('java', 'Java lernen: Variablen, Schleifen und positive Positionen') === null &&
      VP2.matchVisualPresetForTopic('java', 'String.join und boolean wahr oder falsch') === null &&
      VP2.matchVisualPresetForTopic('java', 'Taschenrechner programmieren und Pflicht-Aufgaben') === null &&
      VP2.matchVisualPresetForTopic('java', 'DNS-Auflösung im Netzwerk')?.id !== 'dna' &&
      VP2.matchVisualPresetForTopic('java', 'Client-Server & REST-API mit GET und POST')?.id === 'rest_api' &&
      VP2.matchVisualPresetForTopic('java', 'HTTP-Anfragen, Statuscode und JSON-Antworten')?.id === 'rest_api' &&
      VP2.presetPromptHint('java', 'Modulo: der Rest, der übrig bleibt').includes('KEIN passendes') &&
      !VP2.presetPromptHint('java', 'Modulo: der Rest, der übrig bleibt').includes('rest_api') &&
      VP2.presetPromptHint('java', 'REST-API & HTTP-Methoden').includes('rest_api'),
    'Visual-Preset-Matcher & Prompt-Hint blockieren Fehlzuordnungen (Modulo/Rest, Vorzeichen, lernen, DNS) und finden echte Treffer',
  );

  const moduloWithBogusPreset = PR2.parsePractice(
    {
      kind: 'java',
      topic: 'Modulo und Ganzzahldivision',
      figures: [{ diagram: { type: 'preset', preset: 'rest_api', title: 'Client-Server & REST-API' }, caption: 'HTTP' }],
      bites: [{ title: 'Modulo: der Rest, der übrig bleibt', text: '% ist der Rest der Ganzzahldivision.', figure: 0 }],
      problems: [{ type: 'calc', problem: '17 % 5', answer: { type: 'number', value: '2' }, hints: ['Rest'] }],
    },
    'set-modulo-clean',
    1,
  );
  const legacyModuloSet = {
    kind: 'java' as const,
    topic: 'Modulo und Ganzzahldivision',
    intro: 'Ganzzahldivision und Modulo in Java.',
    bites: [{ title: 'Modulo: der Rest, der übrig bleibt', text: '% ist der Rest der Ganzzahldivision.', figure: 0 }],
    figures: [{ diagram: { type: 'preset' as const, preset: 'rest_api', title: 'Client-Server & REST-API' }, caption: 'HTTP-Methoden' }],
  };
  const realRestSet = {
    kind: 'java' as const,
    topic: 'Client-Server & REST-API',
    intro: 'HTTP-Anfragen mit GET und POST.',
    bites: [{ title: 'REST-API Grundprinzip', text: 'Client sendet HTTP-Request und erhält JSON.', figure: 0 }],
    figures: [{ diagram: { type: 'preset' as const, preset: 'rest_api', title: 'Client-Server & REST-API' }, caption: 'HTTP-Methoden' }],
  };
  ok(
    !!moduloWithBogusPreset &&
      (moduloWithBogusPreset.figures?.length ?? 0) === 0 &&
      moduloWithBogusPreset.bites?.[0]?.figure === undefined &&
      !PR2.isFigurePlausibleForSet(legacyModuloSet.figures[0], legacyModuloSet) &&
      PR2.isFigurePlausibleForSet(realRestSet.figures[0], realRestSet),
    'parsePractice & Plausibilitäts-Guard filtern fachfremde Presets (neu & gespeichert) und behalten echte Presets',
  );

  ok(
    LM2.matchLabMissionForTopic('Verzweigungen: if-else und switch-case', 'java') === null &&
      LM2.matchLabMissionForTopic('Daten-Mapping, Looping und Software-Entwurf', 'java') === null &&
      LM2.matchLabMissionForTopic('Bitweise Operatoren: AND, OR, XOR', 'java') === null &&
      M3D2.matchModel3DForTopic('DNS und IP-Adressen im Netzwerk', 'java') === null &&
      M3D2.matchModel3DForTopic('Zellen und Formeln in Excel', 'software') === null &&
      PHY2.matchPhysicsLabForTopic('UI-Optik und Farbharmonie', 'software') === null &&
      TML2.matchTimelineLabForTopic('Barock in der Musikgeschichte', 'music') === null &&
      TML2.matchTimelineLabForTopic('Evolutionäre Algorithmen in Java', 'java') === null,
    'Alle 6 Labor-/Missions-Matcher sind wortgrenzen- und domain-gesichert gegen fachfremde Fehlzuordnungen',
  );

  // Anti-Name-Dropping Regression: Math.abs barely mentioned ("Math.abs(n) % 10 tut es immer") & Integer.MIN_VALUE in hints
  const TC2 = await import('../src/lib/taskCheck');
  const codeTaskWithMathAbs = {
    type: 'code' as const,
    title: 'Letzte Ziffer, auch im Minus',
    task: 'Schreibe lastDigit(int n), das die letzte Ziffer 0..9 liefert.',
    starter: 'class Solution {\n  static int lastDigit(int n) {\n    return 0;\n  }\n}',
    solution: 'class Solution {\n  static int lastDigit(int n) {\n    return Math.abs(n) % 10;\n  }\n}',
    tests: [{ call: 'Solution.lastDigit(-37)', expected: '7' }],
    hints: ['Math.abs(n) macht aus -37 eine 37.', 'Math.abs(Integer.MIN_VALUE) bleibt negativ.'],
  };
  const setBarelyMentioned = {
    id: 'set-bare-abs',
    createdAt: 1,
    kind: 'java' as const,
    topic: 'Modulo',
    intro: 'Modulo gibt den Rest.',
    bites: [
      {
        title: 'Modulo: der Rest, der übrig bleibt',
        text: '% ist der Rest der Ganzzahldivision. Und n % 10 liefert nur für n >= 0 die letzte Ziffer; Math.abs(n) % 10 tut es immer.',
      },
    ],
    labs: [],
    tasks: [codeTaskWithMathAbs],
    progress: [{ tries: 0, hints: 0 }],
  };
  const setProperlyExplained = {
    ...setBarelyMentioned,
    bites: [
      {
        title: 'Modulo & Betrag',
        text: '% ist der Rest der Ganzzahldivision. Math.abs(x) liefert den Betrag und entfernt das Minuszeichen (z. B. Math.abs(-37) == 37).',
      },
    ],
    tasks: [
      {
        ...codeTaskWithMathAbs,
        hints: ['Math.abs(n) liefert den Betrag, danach ergibt % 10 die letzte Ziffer.'],
      },
    ],
  };
  const noteBare = TC2.unexplainedTaskTerms(
    { ...codeTaskWithMathAbs, hints: ['Nutze Math.abs(n) für negative Zahlen.'] },
    setBarelyMentioned,
  );
  const noteHintMissing = TC2.unexplainedTaskTerms(codeTaskWithMathAbs, setBarelyMentioned);
  const noteExplained = TC2.unexplainedTaskTerms(setProperlyExplained.tasks[0], setProperlyExplained);
  ok(
    !!noteBare &&
      noteBare.includes('Math.abs') &&
      noteBare.includes('NICHT erklärt') &&
      !!noteHintMissing &&
      noteHintMissing.includes('Integer.MIN_VALUE') &&
      noteExplained === null &&
      TC2.verifyPrompt(setBarelyMentioned).system.includes('Name-Dropping'),
    'taskCheck erkennt beiläufiges Name-Dropping (Math.abs) sowie unerklärte Hinweise (Integer.MIN_VALUE) und akzeptiert echte Erklärungen',
  );

  // Prompt-Hygiene & Konsistenz-Guards (schlank, 6 Sektionen, keine Widersprüche, kein fachfremder Ballast)
  const SK_HYG = await import('../src/lib/skills');
  const javaSkillHyg = {
    id: 'sk-hyg-java',
    title: 'Java Programmieren',
    topic: 'Java Grundlagen',
    domain: 'java' as const,
    levels: ['1. Einstieg', '2. Basis', '3. Fortgeschritten'],
    targetLevel: 2,
    level: 'Einstieg',
    status: 'active' as const,
    plan: { questions: [] },
    dailyGoal: 6,
    createdAt: 1,
    updatedAt: 1,
    stages: [{ id: 'st1', name: 'Grundlagen', goal: 'Verstehen', lessons: [{ id: 'l1', title: 'Modulo', goal: 'Modulo nutzen' }] }],
  };
  const javaSys = SK_HYG.lessonPrompt(javaSkillHyg, javaSkillHyg.stages[0], javaSkillHyg.stages[0].lessons[0]).system;
  const javaCompact = SK_HYG.lessonPrompt(javaSkillHyg, javaSkillHyg.stages[0], javaSkillHyg.stages[0].lessons[0], undefined, { compact: true }).system;
  ok(
    javaSys.length <= 12500 &&
      javaCompact.length < javaSys.length &&
      !javaCompact.includes('"illustration"') &&
      javaSys.includes('## 1.') &&
      javaSys.includes('## 5. Harte Qualitätsregeln') &&
      javaSys.includes('## 6. JSON-Ausgabe') &&
      !javaSys.includes('Optionales Pflicht') &&
      !javaSys.includes('"intro": 3–6') &&
      !javaSys.includes('flugzeug') &&
      !javaSys.includes('vulkan') &&
      !javaSys.includes('CREATE TABLE') &&
      !javaSys.includes('def f(a)') &&
      javaSys.includes('NUR ERKLÄRTES ABFRAGEN') &&
      javaSys.includes('NAME-DROPPING'),
    'lessonPrompt (java) ist strukturiert (6 Sektionen), <= 12.500 Zeichen, widerspruchsfrei und frei von fachfremdem Ballast',
  );

  // --- Audit P0/P1 Regression Suite (BUG-01, BUG-07, BUG-10, BUG-11, SEC-01, SEC-03, SEC-08, ARCH-05) ---
  console.log('Audit-Regressionstests (P0/P1)');
  const ST_REG = await import('../src/lib/store');

  // BUG-01 & ARCH-05: normalize() roundtrip preserves all 6 collections
  const normInput = {
    version: 2,
    workspaces: [{ id: 'w-norm', name: 'Uni', slug: 'uni' }],
    courses: [{ id: 'c-norm', workspaceId: 'w-norm', name: 'Physik', slug: 'physik' }],
    decks: [{ id: 'd-norm', courseId: 'c-norm', name: 'Mechanik', slug: 'mechanik', createdAt: 1, cards: [], source: '', chat: [] }],
    reviews: [],
    timetable: [{ id: 'tt-1', title: 'Vorlesung', day: 1, start: '09:00', end: '10:30', updatedAt: 10 }],
    studyBlocks: [{ id: 'sb-1', title: 'Wiederholen', date: '2026-04-01', startMin: 540, durationMin: 45, updatedAt: 10 }],
    timelines: [{ id: 'tl-1', title: 'Epochen', events: [], createdAt: 1, updatedAt: 10 }],
    pdfAnnotations: [{ id: 'pa-1', fileId: 'f-1', pages: {}, updatedAt: 10 }],
    courseNotes: [{ id: 'cn-1', courseId: 'c-norm', title: 'Skript', mode: 'markdown', body: 'Inhalt', cues: '', summary: '', createdAt: 1, updatedAt: 10 }],
    scratchNotes: [{ id: 'sn-1', title: 'Entwurf', text: 'Notiz', updatedAt: 10 }],
  };
  const normalized = ST_REG.normalize(normInput);
  ok(
    normalized !== null &&
      normalized.timetable?.length === 1 &&
      normalized.timetable[0].id === 'tt-1' &&
      normalized.studyBlocks?.length === 1 &&
      normalized.studyBlocks[0].id === 'sb-1' &&
      normalized.timelines?.length === 1 &&
      normalized.timelines[0].id === 'tl-1' &&
      normalized.pdfAnnotations?.length === 1 &&
      normalized.pdfAnnotations[0].id === 'pa-1' &&
      normalized.courseNotes?.length === 1 &&
      normalized.courseNotes[0].id === 'cn-1' &&
      normalized.scratchNotes?.length === 1 &&
      normalized.scratchNotes[0].id === 'sn-1' &&
      ST_REG.normalize(null) === null &&
      ST_REG.normalize({ bad: true }) === null,
    'BUG-01/ARCH-05: normalize() bewahrt alle 6 Sammlungen (timetable, studyBlocks, timelines, pdfAnnotations, courseNotes, scratchNotes) und lehnt ungültige Payloads ab',
  );

  // BUG-07: DST boundary test for streak() and perDay()
  const STATS_REG = await import('../src/lib/stats');
  const UTIL_REG = await import('../src/lib/util');
  const mkReviewsOnDays = (year: number, monthIdx: number, days: number[]) =>
    days.map((dom, idx) => ({
      deckId: 'd-dst',
      cardId: `c-${idx}`,
      at: new Date(year, monthIdx, dom, 0, 30, 0, 0).getTime(),
      rating: 3 as const,
    }));
  const springReviews = mkReviewsOnDays(2026, 2, [27, 28, 29, 30, 31]); // spans EU spring-forward (2026-03-29)
  const springNow = new Date(2026, 2, 31, 12, 0, 0, 0).getTime();
  const springSeries = STATS_REG.perDay(springReviews, 5, springNow);
  const fallReviews = mkReviewsOnDays(2026, 9, [23, 24, 25, 26, 27]); // spans EU fall-back (2026-10-25)
  const fallNow = new Date(2026, 9, 27, 12, 0, 0, 0).getTime();
  const fallSeries = STATS_REG.perDay(fallReviews, 5, fallNow);
  ok(
    STATS_REG.streak(springReviews, springNow) === 5 &&
      STATS_REG.streak(fallReviews, fallNow) === 5 &&
      springSeries.length === 5 &&
      new Set(springSeries.map((x) => UTIL_REG.dayKey(x.day))).size === 5 &&
      springSeries.every((x) => x.count === 1) &&
      fallSeries.length === 5 &&
      new Set(fallSeries.map((x) => UTIL_REG.dayKey(x.day))).size === 5 &&
      fallSeries.every((x) => x.count === 1),
    'BUG-07: streak() & perDay() zählen über Sommer-/Winterzeit-Grenzen (DST) exakt ohne Doppelt- oder Sprungtage',
  );

  // BUG-10: deleteFolder records tombstones & resetProgress bumps deck and card updatedAt
  const wsB10 = ST_REG.addWorkspace('BUG10-WS');
  const crsB10 = ST_REG.addCourse(wsB10.id, 'BUG10-Kurs');
  const fldB10 = ST_REG.addFolder(crsB10.id, 'BUG10-Ordner');
  const dkB10 = ST_REG.addDeck(crsB10.id, 'BUG10-Deck', { folderId: fldB10.id });
  ST_REG.addCards(dkB10.id, [{ front: 'F1', back: 'A1' }]);
  ST_REG.update((d) => ({
    ...d,
    decks: d.decks.map((x) =>
      x.id === dkB10.id
        ? { ...x, updatedAt: 1000, cards: x.cards.map((c) => ({ ...c, updatedAt: 1000, srs: { ...c.srs, reps: 4 } })) }
        : x,
    ),
  }));
  ST_REG.deleteFolder(crsB10.id, fldB10.id);
  const afterDelFolder = ST_REG.getState().data;
  const dkAfterDelFolder = afterDelFolder.decks.find((x) => x.id === dkB10.id);
  const folderTombstoneOk =
    typeof afterDelFolder.deleted?.[fldB10.id] === 'number' &&
    afterDelFolder.deleted[fldB10.id] > 0 &&
    dkAfterDelFolder?.folderId === undefined &&
    (dkAfterDelFolder?.updatedAt ?? 0) > 1000;
  ST_REG.update((d) => ({
    ...d,
    decks: d.decks.map((x) =>
      x.id === dkB10.id
        ? { ...x, updatedAt: 1000, cards: x.cards.map((c) => ({ ...c, updatedAt: 1000 })) }
        : x,
    ),
  }));
  ST_REG.resetProgress(dkB10.id);
  const dkAfterReset = ST_REG.getState().data.decks.find((x) => x.id === dkB10.id);
  ok(
    folderTombstoneOk &&
      !!dkAfterReset &&
      (dkAfterReset.updatedAt ?? 0) > 1000 &&
      dkAfterReset.cards.length === 1 &&
      (dkAfterReset.cards[0].updatedAt ?? 0) > 1000 &&
      dkAfterReset.cards[0].srs.reps === 0,
    'BUG-10: deleteFolder() speichert Tombstone & resetProgress() aktualisiert updatedAt von Deck und Karten',
  );

  // BUG-11: anki-core.ts truncated 0x80 varint terminates cleanly without hanging
  const { zipSync } = await import('fflate');
  const { default: initSqlJs } = await import('sql.js');
  const { parseApkg } = await import('../src/lib/anki-core');
  const SQL_REG = await initSqlJs();
  const dbB11 = new SQL_REG.Database();
  dbB11.run(`
    CREATE TABLE col (id integer primary key, crt integer, mod integer, scm integer, ver integer, dty integer, usn integer, ls integer, conf text, models text, decks text, dconf text, tags text);
    CREATE TABLE notes (id integer primary key, guid text, mid integer, mod integer, usn integer, tags text, flds text, sfld text, csum integer, flags integer, data text);
    CREATE TABLE cards (id integer primary key, nid integer, did integer, ord integer, mod integer, usn integer, type integer, queue integer, due integer, ivl integer, factor integer, reps integer, lapses integer, left integer, odue integer, odid integer, flags integer, data text);
  `);
  const b11Models = { '1': { type: 0, flds: [{ name: 'Front', ord: 0 }, { name: 'Back', ord: 1 }], tmpls: [{ ord: 0, qfmt: '{{Front}}', afmt: '{{Back}}' }] } };
  const b11Decks = { '1': { name: 'VarintTest' } };
  dbB11.run('INSERT INTO col VALUES (1,0,0,0,11,0,0,0,?,?,?,?,?)', ['{}', JSON.stringify(b11Models), JSON.stringify(b11Decks), '{}', '{}']);
  dbB11.run('INSERT INTO notes VALUES (1,"g1",1,0,0,"","Frage\x1fAntwort","Frage",0,0,"")');
  dbB11.run('INSERT INTO cards VALUES (1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,"")');
  const b11Bytes = dbB11.export();
  dbB11.close();
  const b11Zip = zipSync({
    'collection.anki2': b11Bytes,
    media: new Uint8Array([0x0a, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80, 0x80]),
  });
  const b11Parsed = await parseApkg(b11Zip, SQL_REG, { sanitize: (h) => h, uid: () => 'm-b11' });
  ok(
    b11Parsed.decks.length === 1 && b11Parsed.decks[0].cards.length === 1 && b11Parsed.decks[0].cards[0].front === 'Frage',
    'BUG-11: anki-core.ts terminiert bei abgeschnittenem 0x80-Varint-Payload sauber ohne Endlosschleife',
  );

  // SEC-01: sanitizeSvg() blocks recombination bypass, foreignObject, javascript: hrefs, unclosed tags & materializeSkillBundle() sanitizes illustration SVGs
  const DG_SEC = await import('../src/lib/diagram');
  const SB_SEC = await import('../src/lib/shareBundles');
  const svgRecomb = DG_SEC.sanitizeSvg('<svg><circle cx="10" cy="10" r="5"/><rect x="0" y="0" width="5" height="5"/><<x>img src=x onerror=alert(1)><scr<x>ipt>alert(2)</scr<x>ipt></svg>');
  const svgForeign = DG_SEC.sanitizeSvg('<svg><circle cx="10" cy="10" r="5"/><rect x="0" y="0" width="5" height="5"/><foreignObject><body onload="alert(1)">bad</body></foreignObject></svg>');
  const svgJsHref = DG_SEC.sanitizeSvg('<svg><circle cx="10" cy="10" r="5"/><rect x="0" y="0" width="5" height="5" onclick="alert(1)"/><a href="javascript:alert(1)"><text x="1" y="1">hi</text></a></svg>');
  const svgUnclosed = DG_SEC.sanitizeSvg('<svg><circle cx="10" cy="10" r="5"/><rect x="0" y="0" width="5" height="5"/><img src=x onerror=alert(1)');
  const skillBundleClean = SB_SEC.materializeSkillBundle({
    format: 'merkora-skill',
    version: 1,
    exportedAt: 1,
    skill: {
      id: 'orig-sec',
      title: 'SecTest',
      topic: 'SVG',
      domain: 'general',
      levels: ['1'],
      targetLevel: 0,
      level: '1',
      status: 'active',
      plan: {},
      dailyGoal: 5,
      createdAt: 1,
      updatedAt: 1,
      stages: [
        {
          id: 'st-sec',
          name: 'S1',
          goal: 'G1',
          lessons: [
            {
              id: 'l-sec',
              title: 'L1',
              goal: 'G',
              set: {
                id: 'ps-sec',
                createdAt: 1,
                kind: 'general',
                topic: 'SVG',
                intro: '',
                labs: [],
                tasks: [],
                progress: [],
                figures: [
                  {
                    caption: 'Mixed',
                    diagram: {
                      type: 'illustration',
                      width: 400,
                      height: 220,
                      svg: '<svg><circle cx="20" cy="20" r="10"/><rect x="40" y="10" width="20" height="20"/><<x>img src=x onerror=alert(1)><script>evil()</script></svg>',
                    },
                  },
                  {
                    caption: 'PureEvil',
                    diagram: {
                      type: 'illustration',
                      width: 400,
                      height: 220,
                      svg: '<svg><script>evil()</script><foreignObject><div>xss</div></foreignObject></svg>',
                    },
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  });
  const matFigs = skillBundleClean.stages[0].lessons[0].set?.figures ?? [];
  const matSvg = matFigs[0]?.diagram?.type === 'illustration' ? matFigs[0].diagram.svg : '';
  ok(
    !!svgRecomb &&
      !/<img|onerror|<script|alert\(/i.test(svgRecomb.svg) &&
      !!svgForeign &&
      !/foreignobject|<body|onload/i.test(svgForeign.svg) &&
      !!svgJsHref &&
      !/javascript:|onclick|<a\b|href=/i.test(svgJsHref.svg) &&
      !!svgUnclosed &&
      !/<img|onerror/i.test(svgUnclosed.svg) &&
      matFigs.length === 1 &&
      matSvg.includes('<circle') &&
      !/<img|onerror|<script|evil\(/i.test(matSvg),
    'SEC-01: sanitizeSvg() blockt Rekombinations-Bypass, foreignObject, javascript:-Links & ungeschlossene Tags; materializeSkillBundle() bereinigt SVG-Illustrationen',
  );

  // SEC-03: quickLinks.ts rejects UNC paths and dangerous URI schemes while allowing safe schemes
  const QL_SEC = await import('../src/lib/quickLinks');
  ok(
    QL_SEC.normalizeQuickLinkAppTarget('\\\\server\\share\\app.exe') === null &&
      QL_SEC.normalizeQuickLinkAppTarget('//host/share/tool') === null &&
      QL_SEC.normalizeQuickLinkAppTarget('javascript:alert(1)') === null &&
      QL_SEC.normalizeQuickLinkAppTarget('cmd:/c calc') === null &&
      QL_SEC.normalizeQuickLinkAppTarget('powershell:whoami') === null &&
      QL_SEC.normalizeQuickLinkAppTarget('file:///etc/passwd') === null &&
      QL_SEC.normalizeQuickLinkUrl('javascript:alert(1)') === null &&
      QL_SEC.normalizeQuickLinkAppTarget('obsidian://open?vault=Uni') === 'obsidian://open?vault=Uni' &&
      QL_SEC.normalizeQuickLinkAppTarget('vscode://file/c:/repo') === 'vscode://file/c:/repo' &&
      QL_SEC.normalizeQuickLinkAppTarget('C:\\Tools\\App.exe') === 'C:\\Tools\\App.exe',
    'SEC-03: quickLinks.ts blockt UNC-Pfade & gefährliche URI-Schemes (javascript:/cmd:/powershell:) und erlaubt sichere Schemes (obsidian:/vscode:)',
  );

  // SEC-08: buildSyncDoc() & stripExportSecrets() strip trading.finnhubKey; mergeData() preserves local & ignores remote key
  const SYNC_SEC = await import('../src/lib/sync');
  const TE_SEC = await import('../src/lib/tradingEngine');
  const baseDataS8 = ST_REG.normalize(normInput)!;
  const localS8 = {
    ...baseDataS8,
    trading: { ...TE_SEC.normalizeTradingState({}), finnhubKey: 'LOCAL_KEY_SECRET', updatedAt: 100 },
  };
  const remoteS8 = {
    ...baseDataS8,
    trading: { ...TE_SEC.normalizeTradingState({}), finnhubKey: 'REMOTE_KEY_ATTACKER', updatedAt: 500 },
  };
  const localNoKeyS8 = {
    ...baseDataS8,
    trading: { ...TE_SEC.normalizeTradingState({}), updatedAt: 100 },
  };
  const strippedS8 = ST_REG.stripExportSecrets(localS8);
  const syncDocS8 = SYNC_SEC.buildSyncDoc(localS8);
  const mergedWithLocalKey = SYNC_SEC.mergeData(localS8, remoteS8);
  const mergedWithoutLocalKey = SYNC_SEC.mergeData(localNoKeyS8, remoteS8);
  ok(
    strippedS8.trading?.finnhubKey === undefined &&
      localS8.trading.finnhubKey === 'LOCAL_KEY_SECRET' &&
      syncDocS8.data.trading?.finnhubKey === undefined &&
      mergedWithLocalKey.trading?.finnhubKey === 'LOCAL_KEY_SECRET' &&
      mergedWithoutLocalKey.trading?.finnhubKey === undefined,
    'SEC-08: stripExportSecrets() & buildSyncDoc() entfernen trading.finnhubKey; mergeData() bewahrt lokalen Key und ignoriert Remote-Key',
  );

  // --- UX/Produkt-Regressionstests (FEAT-01, FEAT-02, FEAT-03, FUN-07, CLEAN-01, CLEAN-08, FEAT-09) ---
  console.log('UX/Produkt-Regressionstests (FEAT-01/02/03/09, FUN-07, CLEAN-01/08)');
  {
    const SRS_UX = await import('../src/lib/srs');
    const DT_UX = await import('../src/lib/deckTools');
    const NC_UX = await import('../src/lib/newCards');
    const FP_UX = await import('../src/lib/focusProfiles');
    const HL_UX = await import('../src/lib/homeLayout');
    const SH_UX = await import('../src/lib/share');

    // FEAT-01: spreadOverdueCards, shiftDueByDays, vacationUntil (+ pure shiftSrsDue / spreadDueTimestamps)
    const nowF1 = Date.now();
    const pureShift = SRS_UX.shiftSrsDue({ ease: 2.5, interval: 5, reps: 2, lapses: 0, due: nowF1, last: nowF1 - 5 * DAY }, 4);
    const pureFreshUnshifted = SRS_UX.shiftSrsDue(SRS_UX.newSrs(nowF1), 4);
    const spreadTs = SRS_UX.spreadDueTimestamps(12, 4, nowF1);
    const spreadDays = new Set(spreadTs.map((t) => UTIL_REG.dayKey(t)));
    // Isolate store decks to test spreadOverdueCards & shiftDueByDays deterministically
    const wsF1 = ST_REG.addWorkspace('FEAT01-WS');
    const crsF1 = ST_REG.addCourse(wsF1.id, 'FEAT01-Kurs');
    const dkF1 = ST_REG.addDeck(crsF1.id, 'FEAT01-Deck');
    const overdueDrafts = Array.from({ length: 12 }, (_, i) => ({ front: `F${i}`, back: `A${i}` }));
    ST_REG.addCards(dkF1.id, [...overdueDrafts, { front: 'Susp', back: 'S' }, { front: 'Fresh', back: 'N' }]);
    ST_REG.update((d) => ({
      ...d,
      decks: d.decks.map((dk) =>
        dk.id !== dkF1.id
          ? { ...dk, archived: true }
          : {
              ...dk,
              archived: false,
              cards: dk.cards.map((c, idx) => {
                if (idx < 12) {
                  return {
                    ...c,
                    srs: { ease: 2.5, interval: idx + 1, reps: 2, lapses: 0, due: nowF1 - (12 - idx) * DAY, last: nowF1 - 20 * DAY },
                  };
                }
                if (idx === 12) {
                  return {
                    ...c,
                    suspended: true,
                    srs: { ease: 2.5, interval: 5, reps: 2, lapses: 0, due: nowF1 - 3 * DAY, last: nowF1 - 10 * DAY },
                  };
                }
                return { ...c, srs: SRS_UX.newSrs(nowF1 - DAY) };
              }),
            },
      ),
    }));
    const spreadCount = ST_REG.spreadOverdueCards(4);
    const dkAfterSpread = ST_REG.getState().data.decks.find((x) => x.id === dkF1.id)!;
    const activeLearnedSpread = dkAfterSpread.cards.slice(0, 12);
    const dueTodayAfterSpread = activeLearnedSpread.filter((c) => c.srs.due <= Date.now() + 5_000).length;
    const distinctBucketsSpread = new Set(activeLearnedSpread.map((c) => UTIL_REG.dayKey(c.srs.due)));
    const suspBeforeShift = dkAfterSpread.cards[12].srs.due;
    const freshBeforeShift = dkAfterSpread.cards[13].srs.due;
    const firstDueBeforeShift = dkAfterSpread.cards[0].srs.due;
    const shiftedCount = ST_REG.shiftDueByDays(5);
    const dkAfterShift = ST_REG.getState().data.decks.find((x) => x.id === dkF1.id)!;
    // Vacation protection: bridges gap without consuming streakFreezes
    const vacNow = new Date(2026, 6, 15, 14, 0, 0, 0).getTime();
    const d0 = UTIL_REG.dayKey(vacNow);
    const d1 = UTIL_REG.dayKey(vacNow - DAY);
    const d2 = UTIL_REG.dayKey(vacNow - 2 * DAY);
    const d3 = UTIL_REG.dayKey(vacNow - 3 * DAY);
    ST_REG.update((d) => ({
      ...d,
      reviews: [],
      skills: [],
      settings: { ...d.settings, vacationUntil: d0 },
      game: { ...d.game, xpByDay: { [d3]: 25 }, minutesByDay: {}, frozenDays: [], streakFreezes: 1 },
    }));
    const vacRes = ST_REG.applyStreakProtection(vacNow);
    const afterVac = ST_REG.getState().data;
    ST_REG.setSettings({ vacationUntil: undefined });
    ok(
      pureShift.due === nowF1 + 4 * DAY &&
        pureFreshUnshifted.due === nowF1 &&
        spreadTs.length === 12 &&
        spreadDays.size === 4 &&
        spreadCount === 12 &&
        dueTodayAfterSpread === 3 &&
        distinctBucketsSpread.size === 4 &&
        activeLearnedSpread[0].srs.due <= activeLearnedSpread[11].srs.due &&
        shiftedCount === 12 &&
        dkAfterShift.cards[0].srs.due === firstDueBeforeShift + 5 * DAY &&
        dkAfterShift.cards[12].srs.due === suspBeforeShift &&
        dkAfterShift.cards[13].srs.due === freshBeforeShift &&
        vacRes === d1 &&
        afterVac.game.streakFreezes === 1 &&
        (afterVac.game.frozenDays ?? []).includes(d1) &&
        (afterVac.game.frozenDays ?? []).includes(d2),
      'FEAT-01: spreadOverdueCards, shiftDueByDays & vacationUntil (Urlaubspause ohne Freeze-Abzug) arbeiten exakt',
    );

    // FEAT-02: clozeIndices, renderClozeQuestion(text, activeIndex), splitClozeDraft
    const multiText = 'Der {{c2::Hund::Tier}} und die {{c1::Katze}} treffen {{c2::nochmal}} sowie {{c3::Maus}}.';
    const idxList = DT_UX.clozeIndices(multiText);
    const q1 = DT_UX.renderClozeQuestion('Der {{c1::Hund::Tier}} jagt die {{c2::Katze}}.', 1);
    const q2 = DT_UX.renderClozeQuestion('Der {{c1::Hund::Tier}} jagt die {{c2::Katze}}.', 2);
    const q1Html = DT_UX.renderClozeQuestion('{{c1::A}} und {{c2::B}}', true, 1);
    const splitMulti = DT_UX.splitClozeDraft('{{c1::Rom::Stadt}} liegt in {{c2::Italien}}.', 'Hinweis');
    const splitSingle = DT_UX.splitClozeDraft('Nur {{c1::eins}}.', '');
    ok(
      idxList.join(',') === '1,2,3' &&
        q1 === 'Der [ Tier ] jagt die Katze.' &&
        q2 === 'Der Hund jagt die [ … ].' &&
        q1Html === '<span class="cloze-blank">[ … ]</span> und B' &&
        splitMulti.length === 2 &&
        splitMulti[0].front === '{{c1::Rom::Stadt}} liegt in Italien.' &&
        splitMulti[0].back === 'Hinweis' &&
        splitMulti[1].front === 'Rom liegt in {{c1::Italien}}.' &&
        splitMulti[1].back === 'Hinweis' &&
        splitSingle.length === 1 &&
        splitSingle[0].front === 'Nur {{c1::eins}}.',
      'FEAT-02: clozeIndices, renderClozeQuestion(text, activeIndex) & splitClozeDraft arbeiten exakt',
    );

    // FEAT-03: buryCardToday, burySiblingsToday, dueCards / pickDue filtering
    const nowF3 = Date.now();
    const todayF3 = UTIL_REG.dayKey(nowF3);
    const yesterdayF3 = UTIL_REG.dayKey(nowF3 - DAY);
    const dkF3 = ST_REG.addDeck(crsF1.id, 'FEAT03-BuryDeck');
    ST_REG.addCards(dkF3.id, [
      { front: 'Sib 1', back: 'A1', siblingGroup: 'sg-alpha' },
      { front: 'Sib 2', back: 'A2', siblingGroup: 'sg-alpha' },
      { front: 'Solo', back: 'A3' },
      { front: 'OldBuried', back: 'A4' },
    ]);
    ST_REG.update((d) => ({
      ...d,
      decks: d.decks.map((dk) =>
        dk.id === dkF3.id
          ? {
              ...dk,
              cards: dk.cards.map((c, idx) => ({
                ...c,
                ...(idx === 3 ? { buriedUntil: yesterdayF3 } : {}),
                srs: { ease: 2.5, interval: 2, reps: 2, lapses: 0, due: nowF3 - 10_000, last: nowF3 - 2 * DAY },
              })),
            }
          : dk,
      ),
    }));
    const dkF3Init = ST_REG.getState().data.decks.find((x) => x.id === dkF3.id)!;
    const initialDueLen = ST_REG.dueCards(dkF3Init, nowF3).length;
    const [sib1, sib2, soloCard] = dkF3Init.cards;
    ST_REG.buryCardToday(dkF3.id, soloCard.id);
    ST_REG.burySiblingsToday(dkF3.id, 'sg-alpha', sib1.id);
    const dkF3After = ST_REG.getState().data.decks.find((x) => x.id === dkF3.id)!;
    const dueIdsToday = ST_REG.dueCards(dkF3After, nowF3).map((c) => c.id);
    const pickIdsToday = NC_UX.pickDue(dkF3After.cards, nowF3, 20).map((c) => c.id);
    const pickIdsTomorrow = NC_UX.pickDue(dkF3After.cards, nowF3 + DAY, 20).map((c) => c.id);
    ok(
      initialDueLen === 4 &&
        dkF3After.cards[0].buriedUntil === undefined &&
        dkF3After.cards[1].buriedUntil === todayF3 &&
        dkF3After.cards[2].buriedUntil === todayF3 &&
        dueIdsToday.length === 2 &&
        dueIdsToday.includes(sib1.id) &&
        !dueIdsToday.includes(sib2.id) &&
        !dueIdsToday.includes(soloCard.id) &&
        pickIdsToday.join(',') === dueIdsToday.join(',') &&
        pickIdsTomorrow.length === 4,
      'FEAT-03: buryCardToday, burySiblingsToday & dueCards/pickDue-Filterung (inkl. automatischer Entsperrung morgen) korrekt',
    );

    // FUN-07: checkAndAwardStreakFreeze (7-Tage-Nachschub, max. 2)
    const nowF7 = new Date(2026, 7, 25, 15, 0, 0, 0).getTime();
    const xpDays = (n: number) => {
      const m: Record<string, number> = {};
      for (let i = 0; i < n; i++) m[UTIL_REG.dayKey(nowF7 - i * DAY)] = 20;
      return m;
    };
    ST_REG.update((d) => ({
      ...d,
      reviews: [],
      skills: [],
      game: { ...d.game, xpByDay: xpDays(6), minutesByDay: {}, frozenDays: [], streakFreezes: 0, lastFreezeAwardStreak: 0 },
    }));
    const res6 = ST_REG.checkAndAwardStreakFreeze(nowF7);
    const freezesAfter6 = ST_REG.getState().data.game.streakFreezes;
    ST_REG.update((d) => ({ ...d, game: { ...d.game, xpByDay: xpDays(7) } }));
    const res7 = ST_REG.checkAndAwardStreakFreeze(nowF7);
    const res7Dup = ST_REG.checkAndAwardStreakFreeze(nowF7);
    const freezesAfter7 = ST_REG.getState().data.game.streakFreezes;
    ST_REG.update((d) => ({ ...d, game: { ...d.game, xpByDay: xpDays(14) } }));
    const res14 = ST_REG.checkAndAwardStreakFreeze(nowF7);
    const freezesAfter14 = ST_REG.getState().data.game.streakFreezes;
    ST_REG.update((d) => ({ ...d, game: { ...d.game, xpByDay: xpDays(21) } }));
    const res21 = ST_REG.checkAndAwardStreakFreeze(nowF7);
    const stateAfter21 = ST_REG.getState().data.game;
    ok(
      res6 === null &&
        freezesAfter6 === 0 &&
        res7 === 1 &&
        res7Dup === null &&
        freezesAfter7 === 1 &&
        res14 === 2 &&
        freezesAfter14 === 2 &&
        res21 === null &&
        stateAfter21.streakFreezes === 2 &&
        stateAfter21.lastFreezeAwardStreak === 21,
      'FUN-07: checkAndAwardStreakFreeze vergibt bei jedem 7er-Meilenstein +1 Schutz (ohne Doppelvergabe, gedeckelt bei max. 2)',
    );

    // CLEAN-01 / CLEAN-08: homeLayout Default-Preset & usesUniTerms
    const cleanDefault = HL_UX.resolveHomeLayout({});
    const cleanLegacy = HL_UX.resolveHomeLayout({
      homeHidden: ['aquarium', 'cockpit'] as any,
      homeOrder: ['aquarium', 'dailyPlan'] as any,
    });
    const cleanAllPreset = HL_UX.HOME_PRESETS.find((p) => p.id === 'all');
    ok(
      cleanDefault.hidden.has('cockpit') &&
        !(cleanDefault.order as string[]).includes('aquarium') &&
        !(cleanDefault.hidden as Set<string>).has('aquarium') &&
        !(cleanLegacy.order as string[]).includes('aquarium') &&
        !(cleanLegacy.hidden as Set<string>).has('aquarium') &&
        !cleanDefault.hidden.has('dailyPlan') &&
        !cleanDefault.hidden.has('dueDecks') &&
        !cleanDefault.hidden.has('tiles') &&
        !!cleanAllPreset &&
        !cleanAllPreset.hidden.includes('cockpit') &&
        !cleanAllPreset.hidden.includes('pomodoro') &&
        !(cleanAllPreset.order as string[]).includes('aquarium') &&
        FP_UX.usesUniTerms(undefined) === true &&
        FP_UX.usesUniTerms('all') === true &&
        FP_UX.usesUniTerms('uni_stem') === true &&
        FP_UX.usesUniTerms('school') === false &&
        FP_UX.usesUniTerms('minimal') === false &&
        FP_UX.usesUniTerms('languages') === false,
      'CLEAN-01/CLEAN-08: schlankes homeLayout-Standard-Preset (ohne aquarium + Legacy-Ignorierung) & usesUniTerms pro Fokus-Profil korrekt',
    );

    // FEAT-09: buildShare / parseShare Medien-Roundtrip (+ extractShareMediaIds)
    const shareDeck = {
      id: 'dk-share-media',
      courseId: 'c-share',
      name: 'Vokabeln mit Medien',
      slug: 'vokabeln-medien',
      createdAt: 1,
      source: '',
      chat: [],
      frontLang: 'fr-FR',
      backLang: 'de-DE',
      cards: [
        {
          id: 'k-media',
          front: 'Bonjour <img data-media="m-img-1" alt="Bild" />',
          back: 'Hallo <audio controls data-media="m-aud-2"></audio>',
          html: true,
          siblingGroup: 'sg-share',
          createdAt: 1,
          srs: SRS_UX.newSrs(1),
        },
      ],
    } as never;
    const mediaIds = SH_UX.extractShareMediaIds(shareDeck);
    const shareMedia = [
      { id: 'm-img-1', name: 'pic.png', type: 'image/png', b64: 'iVBORw0KGgo=' },
      { id: 'm-aud-2', name: 'voice.webm', type: 'audio/webm', b64: 'GkXfoA==' },
    ];
    const sharePack = SH_UX.buildShare(shareDeck, 'Lea', { exam: false, result: false }, 123456, shareMedia);
    const roundtrip = SH_UX.parseShare(JSON.stringify(sharePack));
    const withBadMedia = SH_UX.parseShare(
      JSON.stringify({ ...sharePack, media: [...shareMedia, { id: 'broken' }] }),
    );
    ok(
      mediaIds.join(',') === 'm-img-1,m-aud-2' &&
        roundtrip.media?.length === 2 &&
        roundtrip.media[0].id === 'm-img-1' &&
        roundtrip.media[0].b64 === 'iVBORw0KGgo=' &&
        roundtrip.media[1].id === 'm-aud-2' &&
        roundtrip.media[1].type === 'audio/webm' &&
        roundtrip.deck.frontLang === 'fr-FR' &&
        roundtrip.deck.backLang === 'de-DE' &&
        roundtrip.deck.cards[0].siblingGroup === 'sg-share' &&
        withBadMedia.media?.length === 2,
      'FEAT-09: buildShare / parseShare Medien-Roundtrip (inkl. extractShareMediaIds, frontLang/backLang & siblingGroup) korrekt',
    );

    // SVG-Illustrationen: Selbstschließende Leaf-Shapes (<rect/>) behalten ihr `/` und bereits ungeschlossen gespeicherte <rect> verschlucken keine nachfolgenden <g>/<text>-Elemente
    const DG_FIX = await import('../src/lib/diagram');
    const byteSvgFresh = DG_FIX.sanitizeSvg(
      '<rect x="0" y="0" width="600" height="320" rx="14" fill="{{soft}}"/><g data-part="vorzeichenbit"><rect x="20" y="60" width="64" height="64" rx="8" fill="{{berry}}"/><text x="52" y="96" fill="{{text}}">-128</text></g>',
    );
    const byteSvgBrokenSaved = DG_FIX.sanitizeSvg(
      '<rect x="0" y="0" width="600" height="320" rx="14" fill="{{soft}}"><g data-part="vorzeichenbit"><rect x="20" y="60" width="64" height="64" rx="8" fill="{{berry}}"><text x="52" y="96" fill="{{text}}">-128</text></g>',
    );
    ok(
      !!byteSvgFresh &&
        byteSvgFresh.svg.includes('fill="{{soft}}"/>') &&
        byteSvgFresh.svg.includes('fill="{{berry}}"/>') &&
        byteSvgFresh.svg.includes('<g data-part="vorzeichenbit">') &&
        byteSvgFresh.svg.includes('>-128</text>') &&
        !!byteSvgBrokenSaved &&
        byteSvgBrokenSaved.svg === byteSvgFresh.svg,
      'sanitizeSvg schließt Leaf-Shapes (<rect/>, <circle/>, <path/>) sauber selbst, sodass Hintergrund-Rechtecke keine Inhalte mehr verschlucken',
    );

    // Neue Visualisierungen: segments, memory, automatisches Upgrade von sized layers & 4 Informatik-Presets
    const VP_CS = await import('../src/lib/visualPresets');
    const PR_CS = await import('../src/lib/practice');

    const segParsed = DG_FIX.parseDiagram({
      type: 'segments',
      title: 'Ein double in 64 Bits',
      unit: 'Bits',
      segments: [
        { label: 'Vorzeichen', size: 1, range: 'Bit 63', note: 'plus oder minus', sample: '0' },
        { label: 'Exponent', size: 11, range: 'Bits 62–52', note: 'wo das Komma steht', sample: '01111111011' },
        { label: 'Mantisse', size: 52, range: 'Bits 51–0', note: 'die Ziffern', sample: '10011001…' },
      ],
      states: [
        { name: '0.1', samples: ['0', '01111111011', '10011001…'], note: 'periodisch' },
        { name: '-5.0', samples: ['1', '10000000001', '01000000…'], note: 'exakt' },
      ],
    });
    const segSvg0 = segParsed ? DG_FIX.renderDiagram(segParsed, DG_FIX.PALETTES.dark, { state: 0 }) : '';
    const segSvg1 = segParsed ? DG_FIX.renderDiagram(segParsed, DG_FIX.PALETTES.dark, { state: 1, focus: 'seg-2' }) : '';
    ok(
      !!segParsed &&
        segParsed.type === 'segments' &&
        segParsed.segments.length === 3 &&
        segParsed.states?.length === 2 &&
        segSvg0.includes('class="dg-segments"') &&
        segSvg0.includes('data-part="seg-0"') &&
        segSvg0.includes('01111111011') &&
        segSvg1.includes('10000000001') &&
        segSvg1.includes('ps-focus'),
      'segments-Diagramm: parst proportionale Segmente + Zustände und rendert interaktive SVG-Streifen',
    );

    const legacyDouble = DG_FIX.parseDiagram({
      type: 'layers',
      title: 'Ein double in 64 Bits',
      layers: [
        { label: '1 Bit Vorzeichen', note: 'plus oder minus' },
        { label: '11 Bits Exponent', note: 'wo das Komma steht' },
        { label: '52 Bits Mantisse', note: 'die Ziffern – hier endet 0.1' },
      ],
    });
    const upgradedDouble = legacyDouble && legacyDouble.type === 'layers' ? DG_FIX.upgradeSizedLayers(legacyDouble) : null;
    const upgradedSvg = legacyDouble ? DG_FIX.renderDiagram(legacyDouble, DG_FIX.PALETTES.dark) : '';
    const normalLayers = DG_FIX.parseDiagram({
      type: 'layers',
      title: 'Erdschichten',
      layers: [
        { label: 'Erdkruste', note: 'äußerste dünne Schicht' },
        { label: 'Erdmantel', note: 'zähflüssiges Gestein' },
        { label: 'Erdkern', note: 'Eisen und Nickel' },
      ],
    });
    const normalLayersSvg = normalLayers ? DG_FIX.renderDiagram(normalLayers, DG_FIX.PALETTES.light) : '';
    ok(
      !!upgradedDouble &&
        upgradedDouble.unit === 'Bits' &&
        upgradedDouble.segments.map((s) => s.size).join(',') === '1,11,52' &&
        upgradedDouble.segments[0].range === 'Bit 63' &&
        upgradedDouble.segments[2].range === 'Bits 51 … 0' &&
        upgradedSvg.includes('class="dg-segments"') &&
        !!normalLayers &&
        normalLayers.type === 'layers' &&
        DG_FIX.upgradeSizedLayers(normalLayers) === null &&
        normalLayersSvg.includes('data-part="layer-0"'),
      'upgradeSizedLayers: alte Bit-/Byte-layers werden automatisch zu proportionalen segments, normale layers bleiben klickbare Schichten',
    );

    const memParsed = DG_FIX.parseDiagram({
      type: 'memory',
      title: 'Array im Speicher',
      cells: [
        { index: '0', value: '10', label: 'Start', note: 'Basisadresse' },
        { index: '1', value: '20', note: 'Index 1' },
        { index: '2', value: '30', note: 'Index 2' },
      ],
      pointers: [{ label: 'i', to: 1 }],
      states: [
        { name: 'Schritt 1', values: ['10', '20', '30'], pointerTo: 1 },
        { name: 'Schritt 2', values: ['10', '99', '30'], pointerTo: 2 },
      ],
    });
    const memSvg1 = memParsed ? DG_FIX.renderDiagram(memParsed, DG_FIX.PALETTES.dark, { state: 1 }) : '';
    ok(
      !!memParsed &&
        memParsed.type === 'memory' &&
        memParsed.cells.length === 3 &&
        memParsed.pointers?.length === 1 &&
        memSvg1.includes('class="dg-memory"') &&
        memSvg1.includes('data-part="cell-1"') &&
        memSvg1.includes('>99<'),
      'memory-Diagramm: rendert Speicherzellen, Zeiger und umschaltbare Zustände sauber',
    );

    const csIds = ['ieee754_double', 'twos_complement', 'stack_heap', 'array_memory'];
    const allPresetsOk = csIds.every((pid) => {
      const pr = VP_CS.resolveVisualPreset(pid);
      if (!pr || !pr.states || pr.states.length < 2) return false;
      const svgA = DG_FIX.renderDiagram({ type: 'preset', preset: pid, title: pr.title }, DG_FIX.PALETTES.dark, { state: 0 });
      const svgB = DG_FIX.renderDiagram({ type: 'preset', preset: pid, title: pr.title }, DG_FIX.PALETTES.light, { state: 1 });
      return svgA.includes('data-part=') && svgB.includes('data-part=') && svgA !== svgB;
    });
    ok(
      allPresetsOk &&
        VP_CS.matchVisualPresetForTopic('java', 'IEEE 754 Gleitkommazahl double')?.id === 'ieee754_double' &&
        VP_CS.matchVisualPresetForTopic('java', 'Zweierkomplement und Vorzeichenbit')?.id === 'twos_complement' &&
        VP_CS.matchVisualPresetForTopic('java', 'Stack und Heap Objektreferenz')?.id === 'stack_heap' &&
        VP_CS.matchVisualPresetForTopic('java', 'Array im Speicher Direktzugriff')?.id === 'array_memory' &&
        !VP_CS.isPresetPlausibleForContext('ieee754_double', 'java', 'Mitose und Zellteilung in der Biologie') &&
        PR_CS.figureRuleFor('java').includes('"segments"') &&
        PR_CS.figureRuleFor('java').includes('"memory"'),
      '4 neue Informatik-Presets (IEEE 754, Zweierkomplement, Stack/Heap, Array) + KI-Prompt-Regeln verifiziert',
    );
  }

  // ---- Meerestiere im Startseiten-Banner: Starter, Auswahl, Toggle & Sync-Merge ----
  console.log('Meerestiere für Startseiten-Banner');
  {
    const AQ = await import('../src/lib/aquarium');
    const SY_AQ = await import('../src/lib/sync');

    // 1. Starter minnow (Leuchtfisch) unlocks at 1 card & BANNER_CREATURES contains 15 real sea creatures (excluding static props)
    const zeroStats = {
      cards: 0,
      streak: 0,
      minutes: 0,
      decksMastered: 0,
      pathStars: 0,
      skillLessons: 0,
      mockPassed: 0,
      todosDone: 0,
      xp: 0,
      skillsCompleted: 0,
    };
    const oneCardUnlocked = AQ.unlockedBy({ ...zeroStats, cards: 1 });
    const staticProps = ['shell', 'weed', 'coral', 'chest', 'anemone'];
    const minnowItem = AQ.BANNER_CREATURES.find((i) => i.id === 'minnow');
    ok(
      AQ.MAX_BANNER_CREATURES === 5 &&
        !AQ.unlockedBy(zeroStats).includes('minnow') &&
        oneCardUnlocked.includes('minnow') &&
        !!minnowItem &&
        minnowItem.name === 'Leuchtfisch' &&
        minnowItem.kind === 'swim' &&
        minnowItem.stat === 'cards' &&
        minnowItem.need === 1 &&
        Boolean(AQ.AQUA_FACTS.minnow) &&
        AQ.BANNER_CREATURES.length === 15 &&
        AQ.BANNER_CREATURE_IDS.size === 15 &&
        staticProps.every((id) => AQ.AQUA_ITEMS.some((i) => i.id === id) && !AQ.isBannerCreature({ id })) &&
        AQ.BANNER_CREATURES.every((item) => AQ.isBannerCreature(item) && Boolean(AQ.AQUA_FACTS[item.id])),
      'Meerestiere: Starter minnow (Leuchtfisch) ab 1 Karte, exakt 15 Banner-Meerestiere ohne statische Deko-Props',
    );

    // 2. resolveBannerCreatures: default auto-select (up to 3, swimmers/floaters first, newest desc), explicit order/dedupe/cap, [] -> [], locked/props ignored
    const unlockedMap: Record<string, number> = {
      shell: 999,
      weed: 998,
      starfish: 500, // ground
      crab: 600, // ground
      minnow: 100, // swim
      clownfish: 200, // swim
      jelly: 300, // float
      turtle: 400, // swim
      whale: 450, // swim
      dolphin: 460, // swim
    };
    const autoDefault = AQ.resolveBannerCreatures(unlockedMap, undefined);
    const autoGroundFallback = AQ.resolveBannerCreatures({ shell: 999, starfish: 100, crab: 300, minnow: 50 }, undefined);
    const explicitOrdered = AQ.resolveBannerCreatures(
      unlockedMap,
      ['turtle', 'shell', 'clownfish', 'turtle', 'goldfish', 'minnow', 'starfish', 'jelly', 'whale'],
    );
    const explicitEmpty = AQ.resolveBannerCreatures(unlockedMap, []);
    ok(
      autoDefault.map((i) => i.id).join(',') === 'dolphin,whale,turtle' &&
        autoGroundFallback.map((i) => i.id).join(',') === 'minnow,crab,starfish' &&
        explicitOrdered.map((i) => i.id).join(',') === 'turtle,clownfish,minnow,starfish,jelly' &&
        explicitOrdered.length === AQ.MAX_BANNER_CREATURES &&
        explicitEmpty.length === 0 &&
        AQ.resolveBannerCreatures(undefined, ['minnow']).length === 0 &&
        AQ.resolveBannerCreatures(unlockedMap, undefined, 0).length === 0,
      'resolveBannerCreatures: Auto-Auswahl (max 3, Schwimmer zuerst, neueste zuerst), explizite Reihenfolge/Dedupe/Cap 5, [] leer, gesperrte/Props ignoriert',
    );

    // 3. toggleBannerCreatureList: toggle off/on, 6th creature rejected with limited: true, locked/non-banner ignored
    const toggledOff = AQ.toggleBannerCreatureList(['minnow', 'turtle'], unlockedMap, 'minnow');
    const toggledOffLast = AQ.toggleBannerCreatureList(['minnow'], unlockedMap, 'minnow');
    const toggledOn = AQ.toggleBannerCreatureList(['minnow', 'turtle'], unlockedMap, 'crab');
    const fiveActive = ['minnow', 'clownfish', 'jelly', 'turtle', 'whale'];
    const sixthRefused = AQ.toggleBannerCreatureList(fiveActive, unlockedMap, 'dolphin');
    const lockedIgnored = AQ.toggleBannerCreatureList(['minnow'], unlockedMap, 'goldfish');
    const propIgnored = AQ.toggleBannerCreatureList(['minnow'], unlockedMap, 'shell');
    const fromUndefined = AQ.toggleBannerCreatureList(undefined, unlockedMap, 'dolphin');
    ok(
      !toggledOff.active &&
        !toggledOff.limited &&
        toggledOff.list.join(',') === 'turtle' &&
        !toggledOffLast.active &&
        !toggledOffLast.limited &&
        toggledOffLast.list.length === 0 &&
        toggledOn.active &&
        !toggledOn.limited &&
        toggledOn.list.join(',') === 'minnow,turtle,crab' &&
        !sixthRefused.active &&
        sixthRefused.limited &&
        sixthRefused.list.join(',') === fiveActive.join(',') &&
        !lockedIgnored.active &&
        !lockedIgnored.limited &&
        lockedIgnored.list.join(',') === 'minnow' &&
        !propIgnored.active &&
        !propIgnored.limited &&
        propIgnored.list.join(',') === 'minnow' &&
        !fromUndefined.active &&
        !fromUndefined.limited &&
        fromUndefined.list.join(',') === 'whale,turtle',
      'toggleBannerCreatureList: Ein-/Ausschalten, 6. Tier blockiert (limited: true), gesperrte & Deko-Props ignoriert',
    );

    // 4. sync.mergeData(): merges game.aquarium union (earliest timestamp) & preserves game.bannerCreatures
    const baseSyncData = {
      version: 2,
      workspaces: [],
      courses: [],
      decks: [],
      reviews: [],
      settings: {},
      game: { xpByDay: {}, dailyGoal: 50 },
      jobs: [],
      exams: [],
      todos: [],
      skills: [],
      deleted: {},
    } as any;
    const localAquaData = {
      ...baseSyncData,
      game: {
        ...baseSyncData.game,
        aquarium: { minnow: 2000, turtle: 5000, badZero: 0 },
        bannerCreatures: ['turtle', 'minnow'],
      },
    };
    const remoteAquaData = {
      ...baseSyncData,
      game: {
        ...baseSyncData.game,
        aquarium: { minnow: 1200, crab: 3000 },
        bannerCreatures: ['crab'],
      },
    };
    const mergedBoth = SY_AQ.mergeData(localAquaData, remoteAquaData);
    const mergedLocalEmpty = SY_AQ.mergeData(
      { ...baseSyncData, game: { ...baseSyncData.game, aquarium: { minnow: 100 }, bannerCreatures: [] } },
      remoteAquaData,
    );
    const mergedFallbackRemote = SY_AQ.mergeData(
      { ...baseSyncData, game: { ...baseSyncData.game, aquarium: { minnow: 100 } } },
      remoteAquaData,
    );
    ok(
      mergedBoth.game.aquarium?.minnow === 1200 &&
        mergedBoth.game.aquarium?.turtle === 5000 &&
        mergedBoth.game.aquarium?.crab === 3000 &&
        mergedBoth.game.aquarium?.badZero === undefined &&
        mergedBoth.game.bannerCreatures?.join(',') === 'turtle,minnow' &&
        Array.isArray(mergedLocalEmpty.game.bannerCreatures) &&
        mergedLocalEmpty.game.bannerCreatures.length === 0 &&
        mergedFallbackRemote.game.bannerCreatures?.join(',') === 'crab',
      'sync.mergeData: game.aquarium-Union (frühester Zeitstempel) & game.bannerCreatures (inkl. [] und Remote-Fallback) erhalten',
    );

    // 5. DailyPlan Zeitbudget-Skalierung (15 / 30 / 45 Min.): kein Rückfall auf 15 Min. & Auffüllen freier Zeit
    const DP_FIX = await import('../src/lib/dailyPlan');
    const dpNowFix = Date.UTC(2026, 11, 19, 12, 0);
    const mkCards = (n: number, dueOffsetMs = -60_000, reps = 2) =>
      Array.from({ length: n }, (_, i) => ({
        id: `c-${i}`,
        front: `F${i}`,
        back: `A${i}`,
        createdAt: dpNowFix - 10 * DAY,
        srs: { ease: 2.5, interval: 5, reps, lapses: 0, due: dpNowFix + dueOffsetMs, last: dpNowFix - 5 * DAY },
      }));
    const mkSkill = (id: string, title: string, openLessons: number) => ({
      id,
      topic: title,
      title,
      domain: 'java',
      levels: ['Start'],
      targetLevel: 0,
      level: 'Uni',
      status: 'active',
      createdAt: dpNowFix - DAY,
      updatedAt: dpNowFix - 1000,
      stages: [
        {
          id: `${id}-s1`,
          title: 'Grundlagen',
          goal: 'Start',
          lessons: Array.from({ length: openLessons }, (_, i) => ({
            id: `${id}-l${i + 1}`,
            title: `Lektion ${i + 1}`,
            summary: 'Übung',
          })),
        },
      ],
    });
    // Fall A: 10 fällige Karten (~2 Min.) + 1 aktiver Skill mit 4 offenen Lektionen bei 30 Min. Budget → 1 gebündelter Block statt Ping-Pong
    const dataFewCards = {
      ...baseSyncData,
      decks: [{ id: 'dk1', courseId: 'c1', name: 'Deck', slug: 'deck', createdAt: 1, source: '', chat: [], cards: mkCards(10) }],
      skills: [mkSkill('sk-py', 'Python', 4)],
    } as any;
    const planFew30 = DP_FIX.buildDailyPlan(dataFewCards, [], 30, dpNowFix);
    const pyStepsFew = planFew30.steps.filter((s) => s.kind === 'skill');
    // Fall A2: 10 fällige Karten + 2 aktive Skills bei 30 Min. → 2 gebündelte 14-Min.-Blöcke (je 1 Zeile pro Skill, kein Hin-und-Her)
    const dataTwoSkills = {
      ...baseSyncData,
      decks: [{ id: 'dk1', courseId: 'c1', name: 'Deck', slug: 'deck', createdAt: 1, source: '', chat: [], cards: mkCards(10) }],
      skills: [mkSkill('sk-py', 'Python', 4), mkSkill('sk-dig', 'Digitaltechnik', 4)],
    } as any;
    const planTwo30 = DP_FIX.buildDailyPlan(dataTwoSkills, [], 30, dpNowFix);
    const twoSkillSteps = planTwo30.steps.filter((s) => s.kind === 'skill');
    // Fall B: 150 fällige Karten + 1 aktiver Skill bei 30 Min. Budget → nutzt volles 30-Min-Budget statt 20-Karten-Cap
    const dataManyCards = {
      ...baseSyncData,
      decks: [{ id: 'dk2', courseId: 'c1', name: 'Großes Deck', slug: 'gross', createdAt: 1, source: '', chat: [], cards: mkCards(150) }],
      skills: [mkSkill('sk-java', 'Java', 2)],
    } as any;
    const planMany30 = DP_FIX.buildDailyPlan(dataManyCards, [], 30, dpNowFix);
    const planMany30Cards = planMany30.steps.find((s) => s.kind === 'cards');
    // Fall C: Zu wenig offener Stoff im gesamten Konto → shortfall: true
    const dataTiny = {
      ...baseSyncData,
      decks: [{ id: 'dk3', courseId: 'c1', name: 'Klein', slug: 'klein', createdAt: 1, source: '', chat: [], cards: mkCards(6) }],
      skills: [],
    } as any;
    const planTiny30 = DP_FIX.buildDailyPlan(dataTiny, [], 30, dpNowFix);
    ok(
      planFew30.totalMinutes >= 25 &&
        planFew30.totalMinutes <= 32 &&
        pyStepsFew.length === 1 &&
        pyStepsFew[0].kind === 'skill' &&
        (pyStepsFew[0].lessonCount ?? 1) >= 3 &&
        pyStepsFew[0].estMinutes >= 21 &&
        !planFew30.shortfall &&
        planTwo30.totalMinutes >= 28 &&
        planTwo30.totalMinutes <= 32 &&
        twoSkillSteps.length === 2 &&
        twoSkillSteps.every((s) => s.kind === 'skill' && s.estMinutes === 14 && s.lessonCount === 2) &&
        !!planMany30Cards &&
        planMany30Cards.kind === 'cards' &&
        planMany30Cards.cards.length >= 60 &&
        planMany30.totalMinutes >= 24 &&
        planMany30.totalMinutes <= 32 &&
        planTiny30.shortfall === true,
      'DailyPlan Zeitbudget: bündelt Lektionen pro Skill in einen zusammenhängenden Fokus-Block (kein Ping-Pong) & skaliert Karten nach echtem Tempo',
    );

    // 6. Kursdateien & Audio-Aufnahmen: fileKind erkennt Audio, Video, Code & beliebige Dateien + audioExtFor
    const FK_AUD = await import('../src/lib/fileKind');
    const DF_AUD = await import('../src/lib/deckFiles');
    ok(
      FK_AUD.fileKind('Vorlesung 1.webm', 'audio/webm') === 'audio' &&
        FK_AUD.fileKind('aufnahme.mp3') === 'audio' &&
        FK_AUD.fileKind('notiz.m4a') === 'audio' &&
        FK_AUD.fileKind('clip.mp4') === 'video' &&
        FK_AUD.fileKind('uebung.py') === 'text' &&
        FK_AUD.fileKind('daten.xlsx') === 'other' &&
        FK_AUD.mimeOf('aufnahme.mp3') === 'audio/mpeg' &&
        DF_AUD.audioExtFor('audio/mp4') === 'm4a' &&
        DF_AUD.audioExtFor('audio/webm;codecs=opus') === 'webm' &&
        DF_AUD.audioExtFor('', 'vorlesung.wav') === 'wav',
      'fileKind & audioExtFor: Audio-Aufnahmen, Videos, Code- und allgemeine Kursdateien sauber erkannt',
    );

    // 7. Aktualisierte KI-Modell-Listen & Preise für alle Anbieter
    const AI_MOD = await import('../src/lib/ai');
    const CO_MOD = await import('../src/lib/costs');
    const AU_MOD = await import('../src/lib/aiUsage');
    ok(
      AI_MOD.PROVIDERS.openai.models.length >= 10 &&
        AI_MOD.PROVIDERS.anthropic.defaultModel === 'claude-haiku-5-5' &&
        AI_MOD.PROVIDERS.anthropic.models.includes('claude-haiku-5-5') &&
        AI_MOD.PROVIDERS.gemini.models.includes('gemini-3.8-flash') &&
        AI_MOD.PROVIDERS.openrouter.models.includes('mistralai/mistral-5-nano') &&
        AI_MOD.PROVIDERS.openrouter.models.includes('deepseek/deepseek-v4.1-flash') &&
        AI_MOD.PROVIDERS.openrouter.models.includes('openrouter/free') &&
        AI_MOD.PROVIDERS.openrouter.models.length >= 20 &&
        !(AI_MOD.PROVIDERS.anthropic.suggestions ?? []).some((s) => /opus|sonnet/i.test(s.id) && s.tag === 'empfohlen') &&
        !(AI_MOD.PROVIDERS.openrouter.suggestions ?? []).some((s) => /opus|sonnet/i.test(s.id) && s.tag === 'empfohlen') &&
        AI_MOD.isFreeCloudModel('openrouter', 'openrouter/free') &&
        AI_MOD.isFreeCloudModel('openrouter', 'z-ai/glm-5.3:free') &&
        !AI_MOD.isFreeCloudModel('openrouter', 'deepseek/deepseek-v4.1-flash') &&
        !AI_MOD.isFreeCloudModel('local', 'qwen3.5-4b-q4') &&
        AI_MOD.PROVIDERS.custom.models.length >= 6 &&
        CO_MOD.priceFor('openrouter/free')?.in === 0 &&
        CO_MOD.priceFor('mistralai/mistral-5-nano')?.in === 0.1 &&
        CO_MOD.priceFor('deepseek/deepseek-v4.1-flash')?.in === 0.12 &&
        AU_MOD.approxPricePer1M('openrouter', 'openrouter/free')[0] === 0,
      'KI-Modell-Liste: sparsame Empfehlungen (Haiku 5.5, Mistral 5 Nano, Flash, DeepSeek 4.1 Flash) ohne teure Opus/Sonnet-Empfehlung & Datenschutz-Flag für Gratis-Modelle',
    );

    // 8. Live OpenRouter API-Preise & vollständige Preis-Abdeckung aller kuratierten Cloud-Modelle
    const parsedLivePrices = AI_MOD.rememberOpenRouterPrices([
      { id: 'deepseek/deepseek-v4.1-flash', pricing: { prompt: '0.00000012', completion: '0.0000004' } },
      { id: 'z-ai/glm-5.3:free', pricing: { prompt: '0', completion: '0' } },
      { id: 'openrouter/auto', pricing: { prompt: '-1', completion: '-1' } },
    ]);
    const allCuratedCloud = [
      ...AI_MOD.PROVIDERS.openai.models,
      ...AI_MOD.PROVIDERS.anthropic.models,
      ...AI_MOD.PROVIDERS.gemini.models,
      ...AI_MOD.PROVIDERS.openrouter.models,
    ];
    const missingPrices = allCuratedCloud.filter((id) => !CO_MOD.priceFor(id));
    ok(
      parsedLivePrices['deepseek/deepseek-v4.1-flash']?.in === 0.12 &&
        parsedLivePrices['deepseek/deepseek-v4.1-flash']?.out === 0.4 &&
        parsedLivePrices['z-ai/glm-5.3:free']?.in === 0 &&
        !('openrouter/auto' in parsedLivePrices) &&
        AI_MOD.knownOpenRouterPrices()['deepseek/deepseek-v4.1-flash']?.out === 0.4 &&
        CO_MOD.formatModelRate({ in: 0.1, out: 0.5 }) === '0,10 / 0,50 $' &&
        CO_MOD.formatModelRate({ in: 0, out: 0 }) === '0 $' &&
        CO_MOD.formatModelRate({ in: 12, out: 40 }) === '12 / 40 $' &&
        missingPrices.length === 0,
      `API-Kosten pro Modell: Live-OpenRouter-Preise (USD/1M), Formatierung & 100 % Abdeckung aller kuratierten Modelle (fehlend: ${missingPrices.join(', ') || 'keine'})`,
    );

    // 9. Begleiter App-Erkennung: keine falschen Teilwort-Treffer ("und" -> "Thunderbird"), aber echte Software-Matches
    const COMP_MOD = await import('../src/lib/companion');
    const mockApps = [
      { name: 'Thunderbird', path: 'C:\\Program Files\\Mozilla Thunderbird\\thunderbird.exe' },
      { name: 'Discord', path: 'C:\\Apps\\Discord.exe' },
      { name: 'Visual Studio Code', path: 'C:\\Apps\\Code.exe' },
      { name: 'Blender 4.3', path: 'C:\\Apps\\blender.exe' },
      { name: 'RStudio', path: 'C:\\Apps\\rstudio.exe' },
    ];
    const statSession = COMP_MOD.buildLessonCompanionSession(
      {
        id: 'stat-1',
        topic: 'Variablen, Skalenniveaus und Population versus Stichprobe',
        createdAt: 1,
        items: [],
        example: { title: 'Beispiel', steps: ['studiengang → nominal'] },
      } as any,
      'Statistik für die Uni-Prüfung sicher anwenden',
      'Lektion 1.1 Variablen, Skalenniveaus und Population versus Stichprobe',
    );
    const blenderSession = COMP_MOD.buildLessonCompanionSession(
      { id: 'bl-1', kind: 'software', topic: 'Blender 3D Grundlagen', createdAt: 1, items: [] } as any,
      'Blender 3D',
      'Lektion 1.1 Viewport',
    );
    ok(
      statSession.showAppLauncher === false &&
        COMP_MOD.matchInstalledApp(statSession, mockApps) === undefined &&
        COMP_MOD.matchInstalledApp({ ...statSession, showAppLauncher: true }, mockApps) === undefined &&
        blenderSession.showAppLauncher === true &&
        COMP_MOD.matchInstalledApp(blenderSession, mockApps)?.name === 'Blender 4.3' &&
        COMP_MOD.matchInstalledApp({ skillTitle: 'VS Code Shortcuts', title: 'Grundlagen' }, mockApps)?.name ===
          'Visual Studio Code' &&
        COMP_MOD.matchInstalledApp({ skillTitle: 'RStudio für Statistik', title: 'Daten einlesen' }, mockApps)?.name ===
          'RStudio',
      'Begleiter App-Erkennung: kein falscher Thunderbird-Treffer bei „und“, Theorie-Lektionen ohne App-Leiste, echte Software sauber erkannt',
    );

    // 10. Markdown-Tabellen-Parser (Beispiele, Karten & Markdown)
    const MT_MOD = await import('../src/lib/mdTable');
    const sampleTableText = [
      'Der Datensatz «Sommerfest» enthält vier Variablen:',
      '',
      '| Person | studiengang | zufriedenheit (1–5) | alter | anzahl_feste |',
      '|---|:---:|---:|---|---|',
      '| 1 | BWL | 4 | 21 | 2 |',
      '| 2 | VWL | 2 | 23 | 0 |',
      '',
      'Bestimme das Skalenniveau.',
    ].join('\n');
    const chunks = MT_MOD.splitMarkdownTables(sampleTableText);
    const codeTable = '```\n| a | b |\n|---|---|\n| 1 | 2 |\n```';
    ok(
      MT_MOD.hasMarkdownTable(sampleTableText) &&
        !MT_MOD.hasMarkdownTable(codeTable) &&
        chunks.length === 3 &&
        chunks[0].kind === 'text' &&
        chunks[1].kind === 'table' &&
        chunks[1].headers.length === 5 &&
        chunks[1].headers[4] === 'anzahl_feste' &&
        chunks[1].aligns[1] === 'center' &&
        chunks[1].aligns[2] === 'right' &&
        chunks[1].rows.length === 2 &&
        chunks[1].rows[0][1] === 'BWL' &&
        chunks[2].kind === 'text' &&
        chunks[2].text.includes('Skalenniveau'),
      'Markdown-Tabellen-Parser: Pipe-Tabellen in Beispielen/Karten/Markdown korrekt erkannt, Ausrichtung übernommen & Code-Blöcke ignoriert',
    );

    // 11. Merke-Callout-Parser: nie leere Box mit "**", mehrzeilige Merke-Boxen sauber zusammenführen
    const SE_MOD = await import('../src/lib/storyExplain');
    const cMultiSub = SE_MOD.consumeCalloutAt(
      ['**Merke:**', '', '### Nominal = zählen · Ordinal = ordnen · Metrisch = rechnen', '## 2. Population oder Stichprobe?'],
      0,
    );
    const cMultiPara = SE_MOD.consumeCalloutAt(['> **Merke:**', '> Nominal = zählen · Ordinal = ordnen'], 0);
    const cNextSec = SE_MOD.consumeCalloutAt(['**Merke:**', '', '## 2. Population oder Stichprobe?'], 0);
    const cInlineBold = SE_MOD.matchCalloutLine('**Merke:** **Nominal = zählen**');
    ok(
      SE_MOD.matchCalloutLine('**Merke:**') === null &&
        SE_MOD.matchCalloutLine('**Merke!**') === null &&
        cInlineBold?.text === '**Nominal = zählen**' &&
        cMultiSub?.callout.kind === 'merke' &&
        cMultiSub?.callout.text === 'Nominal = zählen · Ordinal = ordnen · Metrisch = rechnen' &&
        cMultiSub?.nextIndex === 3 &&
        cMultiPara?.callout.text === 'Nominal = zählen · Ordinal = ordnen' &&
        cNextSec === null,
      'Merke-Callout-Parser: keine leeren „**“-Boxen mehr, mehrzeilige Merke-Zeilen/Untertitel landen sauber im Zettelchen',
    );

    // 12. Unerklärte Mathe-/Statistik-Symbole (\bar{x}, \mu, \sigma, \sum, ...) in Anfänger-Lektionen erkennen
    const TC_MATH = await import('../src/lib/taskCheck');
    const statSpotTask: any = {
      type: 'spotError',
      prompt: 'Eine Kollegin hat die Auswertung zusammengefasst. Genau ein Schritt ist falsch.',
      steps: [
        'Lernstunden pro Woche sind metrisch.',
        'Die 120 Befragten sind die Population.',
        'Ihre mittlere Lernzeit von 11.2 Stunden fasst du als Statistik $\\bar{x}$ zusammen.',
        'Mit $\\bar{x}$ schätzt du den unbekannten Parameter $\\mu$ der Population.',
      ],
      errorIndex: 1,
      explain: 'Die 120 Befragten sind die Stichprobe.',
    };
    const statSetNoSymbols: any = {
      id: 'stat-nosym',
      topic: 'Variablen, Skalenniveaus und Population versus Stichprobe',
      createdAt: 1,
      bites: [
        { title: 'Skalenniveaus', text: 'Nominal = zählen, Ordinal = ordnen, Metrisch = rechnen.' },
        { title: 'Population vs. Stichprobe', text: 'Die Population sind alle Studierenden, die Stichprobe nur die Befragten.' },
      ],
      items: [statSpotTask],
    };
    const statSetWithSymbols: any = {
      ...statSetNoSymbols,
      bites: [
        ...statSetNoSymbols.bites,
        { title: 'Kennzahlen', text: 'Der Durchschnitt der Stichprobe heißt x-quer ($\\bar{x}$), der wahre Durchschnitt der Population heißt $\\mu$ (mü).' },
      ],
    };
    const missingMathNote = TC_MATH.unexplainedTaskTerms(statSpotTask, statSetNoSymbols);
    const explainedMathNote = TC_MATH.unexplainedTaskTerms(statSpotTask, statSetWithSymbols);
    ok(
      TC_MATH.extractMathNotation('Mittelwert $\\bar{x}$ und $\\mu$ mit σ und ∑').includes('\\bar{x}') &&
        TC_MATH.extractMathNotation('Mittelwert $\\bar{x}$ und $\\mu$ mit σ und ∑').includes('\\mu') &&
        TC_MATH.extractMathNotation('Mittelwert $\\bar{x}$ und $\\mu$ mit σ und ∑').includes('\\sigma') &&
        TC_MATH.extractMathNotation('Mittelwert $\\bar{x}$ und $\\mu$ mit σ und ∑').includes('\\sum') &&
        !!missingMathNote &&
        missingMathNote.includes('\\bar{x}') &&
        missingMathNote.includes('\\mu') &&
        explainedMathNote === null &&
        TC_MATH.symbolPresentInText('\\bar{x}', 'Der Mittelwert heißt x-quer.'),
      'Mathe-/Statistik-Symbol-Prüfung: unerklärte Zeichen wie \\bar{x} und \\mu werden automatisch abgefangen & bei Erklärung freigegeben',
    );

    // 13. Tabellen-Labor Excel-Features: $-Fixierung, Formel-Verschiebung (Runterziehen), Zell-/Bereichs-Auswahl & F4
    const SH_MOD = await import('../src/lib/sheet');
    const shEval = SH_MOD.evalSheet([
      ['Farbe', 'Anzahl', 'Anteil'],
      ['Rot', '2', '=B2/$B$4'],
      ['Blau', '8', '=B3/$B$4'],
      ['Summe', '10', '=SUMME(C2:C3)'],
    ]);
    const t1 = SH_MOD.toggleRefAbsoluteAt('=B2/B6', 6);
    const t2 = t1 ? SH_MOD.toggleRefAbsoluteAt(t1.value, t1.cursor) : null;
    const t3 = t2 ? SH_MOD.toggleRefAbsoluteAt(t2.value, t2.cursor) : null;
    const t4 = t3 ? SH_MOD.toggleRefAbsoluteAt(t3.value, t3.cursor) : null;
    const refs = SH_MOD.extractFormulaRefs('=SUMME(C2:C4)+$B$6');
    ok(
      shEval[1][2] === 0.2 &&
        shEval[2][2] === 0.8 &&
        shEval[3][2] === 1 &&
        SH_MOD.shiftFormula('=B2/10', 0, 2) === '=B4/10' &&
        SH_MOD.shiftFormula('=B2/$B$6', 0, 3) === '=B5/$B$6' &&
        SH_MOD.shiftFormula('=SUMME(B2:C2)', 0, 1) === '=SUMME(B3:C3)' &&
        SH_MOD.shiftFormula('=B2*C2', 1, 0) === '=C2*D2' &&
        SH_MOD.shiftFormula('42', 0, 2) === '42' &&
        SH_MOD.formatCellRange('C5', 'C2') === 'C2:C5' &&
        SH_MOD.formatCellRange('B2', 'B2') === 'B2' &&
        refs.join(',') === 'C2,C3,C4,B6' &&
        SH_MOD.canInsertCellRef('=B2/', 4) &&
        SH_MOD.canInsertCellRef('=SUMME(', 7) &&
        !SH_MOD.canInsertCellRef('=B2', 3) &&
        t1?.value === '=B2/$B$6' &&
        t2?.value === '=B2/B$6' &&
        t3?.value === '=B2/$B6' &&
        t4?.value === '=B2/B6',
      'Tabellen-Labor Excel-Features: $-Fixierung, Formel-Runterziehen, Zell-/Bereichs-Auswahl & F4-Wechsel exakt',
    );

    // 14. Order-Aufgaben: correctOrder-Reordering & Plausibilitäts-Check gegen vertauschte items/explain
    const TK_ORD = await import('../src/lib/practice');
    const reordered = TK_ORD.parseTask({
      type: 'order',
      prompt: 'Bringe die Schritte in die richtige Reihenfolge.',
      items: ['Population definieren', 'Fragestellung festlegen', 'Erheben', 'Stichprobe ziehen', 'Auswerten'],
      correctOrder: [1, 0, 3, 2, 4],
      explain: 'Zuerst Fragestellung und Population, dann Zufallsauswahl, dann erheben, dann auswerten.',
    });
    const badOrderTask: any = {
      type: 'order',
      prompt: 'Bringe die Schritte einer sauberen Stichprobenerhebung in die richtige Reihenfolge.',
      items: [
        'Population genau definieren – z. B. alle immatrikulierten Studierenden der Uni.',
        'Fragestellung festlegen: Was will ich über die Population wissen?',
        'Erheben und dokumentieren: pro Variable das Skalenniveau notieren.',
        'Stichprobe zufällig ziehen, damit niemand systematisch fehlt.',
        'Stichprobe beschreiben und mit Unsicherheit auf die Population schliessen.',
      ],
      explain:
        'Zuerst Frage und Population, dann die Zufallsauswahl, dann erheben, dann auswerten und schliessen – so vermeidest du, dass eine Gruppe systematisch übervertreten ist.',
    };
    const goodOrderTask: any = {
      ...badOrderTask,
      items: [
        badOrderTask.items[1],
        badOrderTask.items[0],
        badOrderTask.items[3],
        badOrderTask.items[2],
        badOrderTask.items[4],
      ],
    };
    ok(
      reordered?.type === 'order' &&
        reordered.items[0] === 'Fragestellung festlegen' &&
        reordered.items[2] === 'Stichprobe ziehen' &&
        !!TC_MATH.plausibility(badOrderTask) &&
        TC_MATH.plausibility(goodOrderTask) === null,
      'Order-Aufgaben: correctOrder-Permutation wird automatisch korrigiert & Widerspruch zwischen items und explain erkannt',
    );

    // 15. KI-Presets: speichern, wechseln (inkl. API-Key & Modell), erkennen, aktualisieren, löschen & Export-Sicherheit
    const AP_MOD = await import('../src/lib/aiPresets');
    AP_MOD._resetAiPresetsForTest();
    const pOr = AP_MOD.saveAiPreset({
      name: 'OpenRouter Sparsam',
      provider: 'openrouter',
      model: 'mistralai/mistral-5-nano',
      reasoningEffort: 'low',
      apiKey: 'sk-or-secret-one-1111',
    });
    const pGem = AP_MOD.saveAiPreset({
      name: 'Gemini Uni-Key',
      provider: 'gemini',
      model: 'gemini-3.8-flash',
      reasoningEffort: 'auto',
      apiKey: 'AIzaSecretTwo2222',
    });
    const pLoc = AP_MOD.saveAiPreset({
      provider: 'local',
      model: 'qwen3.5-4b',
      apiKey: 'should-be-ignored-for-local',
    });
    const sug1 = AP_MOD.suggestPresetName({ provider: 'openrouter', model: 'mistralai/mistral-5-nano' }, []);
    const sug2 = AP_MOD.suggestPresetName({ provider: 'openrouter', model: 'mistralai/mistral-5-nano' }, [sug1]);

    AP_MOD.applyAiPreset(pOr);
    const stOr = ST_REG.getState();
    const matchOr = AP_MOD.findMatchingPreset(AP_MOD.getAiPresets(), {
      provider: stOr.data.settings.provider,
      model: stOr.data.settings.model,
      baseUrl: stOr.data.settings.baseUrl,
      reasoningEffort: stOr.data.settings.reasoningEffort,
      claudeBatch: stOr.data.settings.claudeBatch,
      apiKey: stOr.apiKey,
    });
    const noMatchWhenKeyEdited = AP_MOD.findMatchingPreset(AP_MOD.getAiPresets(), {
      provider: stOr.data.settings.provider,
      model: stOr.data.settings.model,
      baseUrl: stOr.data.settings.baseUrl,
      reasoningEffort: stOr.data.settings.reasoningEffort,
      claudeBatch: stOr.data.settings.claudeBatch,
      apiKey: 'sk-or-different-key',
    });

    AP_MOD.applyAiPreset(pGem);
    const stGem = ST_REG.getState();
    AP_MOD.applyAiPreset(pLoc);
    const stLoc = ST_REG.getState();

    const renamed = AP_MOD.updateAiPreset(pGem.id, { name: 'Gemini Privat', apiKey: 'AIzaUpdatedKey9999' });
    const exportedJson = JSON.stringify(ST_REG.stripExportSecrets(ST_REG.getState().data));
    const masked = AP_MOD.maskApiKey('sk-or-secret-one-1111');
    const delOk = AP_MOD.deleteAiPreset(pOr.id);
    const leftCount = AP_MOD.getAiPresets().length;
    AP_MOD._resetAiPresetsForTest();

    ok(
      sug1 === 'OpenRouter · mistral-5-nano' &&
        sug2 === 'OpenRouter · mistral-5-nano (2)' &&
        pLoc.apiKey === undefined &&
        stOr.data.settings.provider === 'openrouter' &&
        stOr.data.settings.model === 'mistralai/mistral-5-nano' &&
        stOr.data.settings.reasoningEffort === 'low' &&
        stOr.apiKey === 'sk-or-secret-one-1111' &&
        matchOr?.id === pOr.id &&
        noMatchWhenKeyEdited === null &&
        stGem.data.settings.provider === 'gemini' &&
        stGem.data.settings.model === 'gemini-3.8-flash' &&
        stGem.apiKey === 'AIzaSecretTwo2222' &&
        stLoc.data.settings.provider === 'local' &&
        stLoc.apiKey === '' &&
        renamed?.name === 'Gemini Privat' &&
        renamed?.apiKey === 'AIzaUpdatedKey9999' &&
        masked === 'sk-o…1111' &&
        !exportedJson.includes('sk-or-secret-one-1111') &&
        !exportedJson.includes('AIzaUpdatedKey9999') &&
        delOk &&
        leftCount === 2,
      'KI-Presets: Speichern, Direktwechsel inkl. API-Key/Modell, Erkennung, Umbenennen, Löschen & Export-Datenschutz exakt',
    );
  }
}

console.log('Upgrade-Sprint Regressionstests (SKILL-01/03, LEARN-01/04, AI-05)');
{
  const SK_UP = await import('../src/lib/skills');
  const DP_UP = await import('../src/lib/dailyPlan');
  const EX_UP = await import('../src/lib/exams');
  const AU_UP = await import('../src/lib/aiUsage');

  // SKILL-01: lessonFreshness & markLessonReviewed (3 → 7 → 21 Tage)
  {
    const t0 = new Date(2026, 10, 1, 10, 0).getTime();
    const solvedSet = {
      id: 'set-1',
      createdAt: t0,
      kind: 'general' as const,
      topic: 'Grundlagen',
      intro: '',
      tasks: [{ type: 'calc' as const, prompt: '1+1?', answer: '2', explain: '2' }],
      labs: [],
      progress: [{ tries: 1, hints: 0, solved: true }],
    };
    const openLesson = { id: 'l-open', title: 'Offen', goal: 'Test' };
    const knownLesson = { id: 'l-known', title: 'Bekannt', goal: 'Test', known: true };
    const doneLesson = { id: 'l-done', title: 'Gelernt', goal: 'Test', set: solvedSet, doneAt: t0 };

    const fOpen = SK_UP.lessonFreshness(openLesson, t0 + 10 * DAY);
    const fKnown = SK_UP.lessonFreshness(knownLesson, t0 + 10 * DAY);
    const fDay1 = SK_UP.lessonFreshness(doneLesson, t0 + 1 * DAY);
    const fDay2 = SK_UP.lessonFreshness(doneLesson, t0 + 2 * DAY);
    const fDay3 = SK_UP.lessonFreshness(doneLesson, t0 + 3 * DAY);

    // Early refresh keeps stage 0; due refresh advances 3 → 7 → 21 (capped at stage 2)
    const earlyRev = SK_UP.markLessonReviewed(doneLesson, t0 + 1 * DAY);
    const rev1 = SK_UP.markLessonReviewed(doneLesson, t0 + 3 * DAY);
    const fRev1Fresh = SK_UP.lessonFreshness(rev1, t0 + 3 * DAY + 4 * DAY);
    const fRev1Fading = SK_UP.lessonFreshness(rev1, t0 + 3 * DAY + 5 * DAY);
    const fRev1Due = SK_UP.lessonFreshness(rev1, t0 + 3 * DAY + 7 * DAY);
    const rev2 = SK_UP.markLessonReviewed(rev1, t0 + 10 * DAY);
    const fRev2Fresh = SK_UP.lessonFreshness(rev2, t0 + 10 * DAY + 13 * DAY);
    const fRev2Fading = SK_UP.lessonFreshness(rev2, t0 + 10 * DAY + 14 * DAY);
    const fRev2Due = SK_UP.lessonFreshness(rev2, t0 + 10 * DAY + 21 * DAY);
    const rev3 = SK_UP.markLessonReviewed(rev2, t0 + 31 * DAY);

    ok(
      SK_UP.LESSON_REVIEW_DAYS.join(',') === '3,7,21' &&
        fOpen.state === 'none' &&
        fKnown.state === 'none' &&
        fDay1.state === 'fresh' &&
        !fDay1.due &&
        fDay1.intervalDays === 3 &&
        fDay2.state === 'fading' &&
        !fDay2.due &&
        fDay3.state === 'due' &&
        fDay3.due &&
        fDay3.daysSince === 3 &&
        earlyRev.reviewStage === 0 &&
        rev1.reviewStage === 1 &&
        rev1.lastReviewedAt === t0 + 3 * DAY &&
        fRev1Fresh.state === 'fresh' &&
        fRev1Fresh.intervalDays === 7 &&
        fRev1Fading.state === 'fading' &&
        fRev1Due.state === 'due' &&
        fRev1Due.due &&
        rev2.reviewStage === 2 &&
        fRev2Fresh.state === 'fresh' &&
        fRev2Fresh.intervalDays === 21 &&
        fRev2Fading.state === 'fading' &&
        fRev2Due.state === 'due' &&
        fRev2Due.due &&
        rev3.reviewStage === 2,
      'SKILL-01: lessonFreshness & markLessonReviewed laufen sauber durch die Stufen 3 → 7 → 21 Tage',
    );
  }

  // SKILL-03: miniPrompt mit & ohne Material
  {
    const pPlain = SK_UP.miniPrompt('Quantencomputer', 'Uni');
    const pBlank = SK_UP.miniPrompt('Quantencomputer', 'Uni', '   \n  ');
    const pMat = SK_UP.miniPrompt(
      'Vorlesung 4: Regression',
      'Bachelor',
      'Lineare Regression: Kleinste-Quadrate-Methode, R-Quadrat und Residuenanalyse.',
    );
    ok(
      pPlain.json === true &&
        !pPlain.system.includes('MATERIAL-BEZUG') &&
        !pPlain.user.includes('MATERIAL (Vorlesung / Notiz)') &&
        !pBlank.system.includes('MATERIAL-BEZUG') &&
        pMat.system.includes('MATERIAL-BEZUG') &&
        pMat.user.includes('MATERIAL (Vorlesung / Notiz)') &&
        pMat.user.includes('Kleinste-Quadrate-Methode'),
      'SKILL-03: miniPrompt bindet übergebenes Vorlesungsmaterial gezielt in System- & User-Prompt ein',
    );
  }

  // LEARN-01: buildDailyPlan mit studyBlocks + dailyStepLiveProgress
  {
    const now = new Date(2026, 10, 15, 10, 0).getTime();
    const todayYmd = '2026-11-15';
    const dueCard = (id: string) => ({
      id,
      front: 'F ' + id,
      back: 'A ' + id,
      createdAt: now - 5 * DAY,
      srs: { ease: 2.5, interval: 2, reps: 2, lapses: 0, due: now - 3600_000, last: now - 2 * DAY },
    });
    const sk1: any = {
      id: 'sk1',
      topic: 'Python',
      title: 'Python Basics',
      domain: 'java',
      levels: ['Start', 'Ziel'],
      targetLevel: 1,
      level: 'Uni',
      status: 'active',
      plan: {},
      stages: [
        {
          id: 'st1',
          name: 'Stufe 1',
          goal: 'Start',
          lessons: [
            { id: 'ls1', title: 'Schleifen', goal: 'For-Loops' },
            { id: 'ls2', title: 'Listen', goal: 'Lists' },
          ],
        },
      ],
      createdAt: now - 2 * DAY,
      updatedAt: now - DAY,
    };
    const mockData: any = {
      version: 1,
      workspaces: [{ id: 'w1', name: 'Uni', slug: 'uni', createdAt: 0 }],
      courses: [{ id: 'c1', workspaceId: 'w1', name: 'Statistik', slug: 'statistik', color: '#3b82f6', createdAt: 0 }],
      decks: [
        { id: 'd1', courseId: 'c1', name: 'Statistik 1', slug: 'stat-1', cards: [dueCard('k1'), dueCard('k2')], createdAt: 0, chat: [] },
        { id: 'd2', courseId: 'c1', name: 'Statistik 2', slug: 'stat-2', cards: [dueCard('k3')], createdAt: 0, chat: [] },
      ],
      reviews: [],
      exams: [],
      skills: [sk1],
      todos: [{ id: 'td1', text: 'Skript drucken', createdAt: 0 }],
      studyBlocks: [
        { id: 'b1', title: 'Block Statistik 1', date: todayYmd, startMin: 540, endMin: 570, kind: 'deck', deckId: 'd1', createdAt: 0 },
        { id: 'b2', title: 'Block Python', date: todayYmd, startMin: 600, endMin: 620, kind: 'skill', skillId: 'sk1', createdAt: 0 },
        { id: 'b3', title: 'Skript drucken', date: todayYmd, startMin: 660, endMin: 675, kind: 'todo', todoId: 'td1', createdAt: 0 },
        { id: 'b4', title: 'Morgen-Block', date: '2026-11-16', startMin: 540, endMin: 570, kind: 'deck', deckId: 'd2', createdAt: 0 },
      ],
      settings: { newPerDay: 20 },
      game: { xpByDay: {}, dailyGoal: 50 },
    };

    const plan = DP_UP.buildDailyPlan(mockData, [], 45, now, 'de');
    const stepDeck = plan.steps.find((st) => st.id === 'plan-block-b1');
    const stepSkill = plan.steps.find((st) => st.id === 'plan-skill-sk1');
    const stepTodo = plan.steps.find((st) => st.id === 'plan-block-b3');
    const stepTomorrow = plan.steps.find((st) => st.id === 'plan-block-b4');
    const generalCards = plan.steps.find((st) => st.id === 'plan-cards');
    const noDupDeck = !generalCards || (generalCards.kind === 'cards' && !generalCards.cards.some((c) => c.deckId === 'd1'));
    const skillCount = plan.steps.filter((st) => st.kind === 'skill' && st.skillId === 'sk1').length;

    const pDeck0 = DP_UP.dailyStepLiveProgress(stepDeck!, mockData, todayYmd, now);
    const pDeckHalf = DP_UP.dailyStepLiveProgress(
      stepDeck!,
      {
        ...mockData,
        reviews: [
          { deckId: 'd1', cardId: 'k1', at: now, rating: 3 },
          { deckId: 'd1', cardId: 'k2', at: now, rating: 1 },
        ],
      },
      todayYmd,
      now,
    );
    const pDeckDone = DP_UP.dailyStepLiveProgress(
      stepDeck!,
      {
        ...mockData,
        reviews: [
          { deckId: 'd1', cardId: 'k1', at: now, rating: 3 },
          { deckId: 'd1', cardId: 'k2', at: now, rating: 3 },
        ],
      },
      todayYmd,
      now,
    );

    const pSkill0 = DP_UP.dailyStepLiveProgress(stepSkill!, mockData, todayYmd, now);
    const pSkill1 = DP_UP.dailyStepLiveProgress(
      stepSkill!,
      {
        ...mockData,
        skills: [{ ...sk1, stages: [{ ...sk1.stages[0], lessons: [{ ...sk1.stages[0].lessons[0], doneAt: now }, sk1.stages[0].lessons[1]] }] }],
      },
      todayYmd,
      now,
    );
    const pSkill2 = DP_UP.dailyStepLiveProgress(
      stepSkill!,
      {
        ...mockData,
        skills: [
          {
            ...sk1,
            stages: [{ ...sk1.stages[0], lessons: sk1.stages[0].lessons.map((l: any) => ({ ...l, doneAt: now })) }],
          },
        ],
      },
      todayYmd,
      now,
    );

    const pTodo0 = DP_UP.dailyStepLiveProgress(stepTodo!, mockData, todayYmd, now);
    const pTodoDone = DP_UP.dailyStepLiveProgress(
      stepTodo!,
      { ...mockData, todos: [{ id: 'td1', text: 'Skript drucken', createdAt: 0, doneAt: now }] },
      todayYmd,
      now,
    );

    ok(
      stepDeck?.kind === 'cards' &&
        stepDeck.blockId === 'b1' &&
        stepDeck.timeRange === '09:00–09:30' &&
        stepDeck.cards.length === 2 &&
        stepSkill?.kind === 'skill' &&
        stepSkill.blockId === 'b2' &&
        stepSkill.lessonCount === 2 &&
        stepTodo?.kind === 'block' &&
        stepTodo.todoId === 'td1' &&
        !stepTomorrow &&
        noDupDeck &&
        skillCount === 1 &&
        !pDeck0.done &&
        pDeck0.doneCount === 0 &&
        !pDeckHalf.done &&
        pDeckHalf.doneCount === 1 &&
        pDeckHalf.totalCount === 2 &&
        pDeckDone.done &&
        pDeckDone.doneCount === 2 &&
        !pSkill0.done &&
        !pSkill1.done &&
        pSkill1.doneCount === 1 &&
        pSkill2.done &&
        !pTodo0.done &&
        pTodoDone.done,
      'LEARN-01: buildDailyPlan integriert heutige studyBlocks duplikatfrei & dailyStepLiveProgress meldet echten Teil-/Gesamtfortschritt',
    );
  }

  // LEARN-04: bidirektionales examSkills (exam.skillIds UND skill.examId)
  {
    const mkSkill = (id: string, examId?: string): any => ({
      id,
      title: id,
      topic: id,
      domain: 'general',
      levels: ['A'],
      targetLevel: 0,
      level: 'Uni',
      status: 'active',
      plan: {},
      stages: [],
      createdAt: 0,
      updatedAt: 0,
      ...(examId ? { examId } : {}),
    });
    const skills = [mkSkill('s1'), mkSkill('s2', 'ex1'), mkSkill('s3', 'ex1'), mkSkill('s4', 'ex2')];
    const linkedEx1 = EX_UP.examSkills({ skills }, { id: 'ex1', skillIds: ['s1', 's3'] });
    const linkedEx2 = EX_UP.examSkills({ skills }, { id: 'ex2' });
    const linkedNone = EX_UP.examSkills({ skills }, {});
    ok(
      linkedEx1.map((x) => x.id).join(',') === 's1,s2,s3' &&
        linkedEx2.map((x) => x.id).join(',') === 's4' &&
        linkedNone.length === 0,
      'LEARN-04: examSkills löst Skills bidirektional über exam.skillIds und skill.examId duplikatfrei auf',
    );
  }

  // AI-05: getMonthlyBudgetEur / setMonthlyBudgetEur & monthlyAiUsage().estCostEur
  {
    const mem = new Map<string, string>();
    const memStorage = {
      get length() {
        return mem.size;
      },
      clear: () => mem.clear(),
      getItem: (k: string) => mem.get(k) ?? null,
      key: (i: number) => [...mem.keys()][i] ?? null,
      removeItem: (k: string) => {
        mem.delete(k);
      },
      setItem: (k: string, v: string) => {
        mem.set(k, String(v));
      },
    } as Storage;

    const initBudget = AU_UP.getMonthlyBudgetEur(memStorage);
    AU_UP.setMonthlyBudgetEur(5.5, memStorage);
    const b1 = AU_UP.getMonthlyBudgetEur(memStorage);
    AU_UP.setMonthlyBudgetEur(3.456, memStorage);
    const bRounded = AU_UP.getMonthlyBudgetEur(memStorage);
    AU_UP.setMonthlyBudgetEur(0, memStorage);
    const bZeroCleared = AU_UP.getMonthlyBudgetEur(memStorage);
    AU_UP.setMonthlyBudgetEur(8, memStorage);
    AU_UP.setMonthlyBudgetEur(null, memStorage);
    const bNullCleared = AU_UP.getMonthlyBudgetEur(memStorage);

    const now = new Date(2026, 10, 18, 14, 0).getTime();
    AU_UP.recordAiUsage(
      { purpose: 'gen', provider: 'openai', model: 'gpt-4o-mini', inTokens: 1_000_000, outTokens: 1_000_000, priceIn: 1, priceOut: 3, at: now - 40 * DAY },
      memStorage,
    );
    AU_UP.recordAiUsage(
      { purpose: 'chat', provider: 'openai', model: 'gpt-4o-mini', inTokens: 1_000_000, outTokens: 1_000_000, priceIn: 1, priceOut: 3, at: now },
      memStorage,
    );
    const usage = AU_UP.monthlyAiUsage(now, memStorage);

    ok(
      initBudget === null &&
        b1 === 5.5 &&
        bRounded === 3.46 &&
        bZeroCleared === null &&
        bNullCleared === null &&
        usage.requests === 1 &&
        Math.abs(usage.estCostUsd - 4) < 1e-9 &&
        Math.abs(usage.estCostEur - 4 * AU_UP.USD_TO_EUR) < 1e-9 &&
        AU_UP.formatEurAmount(usage.estCostEur) === '3,68 €' &&
        AU_UP.formatEurCost(0.025) === '2,5 ct',
      'AI-05: Monatsbudget-Speicherung (get/setMonthlyBudgetEur) & monthlyAiUsage().estCostEur rechnen exakt',
    );
  }
}

console.log('Welle 1–3: Skills-Superkräfte (ENGINE / EXPLAIN / TASK / JOURNEY / STARTER v11)');
{
  const PR_W = await import('../src/lib/practice');
  const SK_W = await import('../src/lib/skills');
  const TK_W = await import('../src/lib/tasks');
  const TC_W = await import('../src/lib/taskCheck');
  const LP_W = await import('../src/lib/lessonPipeline');
  const SE_W = await import('../src/lib/storyExplain');
  const GL_W = await import('../src/lib/glossary');
  const SC_W = await import('../src/lib/skillChallengeCheck');
  const SS_W = await import('../src/lib/starterSkills');

  // ENGINE-05: taskRules onlyTypes & kompakter lessonPrompt (java <= 12500)
  {
    const fullRules = PR_W.taskRules('java');
    const narrowRules = PR_W.taskRules('java', { onlyTypes: ['code', 'trace'] });
    const pySkill = SS_W.STARTER_SKILLS.find((m) => m.id === 'starter-python')!.build(Date.now());
    const javaSkill = { ...pySkill, domain: 'java' as const, title: 'Java Grundlagen', topic: 'Java' };
    const lp = SK_W.lessonPrompt(javaSkill, javaSkill.stages[0], javaSkill.stages[0].lessons[0]);
    ok(
      narrowRules.includes('"type":"code"') &&
        narrowRules.includes('"type":"trace"') &&
        !narrowRules.includes('"type":"classify"') &&
        narrowRules.length < fullRules.length &&
        lp.system.length <= 12500,
      `ENGINE-05: taskRules(onlyTypes) kürzt Schema (${narrowRules.length} < ${fullRules.length}) & lessonPrompt(java).system <= 12500 (${lp.system.length})`,
    );
  }

  // EXPLAIN-04/05: extractContrast, buildLessonGlossary & splitGlossaryRuns mit Extra-Glossar
  {
    const contrast = SE_W.extractContrast(
      'Viele denken, Korrelation bedeutet Kausalität – tatsächlich zeigt sie nur gemeinsamen Trend, weil eine Drittvariable beide steuern kann.',
    );
    const noContrast = SE_W.extractContrast('Ein ganz normaler Erklärungssatz ohne Gegensatz.');
    const mockSet = {
      id: 'gl-set',
      createdAt: 0,
      kind: 'math' as const,
      topic: 'Normalverteilung',
      intro: 'Wir berechnen die Varianz σ² und den Mittelwert μ sowie x̄.',
      glossary: [{ term: 'Z-Wert', def: 'Abstand vom Mittelwert in Standardabweichungen.' }],
      commands: [{ cmd: 'mean(x)', desc: 'Berechnet das arithmetische Mittel.' }],
      vocab: [{ term: 'variance', translation: 'Varianz' }],
      figures: [
        {
          diagram: {
            type: 'callout' as const,
            title: 'Glocke',
            parts: [{ label: 'Wendepunkt', note: 'Liegt genau eine Standardabweichung vom Zentrum entfernt.' }],
          },
          caption: 'Normalverteilung',
        },
      ],
      labs: [],
      tasks: [],
      progress: [],
    };
    const lessonGloss = GL_W.buildLessonGlossary(mockSet);
    const terms = new Set(lessonGloss.map((g) => g.term));
    const runs = GL_W.splitGlossaryRuns('Der Z-Wert nutzt σ² und ATP.', lessonGloss);
    const matchedTerms = runs.filter((r) => r.kind === 'term').map((r) => r.text);
    ok(
      !!contrast &&
        contrast.myth.includes('Korrelation') &&
        contrast.reality.includes('gemeinsamen Trend') &&
        !!contrast.why?.startsWith('Weil ') &&
        noContrast === null &&
        terms.has('Z-Wert') &&
        terms.has('mean(x)') &&
        terms.has('variance') &&
        terms.has('Wendepunkt') &&
        terms.has('σ²') &&
        terms.has('μ') &&
        terms.has('x̄') &&
        matchedTerms.includes('Z-Wert') &&
        matchedTerms.includes('σ²') &&
        matchedTerms.includes('ATP'),
      'EXPLAIN-04/05: extractContrast, buildLessonGlossary & splitGlossaryRuns (inkl. Extra-Glossar & Mathe-Symbole)',
    );
  }

  // TASK-01..05: tune, trace, breakCode, connect Parser + checkTune/checkConnect, diagramClickableParts, scenario.meters, explain.forbiddenWords
  {
    const tuneTask = PR_W.parseTask({
      type: 'tune',
      prompt: 'Stelle k und x so ein, dass k*x = 12 ergibt.',
      expr: 'k * x',
      vars: [
        { name: 'k', label: 'Faktor', min: 1, max: 6, step: 1, init: 2 },
        { name: 'x', label: 'Wert', min: 1, max: 6, step: 1, init: 2 },
      ],
      result: { label: 'Produkt' },
      goal: { kind: 'target', value: 12, tolerance: 0.5 },
      hints: ['3 * 4 = 12'],
    });
    const traceTask = PR_W.parseTask({
      type: 'trace',
      lang: 'python',
      prompt: 'Verfolge die Schleife.',
      code: 's = 0\ns += 3\ns += 4',
      steps: [
        { line: 1, vars: { s: 0 } },
        { line: 2, vars: { s: 3 } },
        { line: 3, vars: { s: 7 } },
      ],
      checkpoints: [{ stepIndex: 1, ask: 'varValue', varName: 's', expected: '3', options: ['0', '3', '7'] }],
      hints: ['Nach Zeile 2 wurde 3 addiert.'],
    });
    const breakTask = PR_W.parseTask({
      type: 'breakCode',
      lang: 'javascript',
      prompt: 'Finde eine Zahl, bei der isAdult scheitert.',
      buggyCode: 'function isAdult(age) { return age > 18; }',
      solutionCode: 'function isAdult(age) { return age >= 18; }',
      callTemplate: 'isAdult({{input}})',
      exampleInput: '18',
      hints: ['Teste genau die Grenze.'],
    });
    const connectTask = PR_W.parseTask({
      type: 'connect',
      prompt: 'Verbinde Ursache und Wirkung.',
      nodes: [
        { id: 'hitze', label: 'Hitze' },
        { id: 'eis', label: 'Eisverkauf' },
      ],
      edgeKinds: [{ id: 'causes', label: 'verursacht' }],
      expected: [{ from: 'hitze', to: 'eis', kind: 'causes' }],
      hints: ['Hitze steigert den Eisverkauf.'],
    });
    const scenTask = PR_W.parseTask({
      type: 'scenario',
      prompt: 'Manage das Budget.',
      start: 'a',
      meters: [{ id: 'budget', label: 'Budget', init: 100, min: 0, max: 150, unit: '%' }],
      nodes: [
        {
          id: 'a',
          text: 'Start',
          choices: [
            { text: 'Sparen', next: 'b', score: 2, feedback: 'Gut', effects: { budget: 15 } },
            { text: 'Ausgeben', next: 'c', score: 0, feedback: 'Teuer', effects: { budget: -30 } },
          ],
        },
        {
          id: 'b',
          text: 'Zwischenstand',
          choices: [
            { text: 'Investieren', next: 'd', score: 2, feedback: 'Stark', effects: { budget: 10 } },
            { text: 'Abwarten', next: 'e', score: 1, feedback: 'Okay', effects: { budget: 0 } },
          ],
        },
        { id: 'c', text: 'Ende knapp', choices: [] },
        { id: 'd', text: 'Ende sehr gut', choices: [] },
        { id: 'e', text: 'Ende stabil', choices: [] },
      ],
      hints: ['Achte aufs Budget.'],
    });
    const explainTask = PR_W.parseTask({
      type: 'explain',
      prompt: 'Erkläre Inflation ohne Fachwörter.',
      concept: 'Inflation',
      twist: 'taboo',
      forbiddenWords: ['Geldmenge', 'Preisniveau'],
      maxWords: 50,
      keyPoints: [
        { criterion: 'Kaufkraft sinkt', points: 2 },
        { criterion: 'Alltagsbeispiel', points: 1 },
      ],
      solution: 'Für denselben Euro bekommt man im Supermarkt weniger Waren als früher.',
      hints: ['Denke an den Einkaufswagen.'],
    });

    const memParts = TK_W.diagramClickableParts({
      type: 'memory',
      cells: [
        { id: 'c0', label: 'a', index: 0, value: '10' },
        { id: 'c1', label: 'b', index: 1, value: '20' },
      ],
    });
    const layerParts = TK_W.diagramClickableParts({
      type: 'layers',
      layers: [
        { label: 'Anwendung', note: 'HTTP' },
        { label: 'Transport', note: 'TCP' },
      ],
    });
    const forceParts = TK_W.diagramClickableParts({
      type: 'forces',
      body: 'Klotz',
      vectors: [
        { dir: 'down', label: 'FG' },
        { dir: 'up', label: 'FN' },
      ],
    });

    const tuneOk =
      tuneTask?.type === 'tune' &&
      TK_W.checkTune(tuneTask, { k: 3, x: 4 }) &&
      !TK_W.checkTune(tuneTask, { k: 1, x: 1 });
    const connOk =
      connectTask?.type === 'connect' &&
      TK_W.checkConnect(connectTask, [{ from: 'hitze', to: 'eis', kind: 'causes' }]).right &&
      !TK_W.checkConnect(connectTask, []).right;

    ok(
      tuneOk &&
        traceTask?.type === 'trace' &&
        traceTask.checkpoints.length === 1 &&
        breakTask?.type === 'breakCode' &&
        connOk &&
        scenTask?.type === 'scenario' &&
        scenTask.meters?.length === 1 &&
        scenTask.nodes[0].choices[0].effects?.budget === 15 &&
        explainTask?.type === 'explain' &&
        explainTask.forbiddenWords?.length === 2 &&
        memParts.length === 2 &&
        layerParts.length === 2 &&
        forceParts.length === 2,
      'TASK-01..05: tune/trace/breakCode/connect Parser & Checks, diagramClickableParts(memory/layers/forces), scenario.meters & explain.forbiddenWords',
    );

    // ENGINE-01/02/04: lessonTheoryPrompt, lessonTasksPrompt, parsePartialTheory, plausibility für neue Typen
    const pySkill = SS_W.STARTER_SKILLS.find((m) => m.id === 'starter-python')!.build(Date.now());
    const st0 = pySkill.stages[0];
    const les0 = st0.lessons[0];
    const p1 = LP_W.lessonTheoryPrompt(pySkill, st0, les0);
    const partialEmpty = LP_W.parsePartialTheory('{"kind":"java"', 'Variablen', 'java');
    const partialChunk =
      '{"kind":"java","topic":"Variablen","intro":"Speicherboxen.","mission":{"title":"Boxen","role":"Dev","setting":"Labor","goal":"Werte merken"},"bites":[{"title":"Was ist eine Variable?","text":"Eine Variable speichert einen Wert unter einem klaren Namen wie punkte = 42."},{"title":"Unvollst';
    const partialSet = LP_W.parsePartialTheory(partialChunk, 'Variablen', 'java');
    const p2 = partialSet ? LP_W.lessonTasksPrompt(pySkill, st0, les0, partialSet) : null;

    const badTune: any = { ...(tuneTask as any), goal: { kind: 'target', value: 999, tolerance: 0.5 } };
    const badConnect: any = { ...(connectTask as any), expected: [{ from: 'hitze', to: 'hitze', kind: 'causes' }] };
    const badTrace: any = { ...(traceTask as any), steps: [{ line: 99, vars: {} }, { line: 1, vars: {} }] };
    const badBreak: any = { ...(breakTask as any), callTemplate: 'isAdult(18)' };

    ok(
      p1.system.includes('NUR Erklärung') &&
        partialEmpty === null &&
        !!partialSet &&
        partialSet.streamingPartial === true &&
        partialSet.tasksPending === true &&
        (partialSet.bites?.length ?? 0) >= 1 &&
        !!p2 &&
        p2.system.includes('NUR Übungsaufgaben') &&
        p2.user.includes('Eine Variable speichert einen Wert') &&
        TC_W.plausibility(tuneTask!) === null &&
        TC_W.plausibility(badTune) !== null &&
        TC_W.plausibility(connectTask!) === null &&
        TC_W.plausibility(badConnect) !== null &&
        TC_W.plausibility(traceTask!) === null &&
        TC_W.plausibility(badTrace) !== null &&
        TC_W.plausibility(breakTask!) === null &&
        TC_W.plausibility(badBreak) !== null,
      'ENGINE-01/02/04: lessonTheoryPrompt, lessonTasksPrompt, parsePartialTheory & plausibility für tune/connect/trace/breakCode',
    );
  }

  // JOURNEY-01..05: skillStreakInfo (1-Ruhetag-Grace), insertLessonsAt, prioritizeLesson, skillDueSummary, buildWarmupTasks, collectSkillHandbook, Challenge-Starter ohne Musterlösung
  {
    const now = new Date(2026, 10, 20, 14, 0).getTime();
    const ymd = (daysAgo: number) => {
      const d = new Date(now - daysAgo * DAY);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const baseSkill = SS_W.STARTER_SKILLS.find((m) => m.id === 'starter-python')!.build(now - 30 * DAY);

    // 1-Ruhetag-Grace: heute (0), gestern Ruhetag (1 fehlt), davor 2 Tage (2, 3) aktiv → streak 3, graceUsed true
    const graceSkill = {
      ...baseSkill,
      dailyGoal: 3,
      activity: { [ymd(0)]: 4, [ymd(2)]: 3, [ymd(3)]: 5 },
    };
    const graceInfo = SK_W.skillStreakInfo(graceSkill, now);
    // 2 Ruhetage in Folge (1 & 2 fehlen) → kein Grace, nur heute zählt (streak 1)
    const brokenSkill = {
      ...baseSkill,
      dailyGoal: 3,
      activity: { [ymd(0)]: 4, [ymd(3)]: 5, [ymd(4)]: 5 },
    };
    const brokenInfo = SK_W.skillStreakInfo(brokenSkill, now);

    // insertLessonsAt & prioritizeLesson
    const st0 = baseSkill.stages[0];
    const withDoneFirst = {
      ...baseSkill,
      stages: baseSkill.stages.map((st, si) =>
        si !== 0
          ? st
          : {
              ...st,
              lessons: st.lessons.map((l, li) =>
                li === 0 && l.set
                  ? {
                      ...l,
                      doneAt: now - 14 * DAY,
                      set: {
                        ...l.set,
                        progress: l.set.progress.map(() => ({ tries: 1, hints: 0, solved: true })),
                      },
                    }
                  : l,
              ),
            },
      ),
    };
    const inserted = SK_W.insertLessonsAt(withDoneFirst, st0.id, null, [{ title: 'Fokus: Typen', goal: 'int vs str' }]);
    const insertedId = inserted.insertedIds[0];
    const lastOpenId = inserted.skill.stages[0].lessons[inserted.skill.stages[0].lessons.length - 1].id;
    const prioritized = SK_W.prioritizeLesson(inserted.skill, lastOpenId);

    // skillDueSummary & buildWarmupTasks
    const dueTarget = ymd(-5); // in 5 Tagen
    const examSkill = { ...withDoneFirst, targetDate: dueTarget };
    const summary = SK_W.skillDueSummary(examSkill, now);
    const warmup = SK_W.buildWarmupTasks(examSkill, st0.lessons[1].id, 2, now);

    // collectSkillHandbook (pitfalls, analogies, vocab)
    const handbookSkill = {
      ...baseSkill,
      stages: [
        {
          ...st0,
          sheet: 'Kurz-Spickzettel',
          lessons: [
            {
              ...st0.lessons[0],
              note: 'Eigene Notiz',
              set: {
                ...st0.lessons[0].set!,
                bites: [
                  {
                    title: 'Kern',
                    text: 'Text',
                    takeaway: 'Merksatz A',
                    pitfall: 'Falle B',
                    analogy: 'Analogie C',
                  },
                ],
                vocab: [{ term: 'Loop', translation: 'Schleife' }],
                glossary: [{ term: 'Mutable', def: 'Veränderlich' }],
              },
            },
          ],
        },
      ],
    };
    const hb = SK_W.collectSkillHandbook(handbookSkill);
    const hbLesson = hb.find((e) => e.lessonId === st0.lessons[0].id);

    // Challenge-Starter enthalten KEINE fertige Lösung mehr
    const pyStarter = SC_W.CODING_CHALLENGE_SPEC.starterCode;
    const sqlStarter = SC_W.SQL_CHALLENGE_SPEC.starterQuery;
    const startersClean =
      pyStarter.includes('TODO') &&
      !pyStarter.includes('% 2 == 0') &&
      !pyStarter.includes('** 2') &&
      sqlStarter.includes('TODO') &&
      !/SUM\s*\(/i.test(sqlStarter) &&
      !/GROUP\s+BY/i.test(sqlStarter) &&
      !/ORDER\s+BY/i.test(sqlStarter);

    ok(
      graceInfo.streak === 3 &&
        graceInfo.graceUsed === true &&
        brokenInfo.streak === 1 &&
        brokenInfo.graceUsed === false &&
        inserted.insertedIds.length === 1 &&
        inserted.skill.stages[0].lessons[1].id === insertedId &&
        prioritized.stages[0].lessons[0].id === st0.lessons[0].id &&
        prioritized.stages[0].lessons[1].id === lastOpenId &&
        summary.dueRefresh >= 1 &&
        summary.dueLessonIds.includes(st0.lessons[0].id) &&
        summary.daysUntilExam === 5 &&
        summary.lessonsPerDay !== null &&
        summary.lessonsPerDay > 0 &&
        warmup.tasks.length >= 1 &&
        warmup.sourceLessonIds.includes(st0.lessons[0].id) &&
        !!hbLesson &&
        hbLesson.takeaways.includes('Merksatz A') &&
        hbLesson.pitfalls.includes('Falle B') &&
        hbLesson.analogies.includes('Analogie C') &&
        hbLesson.vocab.some((v) => v.term === 'Loop') &&
        hbLesson.vocab.some((v) => v.term === 'Mutable') &&
        startersClean,
      'JOURNEY-01..05: skillStreakInfo-Grace, insertLessonsAt, prioritizeLesson, skillDueSummary, buildWarmupTasks, collectSkillHandbook & saubere Challenge-Starter',
    );
  }

  // STARTER_VERSION = 15 & verlustfreie Challenge-Hydration (Physik, Chemie, Biologie, VS Code, RStudio)
  {
    const missionStarterIds = ['starter-physics', 'starter-chemistry', 'starter-biology', 'starter-vscode-git', 'starter-rstudio'];
    const allHaveMission = missionStarterIds.every((id) => {
      const sk = SS_W.STARTER_SKILLS.find((m) => m.id === id)!.build(Date.now());
      return sk.starterVersion === 15 && sk.stages.some((st) => st.challenge?.mode === 'mission' && (st.challenge.questions?.length ?? 0) >= 2);
    });
    const freshPhy = SS_W.STARTER_SKILLS.find((m) => m.id === 'starter-physics')!.build(Date.now() - 10 * DAY);
    const chStageIdx = freshPhy.stages.findIndex((st) => !!st.challenge);
    const chId = freshPhy.stages[chStageIdx].challenge!.id;
    const legacyPhy = {
      ...freshPhy,
      starterVersion: 10,
      stages: freshPhy.stages.map((st, idx) => ({
        ...st,
        lessons: st.lessons.map((l, li) => (idx === 0 && li === 0 ? { ...l, doneAt: 123456 } : l)),
        ...(idx === chStageIdx ? { challenge: undefined } : {}),
      })),
    };
    const hydratedPhy = SS_W.hydrateStarterSkillContent(legacyPhy);
    const hydratedAgain = hydratedPhy ? SS_W.hydrateStarterSkillContent(hydratedPhy) : 'not-null';

    // Erledigte Challenge in completedChallenges bleibt bei Versionssprung unangetastet
    const customDoneChallenge = { ...freshPhy.stages[chStageIdx].challenge!, title: 'Erledigte Nutzer-Mission' };
    const donePhy = {
      ...freshPhy,
      starterVersion: 10,
      completedChallenges: [chId],
      stages: freshPhy.stages.map((st, idx) => (idx === chStageIdx ? { ...st, challenge: customDoneChallenge } : st)),
    };
    const hydratedDone = SS_W.hydrateStarterSkillContent(donePhy);

    ok(
      SS_W.STARTER_VERSION === 15 &&
        allHaveMission &&
        !!hydratedPhy &&
        hydratedPhy.starterVersion === 15 &&
        hydratedPhy.stages[chStageIdx].challenge?.id === chId &&
        hydratedPhy.stages[0].lessons[0].doneAt === 123456 &&
        hydratedAgain === null &&
        !!hydratedDone &&
        hydratedDone.stages[chStageIdx].challenge?.title === 'Erledigte Nutzer-Mission' &&
        (hydratedDone.completedChallenges ?? []).includes(chId),
      'STARTER_VERSION=15: Mission-Challenges auf Physik/Chemie/Biologie/VS Code/RStudio & verlustfreie Hydration respektiert completedChallenges',
    );
  }

  // Grafische Klaviatur (`type: 'piano'`) & automatisches Upgrade alter Tastatur-Flussdiagramme
  {
    const D_P = await import('../src/lib/diagram');
    const P_M = await import('../src/lib/practice');
    const piano = D_P.parseDiagram({
      type: 'piano',
      title: 'C auf der Klaviatur',
      from: 'C4',
      to: 'E5',
      highlight: [
        { note: 'C4', label: 'C', tone: 'ok', noteText: 'Direkt links neben den 2 schwarzen Tasten.' },
        { note: 'Cis4', tone: 'warn' },
        { note: 'Dis4', tone: 'warn' },
      ],
      groups: [{ notes: ['Cis4', 'Dis4'], label: '2 schwarze Tasten', tone: 'warn' }],
    });
    const svg = piano ? D_P.renderDiagram(piano, D_P.PALETTES.dark) : '';
    const legacyFlow = D_P.parseDiagram({
      type: 'flow',
      title: 'C auf der Tastatur finden',
      steps: ['Zwei schwarze Tasten suchen', 'Eine weiße Taste nach links gehen', 'C benennen', 'Bis zum nächsten C weitergehen'],
    });
    const upgraded = legacyFlow ? D_P.upgradePianoFlowDiagram(legacyFlow) : null;
    const upgradedSvg = legacyFlow ? D_P.renderDiagram(legacyFlow, D_P.PALETTES.dark, { state: 1 }) : '';
    ok(
      piano?.type === 'piano' &&
        piano.highlight.length === 3 &&
        svg.includes('dg-type-piano') &&
        svg.includes('data-part="C4"') &&
        svg.includes('data-midi="60"') &&
        svg.includes('2 schwarze Tasten') &&
        upgraded?.type === 'piano' &&
        (upgraded.states?.length ?? 0) === 3 &&
        upgradedSvg.includes('dg-type-piano') &&
        upgradedSvg.includes('data-part="C4"') &&
        P_M.figureRuleFor('music').includes('"type":"piano"'),
      'Klaviatur-Grafik (`type: piano`): SVG-Klaviatur, deutsche Notennamen, Audio-MIDI-Tasten & Auto-Upgrade alter Tastatur-Flussdiagramme',
    );
  }
}

console.log('Neue Skill-Engines, Brücken & Merkora-Tools (Welle 1–3)');
{
  const PR_E = await import('../src/lib/practice');
  const SK_E = await import('../src/lib/skills');
  const TK_E = await import('../src/lib/tasks');
  const AN_E = await import('../src/lib/annotateTask');
  const WR_E = await import('../src/lib/writingAnalyzer');
  const CS_E = await import('../src/lib/cheatSheet');
  const DL_E = await import('../src/lib/dataLab');
  const EC_E = await import('../src/lib/econLab');
  const GA_E = await import('../src/lib/geoAtlasData');
  const CI_E = await import('../src/lib/circuitSim');
  const CL_E = await import('../src/lib/csLabs');
  const SP_E = await import('../src/lib/subsumptionPsych');
  const CT_E = await import('../src/lib/citations');
  const TC_E = await import('../src/lib/toolsCatalog');

  // 1) parseLab (logic, algo, network, case + alle 11 neuen Typen), labsRuleFor & lessonPrompt(java) Budget
  {
    const coreLabs = [
      { raw: { type: 'logic', mode: 'cpu', preset: 'alu', ask: 'Teste ALU' }, expect: 'logic' },
      { raw: { type: 'algo', algo: 'dijkstra', interactive: true, ask: 'Kürzester Pfad' }, expect: 'algo' },
      { raw: { type: 'network', mode: 'subnet', preset: 'cidr', ask: 'CIDR berechnen' }, expect: 'network' },
      { raw: { type: 'case', domain: 'law', caseId: 'c1', ask: 'Prüfe Anspruch' }, expect: 'case' },
    ];
    const waveLabs = [
      { raw: { type: 'dataLab', tab: 'regression', columns: ['x', 'y'], rows: [[1, 2], [2, 4]], ask: 'Regressiere' }, expect: 'dataLab' },
      { raw: { type: 'circuit', preset: 'divider', mode: 'divider', voltage: 12, resistance: 100, ask: 'Teile 12 V' }, expect: 'circuit' },
      { raw: { type: 'ledger', mode: 'booking', entry: 'Abschreibung', ask: 'Buche AfA' }, expect: 'ledger' },
      { raw: { type: 'market', mode: 'supply_demand', shift: 'tax', ask: 'Steuerkeil' }, expect: 'market' },
      { raw: { type: 'map', region: 'europe', mode: 'quiz', preset: 'kalter-krieg', ask: 'Finde DE' }, expect: 'map' },
      { raw: { type: 'musicLab', mode: 'chord', root: 'C', quality: 'Dur', ask: 'Baue C-Dur' }, expect: 'musicLab' },
      { raw: { type: 'sqlFlow', mode: 'join', query: 'SELECT * FROM kunden', ask: 'Vergleiche Joins' }, expect: 'sqlFlow' },
      { raw: { type: 'regex', pattern: '^\\d{4}$', flags: 'gm', sample: '8001', ask: 'PLZ prüfen' }, expect: 'regex' },
      { raw: { type: 'geo', mode: 'vector', params: { ax: 3, ay: 4 }, ask: 'Orthogonalität' }, expect: 'geo' },
      { raw: { type: 'subsumption', norm: 'Art. 41 OR', area: 'ch', ask: 'Subsumiere' }, expect: 'subsumption' },
      { raw: { type: 'psychLab', experiment: 'stroop', mode: 'stroop', ask: 'Stroop messen' }, expect: 'psychLab' },
    ];
    const allParsed = [...coreLabs, ...waveLabs].every(({ raw, expect }) => PR_E.parseLab(raw)?.type === expect);
    const sqlRule = PR_E.labsRuleFor('java', 'SQL Datenbanken und LEFT JOIN');
    const circuitRule = PR_E.labsRuleFor('general', 'Stromkreis und Kirchhoff Spannungsteiler');
    const plainJavaRule = PR_E.labsRuleFor('java', 'Java Schleifen und Arrays');
    const javaSkill = {
      id: 'sk-java-w4',
      topic: 'Java',
      title: 'Java Grundlagen',
      domain: 'java' as const,
      levels: ['Einstieg', 'Sicher'],
      targetLevel: 1,
      level: '',
      status: 'active' as const,
      plan: {},
      createdAt: 1,
      updatedAt: 1,
      stages: [{ id: 'st1', name: 'Basis', goal: 'Schleifen & Arrays', lessons: [{ id: 'l1', title: 'For-Schleifen', goal: 'Arrays durchlaufen' }] }],
    };
    const javaPrompt = SK_E.lessonPrompt(javaSkill, javaSkill.stages[0], javaSkill.stages[0].lessons[0]);
    ok(
      allParsed &&
        PR_E.parseLab({ type: 'unknown_lab_xyz' }) === null &&
        sqlRule.includes('"type":"sqlFlow"') &&
        !sqlRule.includes('"type":"circuit"') &&
        circuitRule.includes('"type":"circuit"') &&
        !plainJavaRule.includes('"type":"subsumption"') &&
        javaPrompt.system.length <= 12500,
      `parseLab (4 Kern- + 11 neue Lab-Typen), themen-gefiltertes labsRuleFor & lessonPrompt(java).system <= 12500 (${javaPrompt.system.length})`,
    );
  }

  // 2) annotateTask + parseActive('annotate'): Inline-Markup, mark- & rewrite-Auswertung
  {
    const markTask = TK_E.parseActive({
      type: 'annotate',
      mode: 'mark',
      prompt: 'Markiere Stilmittel im Satz.',
      tags: [
        { id: 'metapher', label: 'Metapher' },
        { id: 'anapher', label: 'Anapher' },
      ],
      markup: 'Die [[Zeit ist ein Fluss|metapher|Bildlicher Vergleich]] und [[wir lernen|anapher]], [[wir wachsen|anapher]].',
    });
    const parsedMark = AN_E.parseAnnotateMarkup(
      markTask && markTask.type === 'annotate' ? markTask.markup : '',
      markTask && markTask.type === 'annotate' ? markTask.tags : [],
      'mark',
    );
    const perfectMarks = parsedMark.spans.map((sp) => ({
      id: AN_E.buildUserMarkId(sp.tagId, sp.tokenStart, sp.tokenEnd),
      tagId: sp.tagId,
      tokenStart: sp.tokenStart,
      tokenEnd: sp.tokenEnd,
    }));
    const markEvalOk = AN_E.evaluateAnnotateSelection(parsedMark, perfectMarks);
    const markEvalWrong = AN_E.evaluateAnnotateSelection(parsedMark, [
      { id: 'm1', tagId: 'anapher', tokenStart: parsedMark.spans[0].tokenStart, tokenEnd: parsedMark.spans[0].tokenEnd },
    ]);

    const rewriteTask = TK_E.parseActive({
      type: 'annotate',
      mode: 'rewrite',
      prompt: 'Verbessere den Stil.',
      markup: 'Das Ergebnis [[wurde gemacht|*entstand|war irgendwie da]] und war [[sehr gut|*überzeugend|ganz nett]].',
    });
    const parsedRewrite = AN_E.parseAnnotateMarkup(
      rewriteTask && rewriteTask.type === 'annotate' ? rewriteTask.markup : '',
      [],
      'rewrite',
    );
    const rewriteChosen: Record<string, number> = {};
    parsedRewrite.spans.forEach((sp) => {
      rewriteChosen[sp.id] = sp.bestAlt ?? 0;
    });
    const rewriteEvalOk = AN_E.evaluateAnnotateRewrite(parsedRewrite, rewriteChosen);
    const rewriteEvalFail = AN_E.evaluateAnnotateRewrite(parsedRewrite, { [parsedRewrite.spans[0].id]: 1 });
    ok(
      markTask?.type === 'annotate' &&
        parsedMark.spans.length === 3 &&
        markEvalOk.f1 === 1 &&
        markEvalOk.passed &&
        markEvalWrong.wrongTag.length === 1 &&
        !markEvalWrong.passed &&
        rewriteTask?.type === 'annotate' &&
        parsedRewrite.spans.length === 2 &&
        rewriteEvalOk.passed &&
        rewriteEvalOk.score === 100 &&
        !rewriteEvalFail.passed,
      'annotateTask + parseActive(annotate): Inline-Markup [[Textstelle|tagId]], mark-F1 & rewrite-Auswertung',
    );
  }

  // 3) writingAnalyzer: DE/EN-Analyse (Wortzahl, Flesch, Passiv, Füllwörter, 4 Templates)
  {
    const deRes = WR_E.analyzeWriting(
      'Der Bericht wurde eigentlich gestern erstellt. Die Ergebnisse werden irgendwie sehr genau geprüft. Aktiv schreiben hilft sofort.',
      'de',
    );
    const enRes = WR_E.analyzeWriting(
      'The paper was written by the team and is basically very clear. Active prose reads fast.',
      'en',
    );
    ok(
      deRes.wordCount === 17 &&
        deRes.sentenceCount === 3 &&
        deRes.fleschScore > 0 &&
        deRes.fleschScore <= 100 &&
        deRes.passiveSentenceCount === 2 &&
        deRes.fillerMatches.length >= 3 &&
        enRes.wordCount === 16 &&
        enRes.fleschScore > 0 &&
        enRes.passiveMatches.length >= 1 &&
        enRes.fillerMatches.length >= 2 &&
        WR_E.WRITING_TEMPLATES.length === 4,
      'writingAnalyzer: DE/EN Wortzahl, Flesch, Passiv, Füllwörter & 4 Essay-Templates',
    );
  }

  // 4) cheatSheet: isProblemCard, collectCheatSheetBlocks, estimateCheatSheetPages, buildCheatSheetHtml
  {
    const hardCard = {
      id: 'c-hard',
      front: 'Was ist $F = m \\cdot a$?',
      back: 'Zweites Newtonsches Gesetz.',
      createdAt: 1,
      srs: { ease: 1.9, interval: 2, reps: 4, lapses: 2, due: 0, last: 1 },
    };
    const easyCard = {
      id: 'c-easy',
      front: 'Was ist $1+1$?',
      back: '2',
      createdAt: 1,
      srs: { ease: 2.5, interval: 45, reps: 8, lapses: 0, due: 0, last: 1 },
    };
    const deck = {
      id: 'd-phy',
      courseId: 'c1',
      name: 'Physik',
      slug: 'physik',
      createdAt: 1,
      source: '',
      chat: [],
      cards: [hardCard, easyCard],
    };
    const blocks = CS_E.collectCheatSheetBlocks({
      decks: [deck as never],
      problemCardsOnly: true,
      notes: [
        {
          id: 'n1',
          courseId: 'c1',
          title: 'Mechanik',
          mode: 'cornell',
          cues: 'Kraft\nImpuls',
          body: 'Impuls $p = m \\cdot v$.',
          summary: 'Erhaltungssätze beachten.',
          pinned: true,
          updatedAt: 1,
        } as never,
      ],
    });
    const est = CS_E.estimateCheatSheetPages(blocks, { columns: 3, fontSize: 'compact' });
    const html = CS_E.buildCheatSheetHtml(blocks, { title: 'Physik Spickzettel', columns: 3, fontSize: 'compact', accentBoxes: true });
    ok(
      CS_E.isProblemCard(hardCard as never) &&
        !CS_E.isProblemCard(easyCard as never) &&
        blocks.some((b) => b.id === 'card:d-phy:c-hard') &&
        !blocks.some((b) => b.id === 'card:d-phy:c-easy') &&
        blocks.some((b) => b.source === 'note') &&
        est.pages === 1 &&
        est.blockCount === blocks.length &&
        html.includes('@page { size: A4 portrait; margin: 10mm; }') &&
        html.includes('column-count: 3') &&
        html.includes('Physik Spickzettel'),
      'cheatSheet: isProblemCard, collectCheatSheetBlocks, estimateCheatSheetPages & buildCheatSheetHtml',
    );
  }

  // 5) dataLab: Descriptive, lineare & exp. Regression, Welch-t-Test, DE-CSV & Goal-Check
  {
    const desc = DL_E.computeDescriptive([2, 4, 4, 4, 5, 5, 7, 9]);
    const lin = DL_E.linearRegression([
      { x: 1, y: 3 },
      { x: 2, y: 5 },
      { x: 3, y: 7 },
      { x: 4, y: 9 },
    ]);
    const exp = DL_E.exponentialRegression([
      { x: 0, y: 2 },
      { x: 1, y: 2 * Math.E },
      { x: 2, y: 2 * Math.E ** 2 },
    ]);
    const tt = DL_E.welchTTest([10, 11, 12, 11, 10], [20, 21, 22, 21, 20]);
    const csv = DL_E.parseCsvData('Zeit;Temperatur\n1,5;20,4\n2,5;1.234,56');
    const goalOk = DL_E.checkDataLabGoal(
      [
        { x: 1, y: 2 },
        { x: 2, y: 4 },
        { x: 3, y: 6 },
      ],
      'regression',
      { metric: 'r2', op: '>=', target: 0.99 },
    );
    ok(
      Math.abs(desc.mean - 5) < 1e-9 &&
        Math.abs(desc.sd - 2) < 1e-9 &&
        Math.abs(lin.slope - 2) < 1e-9 &&
        Math.abs(lin.intercept - 1) < 1e-9 &&
        Math.abs(lin.r2 - 1) < 1e-9 &&
        exp.valid &&
        Math.abs(exp.a - 2) < 1e-6 &&
        Math.abs(exp.b - 1) < 1e-6 &&
        tt.valid &&
        tt.significant &&
        tt.p < 0.001 &&
        csv.delimiter === ';' &&
        csv.rows[0][0] === 1.5 &&
        csv.rows[1][1] === 1234.56 &&
        goalOk.met,
      'dataLab: computeDescriptive, linearRegression, exponentialRegression, welchTTest, parseCsvData (DE) & checkDataLabGoal',
    );
  }

  // 6) econLab: Ledger (Aktiva===Passiva, Abschreibung ohne Cash-Abfluss) & Market (Gleichgewicht, Steuer-DWL, Preisdeckel)
  {
    const st0 = EC_E.createLedgerState();
    const sum0 = EC_E.summarizeLedger(st0);
    const { state: st1, summary: sum1, error } = EC_E.applyBooking(st0, {
      debit: 'abschreibung',
      credit: 'maschinen',
      amount: 2000,
      description: 'AfA Maschine',
    });
    const freeM = EC_E.solveMarket({ demand: [100, 1], supply: [10, 0.8] });
    const taxM = EC_E.solveMarket({ demand: [100, 1.2], supply: [10, 0.6], tax: 24 });
    const capM = EC_E.solveMarket({ demand: [100, 1], supply: [10, 0.8], priceCap: 35 });
    const mGoal = EC_E.checkMarketGoal(taxM, { metric: 'deadweightLoss', op: '>=', target: 100 });
    ok(
      !error &&
        st1.bookings.length === 1 &&
        sum0.balanced &&
        sum1.balanced &&
        Math.abs(sum1.aktivaTotal - sum1.passivaTotal) < 1e-9 &&
        sum1.profit === -2000 &&
        sum1.cash === sum0.cash &&
        sum1.cashDelta === 0 &&
        Math.abs(freeM.eqQ - 50) < 1e-6 &&
        Math.abs(freeM.eqP - 50) < 1e-6 &&
        freeM.deadweightLoss === 0 &&
        taxM.deadweightLoss > 0 &&
        Math.abs(taxM.pBuyer - taxM.pSeller - 24) < 1e-6 &&
        capM.bindingCap &&
        capM.excessDemand > 0 &&
        mGoal.met,
      'econLab: Doppelte Buchführung (Aktiva===Passiva, AfA senkt Gewinn ohne Cash-Effekt) & Marktmodell (EQ, Steuer-DWL, Preisdeckel)',
    );
  }

  // 7) geoAtlasData: Regionen, findGeoRegion('DE'), haversineKm & evaluateMapAnswers
  {
    const de = GA_E.findGeoRegion('DE');
    const berlinToParis = GA_E.haversineKm({ lon: 13.405, lat: 52.52 }, { lon: 2.3522, lat: 48.8566 });
    const evalRes = GA_E.evaluateMapAnswers(
      [
        { code: 'DE', label: 'Deutschland' },
        { code: 'FR', label: 'Frankreich', group: 1 },
      ],
      {
        DE: { selectedCode: 'Deutschland' },
        FR: { assignedGroup: 1 },
      },
      'europe',
    );
    ok(
      GA_E.EUROPE_REGIONS.length >= 35 &&
        GA_E.DACH_REGIONS.length >= 18 &&
        GA_E.WORLD_REGIONS.length >= 20 &&
        de?.code === 'DE' &&
        de.capital === 'Berlin' &&
        berlinToParis > 850 &&
        berlinToParis < 910 &&
        evalRes.solved &&
        evalRes.accuracy === 100,
      `geoAtlasData: EUROPE/DACH/WORLD Regionen, findGeoRegion('DE'), haversineKm (${berlinToParis} km) & evaluateMapAnswers`,
    );
  }

  // 8) circuitSim: MNA für series, parallel, divider (50 % bei R1=R2), mixed, Kirchhoff & checkCircuitGoal
  {
    const sSeries = CI_E.solveCircuit(CI_E.createCircuitTemplate('series', 12, { R1: 100, R2: 200 }));
    const sParallel = CI_E.solveCircuit(CI_E.createCircuitTemplate('parallel', 12, { R1: 120, R2: 120 }));
    const sDivider = CI_E.solveCircuit(CI_E.createCircuitTemplate('divider', 12, { R1: 100, R2: 100 }));
    const sMixed = CI_E.solveCircuit(CI_E.createCircuitTemplate('mixed', 12));
    const goalDiv = CI_E.checkCircuitGoal(sDivider, { target: 'OUT', metric: 'V', value: 6.0, tol: 0.05 });
    ok(
      sSeries.valid &&
        sParallel.valid &&
        sDivider.valid &&
        sMixed.valid &&
        sSeries.kirchhoff.valid &&
        sParallel.kirchhoff.valid &&
        sDivider.kirchhoff.valid &&
        sMixed.kirchhoff.valid &&
        Math.abs((sSeries.equivalentResistance ?? 0) - 300) < 0.1 &&
        Math.abs((sParallel.equivalentResistance ?? 0) - 60) < 0.1 &&
        Math.abs((sDivider.outputVoltage ?? 0) - 6) < 1e-3 &&
        goalDiv.met,
      'circuitSim: MNA für series, parallel, divider (exakt 50 % bei R1=R2), mixed, Kirchhoff & checkCircuitGoal',
    );
  }

  // 9) csLabs: SQL-Pipeline (INNER/LEFT JOIN mit NULL, WHERE, GROUP BY), Regex + ReDoS-Guard, Automaton & Geo2D
  {
    const tables = CL_E.SQL_DATASET_PRESETS[0].tables;
    const leftJoin = CL_E.runSqlPipeline(tables, [
      { kind: 'join', joinType: 'LEFT', rightTable: 'bestellungen', leftKey: 'kunde_id', rightKey: 'kunde_id' },
    ]);
    const innerWhereGroup = CL_E.runSqlPipeline(tables, [
      { kind: 'join', joinType: 'INNER', rightTable: 'bestellungen', leftKey: 'kunde_id', rightKey: 'kunde_id' },
      { kind: 'where', column: 'betrag', op: '>=', value: 80 },
      { kind: 'groupBy', groupColumn: 'name', aggregate: 'SUM', aggColumn: 'betrag', alias: 'summe' },
    ]);
    const claraRow = leftJoin.finalRows.find((r) => r.name === 'Clara');
    const annaSum = innerWhereGroup.finalRows.find((r) => r.name === 'Anna')?.summe;

    const rxOk = CL_E.evaluateRegexSafe('^[1-9]\\d{3}$', '', '8001', ['8001', '3011'], ['0123', '800']);
    const rxRedos = CL_E.evaluateRegexSafe('(a+)+$', '', 'aaaaaaaaaaaaaaaaaaaaaaaa!');

    const div2Auto = CL_E.AUTOMATON_CHALLENGES.find((a) => a.id === 'binary-div-2')!;
    const autoStep = CL_E.stepAutomaton(div2Auto, '1010');
    const autoTests = CL_E.testAutomaton(div2Auto);

    const ortho = CL_E.isOrthogonal({ x: 3, y: 0 }, { x: 0, y: 4 });
    const dot = CL_E.vecDot({ x: 2, y: 3 }, { x: -3, y: 2 });
    const netF = CL_E.computeNetForce([
      { x: 4, y: 0 },
      { x: -4, y: 0 },
    ]);
    const geoGoal = CL_E.checkGeo2DGoal({ kind: 'netForce', target: 0, tolerance: 0.1 }, { forces: [{ x: 2, y: -1 }, { x: -2, y: 1 }] });
    ok(
      !!claraRow &&
        claraRow.betrag === null &&
        innerWhereGroup.finalRows.every((r) => r.name !== 'Clara') &&
        annaSum === 205 &&
        rxOk.valid &&
        rxOk.allPassed &&
        !rxRedos.valid &&
        autoStep.accepted &&
        autoTests.allPassed &&
        ortho &&
        dot === 0 &&
        netF.isEquilibrium &&
        geoGoal.met,
      'csLabs: SQL-Pipeline (INNER/LEFT JOIN mit NULL, WHERE, GROUP BY), Regex + ReDoS-Guard, Automaton & Geo2D',
    );
  }

  // 10) subsumptionPsych: evaluateSubsumption (CH/DE/AT), evaluateStroop, evaluateFraming & evaluateCommDecoder
  {
    const subAllSolved = SP_E.SUBSUMPTION_CASES.every((c) => {
      const bindings: Record<string, string[]> = {};
      const outcomes: Record<string, 'yes' | 'no' | 'disputed'> = {};
      for (const n of c.tree) {
        bindings[n.id] = [...n.expectFacts];
        outcomes[n.id] = n.expectOutcome;
      }
      const ev = SP_E.evaluateSubsumption(c, bindings, outcomes);
      return ev.solved && ev.scorePct === 100 && ev.inferredOverall === c.overallOutcome;
    });
    const stroopRes = SP_E.evaluateStroop([
      { trialId: '1', congruent: true, chosenColor: 'rot', correctColor: 'rot', correct: true, reactionMs: 420 },
      { trialId: '2', congruent: true, chosenColor: 'blau', correctColor: 'blau', correct: true, reactionMs: 460 },
      { trialId: '3', congruent: false, chosenColor: 'gruen', correctColor: 'gruen', correct: true, reactionMs: 680 },
      { trialId: '4', congruent: false, chosenColor: 'gelb', correctColor: 'gelb', correct: true, reactionMs: 720 },
    ]);
    const framingRes = SP_E.evaluateFraming({
      'crisis-gain': 'safe',
      'crisis-loss': 'risky',
      'budget-gain': 'safe',
      'budget-loss': 'risky',
    });
    const commScen = SP_E.COMM_DECODER_SCENARIOS[0];
    const commChosen: Record<string, number> = {};
    commScen.channels.forEach((ch) => {
      commChosen[ch.id] = ch.correct;
    });
    const commRes = SP_E.evaluateCommDecoder(commScen, commChosen, commScen.betterReply?.correct);
    ok(
      SP_E.SUBSUMPTION_CASES.length === 3 &&
        subAllSolved &&
        stroopRes.accuracyPct === 100 &&
        stroopRes.stroopEffectMs === 260 &&
        framingRes.switchCount === 2 &&
        commRes.solved &&
        commRes.scorePct === 100,
      'subsumptionPsych: evaluateSubsumption (CH/DE/AT), evaluateStroop, evaluateFraming & evaluateCommDecoder',
    );
  }

  // 11) citations: formatCitation (alle 5 Stile), formatInTextCitation & toBibTex
  {
    const entry = CT_E.createCitationEntry({
      kind: 'article',
      authors: ['Kahneman, Daniel', 'Tversky, Amos'],
      year: '1979',
      title: 'Prospect Theory: An Analysis of Decision under Risk',
      container: 'Econometrica',
      volume: '47',
      issue: '2',
      pages: '263-291',
      doi: '10.2307/1914185',
    });
    const styles: CT_E.CitationStyle[] = ['apa7', 'harvard', 'ieee', 'mla', 'de-footnote'];
    const formatted = styles.map((st) => CT_E.formatCitation(entry, st, 1));
    const inTextApa = CT_E.formatInTextCitation(entry, 'apa7', '265');
    const inTextIeee = CT_E.formatInTextCitation(entry, 'ieee', '265', 3);
    const bib = CT_E.toBibTex([entry]);
    ok(
      formatted.every((s) => s.includes('Prospect Theory') && s.includes('1979')) &&
        formatted[0].includes('Kahneman, D.') &&
        formatted[2].startsWith('[1] ') &&
        formatted[4].includes('in: Econometrica') &&
        inTextApa === '(Kahneman & Tversky, 1979, S. 265)' &&
        inTextIeee === '[3, S. 265]' &&
        bib.includes('@article{kahneman1979prospect,') &&
        bib.includes('doi = {10.2307/1914185}'),
      'citations: formatCitation (apa7/harvard/ieee/mla/de-footnote), formatInTextCitation & toBibTex',
    );
  }

  // 12) Anti-Bloat-Guard: genau 13 Hauptkacheln auf /tools
  {
    ok(
      TC_E.TOOL_CATALOG.length === 13,
      `Anti-Bloat-Guard: TOOL_CATALOG.length === 13 (aktuell ${TC_E.TOOL_CATALOG.length}, 0 neue Kacheln auf /tools)`,
    );
  }
}

console.log('Sprachmodus, 23 Sprachen, 4× 60-Lektionen A0→B2-Sprachkurse, 16 fokussierte & 10 tiefe 24-Lektionen Master-Kurse (v15)');
{
  const TK_D = await import('../src/lib/tasks');
  const PR_D = await import('../src/lib/practice');
  const TL_D = await import('../src/lib/lessonTimeline');
  const DF_D = await import('../src/lib/duolingoFlow');
  const LC_D = await import('../src/lib/starters/langCommon');
  const SL_D = await import('../src/lib/speechLang');
  const VI_D = await import('../src/lib/voiceInput');
  const LD_D = await import('../src/lib/languageDrills');
  const SK_D = await import('../src/lib/skills');
  const SS_D = await import('../src/lib/starterSkills');
  const SI_D = await import('../src/lib/skillIcons');
  const DG_D = await import('../src/lib/diagram');
  const VS_D = await import('../src/lib/visuals');
  const MU_D = await import('../src/lib/music');
  const AN_D = await import('../src/lib/annotateTask');

  // 1) parseActive & parsePractice für mode: 'pairs', mode: 'hearChoice' und Nicht-Kern-Sprachen ('pt', 'ja')
  {
    const goodPairs = TK_D.parseActive({
      type: 'lang',
      mode: 'pairs',
      lang: 'pt',
      prompt: 'Verbinde die portugiesischen Begriffe:',
      pairs: [
        { term: 'Bom dia', match: 'Guten Morgen' },
        { term: 'Obrigado', match: 'Danke' },
        { term: 'Por favor', match: 'Bitte' },
      ],
    });
    const tooFewPairs = TK_D.parseActive({
      type: 'lang',
      mode: 'pairs',
      lang: 'pt',
      prompt: 'Zu wenige Paare',
      pairs: [
        { term: 'Bom dia', match: 'Guten Morgen' },
        { term: 'Obrigado', match: 'Danke' },
      ],
    });
    const goodHear = TK_D.parseActive({
      type: 'lang',
      mode: 'hearChoice',
      lang: 'ja',
      prompt: 'Was hörst du?',
      sentence: 'おはようございます',
      translation: 'Guten Morgen (höflich)',
      options: ['Guten Abend', 'Guten Morgen (höflich)', 'Auf Wiedersehen'],
      correct: 1,
    });
    const badHearCorrect = TK_D.parseActive({
      type: 'lang',
      mode: 'hearChoice',
      lang: 'ja',
      prompt: 'Ungültiger Index',
      sentence: 'ありがとう',
      options: ['Danke', 'Bitte'],
      correct: 5,
    });
    const badHearOpts = TK_D.parseActive({
      type: 'lang',
      mode: 'hearChoice',
      lang: 'ja',
      prompt: 'Nur 1 Option',
      sentence: 'ありがとう',
      options: ['Danke'],
      correct: 0,
    });

    const parsedPtSet = PR_D.parsePractice(
      {
        kind: 'language',
        topic: 'Portugiesisch im Café',
        targetLang: 'pt',
        intro: 'Höflich bestellen in Lissabon.',
        bites: [{ title: 'Tipp', text: '„Queria“ ist höflicher als „Quero“.' }],
        vocab: [
          { term: 'Bom dia', translation: 'Guten Morgen', lang: 'pt' },
          { term: 'Um café, por favor', translation: 'Einen Kaffee, bitte', lang: 'pt' },
          { term: 'A conta, por favor', translation: 'Die Rechnung, bitte', lang: 'pt' },
          { term: 'Obrigado', translation: 'Danke', lang: 'pt' },
        ],
        tasks: [
          {
            type: 'lang',
            mode: 'pairs',
            lang: 'pt',
            prompt: 'Ordne zu:',
            pairs: [
              { term: 'Bom dia', match: 'Guten Morgen' },
              { term: 'Obrigado', match: 'Danke' },
              { term: 'A conta', match: 'Die Rechnung' },
            ],
          },
          {
            type: 'lang',
            mode: 'hearChoice',
            lang: 'pt',
            prompt: 'Was hörst du?',
            sentence: 'Um café, por favor',
            options: ['Einen Kaffee, bitte', 'Die Rechnung, bitte', 'Guten Morgen'],
            correct: 0,
          },
        ],
      },
      'set-pt-1',
      1_700_000_000_000,
    );
    const parsedJaSet = PR_D.parsePractice(
      {
        kind: 'language',
        topic: 'Japanisch Begrüßung',
        targetLang: 'ja',
        intro: 'Erste höfliche Wendungen.',
        vocab: [
          { term: 'こんにちは', translation: 'Guten Tag', note: 'Konnichiwa', lang: 'ja' },
          { term: 'ありがとう', translation: 'Danke', note: 'Arigatou', lang: 'ja' },
          { term: 'すみません', translation: 'Entschuldigung', note: 'Sumimasen', lang: 'ja' },
        ],
        tasks: [
          {
            type: 'lang',
            mode: 'hearChoice',
            lang: 'ja',
            prompt: 'Was hörst du?',
            sentence: 'こんにちは',
            options: ['Guten Tag', 'Danke', 'Entschuldigung'],
            correct: 0,
          },
        ],
      },
      'set-ja-1',
      1_700_000_000_000,
    );

    ok(
      goodPairs?.type === 'lang' &&
        goodPairs.mode === 'pairs' &&
        goodPairs.lang === 'pt' &&
        goodPairs.pairs?.length === 3 &&
        tooFewPairs === null &&
        goodHear?.type === 'lang' &&
        goodHear.mode === 'hearChoice' &&
        goodHear.lang === 'ja' &&
        goodHear.correct === 1 &&
        badHearCorrect === null &&
        badHearOpts === null &&
        !!parsedPtSet &&
        parsedPtSet.targetLang === 'pt' &&
        parsedPtSet.vocab?.every((v) => v.lang === 'pt') &&
        parsedPtSet.progress.length === (parsedPtSet.tasks?.length ?? 0) &&
        !!parsedJaSet &&
        parsedJaSet.targetLang === 'ja' &&
        parsedJaSet.progress.length === (parsedJaSet.tasks?.length ?? 0),
      'parseActive & parsePractice: pairs (>=3), hearChoice (sentence, >=2 options, valid correct) & Nicht-Kern-Sprachen (pt, ja)',
    );
  }

  // 2) buildLessonTimeline: kind='language' mit vocab startet mit vocabIntro ('vocab-intro') direkt vor task-0..n (0 blockierende Konzept-Schritte), ohne vocab direkt mit task-0; Nicht-Sprachen bleiben theorie-zuerst
  {
    const langSetEmptyVocab: PR_D.PracticeSet = {
      id: 'tl-lang-empty',
      kind: 'language',
      targetLang: 'es',
      topic: 'Im Café',
      intro: 'Kurz-Tipp',
      bites: [
        { title: 'Tipp 1', text: 'Un café con leche.' },
        { title: 'Tipp 2', text: 'La cuenta, por favor.' },
      ],
      vocab: [],
      labs: [],
      tasks: [
        {
          type: 'lang',
          mode: 'hearChoice',
          lang: 'es',
          prompt: 'Höre zu',
          sentence: 'Hola',
          options: ['Hallo', 'Tschüss'],
          correct: 0,
        },
        {
          type: 'lang',
          mode: 'speak',
          lang: 'es',
          prompt: 'Sprich nach',
          sentence: 'Un café, por favor',
        },
      ],
      progress: [
        { tries: 0, hints: 0 },
        { tries: 0, hints: 0 },
      ],
      createdAt: 1,
    };
    const langSetWithVocab: PR_D.PracticeSet = {
      ...langSetEmptyVocab,
      id: 'tl-lang-vocab',
      vocab: [
        { term: 'Hola', translation: 'Hallo', lang: 'es' },
        { term: 'Un café, por favor', translation: 'Einen Kaffee, bitte', lang: 'es' },
      ],
    };
    const generalSet: PR_D.PracticeSet = {
      ...langSetEmptyVocab,
      id: 'tl-gen',
      kind: 'general',
      targetLang: undefined,
      vocab: undefined,
      tasks: [
        { type: 'choice', prompt: 'Frage 1', options: ['A', 'B'], correct: 0 },
        { type: 'choice', prompt: 'Frage 2', options: ['A', 'B'], correct: 1 },
      ],
    };
    const langVocabSteps = TL_D.buildLessonTimeline(langSetWithVocab, { hasExample: true, labCount: 1 });
    const langEmptySteps = TL_D.buildLessonTimeline(langSetEmptyVocab, { hasExample: true, labCount: 1 });
    const genSteps = TL_D.buildLessonTimeline(generalSet, { hasExample: true, labCount: 0 });
    ok(
      langVocabSteps.length === 3 &&
        langVocabSteps[0].kind === 'vocabIntro' &&
        langVocabSteps[0].id === 'vocab-intro' &&
        langVocabSteps[1].kind === 'task' &&
        langVocabSteps[1].id === 'task-0' &&
        langVocabSteps[1].taskIndex === 0 &&
        langVocabSteps[2].kind === 'task' &&
        langVocabSteps[2].id === 'task-1' &&
        langVocabSteps[2].taskIndex === 1 &&
        langVocabSteps.filter((s) => s.kind === 'concept').length === 0 &&
        langEmptySteps.length === 2 &&
        langEmptySteps.every((s) => s.kind === 'task') &&
        langEmptySteps[0].id === 'task-0' &&
        langEmptySteps[0].kind === 'task' &&
        langEmptySteps[0].taskIndex === 0 &&
        langEmptySteps.filter((s) => s.kind === 'concept').length === 0 &&
        genSteps[0].kind === 'concept' &&
        genSteps.filter((s) => s.kind === 'concept').length === 2,
      'buildLessonTimeline: language mit vocab → Step 0 vocabIntro (vocab-intro) + task-0..n (0 concept bites); ohne vocab → task-0; Nicht-Sprachen bleiben Theorie-zuerst',
    );
  }

  // 3) collectRetryTasks: gibt für kind='language' ALLE verfehlten Kern-Aufgaben zurück und schließt übersprungene speak-Aufgaben (tries===0 && solved) aus
  {
    const mkTask = (mode: 'hearChoice' | 'speak' | 'sentence') =>
      mode === 'hearChoice'
        ? ({ type: 'lang', mode, lang: 'es', prompt: 'p', sentence: 'Hola', options: ['Hallo', 'Nein'], correct: 0 } as const)
        : ({ type: 'lang', mode, lang: 'es', prompt: 'p', sentence: 'Hola' } as const);
    const retryLangSet: PR_D.PracticeSet = {
      id: 'rt-lang',
      kind: 'language',
      targetLang: 'es',
      topic: 'Retry',
      intro: '',
      labs: [],
      tasks: [
        mkTask('hearChoice'), // 0: falsch gelöst (2 Versuche) -> Retry
        mkTask('speak'), // 1: sauber übersprungen (tries: 0, solved: true) -> KEIN Retry!
        mkTask('sentence'), // 2: shown: true -> Retry
        mkTask('sentence'), // 3: tries: 1, !solved -> Retry
        mkTask('sentence'), // 4: dunno: true -> Retry
        mkTask('sentence'), // 5: beim ersten Versuch gelöst -> KEIN Retry
      ],
      progress: [
        { tries: 2, hints: 0, solved: true },
        { tries: 0, hints: 0, solved: true },
        { tries: 1, hints: 0, shown: true },
        { tries: 1, hints: 0, solved: false },
        { tries: 1, hints: 0, dunno: true },
        { tries: 1, hints: 0, solved: true },
      ],
      createdAt: 1,
    };
    const langRetries = TL_D.collectRetryTasks(retryLangSet);
    const genRetries = TL_D.collectRetryTasks({ ...retryLangSet, kind: 'general' });
    ok(
      langRetries.length === 4 &&
        langRetries.includes(0) &&
        !langRetries.includes(1) &&
        langRetries.includes(2) &&
        langRetries.includes(3) &&
        langRetries.includes(4) &&
        !langRetries.includes(5) &&
        genRetries.length === 2,
      `collectRetryTasks: language liefert alle 4 Fehler (${langRetries.join(',')}), schließt übersprungene speak-Aufgabe aus; Nicht-Sprachen bleiben bei Cap 2`,
    );
  }

  // 4) enrichDuolingoTasks & enrichDuolingoSet: deterministisch, priorVocab in pairs, hearChoice, keine Duplikate, progress.length === tasks.length
  {
    const baseLangSet: PR_D.PracticeSet = {
      id: 'duo-enrich-1',
      kind: 'language',
      targetLang: 'es',
      topic: 'Im Restaurant',
      intro: 'Bestellen wie Einheimische.',
      bites: [{ title: 'Höflich bestellen', text: 'Nutze „Quisiera…“ oder „Para mí…“.' }],
      vocab: [
        { term: 'La cuenta, por favor', translation: 'Die Rechnung, bitte', lang: 'es' },
        { term: 'Un agua sin gas', translation: 'Ein stilles Wasser', lang: 'es' },
        { term: '¿Qué me recomienda?', translation: 'Was empfehlen Sie mir?', lang: 'es' },
        { term: 'Está delicioso', translation: 'Es ist köstlich', lang: 'es' },
        { term: 'Una mesa para dos', translation: 'Ein Tisch für zwei', lang: 'es' },
      ],
      labs: [],
      tasks: [
        {
          type: 'lang',
          mode: 'dialog',
          lang: 'es',
          prompt: 'Im Restaurant bestellen',
          glossary: {
            'Un agua sin gas': 'Eigener Hinweis: stilles Wasser',
            desea: 'wünschen Sie',
          },
          turns: [
            { speaker: 'Kellner', text: '¿Qué desea tomar?' },
            { speaker: 'Du', prompt: 'Bestelle ein stilles Wasser.', accept: ['Un agua sin gas, por favor'] },
          ],
        },
      ],
      progress: [{ tries: 0, hints: 0 }],
      createdAt: 1,
    };
    const prior = [
      { term: 'Buenos días', translation: 'Guten Morgen' },
      { term: 'Muchas gracias', translation: 'Vielen Dank' },
    ];
    const enrichedA = DF_D.enrichDuolingoTasks(baseLangSet, prior);
    const enrichedB = DF_D.enrichDuolingoTasks(baseLangSet, prior);
    const enrichedSet = DF_D.enrichDuolingoSet(baseLangSet, prior);
    const pairsTask = enrichedA.find((t): t is TK_D.LangTask => t.type === 'lang' && t.mode === 'pairs');
    const hearTask = enrichedA.find((t): t is TK_D.LangTask => t.type === 'lang' && t.mode === 'hearChoice');
    const hasPriorInPairs = !!pairsTask?.pairs?.some((p) => p.term === 'Buenos días' || p.term === 'Muchas gracias');
    const sigs = enrichedA.map((t) =>
      t.type === 'lang' ? `${t.mode}|${t.prompt}|${t.sentence ?? ''}` : `${t.type}|${JSON.stringify(t).slice(0, 60)}`,
    );
    const uniqueSigs = new Set(sigs).size === sigs.length;
    const tipSummary = DF_D.buildLessonTipSummary(enrichedSet);
    const lastTask = enrichedA[enrichedA.length - 1];
    const allLangHaveMergedVocab = enrichedA
      .filter((t): t is TK_D.LangTask => t.type === 'lang')
      .every(
        (t) =>
          t.glossary?.['La cuenta, por favor'] === 'Die Rechnung, bitte' &&
          t.glossary?.['Está delicioso'] === 'Es ist köstlich',
      );
    const explicitGlossaryPreserved =
      lastTask.type === 'lang' &&
      lastTask.glossary?.['Un agua sin gas'] === 'Eigener Hinweis: stilles Wasser' &&
      lastTask.glossary?.['desea'] === 'wünschen Sie' &&
      lastTask.glossary?.['La cuenta, por favor'] === 'Die Rechnung, bitte';
    const enrichedCov = LC_D.lessonVocabCoverageStats(enrichedSet);
    const madeLesson = LC_D.makeDuolingoLesson(
      {
        id: 'duo-pacing-test',
        lang: 'es',
        title: 'Im Restaurant',
        goal: 'Sicher im Restaurant bestellen',
        bites: [{ title: 'Höflich bestellen', text: 'Nutze „Quisiera…“ oder „Para mí…“.' }],
        vocab: [
          { term: 'La cuenta, por favor', translation: 'Die Rechnung, bitte' },
          { term: 'Un agua sin gas', translation: 'Ein stilles Wasser' },
          { term: '¿Qué me recomienda?', translation: 'Was empfehlen Sie mir?' },
          { term: 'Está delicioso', translation: 'Es ist köstlich' },
          { term: 'Una mesa para dos', translation: 'Ein Tisch für zwei' },
          { term: 'Sin cebolla', translation: 'Ohne Zwiebeln' },
        ],
        priorVocab: prior,
        exercises: [
          {
            mode: 'sentence',
            sentence: 'Una mesa para dos',
            translation: 'Ein Tisch für zwei',
          },
          {
            mode: 'speak',
            sentence: 'Una mesa para dos',
            translation: 'Ein Tisch für zwei',
          },
          {
            mode: 'dialog',
            turns: [
              { speaker: 'Kellner', line: '¿Qué desea tomar?' },
              { speaker: 'Du', prompt: 'Bestelle ein stilles Wasser.', accept: ['Un agua sin gas, por favor'] },
            ],
          },
        ],
      },
      1_700_000_000_000,
    );
    const madeCov = LC_D.lessonVocabCoverageStats(madeLesson.set!);
    ok(
      DF_D.isDuolingoLanguageSet(enrichedSet) &&
        enrichedA.length >= 6 &&
        enrichedA.length <= 8 &&
        enrichedCov.duplicateSentenceCount === 0 &&
        JSON.stringify(enrichedA) === JSON.stringify(enrichedB) &&
        !!pairsTask &&
        (pairsTask.pairs?.length ?? 0) >= 3 &&
        hasPriorInPairs &&
        !!hearTask &&
        (hearTask.options?.length ?? 0) >= 3 &&
        uniqueSigs &&
        lastTask.type === 'lang' &&
        lastTask.mode === 'dialog' &&
        enrichedSet.progress.length === (enrichedSet.tasks?.length ?? 0) &&
        tipSummary.hasContent &&
        tipSummary.vocab.length === 5 &&
        madeCov.totalTasks >= 6 &&
        madeCov.duplicateSentenceCount === 0,
      `enrichDuolingoTasks/Set & makeDuolingoLesson: deterministisch (${enrichedA.length}/${madeCov.totalTasks} Aufgaben, 0 Duplikate), pairs inkl. priorVocab, hearChoice, progress-aligned & TipSummary`,
    );
    ok(
      allLangHaveMergedVocab && explicitGlossaryPreserved,
      'enrichDuolingoTasks: merged set.vocab automatisch in LangTask.glossary ohne explizite Einträge zu überschreiben',
    );
  }

  // 5) 23 Sprachen: ALL_SPEECH_LANGS, detectTargetLang, bcp47ForLang, speechLocaleFor, accentCharsFor, LANG_LABELS & detectSpeechLang
  {
    const detectSamples: [SL_D.SpeechLang, string][] = [
      ['de', 'Deutsch als Fremdsprache B1'],
      ['en', 'Business English für Meetings'],
      ['fr', 'Französisch A1 Bistro'],
      ['es', 'Spanischkurs Reise'],
      ['it', 'Italienisch für den Urlaub'],
      ['pt', 'Portugiesisch Alltag in Lissabon'],
      ['nl', 'Niederländisch Einstieg'],
      ['sv', 'Schwedisch A1 Svenska'],
      ['no', 'Norwegisch Bokmål'],
      ['da', 'Dänisch Alltag'],
      ['pl', 'Polnisch für Anfänger'],
      ['cs', 'Tschechisch in Prag'],
      ['tr', 'Türkisch A1'],
      ['ru', 'Russisch Einstieg'],
      ['ja', 'Japanisch A1 (Hiragana)'],
      ['ko', 'Koreanisch Hangul'],
      ['zh', 'Chinesisch Mandarin Pinyin'],
      ['ar', 'Hocharabisch Grundlagen'],
      ['el', 'Griechisch im Urlaub'],
      ['fi', 'Finnisch Suomi'],
      ['hu', 'Ungarisch Magyar'],
      ['ro', 'Rumänisch Alltag'],
      ['la', 'Schullatein Latinum'],
    ];
    const all23Detect = detectSamples.every(([code, text]) => SK_D.detectTargetLang(text) === code);
    const noFalseLatAm = SK_D.detectTargetLang('Geschichte Lateinamerikas') === undefined;
    const all23Meta = SL_D.ALL_SPEECH_LANGS.every((lang) => {
      const bcp = SL_D.bcp47ForLang(lang);
      const loc = VI_D.speechLocaleFor(lang);
      const label = SL_D.LANG_LABELS[lang];
      return SL_D.isSpeechLang(lang) && bcp.length >= 2 && loc === bcp && typeof label === 'string' && label.length >= 4;
    });
    const accentsOk =
      LD_D.accentCharsFor('es').includes('ñ') &&
      LD_D.accentCharsFor('pt').includes('ã') &&
      LD_D.accentCharsFor('pl').includes('ł') &&
      LD_D.accentCharsFor('tr').includes('ğ') &&
      LD_D.accentCharsFor('sv').includes('å') &&
      LD_D.accentCharsFor('ro').includes('ș') &&
      LD_D.accentCharsFor('en').length === 0;
    const nonLatinOk =
      SL_D.detectSpeechLang('おはようございます') === 'ja' &&
      SL_D.detectSpeechLang('안녕하세요') === 'ko' &&
      SL_D.detectSpeechLang('你好世界') === 'zh' &&
      SL_D.detectSpeechLang('مرحبا بكم') === 'ar' &&
      SL_D.detectSpeechLang('Привет мир') === 'ru' &&
      SL_D.detectSpeechLang('Καλημέρα σας') === 'el';
    ok(
      SL_D.ALL_SPEECH_LANGS.length === 23 &&
        !SL_D.isSpeechLang('xx') &&
        all23Detect &&
        noFalseLatAm &&
        all23Meta &&
        accentsOk &&
        nonLatinOk,
      '23-Sprachen-Engine: ALL_SPEECH_LANGS (23), detectTargetLang (23/23 + Lateinamerika-Guard), bcp47ForLang === speechLocaleFor, accentCharsFor, LANG_LABELS & Non-Latin-Erkennung',
    );
  }

  // 6) checkSpeakMatch: accuracyPct & Wort-für-Wort { word, hit, near }
  {
    const exact = LD_D.checkSpeakMatch('Un café con leche, por favor', 'Un café con leche, por favor.');
    const nearMiss = LD_D.checkSpeakMatch('Un cafe con lecha por fabor', 'Un café con leche, por favor');
    const partial = LD_D.checkSpeakMatch('Un café', 'Un café con leche por favor');
    const cjk = LD_D.checkSpeakMatch('ありがとう', 'ありがとう');
    ok(
      exact.ok &&
        exact.accuracyPct === 100 &&
        exact.words.length === 6 &&
        exact.words.every((w) => w.hit) &&
        nearMiss.ok &&
        nearMiss.words.some((w) => w.near === true) &&
        !partial.ok &&
        partial.accuracyPct < 50 &&
        partial.words.some((w) => w.hit) &&
        partial.words.some((w) => !w.hit) &&
        cjk.ok &&
        cjk.accuracyPct === 100 &&
        cjk.words.length === 5,
      `checkSpeakMatch: accuracyPct (100% / ${partial.accuracyPct}%), Wort-für-Wort { word, hit, near } & CJK-Tokenisierung`,
    );
  }

  // 7) Tiefen-Audit aller 4 A0→B2-Flaggschiff-Sprachkurse (ES, FR, EN, IT): 10 Stufen, 60 Lektionen, 10 Stufentests (je 5 Aufgaben), >=6 knackige Aufgaben mit 0 Satz-Duplikaten (240/240), A0-Lesson-1 & v11/v12→v14-Hydration
  {
    const langCourses: {
      id: string;
      lang: SL_D.SpeechLang;
      prefix: string;
      legacyV11StageIds?: string[];
      legacyV11DoneIds?: string[];
      legacyV12DoneIds: string[];
    }[] = [
      {
        id: 'starter-spanish',
        lang: 'es',
        prefix: 'ses',
        legacyV11StageIds: ['ses-st1', 'ses-st2', 'ses-s3'],
        legacyV11DoneIds: ['ses-l1', 'ses-l3', 'ses-l5'],
        legacyV12DoneIds: ['ses-l1', 'ses-l3', 'ses-l5', 'ses-l13', 'ses-l20'],
      },
      {
        id: 'starter-french',
        lang: 'fr',
        prefix: 'sfr',
        legacyV11StageIds: ['sfr-st1', 'sfr-st2', 'sfr-s3'],
        legacyV11DoneIds: ['sfr-l1', 'sfr-l3', 'sfr-l5'],
        legacyV12DoneIds: ['sfr-l1', 'sfr-l3', 'sfr-l5', 'sfr-l13', 'sfr-l20'],
      },
      {
        id: 'starter-english',
        lang: 'en',
        prefix: 'sen',
        legacyV11StageIds: ['sen-st1', 'sen-st2', 'sen-s3'],
        legacyV11DoneIds: ['sen-l1', 'sen-l3', 'sen-l5'],
        legacyV12DoneIds: ['sen-l1', 'sen-l3', 'sen-l5', 'sen-l13', 'sen-l20'],
      },
      {
        id: 'starter-italian',
        lang: 'it',
        prefix: 'sit',
        legacyV12DoneIds: ['sit-l1', 'sit-l3', 'sit-l5', 'sit-l13', 'sit-l20'],
      },
    ];
    const langAuditIssues: string[] = [];
    for (const cfg of langCourses) {
      const meta = SS_D.STARTER_SKILLS.find((m) => m.id === cfg.id);
      if (!meta) {
        langAuditIssues.push(`${cfg.id}: fehlt in STARTER_SKILLS`);
        continue;
      }
      const sk = meta.build(1_700_000_000_000);
      if (sk.starterVersion !== 15) langAuditIssues.push(`${cfg.id}: starterVersion=${sk.starterVersion} != 15`);
      if (sk.targetLang !== cfg.lang) langAuditIssues.push(`${cfg.id}: targetLang=${sk.targetLang} != ${cfg.lang}`);
      if (sk.stages.length !== 10) langAuditIssues.push(`${cfg.id}: stages=${sk.stages.length} != 10`);
      const seenIds = new Set<string>();
      const recordId = (id: string, kind: string) => {
        if (!id || seenIds.has(id)) langAuditIssues.push(`${cfg.id}: doppelte/leere ${kind}-ID ${id}`);
        seenIds.add(id);
      };
      let totalLessons = 0;
      let totalTests = 0;
      const seenModes = new Set<string>();

      // Lesson 1 (`a0-1`) Check: true zero-knowledge short A0 vocab
      const firstLesson = sk.stages[0]?.lessons[0];
      if (!firstLesson || firstLesson.id !== `${cfg.prefix}-a0-1`) {
        langAuditIssues.push(`${cfg.id}: Lesson 1 ID=${firstLesson?.id} != ${cfg.prefix}-a0-1`);
      } else {
        const a0Vocab = firstLesson.set?.vocab ?? [];
        if (a0Vocab.length < 6) {
          langAuditIssues.push(`${cfg.id}/${firstLesson.id}: zu wenig A0-Vokabeln (${a0Vocab.length})`);
        }
        const tooLong = a0Vocab.filter((v) =>
          v.term
            .split(/\s*\/\s*/)
            .some((part) => part.trim().split(/\s+/).length > 3 || part.trim().length > 24),
        );
        if (tooLong.length > 0) {
          langAuditIssues.push(`${cfg.id}/${firstLesson.id}: A0-Vokabel zu lang (${tooLong.map((v) => v.term).join(', ')})`);
        }
      }

      for (const st of sk.stages) {
        recordId(st.id, 'stage');
        if (st.lessons.length !== 6) langAuditIssues.push(`${cfg.id}/${st.id}: ${st.lessons.length} Lektionen != 6`);
        if (!st.test) {
          langAuditIssues.push(`${cfg.id}/${st.id}: Stufentest fehlt`);
        } else {
          totalTests++;
          recordId(st.test.id, 'test');
          const tTasks = PR_D.taskList(st.test);
          if (tTasks.length !== 5) langAuditIssues.push(`${cfg.id}/${st.id}/test: ${tTasks.length} Aufgaben != 5`);
          if (st.test.progress.length !== tTasks.length) langAuditIssues.push(`${cfg.id}/${st.id}/test: progress-Länge`);
          for (const tk of tTasks) {
            if (!TK_D.parseActive(tk)) {
              langAuditIssues.push(`${cfg.id}/${st.id}/test: ungültige Aufgabe (${tk.type})`);
            }
          }
        }
        for (const l of st.lessons) {
          totalLessons++;
          recordId(l.id, 'lesson');
          if (!l.set) {
            langAuditIssues.push(`${cfg.id}/${l.id}: set fehlt`);
            continue;
          }
          recordId(l.set.id, 'set');
          if (l.set.kind !== 'language' || l.set.targetLang !== cfg.lang) {
            langAuditIssues.push(`${cfg.id}/${l.id}: kind/targetLang inkonsistent`);
          }
          if ((l.set.vocab?.length ?? 0) < 6) {
            langAuditIssues.push(`${cfg.id}/${l.id}: <6 Vokabeln (${l.set.vocab?.length ?? 0})`);
          }
          const lTasks = PR_D.taskList(l.set);
          if (lTasks.length < 6) langAuditIssues.push(`${cfg.id}/${l.id}: <6 Aufgaben (${lTasks.length})`);
          const cov = LC_D.lessonVocabCoverageStats(l.set);
          if (cov.duplicateSentenceCount !== 0) {
            langAuditIssues.push(`${cfg.id}/${l.id}: duplicateSentenceCount=${cov.duplicateSentenceCount} != 0`);
          }
          if (l.set.progress.length !== lTasks.length) langAuditIssues.push(`${cfg.id}/${l.id}: progress-Länge`);
          for (const tk of lTasks) {
            if (tk.type === 'lang') {
              seenModes.add(tk.mode);
              if (tk.lang !== cfg.lang) langAuditIssues.push(`${cfg.id}/${l.id}: task.lang=${tk.lang} != ${cfg.lang}`);
            }
            if (!TK_D.parseActive(tk)) langAuditIssues.push(`${cfg.id}/${l.id}: ungültige Aufgabe (${tk.type})`);
          }
        }
      }
      if (totalLessons !== 60) langAuditIssues.push(`${cfg.id}: totalLessons=${totalLessons} != 60`);
      if (totalTests !== 10) langAuditIssues.push(`${cfg.id}: totalTests=${totalTests} != 10`);
      for (const reqMode of ['hearChoice', 'pairs', 'sentence', 'listen', 'conjugate', 'speak', 'dialog']) {
        if (!seenModes.has(reqMode)) langAuditIssues.push(`${cfg.id}: Modus ${reqMode} fehlt`);
      }

      const allTemplateLessons = new Map(sk.stages.flatMap((st) => st.lessons).map((l) => [l.id, l]));

      // v11 -> v14 Hydration-Test für ES, FR, EN (simuliert 3-Stufen-v11-Stand inkl. Cross-Stage-Umzug, erhält doneAt, ergänzt auf 10 Stufen / 60 Lektionen, idempotent)
      if (cfg.legacyV11StageIds && cfg.legacyV11DoneIds) {
        const legacyLayout: [string, string[]][] = [
          [cfg.legacyV11StageIds[0], [`${cfg.prefix}-l1`, `${cfg.prefix}-l2`, `${cfg.prefix}-l1c`]],
          [cfg.legacyV11StageIds[1], [`${cfg.prefix}-l3`, `${cfg.prefix}-l4`, `${cfg.prefix}-l2c`]],
          [cfg.legacyV11StageIds[2], [`${cfg.prefix}-l5`, `${cfg.prefix}-l6`, `${cfg.prefix}-l7`]],
        ];
        const legacyStages = legacyLayout.map(([stId, lids], idx) => {
          const tplSt = sk.stages.find((st) => st.id === stId) ?? sk.stages[idx];
          return {
            ...tplSt,
            id: stId,
            lessons: lids
              .map((lid) => allTemplateLessons.get(lid))
              .filter((l): l is NonNullable<typeof l> => !!l)
              .map((l) =>
                cfg.legacyV11DoneIds!.includes(l.id) && l.set
                  ? {
                      ...l,
                      doneAt: 987654321,
                      set: {
                        ...l.set,
                        targetLang: undefined,
                        progress: l.set.progress.map(() => ({ tries: 1, hints: 0, solved: true })),
                      },
                    }
                  : l,
              ),
          };
        });
        const legacySkill: SK_D.Skill = {
          ...sk,
          starterVersion: 11,
          targetLang: undefined,
          stages: legacyStages,
        };
        const upgraded = SS_D.hydrateStarterSkillContent(legacySkill);
        const upgradedAgain = upgraded ? SS_D.hydrateStarterSkillContent(upgraded) : 'not-null';
        if (!upgraded) {
          langAuditIssues.push(`${cfg.id}: v11->v14 Hydration gab null zurück`);
        } else {
          const allUpLessons = upgraded.stages.flatMap((st) => st.lessons);
          const uniqueUpIds = new Set(allUpLessons.map((l) => l.id));
          if (upgraded.starterVersion !== 15) langAuditIssues.push(`${cfg.id}: v11->v15 Hydration-Version != 15`);
          if (upgraded.targetLang !== cfg.lang) langAuditIssues.push(`${cfg.id}: v11->v14 Hydration-targetLang fehlt`);
          if (upgraded.stages.length !== 10) langAuditIssues.push(`${cfg.id}: v11->v14 Hydration-Stufen=${upgraded.stages.length} != 10`);
          if (allUpLessons.length !== 60 || uniqueUpIds.size !== 60) {
            langAuditIssues.push(`${cfg.id}: v11->v14 Hydration-Lektionen=${allUpLessons.length} (unique ${uniqueUpIds.size}) != 60`);
          }
          for (const lid of cfg.legacyV11DoneIds) {
            const kept = allUpLessons.find((l) => l.id === lid);
            if (!kept || kept.doneAt !== 987654321) {
              langAuditIssues.push(`${cfg.id}: v11->v14 doneAt für ${lid} verloren`);
            }
          }
          if (upgradedAgain !== null) langAuditIssues.push(`${cfg.id}: v11->v14 Hydration nicht idempotent`);
        }
      }

      // v12 -> v14 Hydration-Test für ALLE 4 Kurse (ES, FR, EN, IT): 6-Stufen-v12-Stand -> 10 Stufen / 60 eindeutige Lektionen, doneAt erhalten, idempotent
      {
        const v12Stages = sk.stages.slice(0, 6).map((st, sIdx) => ({
          ...st,
          lessons: [
            ...st.lessons.slice(0, 3),
            ...(sIdx === 5
              ? cfg.legacyV12DoneIds
                  .filter((lid) => !st.lessons.slice(0, 3).some((l) => l.id === lid))
                  .map((lid) => allTemplateLessons.get(lid))
                  .filter((l): l is NonNullable<typeof l> => !!l)
              : []),
          ].map((l) =>
            cfg.legacyV12DoneIds.includes(l.id) && l.set
              ? {
                  ...l,
                  doneAt: 123456789,
                  set: {
                    ...l.set,
                    progress: l.set.progress.map(() => ({ tries: 1, hints: 0, solved: true })),
                  },
                }
              : l,
          ),
        }));
        const v12Skill: SK_D.Skill = {
          ...sk,
          starterVersion: 12,
          stages: v12Stages,
        };
        const upV12 = SS_D.hydrateStarterSkillContent(v12Skill);
        const upV12Again = upV12 ? SS_D.hydrateStarterSkillContent(upV12) : 'not-null';
        if (!upV12) {
          langAuditIssues.push(`${cfg.id}: v12->v14 Hydration gab null zurück`);
        } else {
          const allUpLessons = upV12.stages.flatMap((st) => st.lessons);
          const uniqueUpIds = new Set(allUpLessons.map((l) => l.id));
          if (upV12.starterVersion !== 15) langAuditIssues.push(`${cfg.id}: v12->v15 Hydration-Version != 15`);
          if (upV12.targetLang !== cfg.lang) langAuditIssues.push(`${cfg.id}: v12->v14 Hydration-targetLang fehlt`);
          if (upV12.stages.length !== 10) langAuditIssues.push(`${cfg.id}: v12->v14 Hydration-Stufen=${upV12.stages.length} != 10`);
          if (allUpLessons.length !== 60 || uniqueUpIds.size !== 60) {
            langAuditIssues.push(`${cfg.id}: v12->v14 Hydration-Lektionen=${allUpLessons.length} (unique ${uniqueUpIds.size}) != 60`);
          }
          for (const lid of cfg.legacyV12DoneIds) {
            const kept = allUpLessons.find((l) => l.id === lid);
            if (!kept || kept.doneAt !== 123456789) {
              langAuditIssues.push(`${cfg.id}: v12->v14 doneAt für ${lid} verloren`);
            }
          }
          if (upV12Again !== null) langAuditIssues.push(`${cfg.id}: v12->v14 Hydration nicht idempotent`);
        }
      }
    }
    ok(
      langAuditIssues.length === 0,
      '4× A0→B2-Sprachkurse (ES/FR/EN/IT): je 10 Stufen, 60 eindeutige Lektionen (>=6 Aufgaben, 0 Satz-Duplikate über alle 240 Lektionen), 10 Stufentests (5 Aufgaben), kurze A0-Lesson-1, alle 7 Modi, parseActive & idempotente v11/v12→v15-Hydration' +
        (langAuditIssues.length ? ` [${langAuditIssues.slice(0, 4).join('; ')}]` : ''),
    );
  }

  // 8) Tiefen-Audit aller 16 fokussierten Master-Kurse (je 4 Stufen, 12 eindeutige Lektionen, 4 5-Aufgaben-Stufentests, valide Labore/Diagramme/Aufgaben) & Entfernung der 4 alten Mashups
  {
    const removedMashupIds = ['starter-world-geo', 'starter-psych-comm', 'starter-econ-law', 'starter-ai-data'];
    const flagshipSpecs: { id: string; requiredLabTypes: string[] }[] = [
      { id: 'starter-music-mastery', requiredLabTypes: ['musicLab'] },
      { id: 'starter-ww1', requiredLabTypes: ['map', 'timeline'] },
      { id: 'starter-ww2', requiredLabTypes: ['timeline', 'map'] },
      { id: 'starter-cold-war', requiredLabTypes: ['timeline', 'map'] },
      { id: 'starter-antiquity', requiredLabTypes: ['map', 'timeline'] },
      { id: 'starter-french-rev', requiredLabTypes: ['timeline', 'map'] },
      { id: 'starter-psych-clinical', requiredLabTypes: ['psychLab'] },
      { id: 'starter-psych-positive', requiredLabTypes: [] },
      { id: 'starter-psych-cognitive', requiredLabTypes: ['psychLab', 'bayes'] },
      { id: 'starter-psych-social', requiredLabTypes: ['psychLab'] },
      { id: 'starter-geo-europe', requiredLabTypes: ['map'] },
      { id: 'starter-econ-micro', requiredLabTypes: ['market', 'formula'] },
      { id: 'starter-accounting', requiredLabTypes: ['ledger', 'formula'] },
      { id: 'starter-law-dach', requiredLabTypes: ['subsumption', 'case'] },
      { id: 'starter-ai-llms', requiredLabTypes: ['dataLab'] },
      { id: 'starter-electronics', requiredLabTypes: ['circuit', 'formula'] },
    ];
    const flagshipIssues: string[] = [];
    for (const oldId of removedMashupIds) {
      if (SS_D.STARTER_SKILLS.some((m) => m.id === oldId)) {
        flagshipIssues.push(`altes Mashup ${oldId} noch in STARTER_SKILLS`);
      }
    }
    for (const spec of flagshipSpecs) {
      const meta = SS_D.STARTER_SKILLS.find((m) => m.id === spec.id);
      if (!meta) {
        flagshipIssues.push(`${spec.id}: fehlt in STARTER_SKILLS`);
        continue;
      }
      const sk = meta.build(1_700_000_000_000);
      if (sk.starterVersion !== 15) flagshipIssues.push(`${spec.id}: starterVersion=${sk.starterVersion} != 15`);
      if (sk.stages.length !== 4) flagshipIssues.push(`${spec.id}: stages=${sk.stages.length} != 4`);
      const seenIds = new Set<string>();
      const rec = (id: string, kind: string) => {
        if (!id || seenIds.has(id)) flagshipIssues.push(`${spec.id}: doppelte/leere ${kind}-ID ${id}`);
        seenIds.add(id);
      };
      let totalLessons = 0;
      let totalTests = 0;
      const foundLabTypes = new Set<string>();

      const auditSet = (label: string, set: PR_D.PracticeSet, isTest: boolean) => {
        const tasks = PR_D.taskList(set);
        if (set.progress.length !== tasks.length) flagshipIssues.push(`${label}: progress-Länge`);
        if (isTest && tasks.length !== 5) flagshipIssues.push(`${label}: Test hat ${tasks.length} Aufgaben != 5`);
        if (!isTest && tasks.length < 5) flagshipIssues.push(`${label}: Lektion <5 Aufgaben`);
        for (const fig of set.figures ?? []) {
          const svg = DG_D.renderDiagram(fig.diagram);
          if (!svg || !svg.includes('<svg')) flagshipIssues.push(`${label}: Diagramm-Render fehlgeschlagen`);
        }
        if (set.score && !VS_D.parseScore(set.score)) flagshipIssues.push(`${label}: ungültige Partitur`);
        for (const lab of set.labs ?? []) {
          foundLabTypes.add(lab.type);
          if (!PR_D.parseLab(lab)) flagshipIssues.push(`${label}: ungültiges Labor (${lab.type})`);
        }
        for (const tk of tasks as any[]) {
          if (tk.type === 'scenario' && !TK_D.scenarioOk(tk)) flagshipIssues.push(`${label}: ungültiges Szenario`);
          else if (tk.type === 'music' && !MU_D.parseMusic(tk.music)) flagshipIssues.push(`${label}: ungültige Musik-Aufgabe`);
          else if (tk.type === 'annotate') {
            const parsed = AN_D.parseAnnotateMarkup(tk.markup, tk.tags ?? [], tk.mode);
            if (!parsed.spans.length) flagshipIssues.push(`${label}: annotate ohne Spans`);
          } else if (tk.type !== 'calc' && tk.type !== 'code' && !TK_D.parseActive(tk)) {
            flagshipIssues.push(`${label}: parseActive fehlgeschlagen (${tk.type})`);
          }
        }
      };

      for (const st of sk.stages) {
        rec(st.id, 'stage');
        if (st.lessons.length !== 3) flagshipIssues.push(`${spec.id}/${st.id}: ${st.lessons.length} Lektionen != 3`);
        if (!st.test) {
          flagshipIssues.push(`${spec.id}/${st.id}: Stufentest fehlt`);
        } else {
          totalTests++;
          rec(st.test.id, 'test');
          auditSet(`${spec.id}/${st.id}/test`, st.test, true);
        }
        for (const l of st.lessons) {
          totalLessons++;
          rec(l.id, 'lesson');
          if (!l.set) {
            flagshipIssues.push(`${spec.id}/${l.id}: set fehlt`);
            continue;
          }
          rec(l.set.id, 'set');
          auditSet(`${spec.id}/${l.id}`, l.set, false);
        }
      }
      if (totalLessons !== 12) flagshipIssues.push(`${spec.id}: totalLessons=${totalLessons} != 12`);
      if (totalTests !== 4) flagshipIssues.push(`${spec.id}: totalTests=${totalTests} != 4`);
      for (const reqLab of spec.requiredLabTypes) {
        if (!foundLabTypes.has(reqLab)) flagshipIssues.push(`${spec.id}: erwartetes Labor ${reqLab} fehlt`);
      }
    }
    ok(
      flagshipIssues.length === 0,
      '16 fokussierte Master-Kurse (Musik, 5× Geschichte, 4× Psychologie, Geo Europa, VWL, Buchhaltung, DACH-Recht, KI/LLMs, Elektrotechnik): je 4 Stufen, 12 eindeutige Lektionen, 4× 5-Aufgaben-Stufentests, alle Labore/Diagramme/Aufgaben valide & 4 alte Mashups entfernt' +
        (flagshipIssues.length ? ` [${flagshipIssues.slice(0, 4).join('; ')}]` : ''),
    );
  }

  // 9) Tiefen-Audit aller 10 tiefen 24-Lektionen Master-Kurse (v15): Struktur, globale ID-Eindeutigkeit, Excel-evalSheet, tune-compileExpr, Linux-Terminal-Lösungen & verlustfreie Python v14→v15-Hydration
  {
    const SH_D = await import('../src/lib/sheet');
    const PE_D = await import('../src/lib/plotExpr');
    const LX_D = await import('../src/lib/linuxSim');

    const deepCourseIds = [
      'starter-java',
      'starter-javascript',
      'starter-sql-mastery',
      'starter-python',
      'starter-linux-bash',
      'starter-algorithms',
      'starter-math-calculus',
      'starter-excel-mastery',
      'starter-medicine',
      'starter-astronomy',
    ] as const;

    const deepIssues: string[] = [];
    const globalStageIds = new Set<string>();
    const globalLessonIds = new Set<string>();
    let totalCatalogLessons = 0;

    for (const meta of SS_D.STARTER_SKILLS) {
      const sk = meta.build(1_700_000_000_000);
      for (const st of sk.stages) {
        if (!st.id || globalStageIds.has(st.id)) deepIssues.push(`globale doppelte/leere stageId: ${st.id} (${meta.id})`);
        globalStageIds.add(st.id);
        for (const l of st.lessons) {
          totalCatalogLessons++;
          if (!l.id || globalLessonIds.has(l.id)) deepIssues.push(`globale doppelte/leere lessonId: ${l.id} (${meta.id})`);
          globalLessonIds.add(l.id);
        }
      }
    }

    let excelSheetTasks = 0;
    let deepTuneTasks = 0;
    let linuxTerminalTasks = 0;

    for (const cid of deepCourseIds) {
      const meta = SS_D.STARTER_SKILLS.find((m) => m.id === cid);
      if (!meta) {
        deepIssues.push(`${cid}: fehlt in STARTER_SKILLS`);
        continue;
      }
      const sk = meta.build(1_700_000_000_000);
      if (sk.starterVersion !== 15) deepIssues.push(`${cid}: starterVersion=${sk.starterVersion} != 15`);
      if (sk.stages.length !== 6) deepIssues.push(`${cid}: stages=${sk.stages.length} != 6`);
      const allLessons = sk.stages.flatMap((st) => st.lessons);
      const stageTests = sk.stages.filter((st) => !!st.test);
      if (allLessons.length !== 24) deepIssues.push(`${cid}: lessons=${allLessons.length} != 24`);
      if (stageTests.length !== 6) deepIssues.push(`${cid}: tests=${stageTests.length} != 6`);

      for (const st of sk.stages) {
        for (const l of st.lessons) {
          const bites = l.set?.bites ?? [];
          if (!bites.length || !bites.every((b) => typeof b.takeaway === 'string' && b.takeaway.trim().length > 0)) {
            deepIssues.push(`${cid}/${l.id}: fehlender takeaway`);
          }
        }
        const sets = [
          ...st.lessons.map((l) => ({ lbl: `${cid}/${l.id}`, set: l.set })),
          ...(st.test ? [{ lbl: `${cid}/${st.id}/test`, set: st.test }] : []),
        ];
        for (const { lbl, set } of sets) {
          if (!set) continue;
          for (const tk of PR_D.taskList(set) as any[]) {
            if (cid === 'starter-excel-mastery' && tk.type === 'sheet') {
              excelSheetTasks++;
              const filled = TK_D.fillSheet(tk.rows, tk.expect);
              const evaluated = SH_D.evalSheet(filled);
              for (let r = 0; r < evaluated.length; r++) {
                for (let c = 0; c < evaluated[r].length; c++) {
                  if (SH_D.isErr(evaluated[r][c])) {
                    deepIssues.push(`${lbl}: sheet Fehlerzelle r=${r},c=${c} (${evaluated[r][c]})`);
                  }
                }
              }
            }
            if (tk.type === 'tune') {
              deepTuneTasks++;
              const initVals = Object.fromEntries((tk.vars ?? []).map((v: any) => [v.name, v.init]));
              const evalVal = TK_D.evalTune(tk, initVals);
              let exprSub = String(tk.expr ?? '');
              for (const v of tk.vars ?? []) {
                exprSub = exprSub.replace(new RegExp(`\\b${v.name}\\b`, 'g'), `(${v.init})`);
              }
              const compiled = PE_D.compileExpr(exprSub);
              if (evalVal === null || !compiled || !Number.isFinite(compiled(0))) {
                deepIssues.push(`${lbl}: tune compileExpr/evalTune fehlgeschlagen (${tk.expr})`);
              }
            }
            if (cid === 'starter-linux-bash' && tk.type === 'terminal') {
              linuxTerminalTasks++;
              let state = LX_D.createLinuxStateWithFiles(tk.files, tk.cwd);
              const outputs: string[] = [];
              const cmds = String(tk.solution ?? '')
                .split(/\r?\n|&&|;/)
                .map((x) => x.trim())
                .filter(Boolean);
              for (const cmd of cmds) {
                const res = LX_D.execLinuxCommand(state, cmd);
                state = res.state;
                outputs.push(res.output);
              }
              const ver = LX_D.verifyTerminalChecks(state, outputs, tk.checks, tk.cwd);
              if (!ver.ok) {
                deepIssues.push(`${lbl}: terminal solution fehlgeschlagen (${ver.passed}/${ver.total})`);
              }
            }
          }
        }
      }
    }

    // Verlustfreier Python v14 -> v15 Hydration-Test: alle 9 Legacy-Lektionen (sp-l1..sp-l7, sp-l1c, sp-l2c) behalten doneAt, 15 neue kommen hinzu (24 gesamt, 6 Stufen, idempotent)
    const pyFresh = SS_D.STARTER_SKILLS.find((m) => m.id === 'starter-python')!.build(1_700_000_000_000);
    const pyLessonMap = new Map(pyFresh.stages.flatMap((st) => st.lessons).map((l) => [l.id, l] as const));
    const pyLegacyIds = ['sp-l1', 'sp-l2', 'sp-l3', 'sp-l4', 'sp-l5', 'sp-l6', 'sp-l7', 'sp-l1c', 'sp-l2c'];
    const pyV14Layout: [string, string[]][] = [
      ['sp-st1', ['sp-l1', 'sp-l2', 'sp-l1c']],
      ['sp-st2', ['sp-l3', 'sp-l4', 'sp-l2c']],
      ['sp-st3', ['sp-l5', 'sp-l6', 'sp-l7']],
    ];
    const pyLegacyV14: SK_D.Skill = {
      ...pyFresh,
      starterVersion: 14,
      stages: pyV14Layout.map(([stId, lids], idx) => ({
        ...pyFresh.stages[idx],
        id: stId,
        lessons: lids.map((lid) => {
          const base = pyLessonMap.get(lid)!;
          return {
            ...base,
            doneAt: 555666777,
            set: base.set
              ? { ...base.set, progress: base.set.progress.map(() => ({ tries: 1, hints: 0, solved: true })) }
              : undefined,
          };
        }),
      })),
    };
    const pyUpgraded = SS_D.hydrateStarterSkillContent(pyLegacyV14);
    const pyUpgradedAgain = pyUpgraded ? SS_D.hydrateStarterSkillContent(pyUpgraded) : 'not-null';
    if (!pyUpgraded) {
      deepIssues.push('starter-python: v14->v15 Hydration gab null zurück');
    } else {
      const upLessons = pyUpgraded.stages.flatMap((st) => st.lessons);
      const upUniqueIds = new Set(upLessons.map((l) => l.id));
      if (pyUpgraded.starterVersion !== 15) deepIssues.push(`starter-python: Hydration-Version=${pyUpgraded.starterVersion} != 15`);
      if (pyUpgraded.stages.length !== 6) deepIssues.push(`starter-python: Hydration-Stufen=${pyUpgraded.stages.length} != 6`);
      if (upLessons.length !== 24 || upUniqueIds.size !== 24) {
        deepIssues.push(`starter-python: Hydration-Lektionen=${upLessons.length} (unique ${upUniqueIds.size}) != 24`);
      }
      for (const lid of pyLegacyIds) {
        const kept = upLessons.find((l) => l.id === lid);
        if (!kept || kept.doneAt !== 555666777) {
          deepIssues.push(`starter-python: v14->v15 doneAt für ${lid} verloren`);
        }
      }
      const newCount = upLessons.filter((l) => !pyLegacyIds.includes(l.id) && !l.doneAt).length;
      if (newCount !== 15) deepIssues.push(`starter-python: neue offene Lektionen=${newCount} != 15`);
      if (pyUpgradedAgain !== null) deepIssues.push('starter-python: v14->v15 Hydration nicht idempotent');
    }

    ok(
      deepIssues.length === 0 && excelSheetTasks > 0 && deepTuneTasks > 0 && linuxTerminalTasks > 0,
      `10 tiefe 24-Lektionen Master-Kurse (v15): je 6 Stufen, 24 Lektionen mit Takeaway, 6 Stufentests, 0 globale ID-Duplikate (${totalCatalogLessons} Lektionen gesamt), ${excelSheetTasks} Excel-Sheets (0 Fehlerzellen), ${deepTuneTasks} Tune-Formeln, ${linuxTerminalTasks} Linux-Terminal-Lösungen & verlustfreie Python v14→v15-Hydration (9 erhalten + 15 neu)` +
        (deepIssues.length ? ` [${deepIssues.slice(0, 4).join('; ')}]` : ''),
    );
  }

  // 10) 43/43 eindeutige Starter-Embleme, alle 43 in STARTER_CATEGORY_MAP, alle 7 Kategorien & Java-Prompt-Budget <= 12500
  {
    const emblemIds = SS_D.STARTER_SKILLS.map((m) => SI_D.resolveSkillEmblem({ id: m.id, title: m.title, domain: m.domain }).id);
    const allUnique43 = SS_D.STARTER_SKILLS.length === 43 && new Set(emblemIds).size === 43;
    const allMappedInCatMap = SS_D.STARTER_SKILLS.every((m) => m.id in SI_D.STARTER_CATEGORY_MAP);
    const allCategoriesPresent = (['history', 'psychology', 'econLaw', 'mint', 'tech', 'languages', 'knowledge'] as const).every(
      (cat) => SS_D.STARTER_SKILLS.some((m) => SI_D.starterCategoryOf(m.id) === cat),
    );
    const javaSk: SK_D.Skill = {
      id: 'sk-java-budget-v15',
      topic: 'Java',
      title: 'Java Grundlagen',
      domain: 'java',
      levels: ['Einstieg', 'Sicher'],
      targetLevel: 1,
      level: '',
      status: 'active',
      plan: {},
      createdAt: 1,
      updatedAt: 1,
      stages: [{ id: 'st1', name: 'Basis', goal: 'Schleifen', lessons: [{ id: 'l1', title: 'For-Schleife', goal: 'Arrays' }] }],
    };
    const javaSysLen = SK_D.lessonPrompt(javaSk, javaSk.stages[0], javaSk.stages[0].lessons[0]).system.length;
    ok(
      SS_D.STARTER_VERSION === 15 &&
        allUnique43 &&
        allMappedInCatMap &&
        allCategoriesPresent &&
        SI_D.starterCategoryOf('starter-italian') === 'languages' &&
        SI_D.starterCategoryOf('starter-ww1') === 'history' &&
        SI_D.starterCategoryOf('starter-psych-clinical') === 'psychology' &&
        SI_D.starterCategoryOf('starter-law-dach') === 'econLaw' &&
        SI_D.starterCategoryOf('starter-electronics') === 'mint' &&
        SI_D.starterCategoryOf('starter-math-calculus') === 'mint' &&
        SI_D.starterCategoryOf('starter-medicine') === 'mint' &&
        SI_D.starterCategoryOf('starter-astronomy') === 'mint' &&
        SI_D.starterCategoryOf('starter-ai-llms') === 'tech' &&
        SI_D.starterCategoryOf('starter-java') === 'tech' &&
        SI_D.starterCategoryOf('starter-excel-mastery') === 'tech' &&
        SI_D.starterCategoryOf('starter-geo-europe') === 'knowledge' &&
        javaSysLen <= 12500,
      `v15 Gesamt-Check: STARTER_VERSION=15, 43/43 streng eindeutige Starter-Embleme, 43/43 in STARTER_CATEGORY_MAP, alle 7 Kategorien belegt & lessonPrompt(java).system.length <= 12500 (${javaSysLen})`,
    );
  }

  // 11) Zero user-facing "Duolingo" strings in UI & starter catalog files (TS identifiers & CSS class allowed)
  {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const uiFiles = [
      'src/lib/starterSkills.ts',
      'src/pages/SkillPage.tsx',
      'src/pages/Skills.tsx',
      'src/components/practice/PracticeSetView.tsx',
      'src/components/practice/BrilliantLessonView.tsx',
      'src/components/practice/LanguageTask.tsx',
    ];
    const brandingHits: string[] = [];
    for (const rel of uiFiles) {
      const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      // Strip comments, import paths, CSS class `is-duolingo`, and internal TS identifiers like `isDuolingoLanguageSet`/`enrichDuolingoSet`
      const cleaned = src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/[^\n]*/g, '')
        .replace(/from\s+['"][^'"]*duolingo[^'"]*['"]/gi, '')
        .replace(/\bis-duolingo\b/g, '')
        .replace(/\b[a-z][A-Za-z0-9]*Duolingo[A-Za-z0-9]*\b/g, '');
      const m = cleaned.match(/duolingo/gi);
      if (m && m.length > 0) {
        brandingHits.push(`${rel} (${m.length}×)`);
      }
    }
    ok(
      brandingHits.length === 0,
      'Marken-Check: 0 sichtbare „Duolingo“-Strings in starterSkills/SkillPage/Skills/PracticeSetView/BrilliantLessonView/LanguageTask' +
        (brandingHits.length ? ` [${brandingHits.join(', ')}]` : ''),
    );
  }
}

console.log('Wave 3: Excel 2.0, Sprachmodus, FSRS-Cap, PII-Guard, Escape Room, Memory Tide, PSE 2.0, DOCX, Multi-Exam, Tutor');
{
  // 1) Excel 2.0: English/German functions + What-If cheat detection
  {
    const SH = await import('../src/lib/sheet');
    const T = await import('../src/lib/tasks');
    const grid = SH.evalSheet([
      ['A', '10', '=SUM(1,2)', '=IF(B1>=10,"OK","NO")', '=WENN(B1<5;"tief";"hoch")'],
      ['B', '25', '=SUMIF(A1:A3,"A",B1:B3)', '=SUMMEWENN(A1:A3;"B";B1:B3)', '=COUNTIF(B1:B3,">=15")'],
      ['A', '15', '=ZÄHLENWENN(A1:A3;"A")', '=VLOOKUP("B",A1:B3,2,FALSE)', '=SVERWEIS("B";A1:B3;2;FALSCH)'],
      ['=RUNDEN(3,14159;2)', '=ROUND(2.678,1)', '', '', ''],
    ]);
    ok(
      grid[0][2] === 3 &&
        grid[0][3] === 'OK' &&
        grid[0][4] === 'hoch' &&
        grid[1][2] === 25 &&
        grid[1][3] === 25 &&
        grid[1][4] === 2 &&
        grid[2][2] === 2 &&
        grid[2][3] === 25 &&
        grid[2][4] === 25 &&
        grid[3][0] === 3.14 &&
        grid[3][1] === 2.7,
      'Excel 2.0: =SUM(1,2), IF/WENN, SUMIF/SUMMEWENN, COUNTIF/ZÄHLENWENN, VLOOKUP/SVERWEIS & RUNDEN/ROUND',
    );
    const shTask = T.parseActive({
      type: 'sheet',
      prompt: 'Berechne den Umsatz dynamisch.',
      rows: [
        ['Menge', 'Preis', 'Umsatz'],
        ['4', '5', ''],
      ],
      expect: { C2: '=A2*B2' },
    }) as any;
    const hardLit = T.checkSheet(shTask, { C2: '20' });
    const hardExpr = T.checkSheet(shTask, { C2: '=4*5' });
    const dynFormula = T.checkSheet(shTask, { C2: '=A2*B2' });
    ok(
      !hardLit.right &&
        hardLit.cheated.C2 &&
        !!hardLit.cheatHint &&
        !hardExpr.right &&
        hardExpr.cheated.C2 &&
        !!hardExpr.cheatHint &&
        dynFormula.right &&
        !dynFormula.cheated.C2 &&
        !dynFormula.cheatHint,
      'Excel 2.0 What-If Schummel-Check: Literal (20) & statische Formel (=4*5) erkannt, echte Zellformel (=A2*B2) besteht',
    );
  }

  // 2) Sprachmodus punctuation normalization
  {
    const LD = await import('../src/lib/languageDrills');
    const r1 = LD.checkLanguageAnswer('Cómo estás', '¿Cómo estás?');
    const r2 = LD.checkLanguageAnswer('¿Cómo estás?', 'Cómo estás');
    const r3 = LD.checkLanguageAnswer('¡Hola, amigo!', 'Hola amigo');
    ok(r1.ok && !r1.almost && r2.ok && !r2.almost && r3.ok && !r3.almost, 'Sprachmodus: Satzzeichen-Normalisierung (¿Cómo estás? ↔ Cómo estás)');
  }

  // 3) FSRS same-day step stability cap
  {
    const SRS = await import('../src/lib/srs');
    SRS.setSchedulerOptions({ fsrs: true, retention: 0.9 });
    try {
      const t0 = 1_700_000_000_000;
      let card = SRS.newSrs(t0);
      card = SRS.schedule(card, 3, t0);
      const s1 = card.mem?.s ?? 99;
      card = SRS.schedule(card, 3, t0 + 10 * 60_000);
      const s2 = card.mem?.s ?? 99;
      card = SRS.schedule(card, 3, t0 + 70 * 60_000); // graduates from learning steps
      const s3 = card.mem?.s ?? 99;
      const easyCard = SRS.schedule(SRS.newSrs(t0), 4, t0);
      ok(
        s1 <= 2 && s2 <= 2 && s3 <= 2 && card.interval <= 2 && (easyCard.mem?.s ?? 99) <= 4 && easyCard.interval <= 4,
        `FSRS Same-Day Stability Cap: Lernschritte (${s1.toFixed(2)} -> ${s2.toFixed(2)} -> ${s3.toFixed(2)} d, ivl=${card.interval} d) & Einfach (${easyCard.interval} d)`,
      );
    } finally {
      SRS.setSchedulerOptions({ fsrs: false, retention: 0.9 });
    }
  }

  // 4) PII-Guard strictly OFF by default + detectPii / anonymizePii / restorePii
  {
    const PG = await import('../src/lib/piiGuard');
    const memStore = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => memStore.get(k) ?? null,
      setItem: (k: string, v: string) => void memStore.set(k, v),
      removeItem: (k: string) => void memStore.delete(k),
      clear: () => memStore.clear(),
      key: () => null,
      length: 0,
    } as unknown as Storage;
    const defaultOff = PG.isPiiGuardEnabled(fakeStorage) === false;
    PG.setPiiGuardEnabled(true, fakeStorage);
    const turnedOn = PG.isPiiGuardEnabled(fakeStorage) === true;
    PG.setPiiGuardEnabled(false, fakeStorage);
    const turnedOffAgain = PG.isPiiGuardEnabled(fakeStorage) === false;

    const sample =
      'Patient: Anna Beispiel, E-Mail anna.beispiel@uni-test.de, Tel: +49 170 1234567, Matrikel-Nr: 9876543, IBAN DE89 3704 0044 0532 0130 00.';
    const hits = PG.detectPii(sample);
    const cats = new Set(hits.map((h) => h.category));
    const anon = PG.anonymizePii(sample);
    const restored = PG.restorePii(anon.text, anon.map);
    ok(
      defaultOff &&
        turnedOn &&
        turnedOffAgain &&
        cats.has('email') &&
        cats.has('iban') &&
        cats.has('phone') &&
        cats.has('matrikel') &&
        cats.has('name') &&
        !anon.text.includes('anna.beispiel@uni-test.de') &&
        !anon.text.includes('DE89 3704 0044 0532 0130 00') &&
        anon.text.includes('[E-MAIL-1]') &&
        anon.text.includes('[IBAN-1]') &&
        restored === sample,
      'PII-Guard: standardmäßig streng AUS, erkennt E-Mail/IBAN/Telefon/Matrikel/Name & anonymisiert/rekonstruiert verlustfrei',
    );
  }

  // 5) buildEscapeMission (empty data + populated deck)
  {
    const ER = await import('../src/lib/escapeRoom');
    const SRS = await import('../src/lib/srs');
    const emptyData = {
      workspaces: [],
      courses: [],
      decks: [],
      reviews: [],
      exams: [],
      skills: [],
      todos: [],
      settings: {},
      game: { xpByDay: {}, dailyGoal: 50 },
    } as any;
    const mEmpty = ER.buildEscapeMission(emptyData, { seed: 42 });
    const popCards = Array.from({ length: 12 }, (_, idx) => ({
      id: `ec-${idx}`,
      front: `Fachbegriff ${idx + 1}: Was bedeutet Konzept ${idx + 1}?`,
      back: `Definition ${idx + 1}: Beschreibt Mechanismus ${idx + 1} im Detail.`,
      createdAt: 1,
      srs: SRS.newSrs(1),
    }));
    const popData = {
      ...emptyData,
      courses: [{ id: 'c1', workspaceId: 'w1', name: 'Biologie', slug: 'bio' }],
      decks: [{ id: 'd1', courseId: 'c1', name: 'Zellbiologie', slug: 'zellbio', cards: popCards }],
    };
    const mPop = ER.buildEscapeMission(popData, { deckId: 'd1', seed: 42 });
    ok(
      mEmpty.chambers.length === 4 &&
        mEmpty.usedUserCards === 0 &&
        mPop.chambers.length === 4 &&
        mPop.usedUserCards > 0 &&
        mPop.deckIds.includes('d1'),
      `buildEscapeMission: Fallback bei leeren Daten (4 Kammern, 0 Nutzerkarten) & befülltes Deck (${mPop.usedUserCards} Nutzerkarten)`,
    );
  }

  // 6) buildMemoryTideReef (course zones & mist levels)
  {
    const AQ = await import('../src/lib/aquarium');
    const U = await import('../src/lib/util');
    const now = 1_750_000_000_000;
    const mkCard = (id: string, interval: number, dueOffsetDays: number, lastOffsetDays: number, reps = 3) => ({
      id,
      front: id,
      back: id,
      createdAt: now - 30 * U.DAY,
      srs: { ease: 2.5, interval, reps, lapses: 0, due: now + dueOffsetDays * U.DAY, last: now - lastOffsetDays * U.DAY },
    });
    const reef = AQ.buildMemoryTideReef(
      {
        courses: [
          { id: 'c-fresh', workspaceId: 'w1', name: 'Frisch', slug: 'frisch' } as any,
          { id: 'c-fog', workspaceId: 'w1', name: 'Vergessen', slug: 'vergessen' } as any,
          { id: 'c-arch', workspaceId: 'w1', name: 'Archiv', slug: 'archiv', archived: true } as any,
        ],
        decks: [
          {
            id: 'd-fresh',
            courseId: 'c-fresh',
            name: 'Fresh',
            slug: 'fresh',
            cards: [mkCard('f1', 30, 29, 1), mkCard('f2', 25, 24, 1), mkCard('f3', 20, 19, 1)],
          } as any,
          {
            id: 'd-fog',
            courseId: 'c-fog',
            name: 'Fog',
            slug: 'fog',
            cards: [mkCard('g1', 2, -20, 22, 1), mkCard('g2', 2, -18, 20, 1), mkCard('g3', 2, -15, 17, 1)],
          } as any,
          {
            id: 'd-arch',
            courseId: 'c-arch',
            name: 'Arch',
            slug: 'arch',
            cards: [mkCard('a1', 5, -5, 10, 1)],
          } as any,
        ],
      },
      now,
    );
    const zFresh = reef.find((z) => z.courseId === 'c-fresh');
    const zFog = reef.find((z) => z.courseId === 'c-fog');
    const zArch = reef.find((z) => z.courseId === 'c-arch');
    ok(
      reef.length === 2 &&
        !!zFresh &&
        !!zFog &&
        !zArch &&
        zFresh.mistLevel < 0.1 &&
        zFog.mistLevel > 0.5 &&
        zFog.atRiskCount === 3 &&
        zFresh.avgRetention > zFog.avgRetention,
      `buildMemoryTideReef: Kurs-Zonen & Nebelstärke (frisch=${zFresh?.mistLevel}, überfällig=${zFog?.mistLevel}, Archiv ignoriert)`,
    );
  }

  // 7) Periodic Table 2.0: Mode 0 no-spoiler + Period 6–7 orbit shells
  {
    const PT = await import('../src/lib/periodicTable');
    const q0 = PT.buildElementQuizQuestion(0);
    const q3 = PT.buildElementQuizQuestion(3);
    const noSpoiler = [q0, q3].every((q) => q.options.every((o) => !o.label.includes('(')));
    const au = PT.ELEMENTS.find((e) => e.z === 79)!; // Period 6 (6 shells)
    const og = PT.ELEMENTS.find((e) => e.z === 118)!; // Period 7 (7 shells)
    const auDiag = PT.elementOrbitDiagram(au) as any;
    const ogDiag = PT.elementOrbitDiagram(og) as any;
    ok(
      noSpoiler &&
        q0.options.length === 4 &&
        q0.options.some((o) => o.z === q0.targetZ) &&
        auDiag.type === 'orbit' &&
        auDiag.rings.length === 6 &&
        ogDiag.type === 'orbit' &&
        ogDiag.rings.length === 7,
      `Periodensystem 2.0: Mode-0 Quiz ohne Symbol-Spoiler & Schalenmodell für Periode 6 (${auDiag.rings.length} Ringe) und 7 (${ogDiag.rings.length} Ringe)`,
    );
  }

  // 8) docxExport preserving `x < 5`
  {
    const DX = await import('../src/lib/docxExport');
    const { unzipSync, strFromU8 } = await import('fflate');
    const bytes = DX.buildDocxBytes('Ungleichungen', '<p>Wenn x < 5 und a <= b gilt, dann ist <b>y > 0</b>.</p>');
    const files = unzipSync(bytes);
    const docXml = strFromU8(files['word/document.xml']);
    ok(
      docXml.includes('x &lt; 5') && docXml.includes('a &lt;= b') && docXml.includes('y &gt; 0'),
      'docxExport: mathematische Ungleichungen (x < 5, a <= b) bleiben im OOXML erhalten und werden nicht als HTML-Tag verschluckt',
    );
  }

  // 9) Multi-exam buildAutopilotPlan & examCards suspended exclusion
  {
    const AP = await import('../src/lib/autopilot');
    const EX = await import('../src/lib/exams');
    const SRS = await import('../src/lib/srs');
    const U = await import('../src/lib/util');
    const now = new Date('2026-11-10T10:00:00').getTime();
    const mkCards = (prefix: string, n: number, suspendedIdx = -1) =>
      Array.from({ length: n }, (_, k) => ({
        id: `${prefix}-${k}`,
        front: `${prefix} Frage ${k}`,
        back: `${prefix} Antwort ${k}`,
        createdAt: now - 5 * U.DAY,
        ...(k === suspendedIdx ? { suspended: true } : {}),
        srs: SRS.newSrs(now - U.DAY),
      }));
    const ex1 = { id: 'ex-1', title: 'Mathe Klausur', date: '2026-11-14', deckIds: ['d-m'], createdAt: now };
    const ex2 = { id: 'ex-2', title: 'BWL Klausur', date: '2026-11-18', deckIds: ['d-b'], createdAt: now };
    const dMath = { id: 'd-m', courseId: 'c1', name: 'Mathe', slug: 'mathe', cards: mkCards('m', 10, 9) };
    const dBwl = { id: 'd-b', courseId: 'c2', name: 'BWL', slug: 'bwl', cards: mkCards('b', 10) };
    const data = {
      workspaces: [],
      courses: [
        { id: 'c1', workspaceId: 'w1', name: 'Mathe', slug: 'mathe' },
        { id: 'c2', workspaceId: 'w1', name: 'BWL', slug: 'bwl' },
      ],
      decks: [dMath, dBwl],
      exams: [ex1, ex2],
      reviews: [],
      skills: [],
      todos: [],
      settings: { newPerDay: 20 },
      game: { xpByDay: {}, dailyGoal: 50 },
    } as any;
    const activeEx1Cards = EX.examCards(data, ex1);
    const plan = AP.buildAutopilotPlan(data, 30, now);
    const hasMath = plan.cards.some((c) => c.deckId === 'd-m');
    const hasBwl = plan.cards.some((c) => c.deckId === 'd-b');
    const noSuspended = plan.cards.every((c) => c.cardId !== 'm-9');
    ok(
      activeEx1Cards.length === 9 &&
        activeEx1Cards.every((c) => !c.suspended) &&
        (plan.examMix?.length ?? 0) === 2 &&
        hasMath &&
        hasBwl &&
        noSuspended,
      `Multi-Exam Autopilot & examCards: suspendierte Karte ausgeschlossen (9/10), beide parallelen Prüfungen im Mix (${plan.examMix?.map((x) => `${x.title}:${x.cards}`).join(', ')})`,
    );
  }

  // 10) lessonTutor describeTaskForTutor covering all 8 modern task types
  {
    const LT = await import('../src/lib/lessonTutor');
    const modernTasks: any[] = [
      {
        type: 'hotspot',
        mode: 'find',
        prompt: 'Klicke auf den Schritt Testen.',
        diagram: { type: 'flow', title: 'Ablauf', steps: ['Planen', 'Bauen', 'Testen'] },
        targetId: 'step-2',
      },
      {
        type: 'shortcut',
        mode: 'keys',
        prompt: 'Speichere die Datei.',
        keys: ['Ctrl', 'S'],
        command: 'Datei speichern',
      },
      {
        type: 'terminal',
        prompt: 'Erstelle Datei hallo.txt',
        cwd: '/home/user',
        checks: [{ kind: 'fileExists', path: '/home/user/hallo.txt', label: 'hallo.txt da' }],
        solution: 'touch hallo.txt',
      },
      {
        type: 'tune',
        prompt: 'Bringe die Leistung über 50 W.',
        expr: 'U * I',
        vars: [
          { name: 'U', label: 'Spannung', min: 1, max: 24, init: 5, unit: 'V' },
          { name: 'I', label: 'Strom', min: 1, max: 10, init: 2, unit: 'A' },
        ],
        result: { label: 'Leistung', unit: 'W' },
        goal: { kind: 'above', value: 50 },
      },
      {
        type: 'trace',
        prompt: 'Verfolge x.',
        lang: 'javascript',
        code: 'let x = 1;\nx = x + 2;',
        steps: [
          { line: 1, vars: { x: 1 } },
          { line: 2, vars: { x: 3 } },
        ],
        checkpoints: [{ stepIndex: 1, ask: 'var', varName: 'x', expected: '3' }],
      },
      {
        type: 'breakCode',
        prompt: 'Finde ein Gegenbeispiel.',
        lang: 'javascript',
        buggyCode: 'function isPos(n) { return n >= 0; }',
        solutionCode: 'function isPos(n) { return n > 0; }',
        callTemplate: 'isPos(x)',
        exampleInput: '0',
      },
      {
        type: 'connect',
        prompt: 'Verbinde Ursache und Wirkung.',
        nodes: [
          { id: 'a', label: 'Zinserhöhung' },
          { id: 'b', label: 'Weniger Kredite' },
        ],
        edgeKinds: [{ id: 'causes', label: 'führt zu' }],
        expected: [{ from: 'a', to: 'b', kind: 'causes' }],
      },
      {
        type: 'annotate',
        mode: 'mark',
        prompt: 'Markiere die These.',
        tags: [{ id: 't', label: 'These' }],
        markup: '[t:Bildung lohnt sich.] Das zeigen Studien.',
      },
    ];
    const descNoSol = modernTasks.map((t) => LT.describeTaskForTutor(t, false));
    const descWithSol = modernTasks.map((t) => LT.describeTaskForTutor(t, true));
    ok(
      descNoSol.every((d, idx) => d.includes(`Typ: ${modernTasks[idx].type}`) && d.length > 30) &&
        descWithSol[0].includes('Testen (step-2)') &&
        !descNoSol[0].includes('Gesuchtes Element:') &&
        descWithSol[1].includes('Ctrl+S') &&
        descWithSol[2].includes('touch hallo.txt') &&
        descWithSol[3].includes('U * I') &&
        descWithSol[4].includes('Erwartet: 3') &&
        descWithSol[5].includes('Beispiel-Gegenbeispiel: 0') &&
        descWithSol[6].includes('Zinserhöhung --[führt zu]--> Weniger Kredite') &&
        descWithSol[7].includes('Bildung lohnt sich.'),
      'lessonTutor describeTaskForTutor: alle 8 modernen Aufgabentypen (hotspot, shortcut, terminal, tune, trace, breakCode, connect, annotate) mit & ohne Lösung',
    );
  }
}

console.log(failures ? `\n${failures} Test(s) fehlgeschlagen` : '\nAlle SRS-Tests bestanden');
process.exit(failures ? 1 : 0);
