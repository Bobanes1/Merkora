import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { answerBossCard, bossPhaseOf, createBossRush, pickBossCards } from '../lib/bossRush';
import { emitBurst } from '../lib/sparks';
import { addXp, useStore, type Deck } from '../lib/store';
import { noteStudyActivity, useTrackStudyTime } from '../lib/studyTime';
import { playUi } from '../lib/uiSound';
import { CardContent, lookOf } from './CardContent';
import { Confetti, Mascot } from './Mascot';
import { Modal } from './Modal';
import { IconCheck, IconFlame, IconHeart, IconPlay, IconRefresh } from './Icons';

/**
 * 5-Minute Exam Boss Rush Sprint with Pip:
 * turns the hardest/due cards of a deck into a 3-phase boss encounter with HP bar, speed crits, combos, and 1-click rescue review.
 */
export function BossRushModal({
  deck,
  onClose,
  onReviewMissed,
}: {
  deck: Deck;
  onClose: () => void;
  onReviewMissed?: (cardIds: string[]) => void;
}) {
  const calmMode = useStore((s) => s.data.settings.experienceMode === 'calm');
  const initialCards = useMemo(
    () =>
      pickBossCards(
        deck.cards
          .filter((c) => !c.suspended)
          .map((c) => ({ id: c.id, front: c.front, back: c.back, lapses: c.srs.lapses, due: c.srs.due })),
        Date.now(),
        10,
      ),
    [deck.cards],
  );

  const [state, setState] = useState(() => createBossRush(initialCards));
  const stateRef = useRef(state);
  stateRef.current = state;
  useTrackStudyTime(state.status === 'playing');
  const [revealed, setRevealed] = useState(false);
  const [dmgPop, setDmgPop] = useState<{ key: number; text: string; crit: boolean } | null>(null);
  const [heartShaking, setHeartShaking] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const shownAtRef = useRef(Date.now());
  const arenaRef = useRef<HTMLDivElement>(null);
  const dmgTimerRef = useRef<number>();
  const shakeTimerRef = useRef<number>();

  useEffect(() => () => {
    window.clearTimeout(dmgTimerRef.current);
    window.clearTimeout(shakeTimerRef.current);
  }, []);

  const phase = bossPhaseOf(state);
  const curLite = state.cards[state.index];
  const curCard = curLite ? deck.cards.find((c) => c.id === curLite.id) : undefined;
  const hpPct = state.bossMaxHp > 0 ? Math.max(0, Math.round((state.bossHp / state.bossMaxHp) * 100)) : 0;

  useEffect(() => {
    shownAtRef.current = Date.now();
  }, [state.index, state.hits, state.misses.length]);

  const answer = useCallback((correct: boolean) => {
    const cur = stateRef.current;
    if (cur.status !== 'playing') return;
    noteStudyActivity();
    const elapsed = Date.now() - shownAtRef.current;
    const next = answerBossCard(cur, correct, elapsed);
    setState(next);
    setRevealed(false);

    if (next.lastEvent?.kind === 'crit' || next.lastEvent?.kind === 'hit') {
      const isCrit = next.lastEvent.kind === 'crit';
      setDmgPop({
        key: Date.now(),
        text: isCrit ? `-${next.lastEvent.dmg} HP · KRIT!` : `-${next.lastEvent.dmg} HP`,
        crit: isCrit,
      });
      window.clearTimeout(dmgTimerRef.current);
      dmgTimerRef.current = window.setTimeout(() => setDmgPop(null), 580);
    }

    if (next.status === 'won') {
      playUi('level');
      emitBurst(arenaRef.current, 'combo');
      const xp = Math.min(60, next.hits * 4 + 15);
      addXp(xp);
      setEarnedXp(xp);
    } else if (next.status === 'lost') {
      playUi('wrong');
      setHeartShaking(true);
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setHeartShaking(false), 450);
      const xp = Math.min(60, next.hits * 4);
      if (xp > 0) addXp(xp);
      setEarnedXp(xp);
    } else if (next.lastEvent?.kind === 'crit') {
      playUi('combo');
      emitBurst(arenaRef.current, 'combo');
    } else if (next.lastEvent?.kind === 'hit') {
      playUi('right');
    } else if (next.lastEvent?.kind === 'miss') {
      playUi('wrong');
      setHeartShaking(true);
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setHeartShaking(false), 450);
    }
  }, []);

  useEffect(() => {
    if (state.status !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && (e.key === '1' || e.key === 'Enter')) {
        e.preventDefault();
        answer(true);
      } else if (revealed && e.key === '2') {
        e.preventDefault();
        answer(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revealed, state.status, answer]);

  const restart = () => {
    setState(createBossRush(initialCards));
    setRevealed(false);
    setDmgPop(null);
    setHeartShaking(false);
    setEarnedXp(0);
  };

  const pipMood =
    state.status === 'won'
      ? 'cheer'
      : state.status === 'lost'
        ? 'wave'
        : state.lastEvent?.kind === 'crit'
          ? 'cheer'
          : state.lastEvent?.kind === 'miss'
            ? 'think'
            : 'happy';

  return (
    <Modal title={`Prüfungs-Bosskampf · ${deck.name}`} onClose={onClose}>
      <div className="boss-arena" ref={arenaRef}>
        {state.status === 'won' && !calmMode && <Confetti count={60} />}

        <div className="boss-hud">
          <div className="boss-title-row">
            <div>
              <span className="badge">{`Phase ${phase.phase} / 3`}</span>
              <h3>{phase.name}</h3>
            </div>
            <div className={`boss-hearts${heartShaking ? ' boss-heart-shake' : ''}`} aria-label={`${state.hearts} von ${state.maxHearts} Herzen`}>
              {Array.from({ length: state.maxHearts }, (_, i) => (
                <span key={i} className={`boss-heart${i < state.hearts ? ' on' : ''}`}>
                  <IconHeart size={16} />
                </span>
              ))}
            </div>
          </div>

          <div className="boss-hp-wrap" style={{ position: 'relative' }}>
            <div className="boss-hp-bar">
              <i style={{ width: `${hpPct}%` }} />
            </div>
            {dmgPop && (
              <span key={dmgPop.key} className={`boss-dmg-pop${dmgPop.crit ? ' crit' : ''}`} aria-live="polite">
                {dmgPop.text}
              </span>
            )}
            <div className="boss-hp-meta">
              <small className="muted">Boss-HP: <b>{state.bossHp} / {state.bossMaxHp}</b></small>
              {state.combo >= 2 && (
                <span className="boss-combo">
                  <IconFlame size={13} /> {state.combo}× Kombo
                </span>
              )}
            </div>
          </div>
        </div>

        {state.status === 'playing' && curCard ? (
          <div className="boss-stage">
            <div className="boss-pip-row">
              <Mascot mood={pipMood} size={54} />
              <small className="muted">
                {state.lastEvent ? state.lastEvent.text : phase.tagline}
              </small>
            </div>

            <div className="boss-card-box">
              <div className="boss-card-front">
                <CardContent text={curCard.front} html={curCard.html} look={lookOf(deck, curCard)} />
              </div>

              {revealed && (
                <div className="boss-card-back">
                  <small className="muted">Antwort</small>
                  <CardContent text={curCard.back} html={curCard.html} look={lookOf(deck, curCard)} />
                </div>
              )}
            </div>

            <div className="boss-actions">
              {!revealed ? (
                <button type="button" className="btn primary" onClick={() => setRevealed(true)}>
                  Antwort aufdecken <kbd>Leertaste</kbd>
                </button>
              ) : (
                <>
                  <button type="button" className="btn outline" onClick={() => answer(false)}>
                    Nicht gewusst <kbd>2</kbd>
                  </button>
                  <button type="button" className="btn primary" onClick={() => answer(true)}>
                    <IconCheck size={14} /> Gewusst – Angriff! <kbd>Enter</kbd>
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="boss-end">
            <Mascot mood={state.status === 'won' ? 'cheer' : 'think'} size={82} />
            <h3>{state.status === 'won' ? 'Boss besiegt! Prüfungsreif!' : 'Knapp daneben – jetzt gezielt nacharbeiten!'}</h3>
            <p className="muted small">
              {state.hits} Treffer · Beste Kombo: {state.bestCombo}× · {state.misses.length}{' '}
              {state.misses.length === 1 ? 'Lücke' : 'Lücken'} gefunden
              {earnedXp > 0 && <> · <b>+{earnedXp} XP</b></>}
            </p>

            {state.misses.length > 0 && (
              <div className="boss-missed">
                <small className="muted">Nacharbeiten-Stapel:</small>
                <ul>
                  {state.misses.slice(0, 5).map((m) => (
                    <li key={m.id}>{m.front.replace(/<[^>]+>/g, '').slice(0, 90)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="row-gap" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              {state.misses.length > 0 && onReviewMissed && (
                <button
                  type="button"
                  className="btn primary sm"
                  onClick={() => {
                    onReviewMissed(state.misses.map((m) => m.id));
                    onClose();
                  }}
                >
                  <IconPlay size={13} /> Nur diese {state.misses.length} Lücken üben
                </button>
              )}
              <button type="button" className="btn outline sm" onClick={restart}>
                <IconRefresh size={13} /> Nochmal kämpfen
              </button>
              <button type="button" className="btn ghost sm" onClick={onClose}>
                Schließen
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
