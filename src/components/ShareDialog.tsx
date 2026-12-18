import { useState } from 'react';
import { mediaPutMany } from '../lib/db';
import { fromBase64 } from '../lib/desktop';
import { buildShareWithMedia, extractShareMediaIds, restoreShareMedia, SHARE_EXT } from '../lib/share';
import type { SharePack } from '../lib/share';
import { addCards, addDeck, setSettings, updateDeck, useStore, type Deck } from '../lib/store';
import { notify } from '../lib/undo';
import { download } from '../lib/util';
import { Modal } from './Modal';

/** Save a deck (with its images, audio & optional mock exam) as a .merkora file to send to friends. */
export function ShareDialog({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const saved = useStore((s) => s.data.settings.shareName ?? '');
  const [name, setName] = useState(saved);
  const ex = deck.mockExam;
  const hasExam = !!ex && ex.questions.length > 0 && ex.status !== 'generating';
  const [withExam, setWithExam] = useState(hasExam);
  const [withResult, setWithResult] = useState(!!ex?.result);
  const [busy, setBusy] = useState(false);
  const mediaIds = extractShareMediaIds(deck);
  const hasMedia =
    mediaIds.length > 0 || deck.cards.some((c) => c.html && /<img|\[sound:|data-media/i.test(c.front + c.back));

  const save = async () => {
    setBusy(true);
    try {
      setSettings({ shareName: name.trim() });
      const pack = await buildShareWithMedia(deck, name, { exam: withExam, result: withResult });
      download(`${deck.name.replace(/[\\/:*?"<>|]+/g, '-')}${SHARE_EXT}`, JSON.stringify(pack), 'application/json');
      notify(`„${deck.name}${SHARE_EXT}“ gespeichert${pack.media?.length ? ` (inkl. ${pack.media.length} Medien)` : ''}`);
      onClose();
    } catch (e) {
      notify(`Export fehlgeschlagen: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Mit Freunden teilen" onClose={onClose}>
      <p className="muted">
        Merkora speichert „{deck.name}“ als Datei. Schick sie per Chat oder Mail – deine Freunde können sie einfach ins Merkora-Fenster ziehen oder über <b>Neues Deck › Von Freunden</b> öffnen.
        Dein Lernfortschritt wird nicht mitgeschickt.
      </p>
      <label className="field-label" htmlFor="share-name">
        Dein Name (sehen deine Freunde)
      </label>
      <input id="share-name" className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
      {hasExam && (
        <>
          <label className="check-row">
            <input type="checkbox" checked={withExam} onChange={(e) => setWithExam(e.target.checked)} />
            <span>
              <b>Probeprüfung mitschicken</b> – „{ex!.title}“, damit ihr dieselbe Prüfung schreibt
            </span>
          </label>
          {withExam && ex!.result && (
            <label className="check-row">
              <input type="checkbox" checked={withResult} onChange={(e) => setWithResult(e.target.checked)} />
              <span>
                <b>Meine Note zum Vergleichen</b> ({ex!.result.grade}, {ex!.result.percent} %) – wird erst nach der Abgabe angezeigt
              </span>
            </label>
          )}
        </>
      )}
      {hasMedia && (
        <p className="muted small">
          Bilder, Bildverdeckungen und Töne werden jetzt automatisch mit in die <code>.merkora</code>-Datei eingepackt.
        </p>
      )}
      <div className="row-gap end">
        <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
          Abbrechen
        </button>
        <button type="button" className="btn primary" onClick={() => void save()} disabled={busy || (!deck.cards.length && !withExam)}>
          {busy ? 'Wird gepackt …' : 'Datei speichern'}
        </button>
      </div>
    </Modal>
  );
}

function createSharedDeck(pack: SharePack, courseId: string, cards: SharePack['deck']['cards'], deckName?: string): Deck {
  const deck = addDeck(courseId, deckName?.trim() || pack.deck.name, {
    source: pack.deck.source,
    ...(pack.deck.styles ? { styles: pack.deck.styles } : {}),
    ...(pack.deck.frontLang ? { frontLang: pack.deck.frontLang } : {}),
    ...(pack.deck.backLang ? { backLang: pack.deck.backLang } : {}),
  });
  addCards(deck.id, cards);
  if (pack.exam)
    updateDeck(deck.id, {
      mockExam: {
        ...pack.exam,
        id: Math.random().toString(36).slice(2),
        createdAt: Date.now(),
        status: 'ready',
        scope: 'deck',
        answers: {},
        friend: { name: pack.from, ...(pack.result ?? {}) },
      },
    });
  return deck;
}

/** Creates the deck (and the friend's exam) from a shared file, restoring any embedded media. */
export function importShare(pack: SharePack, courseId: string, deckName?: string): Deck {
  if (pack.media?.length) {
    void mediaPutMany(
      pack.media
        .filter((m) => m?.id && m.b64)
        .map((m) => ({
          id: m.id,
          rec: {
            blob: new Blob([fromBase64(m.b64).buffer as ArrayBuffer], { type: m.type || 'application/octet-stream' }),
            name: m.name || m.id,
            type: m.type || 'application/octet-stream',
          },
        })),
    ).catch(() => undefined);
  }
  return createSharedDeck(pack, courseId, pack.deck.cards, deckName);
}

/** Async share import: restores embedded media with collision-free IDs before creating cards. */
export async function importShareAsync(pack: SharePack, courseId: string, deckName?: string): Promise<Deck> {
  const cards = await restoreShareMedia(pack);
  return createSharedDeck(pack, courseId, cards, deckName);
}
