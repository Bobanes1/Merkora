import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import { isLeech } from '../lib/cardLinks';
import { cardBackText, cardFrontText, cardHasMedia } from '../lib/content';
import { hasCloze, renderClozeAnswer, renderClozeQuestion } from '../lib/deckTools';
import { buildMatchRounds, formatTime, isPair, makeTiles, type Tile } from '../lib/match';
import { emitBurst } from '../lib/sparks';
import { useTrackStudyTime } from '../lib/studyTime';
import { playUi } from '../lib/uiSound';
import { addXp, boostCardsForRetest, logReview, updateDeck, useStore, type Deck } from '../lib/store';
import { Confetti } from './Mascot';

const PENALTY = 1000;
const ROUND_SIZE = 6;

export type MatchMode = 'all' | 'quick';

/**
 * Matching game supporting both practicing ALL cards across balanced rounds (`mode="all"`)
 * with missed-card retry, and a single 6-pair time sprint (`mode="quick"`).
 */
export function MatchGame({
  deck,
  initialMode = 'all',
  onClose,
}: {
  deck: Deck;
  initialMode?: MatchMode;
  onClose: () => void;
}) {
  const candidates = useMemo(
    () =>
      deck.cards
        .filter((c) => !c.suspended)
        .map((c) => {
          const rawF = cardFrontText(c);
          const rawB = cardBackText(c);
          const front = hasCloze(rawF) ? renderClozeQuestion(rawF, false) : rawF;
          const back = hasCloze(rawB)
            ? renderClozeAnswer(rawB, false).replace(/\*\*/g, '')
            : rawB.trim() || (hasCloze(rawF) ? renderClozeAnswer(rawF, false).replace(/\*\*/g, '') : '');
          return {
            id: c.id,
            front,
            back,
            due: c.srs.due,
            leech: isLeech(c),
            media: cardHasMedia(c),
          };
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck.id, deck.cards.length],
  );

  const [mode, setMode] = useState<MatchMode>(initialMode);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [retryIds, setRetryIds] = useState<string[] | null>(null);
  const [roundIdx, setRoundIdx] = useState(0);

  const rounds = useMemo(() => {
    const pool = retryIds?.length
      ? candidates.filter((c) => retryIds.includes(c.id))
      : candidates;
    const allRounds = buildMatchRounds(pool, ROUND_SIZE);
    if (mode === 'quick' && !retryIds?.length) return allRounds.slice(0, 1);
    return allRounds;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidates, mode, sessionSeed, retryIds]);

  const currentPairs = rounds[roundIdx] ?? [];
  const tiles = useMemo(() => makeTiles(currentPairs), [currentPairs]);

  const [picked, setPicked] = useState<Tile | null>(null);
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [matchedBeforeRound, setMatchedBeforeRound] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [penaltyPop, setPenaltyPop] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const calmMode = useStore((s) => s.data.settings.experienceMode === 'calm');
  const [roundTransition, setRoundTransition] = useState(false);
  const [result, setResult] = useState<{ ms: number; best: boolean; xp: number } | null>(null);

  const wrongTimer = useRef<number>();
  const nextTimer = useRef<number>();
  const reportedMissesRef = useRef<Set<string>>(new Set());

  const totalPairs = rounds.reduce((s, r) => s + r.length, 0);
  const matchedInCurrent = gone.size / 2;
  const matchedTotal = matchedBeforeRound + matchedInCurrent;
  const finished = result !== null;
  useTrackStudyTime(start !== null && !finished);

  useEffect(() => {
    if (start === null || finished) return;
    const t = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(t);
  }, [start, finished]);

  useEffect(() => {
    return () => {
      window.clearTimeout(wrongTimer.current);
      window.clearTimeout(nextTimer.current);
    };
  }, []);

  const resetRun = (nextMode: MatchMode, nextRetry: string[] | null = null) => {
    window.clearTimeout(wrongTimer.current);
    window.clearTimeout(nextTimer.current);
    reportedMissesRef.current.clear();
    setMode(nextMode);
    setRetryIds(nextRetry);
    setSessionSeed((s) => s + 1);
    setRoundIdx(0);
    setPicked(null);
    setGone(new Set());
    setWrong([]);
    setMistakes(0);
    setMissedIds([]);
    setStreak(0);
    setMatchedBeforeRound(0);
    setPenalty(0);
    setPenaltyPop(0);
    setStart(null);
    setRoundTransition(false);
    setResult(null);
  };

  const click = (t: Tile, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (finished || roundTransition || gone.has(t.key)) return;
    if (start === null) setStart(Date.now());
    if (!picked) {
      setPicked(t);
      return;
    }
    if (picked.key === t.key) {
      setPicked(null);
      return;
    }
    if (isPair(picked, t)) {
      playUi('right');
      const next = new Set(gone).add(picked.key).add(t.key);
      setGone(next);
      setPicked(null);
      setStreak((s) => s + 1);
      if (next.size === tiles.length) {
        const hasMoreRounds = roundIdx + 1 < rounds.length;
        if (hasMoreRounds) {
          setRoundTransition(true);
          window.clearTimeout(nextTimer.current);
          nextTimer.current = window.setTimeout(() => {
            setMatchedBeforeRound((m) => m + currentPairs.length);
            setRoundIdx((r) => r + 1);
            setGone(new Set());
            setPicked(null);
            setWrong([]);
            setRoundTransition(false);
          }, 520);
        } else {
          const rawMs = Date.now() - (start ?? Date.now()) + penalty;
          const isQuickRecordRun = mode === 'quick' && !retryIds?.length;
          const best = isQuickRecordRun && (!deck.matchBest || rawMs < deck.matchBest);
          if (best) updateDeck(deck.id, { matchBest: rawMs });
          const xp = Math.min(40, totalPairs * 3);
          if (xp > 0) addXp(xp);
          emitBurst(e, best ? 'combo' : 'sparks');
          setResult({ ms: rawMs, best, xp });
        }
      }
    } else {
      playUi('wrong');
      setWrong([picked.key, t.key]);
      setMistakes((m) => m + 1);
      setStreak(0);
      setPenaltyPop((k) => k + 1);
      setMissedIds((cur) => {
        const s = new Set(cur);
        s.add(picked.pairId);
        s.add(t.pairId);
        return [...s];
      });
      // Feed mismatch gently back into SRS retest queue (once per card per run)
      const freshMissed = [picked.pairId, t.pairId].filter((id) => !reportedMissesRef.current.has(id));
      if (freshMissed.length) {
        for (const id of freshMissed) {
          reportedMissesRef.current.add(id);
          logReview(deck.id, id, 1);
        }
        boostCardsForRetest(deck.id, freshMissed);
      }
      setPenalty((p) => p + PENALTY);
      setPicked(null);
      window.clearTimeout(wrongTimer.current);
      wrongTimer.current = window.setTimeout(() => setWrong([]), 450);
    }
  };

  if (totalPairs < 2) {
    return (
      <div className="empty">
        <b>Zu wenige passende Karten</b>
        <p className="muted">Für das Zuordnen-Spiel brauchst du mindestens 2 Karten mit Frage und Antwort.</p>
        <button type="button" className="btn outline" onClick={onClose}>
          Zurück
        </button>
      </div>
    );
  }

  const totalPlayable = buildMatchRounds(candidates, ROUND_SIZE).reduce((s, r) => s + r.length, 0);
  const elapsed = start === null ? 0 : (finished ? result!.ms - penalty : now - start) + penalty;
  const accuracy =
    totalPairs + mistakes > 0 ? Math.max(0, Math.round((totalPairs / (totalPairs + mistakes)) * 100)) : 100;
  const pct = totalPairs > 0 ? Math.round((matchedTotal / totalPairs) * 100) : 0;

  return (
    <div className="match">
      {result?.best && !calmMode && <Confetti count={60} />}
      <div className="match-top">
        <b>{retryIds?.length ? 'Fehler-Runde' : 'Zuordnen'}</b>
        {rounds.length > 1 ? (
          <span className="match-round-pill">
            Runde {roundIdx + 1} / {rounds.length} · {matchedTotal}/{totalPairs} Karten
          </span>
        ) : (
          <span className="muted small">Finde zu jeder Frage die passende Antwort.</span>
        )}
        <span className="grow" />
        {!finished && totalPlayable > ROUND_SIZE && !retryIds?.length && (
          <div className="seg compact match-mode-seg" role="radiogroup" aria-label="Modus wählen">
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'all'}
              className={mode === 'all' ? 'on' : ''}
              onClick={() => mode !== 'all' && resetRun('all')}
            >
              Alle ({totalPlayable})
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'quick'}
              className={mode === 'quick' ? 'on' : ''}
              onClick={() => mode !== 'quick' && resetRun('quick')}
            >
              Schnellrunde
            </button>
          </div>
        )}
        {streak >= 3 && !finished && (
          <span key={streak} className="match-streak-pill">
            {streak}× in Folge
          </span>
        )}
        <span className="match-time" aria-live="off">
          {formatTime(elapsed)}
          {penaltyPop > 0 && (
            <span key={penaltyPop} className="match-penalty-pop" aria-hidden="true">
              +1s
            </span>
          )}
        </span>
        {mode === 'quick' && deck.matchBest && !retryIds?.length && (
          <span className="muted small">Bestzeit {formatTime(deck.matchBest)}</span>
        )}
      </div>

      {!finished && totalPairs > ROUND_SIZE && (
        <div className="match-prog" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="match-prog-fill" style={{ width: `${pct}%` }} />
        </div>
      )}

      {finished ? (
        <div className="empty match-done">
          <b>{result!.best ? 'Neue Bestzeit!' : rounds.length > 1 ? `Alle ${totalPairs} Karten zugeordnet!` : 'Geschafft!'}</b>
          <p className="match-result">{formatTime(result!.ms)}</p>
          <p className="muted small">
            {totalPairs} {totalPairs === 1 ? 'Paar' : 'Paare'} · {accuracy} % Trefferquote
            {penalty > 0 ? ` · davon ${penalty / 1000} s Strafzeit` : ''}
            {result!.xp > 0 && <> · <b>+{result!.xp} XP</b></>}
          </p>
          {missedIds.length > 0 && (
            <p className="muted small">
              {missedIds.length} unsichere {missedIds.length === 1 ? 'Karte wurde' : 'Karten wurden'} für deine nächste Lernrunde vorgemerkt.
            </p>
          )}
          <div className="row-gap center" style={{ flexWrap: 'wrap' }}>
            {missedIds.length >= 2 && (
              <button type="button" className="btn outline" onClick={() => resetRun('all', missedIds)}>
                Fehler wiederholen ({missedIds.length})
              </button>
            )}
            <button type="button" className="btn primary" onClick={() => resetRun(mode, null)}>
              Nochmal
            </button>
            <button type="button" className="btn ghost" onClick={onClose}>
              Zurück
            </button>
          </div>
        </div>
      ) : (
        <div className="match-grid">
          {tiles.map((t, idx) => {
            const isGone = gone.has(t.key);
            const isPicked = picked?.key === t.key;
            const isWrong = wrong.includes(t.key);
            return (
              <button
                key={`${roundIdx}-${t.key}-${sessionSeed}`}
                type="button"
                className={
                  'match-tile' +
                  (isPicked ? ' picked' : '') +
                  (isWrong ? ' wrong' : '') +
                  (isGone ? ' gone' : '') +
                  (t.side === 'back' ? ' back' : ' front')
                }
                style={{ '--tile-delay': `${idx * 24}ms` } as CSSProperties}
                disabled={isGone || roundTransition}
                aria-pressed={isPicked}
                onClick={(e) => click(t, e)}
              >
                <span className="match-tile-role">{t.side === 'front' ? 'Frage' : 'Antwort'}</span>
                <span className="match-tile-text">{t.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {!finished && (
        <div className="row-gap center">
          <button type="button" className="btn ghost sm" onClick={onClose}>
            Beenden
          </button>
        </div>
      )}
    </div>
  );
}
