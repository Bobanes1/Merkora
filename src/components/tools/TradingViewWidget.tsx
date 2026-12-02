import { useEffect, useRef, useState } from 'react';

type Props = {
  tvSymbol: string;
  interval?: '15' | '60' | 'D' | 'W';
  onSwitchFallback?: () => void;
};

/** Official TradingView Advanced Chart embed synced automatically with Merkora light/dark theme. */
export function TradingViewWidget({ tvSymbol, interval = 'D', onSwitchFallback }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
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
    const el = hostRef.current;
    if (!el) return;
    setFailed(false);
    el.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'tradingview-widget-container';
    container.style.width = '100%';
    container.style.height = '100%';

    const widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    widget.style.width = '100%';
    widget.style.height = '100%';
    container.appendChild(widget);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.onerror = () => setFailed(true);
    script.textContent = JSON.stringify({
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
    });

    container.appendChild(script);
    el.appendChild(container);

    return () => {
      el.innerHTML = '';
    };
  }, [tvSymbol, interval, dark]);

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
      <div ref={hostRef} className="ts-tv-host" />
      <p className="ts-tv-note muted small">
        Live-Chart via TradingView ({tvSymbol}). Order-Ausführung nutzt die synchronisierten Marktdaten im Simulator.
      </p>
    </div>
  );
}
