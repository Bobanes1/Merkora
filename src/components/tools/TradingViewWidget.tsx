import { useEffect, useMemo, useRef, useState } from 'react';

type Props = {
  tvSymbol: string;
  interval?: '15' | '60' | 'D' | 'W';
  onSwitchFallback?: () => void;
};

/** Builds an isolated HTML document for the TradingView widget inside a sandboxed iframe. */
function buildTradingViewSrcDoc(tvSymbol: string, interval: string, dark: boolean): string {
  const cfg = JSON.stringify({
    autosize: true,
    symbol: tvSymbol,
    interval,
    timezone: 'Europe/Zurich',
    theme: dark ? 'dark' : 'light',
    style: '1',
    locale: 'de_DE',
    allow_symbol_change: true,
    hide_top_toolbar: false,
    hide_side_toolbar: true,
    calendar: false,
    support_host: 'https://www.tradingview.com',
  }).replace(/<\//g, '<\\/');

  const bg = dark ? '#0f172a' : '#ffffff';
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
html, body, .tradingview-widget-container, .tradingview-widget-container__widget {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: ${bg};
}
</style>
</head>
<body>
<div class="tradingview-widget-container">
  <div class="tradingview-widget-container__widget"></div>
  <script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js" async onerror="window.parent.postMessage({type:'merkora-tv-error'},'*')">${cfg}</script>
</div>
</body>
</html>`;
}

/** Official TradingView Advanced Chart embed isolated in a sandboxed iframe and synced with Merkora light/dark theme. */
export function TradingViewWidget({ tvSymbol, interval = 'D', onSwitchFallback }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver(() => {
      setDark(document.documentElement.dataset.theme === 'dark');
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    setFailed(false);
  }, [tvSymbol, interval, dark]);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.source !== frameRef.current?.contentWindow) return;
      if (ev.data && typeof ev.data === 'object' && (ev.data as { type?: unknown }).type === 'merkora-tv-error') {
        setFailed(true);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const srcDoc = useMemo(() => buildTradingViewSrcDoc(tvSymbol, interval, dark), [tvSymbol, interval, dark]);

  if (failed) {
    return (
      <div className="ts-tv-fallback">
        <p className="muted small">
          TradingView-Chart konnte gerade nicht geladen werden (offline oder durch Blocker gestoppt).
        </p>
        {onSwitchFallback && (
          <button type="button" className="btn outline small" onClick={onSwitchFallback}>
            Zum Merkora Analyse-Chart wechseln
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="ts-tv-wrap">
      <div className="ts-tv-host">
        <iframe
          ref={frameRef}
          key={`${tvSymbol}|${interval}|${dark ? 'd' : 'l'}`}
          title={`TradingView Chart ${tvSymbol}`}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-popups"
          referrerPolicy="no-referrer"
          style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
        />
      </div>
      <p className="ts-tv-note muted small">
        Live-Chart via TradingView ({tvSymbol}). Order-Ausführung nutzt die synchronisierten Marktdaten im Simulator.
      </p>
    </div>
  );
}
