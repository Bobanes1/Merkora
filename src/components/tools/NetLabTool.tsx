import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  calcSubnet,
  checkSubnetAnswer,
  generateSubnetChallenge,
  HTTP_STATUS_CODES,
  PACKET_JOURNEY,
  simulateHttpRequest,
  simulateTcpTransfer,
} from '../../lib/netSim';
import {
  DEVICE_META,
  NET_PRESETS,
  simulateNetworkAction,
  type NetActionKind,
  type NetDeviceKind,
  type NetLink,
  type NetNode,
  type NetSimResult,
} from '../../lib/netTopology';
import { addXp } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import { IconCheck, IconPause, IconPlay, IconPlus, IconRefresh, IconTrash } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

type NetMode = 'sandbox' | 'journey' | 'subnet' | 'http';
export type NetLabInitialMode = 'sandbox' | 'packet' | 'subnet' | 'http';
export type NetLabToolProps = {
  compact?: boolean;
  initialMode?: NetLabInitialMode;
  initialPreset?: string;
};
type CanvasTool = 'move' | 'connect' | 'toggleLink';

function toInternalMode(m?: NetLabInitialMode): NetMode {
  if (m === 'packet') return 'journey';
  if (m === 'subnet' || m === 'http' || m === 'sandbox') return m;
  return 'sandbox';
}

function findPresetIndex(preset?: string): number {
  if (!preset) return 0;
  const k = preset.trim().toLowerCase();
  const idx = NET_PRESETS.findIndex((p) => p.id.toLowerCase() === k || p.title.toLowerCase().includes(k));
  return idx >= 0 ? idx : 0;
}

const CANVAS_W = 820;
const CANVAS_H = 420;
const ACTORS = ['Browser', 'DNS', 'Router', 'Server'] as const;
const DEVICE_KINDS: NetDeviceKind[] = ['pc', 'switch', 'router', 'firewall', 'dns', 'server'];

function clonePreset(presetIdx: number) {
  const p = NET_PRESETS[presetIdx] ?? NET_PRESETS[0];
  return {
    nodes: p.nodes.map((n) => ({
      ...n,
      blockedPorts: n.blockedPorts ? [...n.blockedPorts] : undefined,
      openPorts: n.openPorts ? [...n.openPorts] : undefined,
    })),
    links: p.links.map((l) => ({ ...l })),
    sourceId: p.defaultSourceId,
    targetId: p.defaultTargetId,
  };
}

/** Interactive Network Lab 2.0: Drag-&-Drop Virtual Network Sandbox, Packet Journey + TCP Loss Sim, CIDR + Trainer, HTTP Tester. */
export function NetLabTool({ compact = false, initialMode, initialPreset }: NetLabToolProps = {}) {
  const [mode, setMode] = useState<NetMode>(() => toInternalMode(initialMode));

  // --- Virtual Network Sandbox ---
  const initPreset = useMemo(() => clonePreset(findPresetIndex(initialPreset)), [initialPreset]);
  const [nodes, setNodes] = useState<NetNode[]>(initPreset.nodes);
  const [links, setLinks] = useState<NetLink[]>(initPreset.links);
  const [canvasTool, setCanvasTool] = useState<CanvasTool>('move');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initPreset.nodes[0]?.id ?? null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [sourceId, setSourceId] = useState<string>(initPreset.sourceId);
  const [targetId, setTargetId] = useState<string>(initPreset.targetId);
  const [netAction, setNetAction] = useState<NetActionKind>('https');
  const [simResult, setSimResult] = useState<NetSimResult | null>(() =>
    simulateNetworkAction(initPreset.nodes, initPreset.links, 'https', initPreset.sourceId, initPreset.targetId),
  );
  const [simStep, setSimStep] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);
  const [hopProgress, setHopProgress] = useState(1);

  useEffect(() => {
    if (initialMode) setMode(toInternalMode(initialMode));
  }, [initialMode]);

  useEffect(() => {
    if (!initialPreset) return;
    const p = clonePreset(findPresetIndex(initialPreset));
    setNodes(p.nodes);
    setLinks(p.links);
    setSourceId(p.sourceId);
    setTargetId(p.targetId);
    setSelectedNodeId(p.nodes[0]?.id ?? null);
    setConnectFromId(null);
    setSimResult(simulateNetworkAction(p.nodes, p.links, netAction, p.sourceId, p.targetId));
    setSimStep(0);
    setSimPlaying(false);
    setHopProgress(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPreset]);

  const canvasSvgRef = useRef<SVGSVGElement>(null);
  const dragNodeRef = useRef<{ id: string; dx: number; dy: number } | null>(null);

  // Sync source/target if deleted
  useEffect(() => {
    if (nodes.length === 0) return;
    if (!nodes.some((n) => n.id === sourceId)) setSourceId(nodes[0].id);
    if (!nodes.some((n) => n.id === targetId)) {
      const alt = nodes.find((n) => n.id !== sourceId) ?? nodes[0];
      setTargetId(alt.id);
    }
  }, [nodes, sourceId, targetId]);

  // Animate packet along current hop
  useEffect(() => {
    if (!simPlaying || !simResult || simResult.events.length === 0) return;
    if (simStep >= simResult.events.length - 1) {
      setSimPlaying(false);
      setHopProgress(1);
      return;
    }
    setHopProgress(0);
    let raf = 0;
    const start = performance.now();
    const duration = 850;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setHopProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setSimStep((s) => {
          const next = s + 1;
          if (next >= simResult.events.length - 1) setSimPlaying(false);
          return Math.min(simResult.events.length - 1, next);
        });
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [simPlaying, simStep, simResult]);

  const toCanvasCoords = (clientX: number, clientY: number): { x: number; y: number } => {
    const svg = canvasSvgRef.current;
    if (!svg) return { x: 400, y: 210 };
    const r = svg.getBoundingClientRect();
    const x = Math.max(46, Math.min(CANVAS_W - 46, ((clientX - r.left) / Math.max(1, r.width)) * CANVAS_W));
    const y = Math.max(36, Math.min(CANVAS_H - 36, ((clientY - r.top) / Math.max(1, r.height)) * CANVAS_H));
    return { x: Math.round(x), y: Math.round(y) };
  };

  const addDeviceAt = (kind: NetDeviceKind, x?: number, y?: number) => {
    const meta = DEVICE_META[kind];
    const countOfKind = nodes.filter((n) => n.kind === kind).length + 1;
    const id = `${kind}_${Date.now().toString(36).slice(-4)}_${countOfKind}`;
    const px = x ?? Math.round(120 + ((nodes.length * 95) % (CANVAS_W - 220)));
    const py = y ?? Math.round(95 + ((nodes.length * 65) % (CANVAS_H - 180)));
    const newNode: NetNode = {
      id,
      kind,
      label: `${meta.label} ${countOfKind}`,
      ip: `${meta.ipPrefix}${10 + nodes.length}`,
      x: px,
      y: py,
      online: true,
      ...(meta.defaultBlockedPorts ? { blockedPorts: [...meta.defaultBlockedPorts] } : {}),
      ...(meta.defaultOpenPorts ? { openPorts: [...meta.defaultOpenPorts] } : {}),
      ...(kind === 'server' ? { domain: `srv${countOfKind}.merkora.local` } : {}),
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
    setCanvasTool('move');
  };

  const onPaletteDragStart = (e: ReactDragEvent<HTMLButtonElement>, kind: NetDeviceKind) => {
    e.dataTransfer.setData('application/x-merkora-device', kind);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const onCanvasDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const kind = e.dataTransfer.getData('application/x-merkora-device') as NetDeviceKind;
    if (!kind || !DEVICE_META[kind]) return;
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    addDeviceAt(kind, x, y);
  };

  const onNodePointerDown = (e: ReactPointerEvent<SVGGElement>, node: NetNode) => {
    e.stopPropagation();
    if (canvasTool === 'connect') {
      if (!connectFromId) {
        setConnectFromId(node.id);
        return;
      }
      if (connectFromId === node.id) {
        setConnectFromId(null);
        return;
      }
      const exists = links.some(
        (l) => (l.from === connectFromId && l.to === node.id) || (l.from === node.id && l.to === connectFromId),
      );
      if (!exists) {
        const newLink: NetLink = {
          id: `link_${Date.now().toString(36).slice(-5)}`,
          from: connectFromId,
          to: node.id,
          active: true,
          latencyMs: 5,
        };
        setLinks((prev) => [...prev, newLink]);
      }
      setConnectFromId(null);
      return;
    }

    setSelectedNodeId(node.id);
    if (canvasTool === 'move') {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      dragNodeRef.current = { id: node.id, dx: node.x - pt.x, dy: node.y - pt.y };
    }
  };

  const onCanvasPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragNodeRef.current) return;
    const { id, dx, dy } = dragNodeRef.current;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    const nx = Math.max(44, Math.min(CANVAS_W - 44, pt.x + dx));
    const ny = Math.max(36, Math.min(CANVAS_H - 36, pt.y + dy));
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x: nx, y: ny } : n)));
  };

  const onCanvasPointerUp = () => {
    dragNodeRef.current = null;
  };

  const loadPreset = (idx: number) => {
    const p = clonePreset(idx);
    setNodes(p.nodes);
    setLinks(p.links);
    setSourceId(p.sourceId);
    setTargetId(p.targetId);
    setSelectedNodeId(p.nodes[0]?.id ?? null);
    setConnectFromId(null);
    const res = simulateNetworkAction(p.nodes, p.links, netAction, p.sourceId, p.targetId);
    setSimResult(res);
    setSimStep(0);
    setSimPlaying(false);
    setHopProgress(1);
  };

  const runSandboxAction = () => {
    const res = simulateNetworkAction(nodes, links, netAction, sourceId, targetId);
    setSimResult(res);
    setSimStep(0);
    setHopProgress(0);
    setSimPlaying(res.events.length > 1);
    playUi(res.ok ? 'right' : 'wrong');
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const activeEvent = simResult?.events[simStep] ?? null;
  const packetPos = useMemo(() => {
    if (!activeEvent) return null;
    const fn = nodes.find((n) => n.id === activeEvent.fromId);
    const tn = nodes.find((n) => n.id === activeEvent.toId);
    if (!fn || !tn) return null;
    const t = simPlaying ? hopProgress : 1;
    return {
      x: fn.x + (tn.x - fn.x) * t,
      y: fn.y + (tn.y - fn.y) * t,
      color:
        activeEvent.status === 'ok'
          ? '#14b8a6'
          : activeEvent.status === 'info'
          ? '#f59e0b'
          : '#ef4444',
    };
  }, [activeEvent, nodes, simPlaying, hopProgress]);

  // --- Packet Journey + TCP Loss Sim ---
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tcpLossPct, setTcpLossPct] = useState(15);
  const [tcpRttMs, setTcpRttMs] = useState(40);
  const tcpSummary = useMemo(() => simulateTcpTransfer(10, tcpLossPct, tcpRttMs), [tcpLossPct, tcpRttMs]);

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

  // --- Subnet Calculator + Trainer ---
  const [ipInput, setIpInput] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(24);
  const subnet = useMemo(() => calcSubnet(ipInput, cidr), [ipInput, cidr]);
  const [trainerSeed, setTrainerSeed] = useState(0);
  const [trainerInput, setTrainerInput] = useState('');
  const [trainerState, setTrainerState] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [trainerStreak, setTrainerStreak] = useState(0);
  const subnetChallenge = useMemo(() => generateSubnetChallenge(trainerSeed), [trainerSeed]);

  const checkTrainer = () => {
    if (!trainerInput.trim()) return;
    const ok = checkSubnetAnswer(subnetChallenge, trainerInput);
    setTrainerState(ok ? 'ok' : 'wrong');
    if (ok) {
      playUi('right');
      addXp(15);
      setTrainerStreak((s) => s + 1);
    } else {
      playUi('wrong');
      setTrainerStreak(0);
    }
  };

  // --- HTTP Tester + Status Explorer ---
  const [httpMethod, setHttpMethod] = useState<'GET' | 'POST' | 'DELETE'>('GET');
  const [httpPath, setHttpPath] = useState('/api/cards');
  const [httpAuth, setHttpAuth] = useState(true);
  const [httpRateLimit, setHttpRateLimit] = useState(false);
  const httpSimRes = useMemo(
    () => simulateHttpRequest(httpMethod, httpPath, httpAuth, httpRateLimit),
    [httpMethod, httpPath, httpAuth, httpRateLimit],
  );
  const [httpGroup, setHttpGroup] = useState<'all' | '2xx' | '3xx' | '4xx' | '5xx'>('all');
  const visibleCodes = HTTP_STATUS_CODES.filter((c) => httpGroup === 'all' || c.group === httpGroup);

  const saveCardData = useMemo(() => {
    if (mode === 'subnet') {
      if (subnet) {
        return {
          front: `IPv4 Subnetz ${ipInput}/${cidr}: Subnetzmaske, Netzadresse, Broadcast & Hosts?`,
          back: `Netzadresse: ${subnet.network}/${subnet.cidr}\nSubnetzmaske: ${subnet.mask}\nBroadcast: ${subnet.broadcast}\nNutzbare Hosts: ${subnet.usableHosts.toLocaleString('de-DE')} (${subnet.firstHost} – ${subnet.lastHost})`,
          hint: `Wildcard: ${subnet.wildcard} · ${subnet.scope}`,
        };
      }
      return {
        front: subnetChallenge.prompt,
        back: `${subnetChallenge.expected} (${subnetChallenge.hint})`,
        hint: subnetChallenge.hint,
      };
    }
    if (mode === 'journey') {
      return {
        front: `Paket-Reise · ${step.title} (${step.layer}-Schicht, ${step.protocol}): Was passiert in diesem Schritt?`,
        back: `${step.summary}\n\nHeader: ${step.headers.join(' · ')}`,
        hint: `${step.actorFrom} → ${step.actorTo} (~${step.latencyMs} ms)`,
      };
    }
    if (mode === 'http') {
      return {
        front: `HTTP ${httpMethod} ${httpPath} (Auth: ${httpAuth ? 'Ja' : 'Nein'}, Rate-Limit: ${httpRateLimit ? 'Voll' : 'OK'}) → Welcher Statuscode?`,
        back: `${httpSimRes.status} ${httpSimRes.statusText} — ${httpSimRes.note}`,
        hint: httpSimRes.headers[0] ?? 'HTTP-Statuscode',
      };
    }
    return {
      front: `Netzwerk-Test (${netAction.toUpperCase()}): Warum ist die Anfrage ${simResult?.ok ? 'erfolgreich' : 'blockiert/fehlgeschlagen'}?`,
      back: simResult ? `${simResult.summary}\n\nHops: ${simResult.events.map((e) => `${e.protocol}: ${e.title}`).join(' → ')}` : 'Netzwerk-Topologie testen.',
      hint: `${nodes.length} Geräte · ${links.filter((l) => l.active).length} aktive Kabel`,
    };
  }, [mode, subnet, ipInput, cidr, subnetChallenge, step, httpMethod, httpPath, httpAuth, httpRateLimit, httpSimRes, netAction, simResult, nodes.length, links]);

  const inner = (
    <>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Netzwerk- &amp; Internet-Labor 2.0</h2>
            <p className="muted small">
              Eigenes virtuelles Netzwerk per Drag &amp; Drop bauen und testen, TCP-Paketverlust simulieren, Subnetze trainieren &amp; HTTP testen.
            </p>
          </div>
        </div>
      )}

      <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <div className="seg wrap" role="tablist" aria-label="Netzwerk-Labor Modus">
          <button type="button" role="tab" aria-selected={mode === 'sandbox'} className={mode === 'sandbox' ? 'on' : ''} onClick={() => setMode('sandbox')}>
            Netzwerk-Baukasten
          </button>
          <button type="button" role="tab" aria-selected={mode === 'journey'} className={mode === 'journey' ? 'on' : ''} onClick={() => setMode('journey')}>
            Paket-Reise &amp; TCP
          </button>
          <button type="button" role="tab" aria-selected={mode === 'subnet'} className={mode === 'subnet' ? 'on' : ''} onClick={() => setMode('subnet')}>
            Subnetz-Rechner &amp; Quiz
          </button>
          <button type="button" role="tab" aria-selected={mode === 'http'} className={mode === 'http' ? 'on' : ''} onClick={() => setMode('http')}>
            HTTP-Tester &amp; Codes
          </button>
        </div>
        <SaveCardButton compact front={saveCardData.front} back={saveCardData.back} hint={saveCardData.hint} />
      </div>

      {mode === 'sandbox' && (
        <div className="net-sandbox">
          {/* Presets + Canvas Tools */}
          <div className="net-sandbox-top">
            <div className="chips">
              {NET_PRESETS.map((p, idx) => (
                <button key={p.id} type="button" className="chip" onClick={() => loadPreset(idx)} title={p.desc}>
                  {p.title}
                </button>
              ))}
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setNodes([]);
                  setLinks([]);
                  setSelectedNodeId(null);
                  setConnectFromId(null);
                  setSimResult(null);
                }}
              >
                Fläche leeren
              </button>
            </div>

            <div className="seg compact wrap">
              <button type="button" className={canvasTool === 'move' ? 'on' : ''} onClick={() => (setCanvasTool('move'), setConnectFromId(null))}>
                Bewegen &amp; Prüfen
              </button>
              <button type="button" className={canvasTool === 'connect' ? 'on' : ''} onClick={() => (setCanvasTool('connect'), setConnectFromId(null))}>
                Kabel ziehen
              </button>
              <button type="button" className={canvasTool === 'toggleLink' ? 'on' : ''} onClick={() => (setCanvasTool('toggleLink'), setConnectFromId(null))}>
                Kabel kappen
              </button>
            </div>
          </div>

          {/* Drag & Drop Palette */}
          <div className="net-palette" aria-label="Geräte-Palette">
            <small className="muted">Ziehen oder klicken:</small>
            {DEVICE_KINDS.map((kind) => {
              const meta = DEVICE_META[kind];
              return (
                <button
                  key={kind}
                  type="button"
                  draggable
                  onDragStart={(e) => onPaletteDragStart(e, kind)}
                  onClick={() => addDeviceAt(kind)}
                  className="net-palette-item"
                  style={{ '--dev-color': meta.color } as CSSProperties}
                >
                  <IconPlus size={12} /> <b>{meta.short}</b> <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          {canvasTool === 'connect' && (
            <p className="muted small" style={{ margin: 0 }}>
              {connectFromId
                ? `Startgerät „${nodes.find((n) => n.id === connectFromId)?.label}“ gewählt – klicke jetzt auf das Zielgerät.`
                : 'Klicke auf zwei Geräte nacheinander, um sie mit einem Netzwerkkabel zu verbinden.'}
            </p>
          )}
          {canvasTool === 'toggleLink' && (
            <p className="muted small" style={{ margin: 0 }}>
              Klicke auf ein Kabel im Netzplan, um einen Kabelbruch zu simulieren oder es wieder zu aktivieren.
            </p>
          )}

          {/* Action Test Bar */}
          <div className="net-action-bar">
            <label className="small muted">
              Quelle:{' '}
              <select className="input sm" value={sourceId} onChange={(e) => setSourceId(e.target.value)} aria-label="Quellgerät">
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label} ({n.ip})
                  </option>
                ))}
              </select>
            </label>

            <label className="small muted">
              Aktion:{' '}
              <select className="input sm" value={netAction} onChange={(e) => setNetAction(e.target.value as NetActionKind)} aria-label="Netzwerkaktion">
                <option value="ping">Ping (ICMP)</option>
                <option value="https">HTTPS (Port 443 + DNS)</option>
                <option value="http">HTTP (Port 80 + DNS)</option>
                <option value="ssh">SSH (Port 22)</option>
                <option value="broadcast">ARP Broadcast</option>
              </select>
            </label>

            {netAction !== 'broadcast' && (
              <label className="small muted">
                Ziel:{' '}
                <select className="input sm" value={targetId} onChange={(e) => setTargetId(e.target.value)} aria-label="Zielgerät">
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label} ({n.ip})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button type="button" className="btn primary sm" disabled={nodes.length < 1} onClick={runSandboxAction}>
              <IconPlay size={13} /> Aktion testen
            </button>
          </div>

          <div className="net-sandbox-layout">
            {/* SVG Network Canvas */}
            <div
              className="net-canvas-box"
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
              }}
              onDrop={onCanvasDrop}
            >
              <svg
                ref={canvasSvgRef}
                className="net-canvas-svg"
                viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                onPointerMove={onCanvasPointerMove}
                onPointerUp={onCanvasPointerUp}
                onPointerLeave={onCanvasPointerUp}
              >
                <defs>
                  <pattern id="net-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1" fill="currentColor" opacity="0.14" />
                  </pattern>
                </defs>
                <rect width={CANVAS_W} height={CANVAS_H} fill="url(#net-grid)" />

                {nodes.length === 0 && (
                  <text x={CANVAS_W / 2} y={CANVAS_H / 2} textAnchor="middle" fill="currentColor" opacity={0.45} fontSize={14}>
                    Ziehe Geräte von oben hierher oder lade ein Preset
                  </text>
                )}

                {/* Links / Cables */}
                {links.map((l) => {
                  const fn = nodes.find((n) => n.id === l.from);
                  const tn = nodes.find((n) => n.id === l.to);
                  if (!fn || !tn) return null;
                  const isActiveHop = activeEvent?.linkId === l.id;
                  const mx = (fn.x + tn.x) / 2;
                  const my = (fn.y + tn.y) / 2;
                  return (
                    <g
                      key={l.id}
                      style={{ cursor: canvasTool === 'toggleLink' ? 'pointer' : 'default' }}
                      onClick={(e) => {
                        if (canvasTool !== 'toggleLink') return;
                        e.stopPropagation();
                        setLinks((prev) => prev.map((x) => (x.id === l.id ? { ...x, active: !x.active } : x)));
                      }}
                    >
                      <line
                        x1={fn.x}
                        y1={fn.y}
                        x2={tn.x}
                        y2={tn.y}
                        stroke={!l.active ? '#ef4444' : isActiveHop ? '#14b8a6' : 'currentColor'}
                        strokeOpacity={!l.active ? 0.8 : isActiveHop ? 0.95 : 0.28}
                        strokeWidth={isActiveHop ? 4 : 2.6}
                        strokeDasharray={!l.active ? '6 5' : undefined}
                      />
                      {/* Wider invisible hit target */}
                      <line x1={fn.x} y1={fn.y} x2={tn.x} y2={tn.y} stroke="transparent" strokeWidth={14} />
                      <text x={mx} y={my - 6} textAnchor="middle" fontSize={10} fill={!l.active ? '#ef4444' : 'currentColor'} opacity={0.65}>
                        {l.active ? `${l.latencyMs}ms` : 'getrennt'}
                      </text>
                    </g>
                  );
                })}

                {/* Nodes */}
                {nodes.map((n) => {
                  const meta = DEVICE_META[n.kind];
                  const isSel = n.id === selectedNodeId;
                  const isConnStart = n.id === connectFromId;
                  const isSrc = n.id === sourceId;
                  const isTgt = netAction !== 'broadcast' && n.id === targetId;
                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x}, ${n.y})`}
                      style={{ cursor: canvasTool === 'move' ? 'grab' : 'pointer' }}
                      opacity={n.online ? 1 : 0.45}
                      onPointerDown={(e) => onNodePointerDown(e, n)}
                    >
                      <rect
                        x={-38}
                        y={-26}
                        width={76}
                        height={52}
                        rx={12}
                        fill="var(--surface, #0f172a)"
                        stroke={isConnStart ? '#f59e0b' : isSel ? '#14b8a6' : meta.color}
                        strokeWidth={isSel || isConnStart ? 2.6 : 1.6}
                      />
                      <rect x={-38} y={-26} width={76} height={18} rx={12} fill={meta.color} fillOpacity={0.22} />
                      <text y={-13} textAnchor="middle" fontSize={10} fontWeight={700} fill={meta.color}>
                        {meta.short}{!n.online ? ' (OFF)' : ''}
                      </text>
                      <text y={4} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor">
                        {n.label.slice(0, 12)}
                      </text>
                      <text y={18} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.65} fontFamily="monospace">
                        {n.ip}
                      </text>
                      {(isSrc || isTgt) && (
                        <circle
                          cx={32}
                          cy={-20}
                          r={6}
                          fill={isSrc ? '#38bdf8' : '#14b8a6'}
                          stroke="#0f172a"
                          strokeWidth={1.5}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Animated Packet Dot */}
                {packetPos && (
                  <g pointerEvents="none">
                    <circle cx={packetPos.x} cy={packetPos.y} r={11} fill={packetPos.color} fillOpacity={0.25} />
                    <circle cx={packetPos.x} cy={packetPos.y} r={6.5} fill={packetPos.color} stroke="#ffffff" strokeWidth={1.5} />
                  </g>
                )}
              </svg>
            </div>

            {/* Right Inspector */}
            <aside className="net-inspector">
              {selectedNode ? (
                <div className="net-insp-card">
                  <div className="net-insp-head">
                    <b>{DEVICE_META[selectedNode.kind].label}</b>
                    <button
                      type="button"
                      className={`chip${selectedNode.online ? ' on' : ''}`}
                      onClick={() =>
                        setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, online: !n.online } : n)))
                      }
                    >
                      {selectedNode.online ? 'Online' : 'Offline'}
                    </button>
                  </div>

                  <label className="small muted">
                    Name
                    <input
                      className="input sm"
                      value={selectedNode.label}
                      onChange={(e) =>
                        setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, label: e.target.value } : n)))
                      }
                    />
                  </label>
                  <label className="small muted">
                    IPv4-Adresse
                    <input
                      className="input sm mono"
                      value={selectedNode.ip}
                      onChange={(e) =>
                        setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, ip: e.target.value } : n)))
                      }
                    />
                  </label>

                  {selectedNode.kind === 'firewall' && (
                    <div>
                      <small className="muted" style={{ display: 'block', marginBottom: 4 }}>
                        Firewall blockiert folgende Ports:
                      </small>
                      <div className="chips">
                        {[
                          { port: 22, label: 'SSH (22)' },
                          { port: 80, label: 'HTTP (80)' },
                          { port: 443, label: 'HTTPS (443)' },
                          { port: 53, label: 'DNS (53)' },
                          { port: 0, label: 'ICMP (Ping)' },
                        ].map(({ port, label }) => {
                          const blocked = (selectedNode.blockedPorts ?? []).includes(port);
                          return (
                            <button
                              key={port}
                              type="button"
                              className={`chip${blocked ? ' on' : ''}`}
                              onClick={() =>
                                setNodes((prev) =>
                                  prev.map((n) => {
                                    if (n.id !== selectedNode.id) return n;
                                    const cur = n.blockedPorts ?? [];
                                    const next = blocked ? cur.filter((p) => p !== port) : [...cur, port];
                                    return { ...n, blockedPorts: next };
                                  }),
                                )
                              }
                            >
                              {blocked ? 'Block: ' : ''}{label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedNode.kind === 'server' && (
                    <div>
                      <small className="muted" style={{ display: 'block', marginBottom: 4 }}>
                        Offene Server-Ports:
                      </small>
                      <div className="chips">
                        {[
                          { port: 443, label: 'HTTPS (443)' },
                          { port: 80, label: 'HTTP (80)' },
                          { port: 22, label: 'SSH (22)' },
                        ].map(({ port, label }) => {
                          const open = (selectedNode.openPorts ?? [443]).includes(port);
                          return (
                            <button
                              key={port}
                              type="button"
                              className={`chip${open ? ' on' : ''}`}
                              onClick={() =>
                                setNodes((prev) =>
                                  prev.map((n) => {
                                    if (n.id !== selectedNode.id) return n;
                                    const cur = n.openPorts ?? [443];
                                    const next = open ? cur.filter((p) => p !== port) : [...cur, port];
                                    return { ...n, openPorts: next };
                                  }),
                                )
                              }
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <small className="muted" style={{ display: 'block', marginBottom: 4 }}>
                      Verbundene Kabel:
                    </small>
                    <div className="net-link-list">
                      {links
                        .filter((l) => l.from === selectedNode.id || l.to === selectedNode.id)
                        .map((l) => {
                          const otherId = l.from === selectedNode.id ? l.to : l.from;
                          const otherName = nodes.find((n) => n.id === otherId)?.label ?? otherId;
                          return (
                            <div key={l.id} className="net-link-row">
                              <button
                                type="button"
                                className={`chip${l.active ? ' on' : ''}`}
                                onClick={() =>
                                  setLinks((prev) => prev.map((x) => (x.id === l.id ? { ...x, active: !x.active } : x)))
                                }
                              >
                                ↔ {otherName} ({l.active ? 'Aktiv' : 'Getrennt'})
                              </button>
                              <button
                                type="button"
                                className="icon-btn sm"
                                aria-label="Kabel entfernen"
                                onClick={() => setLinks((prev) => prev.filter((x) => x.id !== l.id))}
                              >
                                ×
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => {
                      setNodes((prev) => prev.filter((n) => n.id !== selectedNode.id));
                      setLinks((prev) => prev.filter((l) => l.from !== selectedNode.id && l.to !== selectedNode.id));
                      setSelectedNodeId(null);
                    }}
                  >
                    <IconTrash size={13} /> Gerät löschen
                  </button>
                </div>
              ) : (
                <p className="muted small">Klicke ein Gerät im Plan an, um IP, Online-Status oder Firewall-Regeln zu ändern.</p>
              )}
            </aside>
          </div>

          {/* Simulation Log & Replay Controls */}
          {simResult && (
            <div className="net-sim-log-box">
              <div className="net-sim-summary">
                <span className={`badge ${simResult.ok ? 'ok' : 'warn'}`}>
                  {simResult.ok ? 'Erfolgreich' : 'Fehlgeschlagen / Blockiert'}
                </span>
                <b>{simResult.summary}</b>
                {simResult.events.length > 1 && (
                  <div className="row-gap" style={{ marginLeft: 'auto' }}>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => {
                        if (simStep >= simResult.events.length - 1) setSimStep(0);
                        setSimPlaying((p) => !p);
                      }}
                    >
                      {simPlaying ? <IconPause size={12} /> : <IconPlay size={12} />} {simPlaying ? 'Pause' : 'Abspielen'}
                    </button>
                  </div>
                )}
              </div>

              <div className="net-hop-log">
                {simResult.events.map((ev, idx) => (
                  <button
                    key={ev.step}
                    type="button"
                    className={`net-hop-item s-${ev.status}${idx === simStep ? ' on' : ''}`}
                    onClick={() => {
                      setSimPlaying(false);
                      setSimStep(idx);
                      setHopProgress(1);
                    }}
                  >
                    <small className="mono">#{ev.step} · {ev.protocol}</small>
                    <b>{ev.title}</b>
                    <span>{ev.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'journey' && (
        <div className="net-journey-wrap">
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

          {/* TCP Packet-Loss Simulator */}
          <div className="net-tcp-box">
            <div className="net-tcp-head">
              <div>
                <h3>TCP Paketverlust &amp; Retransmission Simulator</h3>
                <small className="muted">Beobachte, wie Paketverlust zu Timeouts und erneuter Übertragung führt.</small>
              </div>
              <div className="row-gap">
                <span className="badge ok">Durchsatz: {tcpSummary.effectiveThroughputPct} %</span>
                <span className="badge">Retransmits: {tcpSummary.retransmissions}</span>
                <span className="badge">Gesamt: {tcpSummary.totalTimeMs} ms</span>
              </div>
            </div>
            <div className="net-tcp-sliders">
              <label className="small muted">
                Paketverlust: <b>{tcpLossPct} %</b>
                <input type="range" min={0} max={50} step={5} value={tcpLossPct} onChange={(e) => setTcpLossPct(Number(e.target.value))} />
              </label>
              <label className="small muted">
                RTT (Latenz): <b>{tcpRttMs} ms</b>
                <input type="range" min={10} max={200} step={10} value={tcpRttMs} onChange={(e) => setTcpRttMs(Number(e.target.value))} />
              </label>
            </div>
            <div className="net-tcp-grid">
              {tcpSummary.packets.map((p) => (
                <div key={p.seq} className={`net-tcp-pkt s-${p.status}`}>
                  <b className="mono">SEQ #{p.seq}</b>
                  <small>{p.status === 'ack' ? 'ACK OK' : `${p.lostAttempts}× Timeout → Neu`}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === 'subnet' && (
        <div className="net-subnet">
          {/* Subnetting Trainer Card */}
          <div className="net-trainer-card">
            <div className="net-trainer-head">
              <div>
                <b>Subnetz-Trainer</b>{' '}
                <span className="badge ok">Serie: {trainerStreak}</span>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  setTrainerSeed((s) => s + 1);
                  setTrainerInput('');
                  setTrainerState('idle');
                }}
              >
                Neue Aufgabe →
              </button>
            </div>
            <p style={{ margin: '6px 0' }}>{subnetChallenge.prompt}</p>
            <div className="row-gap">
              <input
                className="input sm mono"
                style={{ maxWidth: 220 }}
                value={trainerInput}
                onChange={(e) => setTrainerInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkTrainer()}
                placeholder="Antwort eingeben …"
              />
              <button type="button" className="btn primary sm" onClick={checkTrainer}>
                Prüfen
              </button>
              {trainerState === 'ok' && (
                <span className="form-ok">
                  <IconCheck size={14} /> Richtig! +15 XP
                </span>
              )}
              {trainerState === 'wrong' && (
                <span className="muted small">
                  Erwartet: <code className="mono">{subnetChallenge.expected}</code> ({subnetChallenge.hint})
                </span>
              )}
            </div>
          </div>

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
          {/* Interactive HTTP Request Simulator */}
          <div className="net-http-tester">
            <div className="net-http-req-row">
              <select className="input sm mono" value={httpMethod} onChange={(e) => setHttpMethod(e.target.value as 'GET' | 'POST' | 'DELETE')} aria-label="HTTP-Methode">
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="DELETE">DELETE</option>
              </select>
              <select className="input sm mono" value={httpPath} onChange={(e) => setHttpPath(e.target.value)} aria-label="Endpunkt">
                <option value="/api/cards">/api/cards</option>
                <option value="/api/admin">/api/admin</option>
                <option value="/api/missing">/api/missing</option>
              </select>
              <button type="button" className={`chip${httpAuth ? ' on' : ''}`} onClick={() => setHttpAuth((v) => !v)}>
                Auth-Token: {httpAuth ? 'Ja' : 'Nein'}
              </button>
              <button type="button" className={`chip${httpRateLimit ? ' on' : ''}`} onClick={() => setHttpRateLimit((v) => !v)}>
                Rate-Limit: {httpRateLimit ? 'Voll' : 'OK'}
              </button>
            </div>
            <div className="net-http-res">
              <div className="row-gap">
                <span className={`badge ${httpSimRes.status < 300 ? 'ok' : 'warn'} mono`}>
                  {httpSimRes.status} {httpSimRes.statusText}
                </span>
                <small className="muted">{httpSimRes.note}</small>
              </div>
              <pre className="net-http-pre mono">{httpSimRes.headers.join('\n')}\n\n{httpSimRes.body}</pre>
            </div>
          </div>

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
    </>
  );

  return compact ? <div className="net-tool embedded">{inner}</div> : <section className="panel net-tool">{inner}</section>;
}
