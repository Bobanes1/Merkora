import type { ComponentType } from 'react';
import { IconBulb, IconCards, IconChart, IconDoc, IconFlame, IconHeadphones, IconMatch, IconMindmap, IconNote, IconPath, IconPlay, IconQuiz, IconPractice, IconTarget } from '../../components/Icons';
import { pathProgress } from '../../lib/path';
import { masteryPercent } from '../../lib/stats';
import { dueCards, type Deck } from '../../lib/store';

type Mode = { id: string; label: string; sub: string; icon: ComponentType<{ size?: number }>; onClick?: () => void };

/** Phone: a deck opens here first – clear hierarchy: Hero Learn card, base actions, then Practice & Understand. */
export default function OverviewTab({ deck, onOpen, onBoss }: { deck: Deck; onOpen: (tab: string) => void; onBoss?: () => void }) {
  const due = dueCards(deck).length;
  const pct = masteryPercent(deck.cards);
  const path = pathProgress(deck);
  const n = deck.cards.length;
  const files = deck.files?.length ?? 0;

  const practiceModes: Mode[] = [
    { id: 'path', label: 'Lernpfad', sub: `${path.done} / ${path.total} Stationen`, icon: IconPath },
    { id: 'match', label: 'Zuordnen', sub: 'Spiel auf Zeit', icon: IconMatch },
    { id: 'quiz', label: 'Quiz', sub: 'Multiple Choice', icon: IconQuiz },
    { id: 'practice', label: 'Aufgaben', sub: 'Mathe, Java, Labore', icon: IconPractice },
    { id: 'feynman', label: 'Erklären', sub: 'Erklär es Pip', icon: IconBulb },
    { id: 'exam', label: 'Prüfung üben', sub: 'Probeprüfung', icon: IconTarget },
    ...(onBoss
      ? [{ id: 'boss', label: 'Bosskampf', sub: '5-Min.-Sprint mit Pip', icon: IconFlame, onClick: onBoss }]
      : []),
  ];

  const understandModes: Mode[] = [
    { id: 'summary', label: 'Zusammenfassung', sub: 'zum Nachlesen', icon: IconDoc },
    { id: 'podcast', label: 'Podcast', sub: '2-Stimmen-Audio', icon: IconHeadphones },
    { id: 'mindmap', label: 'Mindmap', sub: 'Überblick', icon: IconMindmap },
    { id: 'mastery', label: 'Fortschritt', sub: `${pct} % beherrscht`, icon: IconChart },
  ];

  return (
    <div className="deck-overview">
      <div className="ov-stats">
        <span>
          <b>{n}</b> Karten
        </span>
        <span>
          <b>{due}</b> fällig
        </span>
        <span>
          <b>{pct} %</b> beherrscht
        </span>
      </div>

      {/* 1. Hero start card */}
      <button
        type="button"
        className="ov-tile mode-learn main"
        style={{ width: '100%', padding: '18px 16px', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left', gap: 12 }}
        onClick={() => onOpen('learn')}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <IconPlay size={26} />
          <span>
            <b style={{ display: 'block', fontSize: 17 }}>Lernen</b>
            <small>{due ? `${due} Karten fällig – direkt starten` : 'Alles wiederholt · frei üben'}</small>
          </span>
        </span>
        <span className="pill-count">{due > 0 ? `${due} fällig` : 'Start'}</span>
      </button>

      {/* 2. Two base buttons: Cards & Material */}
      <div className="ov-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', marginBottom: 14 }}>
        <button type="button" className="ov-tile mode-cards" onClick={() => onOpen('cards')}>
          <IconCards size={20} />
          <b>Karten</b>
          <small>{n} {n === 1 ? 'Karte' : 'Karten'}</small>
        </button>
        <button type="button" className="ov-tile mode-source" onClick={() => onOpen('source')}>
          <IconNote size={20} />
          <b>Material</b>
          <small>{files ? `${files} ${files === 1 ? 'Datei' : 'Dateien'}` : 'Skript-Studio'}</small>
        </button>
      </div>

      {/* 3. Compact grouped Practice */}
      <div style={{ marginBottom: 14 }}>
        <div className="small muted" style={{ fontWeight: 700, marginBottom: 6, paddingLeft: 2, letterSpacing: '0.02em' }}>
          Üben
        </div>
        <div className="ov-grid">
          {practiceModes.map((m) => (
            <button key={m.id} type="button" className={`ov-tile mode-${m.id === 'boss' ? 'exam' : m.id}`} onClick={() => (m.onClick ? m.onClick() : onOpen(m.id))}>
              <m.icon size={20} />
              <b>{m.label}</b>
              <small>{m.sub}</small>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Compact grouped Understand */}
      <div>
        <div className="small muted" style={{ fontWeight: 700, marginBottom: 6, paddingLeft: 2, letterSpacing: '0.02em' }}>
          Verstehen
        </div>
        <div className="ov-grid">
          {understandModes.map((m) => (
            <button key={m.id} type="button" className={`ov-tile mode-${m.id}`} onClick={() => onOpen(m.id)}>
              <m.icon size={20} />
              <b>{m.label}</b>
              <small>{m.sub}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
