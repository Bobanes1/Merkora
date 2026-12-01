import { useEffect, useMemo, useState } from 'react';
import { calcSubnet, HTTP_STATUS_CODES, PACKET_JOURNEY } from '../../lib/netSim';
import { IconPause, IconPlay, IconRefresh } from '../Icons';

type NetMode = 'journey' | 'subnet' | 'http';

const ACTORS = ['Browser', 'DNS', 'Router', 'Server'] as const;

/** Interactive Network & Web Lab: Packet Journey (DNS→TCP→TLS→HTTP), IPv4 CIDR Subnet Calculator, and HTTP Status Explorer. */
export function NetLabTool() {
  const [mode, setMode] = useState<NetMode>('journey');

  // --- Packet Journey ---
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || mode !== 'journey') return;
    if (stepIdx >= PACKET_JOURNEY.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      setStepIdx((s) => {
        if (s + 1 >= PACKET_JOURNEY.length - 1) {
          setPlaying(false);
          return PACKET_JOURNEY.length - 1;
        }
        return s + 1;
      });
    }, 1700);
    return () => window.clearInterval(id);
  }, [playing, stepIdx, mode]);

  const step = PACKET_JOURNEY[stepIdx];
  const fromPos = ACTORS.indexOf(step.actorFrom);
  const toPos = ACTORS.indexOf(step.actorTo);

  // --- Subnet Calculator ---
  const [ipInput, setIpInput] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(24);
  const subnet = useMemo(() => calcSubnet(ipInput, cidr), [ipInput, cidr]);

  // --- HTTP Status Explorer ---
  const [httpGroup, setHttpGroup] = useState<'all' | '2xx' | '3xx' | '4xx' | '5xx'>('all');
  const visibleCodes = HTTP_STATUS_CODES.filter((c) => httpGroup === 'all' || c.group === httpGroup);

  return (
    <section className="panel net-tool">
      <div className="panel-head">
        <div>
          <h2>Netzwerk- &amp; Internet-Labor</h2>
          <p className="muted small">
            Verfolge ein Datenpaket vom Browser bis zum Server, rechne IPv4-Subnetze live mit Bitmaske und meistere HTTP-Statuscodes.
          </p>
        </div>
      </div>

      <div className="seg wrap" role="tablist" aria-label="Netzwerk-Labor Modus">
        <button type="button" role="tab" aria-selected={mode === 'journey'} className={mode === 'journey' ? 'on' : ''} onClick={() => setMode('journey')}>
          Paket-Reise (DNS → HTTPS)
        </button>
        <button type="button" role="tab" aria-selected={mode === 'subnet'} className={mode === 'subnet' ? 'on' : ''} onClick={() => setMode('subnet')}>
          IPv4 Subnetz-Rechner
        </button>
        <button type="button" role="tab" aria-selected={mode === 'http'} className={mode === 'http' ? 'on' : ''} onClick={() => setMode('http')}>
          HTTP Statuscodes
        </button>
      </div>

      {mode === 'journey' && (
        <div className="net-studio">
          <div className="net-stage">
            <div className="net-actors" role="img" aria-label={`Paket von ${step.actorFrom} zu ${step.actorTo}`}>
              {ACTORS.map((actor, idx) => {
                const isFrom = idx === fromPos;
                const isTo = idx === toPos;
                return (
                  <div key={actor} className={`net-actor${isFrom ? ' from' : ''}${isTo ? ' to' : ''}`}>
                    <b>{actor}</b>
                    <small>{isFrom ? 'Sender' : isTo ? 'Empfänger' : 'Wartet'}</small>
                  </div>
                );
              })}
            </div>

            <div className="net-packet-card">
              <div className="net-packet-head">
                <span className="badge ok">{step.layer}-Schicht</span>
                <span className="badge">{step.protocol}</span>
                <span className="muted small">~{step.latencyMs} ms</span>
              </div>
              <h3>{step.title}</h3>
              <p className="muted" style={{ margin: 0 }}>{step.summary}</p>
              <div className="net-headers">
                {step.headers.map((h) => (
                  <code key={h}>{h}</code>
                ))}
              </div>
            </div>

            <div className="algo-controls">
              <button
                type="button"
                className="btn primary sm"
                onClick={() => {
                  if (stepIdx >= PACKET_JOURNEY.length - 1) setStepIdx(0);
                  setPlaying((v) => !v);
                }}
              >
                {playing ? <IconPause size={13} /> : <IconPlay size={13} />} {playing ? 'Pause' : 'Reise abspielen'}
              </button>
              <button type="button" className="btn ghost sm" disabled={stepIdx <= 0} onClick={() => (setPlaying(false), setStepIdx((i) => Math.max(0, i - 1)))}>
                ‹ Zurück
              </button>
              <button type="button" className="btn ghost sm" disabled={stepIdx >= PACKET_JOURNEY.length - 1} onClick={() => (setPlaying(false), setStepIdx((i) => Math.min(PACKET_JOURNEY.length - 1, i + 1)))}>
                Weiter ›
              </button>
              <button type="button" className="btn ghost sm" onClick={() => (setPlaying(false), setStepIdx(0))}>
                <IconRefresh size={13} /> Neustart
              </button>
            </div>
          </div>

          <aside className="net-steps-list">
            {PACKET_JOURNEY.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`net-step-btn${idx === stepIdx ? ' on' : idx < stepIdx ? ' done' : ''}`}
                onClick={() => (setPlaying(false), setStepIdx(idx))}
              >
                <b>{s.title}</b>
                <small>{s.protocol}</small>
              </button>
            ))}
          </aside>
        </div>
      )}

      {mode === 'subnet' && (
        <div className="net-subnet">
          <div className="net-subnet-controls">
            <label className="net-field">
              <small className="muted">IPv4-Adresse</small>
              <input className="input mono" value={ipInput} onChange={(e) => setIpInput(e.target.value)} placeholder="192.168.10.42" />
            </label>
            <label className="net-field grow">
              <small className="muted">CIDR-Präfix: <b>/{cidr}</b></small>
              <input type="range" min={8} max={32} value={cidr} onChange={(e) => setCidr(Number(e.target.value))} />
            </label>
            <div className="chips">
              {[8, 16, 24, 26, 28, 30].map((c) => (
                <button key={c} type="button" className={'chip' + (cidr === c ? ' on' : '')} onClick={() => setCidr(c)}>
                  /{c}
                </button>
              ))}
            </div>
          </div>

          {subnet ? (
            <>
              <div className="net-bits-box">
                <small className="muted">32-Bit-Aufteilung (Netzteil vs. Hostteil)</small>
                <div className="net-bits mono">
                  <span className="net-bits-net" title="Netzteil (fix)">{subnet.networkBits}</span>
                  <span className="net-bits-host" title="Hostteil (frei vergebbare Geräte)">{subnet.hostBits}</span>
                </div>
                <small className="muted">{subnet.scope}</small>
              </div>

              <div className="net-metrics-grid">
                <div className="net-metric"><small className="muted">Netzwerk-Adresse</small><b className="mono">{subnet.network}/{subnet.cidr}</b></div>
                <div className="net-metric"><small className="muted">Subnetzmaske</small><b className="mono">{subnet.mask}</b></div>
                <div className="net-metric"><small className="muted">Broadcast-Adresse</small><b className="mono">{subnet.broadcast}</b></div>
                <div className="net-metric"><small className="muted">Wildcard-Maske</small><b className="mono">{subnet.wildcard}</b></div>
                <div className="net-metric"><small className="muted">Erster → Letzter Host</small><b className="mono">{subnet.firstHost} – {subnet.lastHost}</b></div>
                <div className="net-metric"><small className="muted">Nutzbare Hosts</small><b>{subnet.usableHosts.toLocaleString('de-DE')}</b></div>
              </div>
            </>
          ) : (
            <p className="form-error">Bitte eine gültige IPv4-Adresse eingeben (z. B. 192.168.1.42).</p>
          )}
        </div>
      )}

      {mode === 'http' && (
        <div className="net-http">
          <div className="chips">
            {(['all', '2xx', '3xx', '4xx', '5xx'] as const).map((g) => (
              <button key={g} type="button" className={'chip' + (httpGroup === g ? ' on' : '')} onClick={() => setHttpGroup(g)}>
                {g === 'all' ? 'Alle' : g === '2xx' ? '2xx Erfolg' : g === '3xx' ? '3xx Umleitung' : g === '4xx' ? '4xx Client-Fehler' : '5xx Server-Fehler'}
              </button>
            ))}
          </div>
          <div className="net-http-grid">
            {visibleCodes.map((c) => (
              <div key={c.code} className={`net-http-card g-${c.group}`}>
                <div className="net-http-top">
                  <span className="net-http-code mono">{c.code}</span>
                  <b>{c.name}</b>
                </div>
                <p className="muted small" style={{ margin: 0 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
