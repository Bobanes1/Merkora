import { Link } from 'react-router-dom';
import { JOB_TAB } from '../lib/jobs';
import { deckUrl, getState } from '../lib/store';
import { dismissAppToast, useAppToasts } from '../lib/undo';
import { IconClose } from './Icons';

/** Unified toast stack for undo actions, status notices, errors, and finished AI jobs. */
export function UndoToast() {
  const toasts = useAppToasts();
  if (!toasts.length) return null;
  const data = getState().data;
  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((t) => {
        const job = t.jobId ? data.jobs.find((j) => j.id === t.jobId) : undefined;
        const deck = job ? data.decks.find((d) => d.id === job.deckId) : undefined;
        return (
          <div key={t.id} className={`toast ${t.ok === false ? 'bad' : 'ok'}`} role="status">
            <span>{t.text}</span>
            {t.undo && (
              <button type="button" className="btn sm undo-btn" onClick={t.undo}>
                Rückgängig
              </button>
            )}
            {t.to && (
              <Link to={t.to} onClick={() => dismissAppToast(t.id)}>
                {t.toLabel ?? 'Ansehen'}
              </Link>
            )}
            {deck && job && t.ok !== false && (
              <Link to={deckUrl(data, deck, JOB_TAB[job.kind])} onClick={() => dismissAppToast(t.id)}>
                Ansehen
              </Link>
            )}
            <button type="button" className="icon-btn sm" aria-label="Schließen" onClick={() => dismissAppToast(t.id)}>
              <IconClose size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
