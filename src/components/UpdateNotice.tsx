import { APP_VERSION } from '../config';
import { hideUpdateNotice, installUpdate, useUpdate } from '../lib/update';
import { IconClose, IconDownload } from './Icons';

/** Compact floating toast (bottom-right) when a newer Merkora version is available or downloading. */
export function UpdateNotice() {
  const u = useUpdate();
  const busy = u.status === 'downloading' || u.status === 'installing';
  if (!(u.status === 'available' || busy || (u.status === 'error' && u.version)) || (u.hidden && !busy)) return null;
  const pct = Math.max(3, Math.min(100, Math.round((u.progress ?? 0.05) * 100)));

  return (
    <div className={`update-notice${busy ? ' busy' : ''}`} role="status">
      <span className="update-notice-ico" aria-hidden="true">
        <IconDownload size={15} />
      </span>
      <div className="grow">
        {busy ? (
          <>
            <div className="update-notice-row">
              <b>{u.status === 'installing' ? 'Update wird installiert …' : `Update lädt …`}</b>
              {u.status === 'downloading' && <span className="update-notice-pct">{pct} %</span>}
            </div>
            <span className="bar">
              <i style={{ width: `${pct}%` }} />
            </span>
          </>
        ) : (
          <>
            <b>Merkora {u.version} verfügbar</b>
            <small>{u.status === 'error' ? u.error : `Aktuell: ${APP_VERSION}`}</small>
          </>
        )}
      </div>
      {!busy && (
        <div className="update-notice-acts">
          <button type="button" className="btn primary sm" onClick={() => void installUpdate()}>
            {u.status === 'error' ? 'Nochmal' : 'Update'}
          </button>
          <button type="button" className="icon-btn sm" aria-label="Später" title="Später" onClick={hideUpdateNotice}>
            <IconClose size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
