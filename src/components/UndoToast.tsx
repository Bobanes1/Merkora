import { Link } from 'react-router-dom';
import { JOB_TAB } from '../lib/jobs';
import { deckUrl, getState } from '../lib/store';
import { dismissAppToast, useAppToasts } from '../lib/undo';
import { IconCheck, IconClose, IconRefresh } from './Icons';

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
        const isBad = t.ok === false;
        const isUndo = !!t.undo;
        return (
          <div key={t.id} className={`toast ${isBad ? 'bad' : 'ok'}${isUndo ? ' has-undo' : ''}`} role="status">
            <span className={`toast-ico ${isBad ? 'bad' : isUndo ? 'undo' : 'ok'}`} aria-hidden="true">
              {isBad ? <IconClose size={13} /> : isUndo ? <IconRefresh size={13} /> : <IconCheck size={13} />}
            </span>
            <span className="toast-text">{t.text}</span>
            <div className="toast-actions">
              {t.undo && (
                <button type="button" className="toast-action undo-btn" onClick={t.undo}>
                  Rückgängig
                </button>
              )}
              {t.to && (
                <Link className="toast-action" to={t.to} onClick={() => dismissAppToast(t.id)}>
                  {t.toLabel ?? 'Ansehen'}
                </Link>
              )}
              {deck && job && t.ok !== false && (
                <Link className="toast-action" to={deckUrl(data, deck, JOB_TAB[job.kind])} onClick={() => dismissAppToast(t.id)}>
                  Ansehen
                </Link>
              )}
              <button type="button" className="icon-btn sm toast-close" aria-label="Schließen" onClick={() => dismissAppToast(t.id)}>
                <IconClose size={14} />
              </button>
            </div>
            {t.durationMs && !t.sticky && (
              <span className="toast-life" style={{ animationDuration: `${t.durationMs}ms` }} aria-hidden="true" />
            )}
          </div>
        );
      })}
    </div>
  );
}
