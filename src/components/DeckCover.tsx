import { useState, type ReactNode } from 'react';
import { COVER_ICONS, COVER_PATTERNS, coverOf, type CoverIcon, type CoverPattern, type DeckCover } from '../lib/look';
import { updateDeck, type Deck } from '../lib/store';
import { Modal } from './Modal';

/** Modern rounded stroke icons for decks and courses (24×24, matching Icons.tsx). */
const ICON_NODES: Record<CoverIcon, ReactNode> = {
  cards: (
    <>
      <rect x="3" y="6" width="14" height="14" rx="2.5" />
      <path d="M7 3h11a3 3 0 0 1 3 3v11" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      <path d="M8 7h8M8 11h5" />
    </>
  ),
  brain: (
    <>
      <path d="M9.5 4a3 3 0 0 0-3 2.5A3 3 0 0 0 4.5 11a3 3 0 0 0 1.8 5.2A3 3 0 0 0 12 18V5.5A2.5 2.5 0 0 0 9.5 4Z" />
      <path d="M14.5 4a3 3 0 0 1 3 2.5A3 3 0 0 1 19.5 11a3 3 0 0 1-1.8 5.2A3 3 0 0 1 12 18V5.5A2.5 2.5 0 0 1 14.5 4Z" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v5.5L5.2 17a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 8.5V3" />
      <path d="M7.5 14.5h9" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.2 12h17.6M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V5.5l10-2v12" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="16.5" cy="15.5" r="2.5" />
    </>
  ),
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16" />,
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7.5h7M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M7 20h10M5 7.5h14" />
      <path d="m5 7.5-2.5 5a2.7 2.7 0 0 0 5 0zM19 7.5l-2.5 5a2.7 2.7 0 0 0 5 0z" />
    </>
  ),
  leaf: <path d="M6 19C6 10.5 11.5 5 20 5c0 8.5-5.5 14-14 14Zm0 0 6.5-6.5" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 6.8 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
  star: <path d="m12 3.2 2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.9z" />,
  chart: (
    <>
      <path d="M3 20h18" />
      <rect x="5.5" y="12" width="3" height="5" rx="1" />
      <rect x="10.5" y="7" width="3" height="10" rx="1" />
      <rect x="15.5" y="9.5" width="3" height="7.5" rx="1" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2.2-.9 2.2-2s-.8-1.9 0-2.9 2.6-.1 3.8-1A8.8 8.8 0 0 0 12 3Z" />
      <circle cx="8" cy="11.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7.8" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="8.2" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  language: <path d="M4 5.5h8.5M8.2 3.5v2M5.5 5.5c1 3.8 3.6 6.8 6.5 8M11 5.5c-.9 3.8-3.5 6.8-6.5 8M13.5 20.5l3.8-8.5 3.7 8.5M14.8 17.8h5" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
};

export const COVER_ICON_LABEL: Record<CoverIcon, string> = {
  cards: 'Karten', book: 'Buch', brain: 'Kopf', flask: 'Labor', globe: 'Welt', music: 'Musik', code: 'Code', calc: 'Rechnen',
  scale: 'Recht', leaf: 'Natur', heart: 'Medizin', star: 'Stern', chart: 'Daten', palette: 'Kunst', language: 'Sprache', target: 'Ziel',
};

export function CoverIconSvg({ icon, size = 18 }: { icon: CoverIcon; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_NODES[icon]}
    </svg>
  );
}

export const COVER_PATTERN_LABEL: Record<CoverPattern, string> = {
  dots: 'Punkte',
  waves: 'Wellen',
  grid: 'Raster',
  stripes: 'Streifen',
  plain: 'Schlicht',
};

function CoverPatternSvg({ pattern }: { pattern: CoverPattern }) {
  if (pattern === 'plain') return null;
  return (
    <svg className="deck-cover-pat" viewBox="0 0 40 40" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      {pattern === 'dots' && (
        <g fill="currentColor">
          <circle cx="6" cy="6" r="1.4" />
          <circle cx="20" cy="6" r="1.4" />
          <circle cx="34" cy="6" r="1.4" />
          <circle cx="13" cy="14" r="1.4" />
          <circle cx="27" cy="14" r="1.4" />
          <circle cx="6" cy="22" r="1.4" />
          <circle cx="20" cy="22" r="1.4" />
          <circle cx="34" cy="22" r="1.4" />
          <circle cx="13" cy="30" r="1.4" />
          <circle cx="27" cy="30" r="1.4" />
          <circle cx="6" cy="38" r="1.4" />
          <circle cx="20" cy="38" r="1.4" />
          <circle cx="34" cy="38" r="1.4" />
        </g>
      )}
      {pattern === 'waves' && (
        <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round">
          <path d="M-4 10 Q6 5 16 10 T36 10 T56 10" />
          <path d="M-4 21 Q6 16 16 21 T36 21 T56 21" />
          <path d="M-4 32 Q6 27 16 32 T36 32 T56 32" />
        </g>
      )}
      {pattern === 'grid' && (
        <path d="M10 0V40 M20 0V40 M30 0V40 M0 10H40 M0 20H40 M0 30H40" stroke="currentColor" strokeWidth="1" />
      )}
      {pattern === 'stripes' && (
        <path d="M-10 10L10 -10 M-10 22L22 -10 M-10 34L34 -10 M-4 40L40 -4 M8 40L40 8 M20 40L40 20 M32 40L40 32" stroke="currentColor" strokeWidth="1.3" />
      )}
    </svg>
  );
}

/** The small square cover of a deck: soft tinted colour badge + crisp micro-SVG pattern + icon. */
export function DeckCoverTile({ cover, size = 40, onClick, title }: { cover: DeckCover; size?: number; onClick?: () => void; title?: string }) {
  const style = { width: size, height: size, ['--cv' as string]: `var(--c${cover.color})` };
  const inner = (
    <>
      <CoverPatternSvg pattern={cover.pattern} />
      <CoverIconSvg icon={cover.icon} size={Math.round(size * 0.54)} />
    </>
  );
  return onClick ? (
    <button type="button" className="deck-cover" data-pattern={cover.pattern} style={style} onClick={onClick} title={title ?? 'Cover ändern'} aria-label={title ?? 'Cover ändern'}>
      {inner}
    </button>
  ) : (
    <span className="deck-cover" data-pattern={cover.pattern} style={style} aria-hidden="true">
      {inner}
    </span>
  );
}
export const DeckCoverOf = ({ deck, size }: { deck: Pick<Deck, 'id' | 'cover'>; size?: number }) => <DeckCoverTile cover={coverOf(deck)} size={size} />;

/** „Cover ändern“: colour, pattern and icon – with a live preview. */
export function CoverDialog({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const [c, setC] = useState<DeckCover>(coverOf(deck));
  const save = () => (updateDeck(deck.id, { cover: c }), onClose());
  return (
    <Modal title="Cover ändern" onClose={onClose}>
      <div className="cover-dialog">
        <div className="cover-preview">
          <DeckCoverTile cover={c} size={64} />
          <b>{deck.name}</b>
        </div>
        <span className="field-label">Farbe</span>
        <div className="cover-colors" role="radiogroup" aria-label="Farbe">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={c.color === n} aria-label={`Farbe ${n}`} className={c.color === n ? 'on' : ''} style={{ ['--cv' as string]: `var(--c${n})` }} onClick={() => setC((x) => ({ ...x, color: n }))} />
          ))}
        </div>
        <span className="field-label">Muster</span>
        <div className="cover-patterns" role="radiogroup" aria-label="Muster">
          {COVER_PATTERNS.map((pat) => (
            <button
              key={pat}
              type="button"
              role="radio"
              aria-checked={c.pattern === pat}
              className={c.pattern === pat ? 'on' : ''}
              onClick={() => setC((x) => ({ ...x, pattern: pat }))}
            >
              {COVER_PATTERN_LABEL[pat]}
            </button>
          ))}
        </div>
        <span className="field-label">Symbol</span>
        <div className="cover-icons" role="radiogroup" aria-label="Symbol">
          {COVER_ICONS.map((ic) => (
            <button key={ic} type="button" role="radio" aria-checked={c.icon === ic} title={COVER_ICON_LABEL[ic]} aria-label={COVER_ICON_LABEL[ic]} className={c.icon === ic ? 'on' : ''} onClick={() => setC((x) => ({ ...x, icon: ic }))}>
              <CoverIconSvg icon={ic} size={20} />
            </button>
          ))}
        </div>
        <div className="row-gap end">
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button type="button" className="btn primary" onClick={save}>
            Übernehmen
          </button>
        </div>
      </div>
    </Modal>
  );
}
