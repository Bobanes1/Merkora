import { useMemo, useState } from 'react';
import { completeJson, hasKey, LANG_RULE } from '../lib/ai';
import { cardBackText, cardFrontText } from '../lib/content';
import { analyzeDeckHealth } from '../lib/deckTools';
import { addCards, bulkDeleteCards, bulkResetCards, deleteCard, toggleSuspendCard, type Card, type Deck } from '../lib/store';
import { notify, undoable } from '../lib/undo';
import { IconCheck, IconEdit, IconPause, IconRefresh, IconSparkle, IconTrash } from './Icons';
import { Modal } from './Modal';

type HealthTab = 'leeches' | 'tooLong' | 'duplicates' | 'empty';

export function DeckHealthModal({
  deck,
  onClose,
  onOpenDuplicates,
  onEditCard,
}: {
  deck: Deck;
  onClose: () => void;
  onOpenDuplicates: () => void;
  onEditCard: (c: Card) => void;
}) {
  const report = useMemo(() => analyzeDeckHealth(deck.cards), [deck.cards]);
  const fsrsSummary = useMemo(() => {
    const withMem = deck.cards.filter((c) => !c.suspended && c.srs.mem);
    if (!withMem.length) return null;
    const avgS = withMem.reduce((sum, c) => sum + c.srs.mem!.s, 0) / withMem.length;
    const avgD = withMem.reduce((sum, c) => sum + c.srs.mem!.d, 0) / withMem.length;
    return { count: withMem.length, avgS, avgD };
  }, [deck.cards]);
  const [tab, setTab] = useState<HealthTab>(() => {
    if (report.leeches.length) return 'leeches';
    if (report.tooLong.length) return 'tooLong';
    if (report.duplicateGroups.length) return 'duplicates';
    if (report.empty.length) return 'empty';
    return 'leeches';
  });
  const [splittingId, setSplittingId] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const aiOk = hasKey('gen');

  const splitCardWithAi = async (c: Card) => {
    if (!aiOk || splittingId) return;
    setSplittingId(c.id);
    setErr('');
    try {
      const front = cardFrontText(c);
      const back = cardBackText(c);
      const res = await completeJson<{ cards: { front: string; back: string }[] }>(
        `Teile eine zu lange Lernkarte in 2–4 kurze, atomare Karteikarten (eine klare Frage + präzise Antwort je Karte). ${LANG_RULE}`,
        JSON.stringify({ front, back, maxCards: 4 }),
        1800,
        'gen',
      );
      const clean = (res.cards ?? [])
        .map((x) => ({
          front: String(x.front || '').trim(),
          back: String(x.back || '').trim(),
          tags: c.tags,
          ...(c.sourceRef ? { sourceRef: c.sourceRef } : {}),
        }))
        .filter((x) => x.front && x.back);
      if (clean.length < 2) {
        setErr('Die KI konnte diese Karte nicht sinnvoll in mehrere Karten aufteilen.');
        return;
      }
      undoable(`Überlange Karte in ${clean.length} kompakte Karten geteilt`, () => {
        addCards(deck.id, clean);
        deleteCard(deck.id, c.id);
      });
      notify(`${clean.length} kompakte Karten erstellt`);
    } catch (e) {
      setErr((e as Error).message || 'Aufteilen fehlgeschlagen.');
    } finally {
      setSplittingId(null);
    }
  };

  return (
    <Modal
      wide
      title="Deck-Gesundheitscheck"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary" onClick={onClose}>
          Fertig
        </button>
      }
    >
      <div className="deck-health-modal">
        <div className="deck-health-banner">
          <div className="deck-health-score">
            <strong>{report.score}%</strong>
            <small className="muted">Deck-Fitness</small>
          </div>
          <div className="grow">
            <b>
              {report.totalIssues === 0
                ? 'Alles sauber! Keine Engpässe in diesem Deck gefunden.'
                : `${report.totalIssues} ${report.totalIssues === 1 ? 'Auffälligkeit' : 'Auffälligkeiten'} in ${deck.cards.length} Karten`}
            </b>
            <p className="small muted" style={{ margin: '4px 0 0' }}>
              Prüft vergessene Problemkarten (Leeches), überladene Karten (&gt;40 Wörter), Duplikate und leere Felder.
            </p>
            {fsrsSummary && (
              <p className="small muted" style={{ margin: '4px 0 0' }}>
                FSRS ({fsrsSummary.count} Karten): Ø Stabilität{' '}
                <b>{fsrsSummary.avgS < 1 ? `${Math.round(fsrsSummary.avgS * 24)} Std.` : `${fsrsSummary.avgS.toFixed(1).replace('.', ',')} T.`}</b> · Ø Schwierigkeit{' '}
                <b>{fsrsSummary.avgD.toFixed(1).replace('.', ',')}/10</b>
              </p>
            )}
          </div>
        </div>

        <div className="deck-health-tabs" role="tablist" aria-label="Deck-Check Kategorien">
          <button type="button" role="tab" aria-selected={tab === 'leeches'} className={`btn sm ${tab === 'leeches' ? 'primary' : 'outline'}`} onClick={() => setTab('leeches')}>
            Leeches ({report.leeches.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'tooLong'} className={`btn sm ${tab === 'tooLong' ? 'primary' : 'outline'}`} onClick={() => setTab('tooLong')}>
            Zu lang ({report.tooLong.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'duplicates'} className={`btn sm ${tab === 'duplicates' ? 'primary' : 'outline'}`} onClick={() => setTab('duplicates')}>
            Duplikate ({report.duplicateGroups.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'empty'} className={`btn sm ${tab === 'empty' ? 'primary' : 'outline'}`} onClick={() => setTab('empty')}>
            Leer ({report.empty.length})
          </button>
        </div>

        {err && <p className="err small">{err}</p>}

        {tab === 'leeches' && (
          <div className="deck-health-list">
            {report.leeches.length === 0 ? (
              <p className="muted small"><IconCheck size={14} /> Keine Leeches vorhanden.</p>
            ) : (
              <>
                <div className="row-between" style={{ gap: 8 }}>
                  <small className="muted">Diese Karten hast du mehrfach vergessen – zurücksetzen oder kurz pausieren hilft beim Neuanfang.</small>
                  <button
                    type="button"
                    className="btn outline sm"
                    onClick={() => {
                      const ids = report.leeches.map((c) => c.id);
                      undoable(`${ids.length} Leeches zurückgesetzt`, () => bulkResetCards(deck.id, ids));
                    }}
                  >
                    <IconRefresh size={13} /> Alle zurücksetzen
                  </button>
                </div>
                {report.leeches.map((c) => (
                  <div key={c.id} className="deck-health-item">
                    <div className="min0 grow">
                      <b className="ellipsis-line">{cardFrontText(c)}</b>
                      <small className="muted">
                        Fehler: {c.srs.lapses} · Leichtigkeit: {c.srs.ease.toFixed(2)}
                        {c.srs.mem && (
                          <>
                            {' '}
                            · FSRS S: {c.srs.mem.s < 1 ? `${Math.round(c.srs.mem.s * 24)} Std.` : `${c.srs.mem.s.toFixed(1).replace('.', ',')} T.`} · D: {c.srs.mem.d.toFixed(1).replace('.', ',')}/10
                          </>
                        )}
                      </small>
                    </div>
                    <div className="row-gap">
                      <button type="button" className="btn ghost sm" onClick={() => bulkResetCards(deck.id, [c.id])}>
                        <IconRefresh size={12} /> Neu
                      </button>
                      <button type="button" className="btn ghost sm" onClick={() => toggleSuspendCard(deck.id, c.id)}>
                        <IconPause size={12} /> Pausieren
                      </button>
                      <button type="button" className="btn ghost sm" onClick={() => { onClose(); onEditCard(c); }}>
                        <IconEdit size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {tab === 'tooLong' && (
          <div className="deck-health-list">
            {report.tooLong.length === 0 ? (
              <p className="muted small"><IconCheck size={14} /> Alle Karten sind schön kompakt (&le;40 Wörter).</p>
            ) : (
              report.tooLong.map((c) => {
                const fw = cardFrontText(c).trim().split(/\s+/).filter(Boolean).length;
                const bw = cardBackText(c).trim().split(/\s+/).filter(Boolean).length;
                return (
                  <div key={c.id} className="deck-health-item">
                    <div className="min0 grow">
                      <b className="ellipsis-line">{cardFrontText(c)}</b>
                      <small className="muted">{fw} Wörter vorne · {bw} Wörter hinten</small>
                    </div>
                    <div className="row-gap">
                      {aiOk && (
                        <button
                          type="button"
                          className="btn outline sm"
                          disabled={splittingId === c.id}
                          onClick={() => void splitCardWithAi(c)}
                        >
                          <IconSparkle size={12} /> {splittingId === c.id ? 'Teilt auf …' : 'Mit Pip aufteilen'}
                        </button>
                      )}
                      <button type="button" className="btn ghost sm" onClick={() => { onClose(); onEditCard(c); }}>
                        <IconEdit size={12} /> Bearbeiten
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'duplicates' && (
          <div className="deck-health-list">
            {report.duplicateGroups.length === 0 ? (
              <p className="muted small"><IconCheck size={14} /> Keine doppelten Vorderseiten gefunden.</p>
            ) : (
              <>
                <div className="row-between" style={{ gap: 8 }}>
                  <small className="muted">{report.duplicateGroups.length} Gruppen mit identischer Vorderseite.</small>
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => {
                      onClose();
                      onOpenDuplicates();
                    }}
                  >
                    Duplikate-Manager öffnen
                  </button>
                </div>
                {report.duplicateGroups.slice(0, 8).map((grp, i) => (
                  <div key={i} className="deck-health-item">
                    <div className="min0 grow">
                      <b className="ellipsis-line">{cardFrontText(grp[0])}</b>
                      <small className="muted">{grp.length}× im Deck</small>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {tab === 'empty' && (
          <div className="deck-health-list">
            {report.empty.length === 0 ? (
              <p className="muted small"><IconCheck size={14} /> Keine leeren Karten gefunden.</p>
            ) : (
              <>
                <div className="row-between" style={{ gap: 8 }}>
                  <small className="muted">Karten ohne Vorder- oder Rückseite werden beim Lernen nicht benötigt.</small>
                  <button
                    type="button"
                    className="btn outline sm"
                    onClick={() => {
                      const ids = report.empty.map((c) => c.id);
                      undoable(`${ids.length} leere Karten gelöscht`, () => bulkDeleteCards(deck.id, ids));
                    }}
                  >
                    <IconTrash size={13} /> Alle leeren löschen
                  </button>
                </div>
                {report.empty.map((c) => (
                  <div key={c.id} className="deck-health-item">
                    <div className="min0 grow">
                      <b className="ellipsis-line">{cardFrontText(c) || '(Leere Vorderseite)'}</b>
                      <small className="muted">{cardBackText(c) ? 'Rückseite vorhanden' : 'Leere Rückseite'}</small>
                    </div>
                    <div className="row-gap">
                      <button type="button" className="btn ghost sm" onClick={() => { onClose(); onEditCard(c); }}>
                        <IconEdit size={12} /> Ergänzen
                      </button>
                      <button type="button" className="btn ghost sm" onClick={() => deleteCard(deck.id, c.id)}>
                        <IconTrash size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
