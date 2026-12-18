import { Link } from 'react-router-dom';
import { IconClose, IconSparkle } from './Icons';
import { isAndroid, isDesktop, setSettings } from '../lib/store';

export function NoKeyNotice({
  compact,
  offlineAction,
}: {
  compact?: boolean;
  offlineAction?: { label: string; to?: string; onClick?: () => void };
}) {
  const localDesktop = isDesktop && !isAndroid;
  if (compact) {
    return (
      <div className="nokey-banner" role="note">
        <span className="nokey-icon">
          <IconSparkle size={18} />
        </span>
        <span className="grow">
          <b>Optionale KI-Funktion:</b>{' '}
          {localDesktop
            ? 'Aktiviere kostenlos die lokale PC-KI oder verbinde einen KI-Anbieter – alle Offline-Funktionen bleiben jederzeit frei nutzbar.'
            : 'Verbinde eine KI (oder nutze in der Desktop-App die kostenlose lokale PC-KI) – Offline-Lernen funktioniert immer auch ohne.'}
        </span>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          {offlineAction &&
            (offlineAction.to ? (
              <Link to={offlineAction.to} className="btn ghost sm">
                {offlineAction.label}
              </Link>
            ) : (
              <button type="button" className="btn ghost sm" onClick={offlineAction.onClick}>
                {offlineAction.label}
              </button>
            ))}
          <Link to="/settings#ki" className="btn outline sm">
            KI einrichten
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="nokey">
      <span className="nokey-icon">
        <IconSparkle size={20} />
      </span>
      <div>
        <b>Hierfür brauchst du eine KI-Verbindung (optional)</b>
        <p>
          {localDesktop
            ? 'In der Merkora Desktop-App kannst du mit einem Klick die kostenlose lokale PC-KI einschalten – ganz ohne Konto oder laufende Kosten. Oder du verbindest einen Cloud-Anbieter (OpenAI, Claude, Gemini, OpenRouter).'
            : 'Verbinde in den Einstellungen einen KI-Anbieter – oder nutze in der kostenlosen Merkora Desktop-App die lokale PC-KI komplett ohne Konto. Karten, Offline-Skills und Werkzeuge laufen natürlich immer auch ohne KI.'}
        </p>
        <div className="row-gap" style={{ flexWrap: 'wrap', marginTop: 8 }}>
          <Link to="/settings#ki" className="btn primary sm">
            {localDesktop ? 'Lokale PC-KI oder Anbieter einrichten' : 'KI-Verbindung einrichten'}
          </Link>
          {offlineAction ? (
            offlineAction.to ? (
              <Link to={offlineAction.to} className="btn outline sm">
                {offlineAction.label}
              </Link>
            ) : (
              <button type="button" className="btn outline sm" onClick={offlineAction.onClick}>
                {offlineAction.label}
              </button>
            )
          ) : (
            <Link to="/library" className="btn outline sm">
              Karten selbst anlegen
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/** Slim, closable hint on the start page – learning flashcards works without any AI. */
export function NoKeyHint() {
  const localDesktop = isDesktop && !isAndroid;
  return (
    <div className="nokey-hint" role="note">
      <IconSparkle size={16} />
      <span className="grow">
        <b>Offline-Modus aktiv.</b> Karten, 12 Starter-Skills und Werkzeuge laufen ohne KI.{' '}
        {localDesktop
          ? 'Optional kannst du kostenlos die lokale PC-KI oder einen Anbieter einschalten.'
          : 'Optional kannst du eine KI-Verbindung (oder am PC die kostenlose lokale KI) einrichten.'}
      </span>
      <Link to="/settings#ki" className="small-link">
        KI einrichten
      </Link>
      <button type="button" className="icon-btn" aria-label="Hinweis schließen" title="Hinweis schließen" onClick={() => setSettings({ noKeyHintClosed: true })}>
        <IconClose size={14} />
      </button>
    </div>
  );
}
