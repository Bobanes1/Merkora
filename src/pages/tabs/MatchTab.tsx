import { useState } from 'react';
import { MatchGame, type MatchMode } from '../../components/MatchGame';
import { IconMatch, IconPlay } from '../../components/Icons';
import { cardBackText, cardFrontText } from '../../lib/content';
import { formatTime, playableMatchCount } from '../../lib/match';
import type { Deck } from '../../lib/store';

/** The matching game as its own tab: choose practicing all flashcards or a quick 6-pair time sprint. */
export default function MatchTab({ deck }: { deck: Deck }) {
  const [startMode, setStartMode] = useState<MatchMode | null>(null);
  const playable = playableMatchCount(deck.cards.map((c) => ({ front: cardFrontText(c), back: cardBackText(c) })));

  if (startMode) return <MatchGame deck={deck} initialMode={startMode} onClose={() => setStartMode(null)} />;
  return (
    <div className="empty match-start">
      <span className="match-start-icon">
        <IconMatch size={34} />
      </span>
      <b>Zuordnen</b>
      <p className="muted">
        Ordne Fragen und Antworten als Paare zu – jetzt über alle Karteikarten dieses Decks (in kompakten Runden à 6 Paare). Fällige und schwierige Karten kommen zuerst dran; dein Lernplan bleibt unverändert.
      </p>
      {deck.matchBest ? <p className="match-best">Bestzeit (Schnellrunde): {formatTime(deck.matchBest)}</p> : null}
      <div className="row-gap center" style={{ flexWrap: 'wrap' }}>
        <button type="button" className="btn primary" onClick={() => setStartMode('all')} disabled={playable < 2}>
          <IconPlay size={13} /> {playable > 6 ? `Alle ${playable} Karten üben` : `Alle ${playable} Paare spielen`}
        </button>
        {playable > 6 && (
          <button type="button" className="btn outline" onClick={() => setStartMode('quick')}>
            Schnellrunde (6 Paare)
          </button>
        )}
      </div>
      <p className="muted small">
        {playable < 2
          ? 'Dafür braucht es mindestens 2 Karten mit Frage und Antwort.'
          : `${playable} ${playable === 1 ? 'Karte' : 'Karten'} verfügbar · lange Texte werden für die Kacheln automatisch kompakt gekürzt.`}
      </p>
    </div>
  );
}
