import { useState } from 'react';
import { Link } from 'react-router-dom';
import { hasKey, quickAnalogy } from '../lib/ai';
import { cardBackText, cardFrontText } from '../lib/content';
import { deckUrl, updateCard, useData, type Card, type Deck } from '../lib/store';
import { notify } from '../lib/undo';
import { CardEditor } from '../pages/tabs/CardsTab';
import { IconBulb, IconEdit, IconPlay, IconRefresh, IconSparkle } from './Icons';

export type MissedEntry = { deck: Deck; card: Card };

/**
 * Shared weakness recap shown at the end of a StudySession or LearnTab round:
 * lists the concepts missed most often with 1-click actions to add a mnemonic, simplify/edit, or practice in Feynman mode.
 */
export function WeaknessRecap({
  items,
  onRetryAll,
  retryLabel = 'Nochmal üben',
}: {
  items: MissedEntry[];
  onRetryAll?: () => void;
  retryLabel?: string;
}) {
  const data = useData();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MissedEntry | null>(null);
  const [hintDraftFor, setHintDraftFor] = useState<string | null>(null);
  const [hintText, setHintText] = useState('');

  if (!items.length) return null;

  const generateHint = async (entry: MissedEntry) => {
    if (!hasKey('chat')) {
      setHintDraftFor(entry.card.id);
      setHintText(entry.card.hint ?? '');
      return;
    }
    setBusyId(entry.card.id);
    try {
      const tip = await quickAnalogy(cardFrontText(entry.card), cardBackText(entry.card));
      const clean = tip.trim().replace(/\s+/g, ' ').slice(0, 240);
      if (clean) {
        updateCard(entry.deck.id, entry.card.id, { hint: clean });
        notify('Eselsbrücke direkt als Karten-Hinweis gespeichert');
      }
    } catch (e) {
      notify(`Konnte Eselsbrücke nicht laden: ${(e as Error).message}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="learn-missed-box weakness-recap">
      <div className="learn-missed-head">
        <b>Schwäche-Analyse · {items.length} {items.length === 1 ? 'Konzept' : 'Konzepte'}</b>
        {onRetryAll && (
          <button type="button" className="btn outline sm" onClick={onRetryAll}>
            <IconRefresh size={13} /> {retryLabel}
          </button>
        )}
      </div>
      <ul className="weakness-list">
        {items.slice(0, 5).map((entry) => {
          const { deck, card } = entry;
          const liveCard = data.decks.find((d) => d.id === deck.id)?.cards.find((c) => c.id === card.id) ?? card;
          const isEditingHint = hintDraftFor === liveCard.id;
          return (
            <li key={`${deck.id}-${liveCard.id}`} className="weakness-item">
              <div className="weakness-card-text">
                <b>{cardFrontText(liveCard).slice(0, 110)}</b>
                <small className="muted">{deck.name}</small>
                {liveCard.hint && (
                  <small className="weakness-hint-saved">
                    <IconBulb size={11} /> Hinweis: {liveCard.hint}
                  </small>
                )}
              </div>
              <div className="weakness-actions">
                <button
                  type="button"
                  className="btn ghost sm"
                  disabled={busyId === liveCard.id}
                  title={hasKey('chat') ? 'KI erstellt eine kurze Eselsbrücke und speichert sie an der Karte' : 'Eigenen Merksatz hinterlegen'}
                  onClick={() => void generateHint(entry)}
                >
                  {hasKey('chat') ? <IconSparkle size={12} /> : <IconBulb size={12} />}
                  {busyId === liveCard.id ? 'Denkt …' : 'Eselsbrücke'}
                </button>
                <button type="button" className="btn ghost sm" onClick={() => setEditing({ deck, card: liveCard })} title="Karte aufteilen oder einfacher formulieren">
                  <IconEdit size={12} /> Vereinfachen
                </button>
                <Link to={deckUrl(data, deck, 'feynman')} className="btn ghost sm" title="Im Feynman-Modus laut oder frei erklären">
                  <IconPlay size={12} /> Feynman
                </Link>
              </div>
              {isEditingHint && (
                <div className="row-gap" style={{ marginTop: 6 }}>
                  <input
                    className="input sm grow"
                    placeholder="Kurze Eselsbrücke oder Merksatz eingeben …"
                    value={hintText}
                    onChange={(e) => setHintText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && hintText.trim()) {
                        updateCard(deck.id, liveCard.id, { hint: hintText.trim() });
                        setHintDraftFor(null);
                        notify('Hinweis gespeichert');
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => {
                      updateCard(deck.id, liveCard.id, { hint: hintText.trim() || undefined });
                      setHintDraftFor(null);
                      notify('Hinweis gespeichert');
                    }}
                  >
                    Speichern
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {editing && (
        <CardEditor
          deck={editing.deck}
          card={editing.card}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
