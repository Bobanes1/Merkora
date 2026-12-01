import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  buildTruthTable,
  CPU_PROGRAMS,
  createCpuState,
  decodeInstruction,
  LOGIC_PRESETS,
  NODE_SPECS,
  portPosition,
  SEVEN_SEG_MAP,
  simulateCircuit,
  stepCpu,
  type Bit,
  type CpuState,
  type LogicCircuit,
  type LogicNode,
  type LogicNodeKind,
} from '../../lib/logicSim';
import { IconPause, IconPlay, IconPlus, IconRefresh, IconTrash } from '../Icons';

const CUSTOM_KEY = 'merkora.logic.circuits.v1';

function loadSavedCircuits(): LogicCircuit[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]');
    return Array.isArray(raw) ? (raw as LogicCircuit[]) : [];
  } catch {
    return [];
  }
}

function saveCustomCircuits(list: LogicCircuit[]) {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* storage full */
  }
}

function cloneCircuit(c: LogicCircuit): LogicCircuit {
  return {
    ...c,
    nodes: c.nodes.map((n) => ({ ...n })),
    wires: c.wires.map((w) => ({ ...w })),
  };
}

const PALETTE_GROUPS: { label: string; kinds: LogicNodeKind[] }[] = [
  { label: 'Ein/Aus', kinds: ['INPUT', 'CLOCK', 'LED', 'SEVENSEG'] },
  { label: 'Gatter', kinds: ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'] },
  { label: 'Bausteine', kinds: ['HALF_ADDER', 'FULL_ADDER', 'MUX2', 'SR_LATCH', 'D_FF'] },
];

/** Renders a 7-segment display inside a SEVENSEG node at `(x, y)` for a 4-bit value `0..15`. */
function SevenSegSvg({ x, y, val }: { x: number; y: number; val: number }) {
  const segs = SEVEN_SEG_MAP[val & 0xf] ?? SEVEN_SEG_MAP[0];
  const ox = x + 18;
  const oy = y + 14;
  const on = '#22c55e';
  const off = 'rgba(148,163,184,0.18)';
  return (
    <g>
      <rect x={ox - 5} y={oy - 5} width={44} height={64} rx={6} fill="#0f172a" stroke="rgba(148,163,184,0.35)" strokeWidth={1} />
      {/* a (top) */}
      <rect x={ox + 5} y={oy} width={24} height={5} rx={2.5} fill={segs[0] ? on : off} />
      {/* b (top-right) */}
      <rect x={ox + 29} y={oy + 5} width={5} height={21} rx={2.5} fill={segs[1] ? on : off} />
      {/* c (bottom-right) */}
      <rect x={ox + 29} y={oy + 29} width={5} height={21} rx={2.5} fill={segs[2] ? on : off} />
      {/* d (bottom) */}
      <rect x={ox + 5} y={oy + 50} width={24} height={5} rx={2.5} fill={segs[3] ? on : off} />
      {/* e (bottom-left) */}
      <rect x={ox} y={oy + 29} width={5} height={21} rx={2.5} fill={segs[4] ? on : off} />
      {/* f (top-left) */}
      <rect x={ox} y={oy + 5} width={5} height={21} rx={2.5} fill={segs[5] ? on : off} />
      {/* g (middle) */}
      <rect x={ox + 5} y={oy + 25} width={24} height={5} rx={2.5} fill={segs[6] ? on : off} />
      <text x={ox + 17} y={oy + 70} textAnchor="middle" fontSize={10} fill="currentColor" opacity={0.8}>
        = {val}
      </text>
    </g>
  );
}

export function LogicSimTool({
  compact = false,
  initialMode = 'circuit',
  initialPreset,
}: {
  compact?: boolean;
  initialMode?: 'circuit' | 'cpu';
  initialPreset?: string;
}) {
  const [mode, setMode] = useState<'circuit' | 'cpu'>(initialMode);
  const startPreset = LOGIC_PRESETS.find((p) => p.id === initialPreset) ?? LOGIC_PRESETS[0];

  // ---------- Circuit Simulator state ----------
  const [circuit, setCircuit] = useState<LogicCircuit>(() => cloneCircuit(startPreset));
  const [savedList, setSavedList] = useState<LogicCircuit[]>(loadSavedCircuits);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wiring, setWiring] = useState<{ fromId: string; fromPort: number; x: number; y: number } | null>(null);
  const [clockRun, setClockRun] = useState(false);
  const [showTruth, setShowTruth] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveOpen, setSaveOpen] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null);

  const sim = useMemo(() => simulateCircuit(circuit), [circuit]);
  const truth = useMemo(() => (showTruth ? buildTruthTable(circuit) : null), [circuit, showTruth]);
  const hasClock = circuit.nodes.some((n) => n.kind === 'CLOCK');

  // Auto-clock ticker (1 Hz)
  useEffect(() => {
    if (!clockRun || !hasClock || mode !== 'circuit') return;
    const id = window.setInterval(() => {
      setCircuit((cur) => {
        const s = simulateCircuit(cur);
        return {
          ...cur,
          nodes: cur.nodes.map((n) => {
            const mem = s.nextMem[n.id];
            const toggled = n.kind === 'CLOCK' ? ((n.state ? 0 : 1) as Bit) : n.state;
            return { ...n, state: toggled, mem: mem?.mem ?? n.mem, prevClk: mem?.prevClk ?? n.prevClk };
          }),
        };
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [clockRun, hasClock, mode]);

  // Delete selected node via Delete / Backspace
  useEffect(() => {
    if (!selectedId || mode !== 'circuit') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeNode(selectedId);
      } else if (e.key === 'Escape') {
        setWiring(null);
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, mode]);

  const svgPoint = (clientX: number, clientY: number): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round(((clientX - rect.left) / Math.max(1, rect.width)) * 620),
      y: Math.round(((clientY - rect.top) / Math.max(1, rect.height)) * 310),
    };
  };

  const toggleSwitch = (id: string) => {
    setCircuit((cur) => {
      const flipped: LogicCircuit = {
        ...cur,
        nodes: cur.nodes.map((n) => (n.id === id ? { ...n, state: (n.state ? 0 : 1) as Bit } : n)),
      };
      const s = simulateCircuit(flipped);
      return {
        ...flipped,
        nodes: flipped.nodes.map((n) => {
          const mem = s.nextMem[n.id];
          return mem ? { ...n, mem: mem.mem, prevClk: mem.prevClk } : n;
        }),
      };
    });
  };

  const addNode = (kind: LogicNodeKind) => {
    const id = `n_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const count = circuit.nodes.length;
    const x = 110 + ((count * 53) % 340);
    const y = 45 + ((count * 47) % 190);
    const label =
      kind === 'INPUT'
        ? String.fromCharCode(65 + (circuit.nodes.filter((n) => n.kind === 'INPUT').length % 26))
        : kind === 'LED'
          ? `Y${circuit.nodes.filter((n) => n.kind === 'LED').length + 1}`
          : undefined;
    const node: LogicNode = {
      id,
      kind,
      x,
      y,
      label,
      ...(kind === 'INPUT' || kind === 'CLOCK' ? { state: 0 as Bit } : {}),
      ...(kind === 'SR_LATCH' || kind === 'D_FF' ? { mem: 0 as Bit, prevClk: 0 as Bit } : {}),
    };
    setCircuit((cur) => ({ ...cur, nodes: [...cur.nodes, node] }));
    setSelectedId(id);
  };

  const removeNode = (id: string) => {
    setCircuit((cur) => ({
      ...cur,
      nodes: cur.nodes.filter((n) => n.id !== id),
      wires: cur.wires.filter((w) => w.fromId !== id && w.toId !== id),
    }));
    setSelectedId((cur) => (cur === id ? null : cur));
  };

  const removeWire = (id: string) => {
    setCircuit((cur) => ({ ...cur, wires: cur.wires.filter((w) => w.id !== id) }));
  };

  const startNodeDrag = (e: ReactPointerEvent, node: LogicNode) => {
    if (e.button > 0) return;
    e.stopPropagation();
    const pt = svgPoint(e.clientX, e.clientY);
    dragRef.current = { id: node.id, dx: pt.x - node.x, dy: pt.y - node.y, moved: false };
    setSelectedId(node.id);
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const onCanvasMove = (e: ReactPointerEvent) => {
    const pt = svgPoint(e.clientX, e.clientY);
    if (wiring) {
      setWiring((w) => (w ? { ...w, x: pt.x, y: pt.y } : null));
      return;
    }
    const d = dragRef.current;
    if (!d) return;
    d.moved = true;
    setCircuit((cur) => ({
      ...cur,
      nodes: cur.nodes.map((n) => {
        if (n.id !== d.id) return n;
        const spec = NODE_SPECS[n.kind];
        return {
          ...n,
          x: Math.max(8, Math.min(612 - spec.w, Math.round((pt.x - d.dx) / 5) * 5)),
          y: Math.max(8, Math.min(302 - spec.h, Math.round((pt.y - d.dy) / 5) * 5)),
        };
      }),
    }));
  };

  const onCanvasUp = () => {
    dragRef.current = null;
  };

  const completeWire = (toId: string, toPort: number) => {
    if (!wiring || wiring.fromId === toId) {
      setWiring(null);
      return;
    }
    setCircuit((cur) => {
      // Replace any existing wire feeding the exact same input port
      const filtered = cur.wires.filter((w) => !(w.toId === toId && w.toPort === toPort));
      const next: LogicCircuit = {
        ...cur,
        wires: [
          ...filtered,
          { id: `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, fromId: wiring.fromId, fromPort: wiring.fromPort, toId, toPort },
        ],
      };
      const s = simulateCircuit(next);
      return {
        ...next,
        nodes: next.nodes.map((n) => (s.nextMem[n.id] ? { ...n, mem: s.nextMem[n.id].mem, prevClk: s.nextMem[n.id].prevClk } : n)),
      };
    });
    setWiring(null);
  };

  const saveCurrentCircuit = () => {
    const name = saveName.trim() || `Schaltung ${savedList.length + 1}`;
    const entry: LogicCircuit = {
      ...cloneCircuit(circuit),
      id: `custom_${Date.now().toString(36)}`,
      name,
      description: 'Eigene gespeicherte Schaltung',
    };
    const next = [entry, ...savedList.filter((x) => x.name !== name)].slice(0, 12);
    setSavedList(next);
    saveCustomCircuits(next);
    setSaveName('');
    setSaveOpen(false);
  };

  // ---------- Mini-CPU Simulator state ----------
  const [cpu, setCpu] = useState<CpuState>(() => createCpuState(CPU_PROGRAMS[0].id));
  const [cpuAuto, setCpuAuto] = useState(false);

  useEffect(() => {
    if (!cpuAuto || mode !== 'cpu') return;
    if (cpu.phase === 'HALT') {
      setCpuAuto(false);
      return;
    }
    const id = window.setInterval(() => {
      setCpu((cur) => (cur.phase === 'HALT' ? cur : stepCpu(cur)));
    }, 1050);
    return () => window.clearInterval(id);
  }, [cpuAuto, cpu.phase, mode]);

  const activeProg = CPU_PROGRAMS.find((p) => p.id === cpu.programId) ?? CPU_PROGRAMS[0];
  const irDecoded = decodeInstruction(cpu.ir);

  return (
    <section className={compact ? 'logic-tool compact' : 'panel logic-tool'}>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Logik-Labor (Logisim &amp; CPU-Simulator)</h2>
            <p className="muted small">
              Verstehe, wie Computer aus 0 und 1 rechnen &amp; speichern – mit echtem Schaltkreis-Baukasten und Schritt-für-Schritt-CPU.
            </p>
          </div>
        </div>
      )}

      <div className="seg wrap" role="tablist" aria-label="Simulator-Modus">
        <button type="button" role="tab" aria-selected={mode === 'circuit'} className={mode === 'circuit' ? 'on' : ''} onClick={() => setMode('circuit')}>
          Schaltkreis-Baukasten (Logisim)
        </button>
        <button type="button" role="tab" aria-selected={mode === 'cpu'} className={mode === 'cpu' ? 'on' : ''} onClick={() => setMode('cpu')}>
          So arbeitet eine CPU (Fetch-Decode-Execute)
        </button>
      </div>

      {mode === 'circuit' ? (
        <div className="logic-circuit-wrap">
          {/* Guided presets + custom saved circuits */}
          <div className="chips">
            <small className="muted">Lern-Vorlagen:</small>
            {LOGIC_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={'chip' + (circuit.id === p.id ? ' on' : '')}
                onClick={() => {
                  setClockRun(false);
                  setWiring(null);
                  setSelectedId(null);
                  setCircuit(cloneCircuit(p));
                }}
              >
                {p.name}
              </button>
            ))}
            {savedList.map((c) => (
              <button
                key={c.id}
                type="button"
                className={'chip' + (circuit.id === c.id ? ' on' : '')}
                onClick={() => {
                  setClockRun(false);
                  setWiring(null);
                  setSelectedId(null);
                  setCircuit(cloneCircuit(c));
                }}
              >
                ★ {c.name}
              </button>
            ))}
          </div>

          {circuit.description && <p className="muted small logic-desc">{circuit.description}</p>}

          {/* Component palette */}
          <div className="logic-palette">
            {PALETTE_GROUPS.map((g) => (
              <div key={g.label} className="logic-pal-group">
                <small className="muted">{g.label}:</small>
                {g.kinds.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="btn ghost sm logic-add-btn"
                    title={NODE_SPECS[k].tip}
                    onClick={() => addNode(k)}
                  >
                    <IconPlus size={11} /> {NODE_SPECS[k].short}
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Interactive SVG circuit canvas */}
          <div className="logic-canvas-box">
            <svg
              ref={svgRef}
              className="logic-svg"
              viewBox="0 0 620 310"
              onPointerMove={onCanvasMove}
              onPointerUp={onCanvasUp}
              onClick={() => {
                setWiring(null);
                setSelectedId(null);
              }}
            >
              <defs>
                <pattern id="logic-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="620" height="310" fill="url(#logic-grid)" />

              {/* Wires */}
              {circuit.wires.map((w) => {
                const from = circuit.nodes.find((n) => n.id === w.fromId);
                const to = circuit.nodes.find((n) => n.id === w.toId);
                if (!from || !to) return null;
                const p1 = portPosition(from, 'out', w.fromPort);
                const p2 = portPosition(to, 'in', w.toPort);
                const dx = Math.max(28, Math.abs(p2.x - p1.x) * 0.5);
                const d = `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${p2.x - dx} ${p2.y}, ${p2.x} ${p2.y}`;
                const high = (sim.outputs[w.fromId]?.[w.fromPort] ?? 0) === 1;
                return (
                  <g key={w.id} className="logic-wire-g" onClick={(e) => (e.stopPropagation(), removeWire(w.id))}>
                    <title>Klick zum Entfernen des Kabels</title>
                    <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                    <path d={d} fill="none" className={high ? 'logic-wire high' : 'logic-wire low'} />
                  </g>
                );
              })}

              {/* Rubber-band preview while wiring */}
              {wiring && (() => {
                const from = circuit.nodes.find((n) => n.id === wiring.fromId);
                if (!from) return null;
                const p1 = portPosition(from, 'out', wiring.fromPort);
                const dx = Math.max(24, Math.abs(wiring.x - p1.x) * 0.45);
                const d = `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${wiring.x - dx} ${wiring.y}, ${wiring.x} ${wiring.y}`;
                return <path d={d} fill="none" className="logic-wire draft" pointerEvents="none" />;
              })()}

              {/* Nodes */}
              {circuit.nodes.map((node) => {
                const spec = NODE_SPECS[node.kind];
                const isSel = selectedId === node.id;
                const inVals = sim.inputs[node.id] ?? [];
                const outVals = sim.outputs[node.id] ?? [];
                const ledOn = node.kind === 'LED' && inVals[0] === 1;
                const swOn = (node.kind === 'INPUT' || node.kind === 'CLOCK') && node.state === 1;
                const segVal =
                  node.kind === 'SEVENSEG'
                    ? ((inVals[0] ?? 0) << 3) | ((inVals[1] ?? 0) << 2) | ((inVals[2] ?? 0) << 1) | (inVals[3] ?? 0)
                    : 0;

                return (
                  <g
                    key={node.id}
                    className={`logic-node${isSel ? ' sel' : ''}${swOn || ledOn ? ' active' : ''}`}
                    onPointerDown={(e) => startNodeDrag(e, node)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!dragRef.current?.moved && (node.kind === 'INPUT' || node.kind === 'CLOCK')) {
                        toggleSwitch(node.id);
                      }
                    }}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={spec.w}
                      height={spec.h}
                      rx={10}
                      className={`logic-box kind-${spec.group}${swOn || ledOn ? ' on' : ''}`}
                    />

                    {node.kind === 'SEVENSEG' ? (
                      <SevenSegSvg x={node.x} y={node.y} val={segVal} />
                    ) : node.kind === 'LED' ? (
                      <>
                        <circle
                          cx={node.x + spec.w / 2}
                          cy={node.y + spec.h / 2}
                          r={12}
                          fill={ledOn ? '#22c55e' : 'rgba(148,163,184,0.22)'}
                          stroke={ledOn ? '#86efac' : 'rgba(148,163,184,0.55)'}
                          strokeWidth={2}
                        />
                        <text x={node.x + spec.w / 2} y={node.y + spec.h / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={ledOn ? '#052e16' : 'currentColor'}>
                          {ledOn ? '1' : '0'}
                        </text>
                      </>
                    ) : node.kind === 'INPUT' || node.kind === 'CLOCK' ? (
                      <>
                        <text x={node.x + spec.w / 2} y={node.y + 24} textAnchor="middle" fontSize={14} fontWeight={800} fill={swOn ? '#16a34a' : 'currentColor'}>
                          {node.kind === 'CLOCK' ? (swOn ? '⎍ 1' : '⎍ 0') : swOn ? '1' : '0'}
                        </text>
                        <text x={node.x + spec.w / 2} y={node.y + 36} textAnchor="middle" fontSize={8.5} fill="currentColor" opacity={0.65}>
                          {node.kind === 'CLOCK' ? 'TAKT' : 'KLICK'}
                        </text>
                      </>
                    ) : (
                      <text x={node.x + spec.w / 2} y={node.y + spec.h / 2 + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill="currentColor">
                        {spec.short}
                      </text>
                    )}

                    {/* Node label underneath */}
                    {node.label && (
                      <text x={node.x + spec.w / 2} y={node.y + spec.h + 13} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor" opacity={0.85}>
                        {node.label}
                      </text>
                    )}

                    {/* Input ports (left side) */}
                    {spec.inPorts.map((pLabel, pi) => {
                      const pos = portPosition(node, 'in', pi);
                      const high = inVals[pi] === 1;
                      return (
                        <g
                          key={`in-${pi}`}
                          className="logic-port"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (wiring) completeWire(node.id, pi);
                          }}
                        >
                          <circle cx={pos.x} cy={pos.y} r={5.5} className={`logic-pin${high ? ' high' : ''}${wiring ? ' target' : ''}`} />
                          {spec.inPorts.length > 1 && (
                            <text x={pos.x + 8} y={pos.y + 3} fontSize={8.5} fill="currentColor" opacity={0.68} pointerEvents="none">
                              {pLabel}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Output ports (right side) */}
                    {spec.outPorts.map((pLabel, po) => {
                      const pos = portPosition(node, 'out', po);
                      const high = outVals[po] === 1;
                      return (
                        <g
                          key={`out-${po}`}
                          className="logic-port"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            setWiring({ fromId: node.id, fromPort: po, x: pos.x, y: pos.y });
                          }}
                        >
                          <circle cx={pos.x} cy={pos.y} r={5.5} className={`logic-pin out${high ? ' high' : ''}`} />
                          {spec.outPorts.length > 1 && (
                            <text x={pos.x - 8} y={pos.y + 3} textAnchor="end" fontSize={8.5} fill="currentColor" opacity={0.68} pointerEvents="none">
                              {pLabel}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Action bar under canvas */}
          <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            {hasClock && (
              <button type="button" className={'btn sm ' + (clockRun ? 'primary' : 'outline')} onClick={() => setClockRun((v) => !v)}>
                {clockRun ? <IconPause size={13} /> : <IconPlay size={13} />} {clockRun ? 'Takt stoppen' : 'Auto-Takt'}
              </button>
            )}
            <button type="button" className={'btn sm ' + (showTruth ? 'primary' : 'outline')} onClick={() => setShowTruth((v) => !v)}>
              Wahrheitstabelle
            </button>
            {selectedId && (
              <button type="button" className="btn ghost sm" onClick={() => removeNode(selectedId)}>
                <IconTrash size={13} /> Baustein löschen
              </button>
            )}
            <button type="button" className="btn ghost sm" onClick={() => setSaveOpen((v) => !v)}>
              Speichern
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setClockRun(false);
                setWiring(null);
                setSelectedId(null);
                setCircuit({ id: 'empty', name: 'Leere Schaltung', description: 'Klicke oben auf Bausteine, ziehe sie zurecht und verbinde rechte Ausgangs-Pins mit linken Eingangs-Pins.', nodes: [], wires: [] });
              }}
            >
              <IconRefresh size={13} /> Leeren
            </button>
            <span className="grow" />
            <small className="muted">
              {wiring ? 'Klicke jetzt auf einen linken Eingangs-Pin zum Verbinden (Esc = Abbruch).' : 'Schalter anklicken = 0/1 · Rechter Pin → Linker Pin = Kabel · Kabel anklicken = löschen'}
            </small>
          </div>

          {saveOpen && (
            <div className="input-row">
              <input
                className="input"
                placeholder="Name deiner Schaltung (z. B. Mein 2-Bit-Addierer)"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveCurrentCircuit()}
              />
              <button type="button" className="btn primary sm" onClick={saveCurrentCircuit}>
                Lokal sichern
              </button>
            </div>
          )}

          {/* Automatic live truth table */}
          {showTruth && (
            <div className="logic-truth">
              {truth ? (
                <table className="lang-table">
                  <thead>
                    <tr>
                      {truth.inputLabels.map((l, i) => (
                        <th key={`i-${i}`}>{l}</th>
                      ))}
                      {truth.outputLabels.map((l, i) => (
                        <th key={`o-${i}`} className="logic-tt-out">
                          {l}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {truth.rows.map((r, ri) => (
                      <tr key={ri} className={r.active ? 'logic-tt-now' : undefined}>
                        {r.ins.map((b, bi) => (
                          <td key={`i-${bi}`}>{b}</td>
                        ))}
                        {r.outs.map((b, bo) => (
                          <td key={`o-${bo}`} className={b ? 'logic-tt-hi' : undefined}>
                            {b}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="muted small">Für eine Wahrheitstabelle braucht die Schaltung 1–4 Schalter (IN) und mindestens eine LED.</p>
              )}
            </div>
          )}
        </div>
      ) : (
        /* ---------- Educational Mini-CPU Mode ---------- */
        <div className="cpu-sim">
          <div className="chips">
            <small className="muted">Beispiel-Programm:</small>
            {CPU_PROGRAMS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={'chip' + (cpu.programId === p.id ? ' on' : '')}
                onClick={() => {
                  setCpuAuto(false);
                  setCpu(createCpuState(p.id));
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
          <p className="muted small" style={{ margin: '0 0 8px' }}>
            {activeProg.summary}
          </p>

          {/* Controls + Phase indicator */}
          <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn primary sm" disabled={cpu.phase === 'HALT'} onClick={() => setCpu((c) => stepCpu(c))}>
              Nächster Schritt →
            </button>
            <button
              type="button"
              className={'btn sm ' + (cpuAuto ? 'primary' : 'outline')}
              disabled={cpu.phase === 'HALT'}
              onClick={() => setCpuAuto((v) => !v)}
            >
              {cpuAuto ? <IconPause size={13} /> : <IconPlay size={13} />} {cpuAuto ? 'Pause' : 'Auto-Takt'}
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setCpuAuto(false);
                setCpu(createCpuState(cpu.programId));
              }}
            >
              <IconRefresh size={13} /> Zurücksetzen
            </button>
            <span className="grow" />
            <div className="cpu-phases">
              {(['FETCH', 'DECODE', 'EXECUTE'] as const).map((ph) => (
                <span key={ph} className={`cpu-ph${cpu.phase === ph ? ' on' : ''}`}>
                  {ph}
                </span>
              ))}
              <small className="muted">Takt {cpu.cycle}</small>
            </div>
          </div>

          <div className={`cpu-narration bus-${cpu.activeBus}`}>{cpu.narration}</div>

          {/* Von-Neumann Architecture Grid */}
          <div className="cpu-grid">
            <div className={`cpu-unit${cpu.activeBus === 'ram-ir' || cpu.activeBus === 'ir-cu' || cpu.activeBus === 'cu-pc' ? ' active' : ''}`}>
              <b>Steuerwerk (Control Unit)</b>
              <div className="cpu-regs">
                <div className="cpu-reg">
                  <small>PC (Programmzähler)</small>
                  <code>{cpu.pc}</code>
                  <span className="muted">{cpu.pc.toString(2).padStart(4, '0')}₂</span>
                </div>
                <div className="cpu-reg">
                  <small>IR (Befehlsregister)</small>
                  <code>{cpu.ir ? irDecoded.mnemonic : '—'}</code>
                  <span className="muted">{cpu.ir.toString(2).padStart(8, '0')}₂</span>
                </div>
              </div>
            </div>

            <div className={`cpu-unit${cpu.activeBus === 'ram-alu' || cpu.activeBus === 'alu-acc' || cpu.activeBus === 'acc-ram' ? ' active' : ''}`}>
              <b>Rechenwerk (ALU &amp; Register)</b>
              <div className="cpu-regs">
                <div className="cpu-reg">
                  <small>ACC (Akkumulator)</small>
                  <code>{cpu.acc}</code>
                  <span className="muted">{cpu.acc.toString(2).padStart(8, '0')}₂</span>
                </div>
                <div className="cpu-reg">
                  <small>Zero-Flag (Z)</small>
                  <code>{cpu.zero ? '1 (ist 0)' : '0'}</code>
                  <span className="muted">für JZ-Sprung</span>
                </div>
              </div>
            </div>
          </div>

          {/* 16-Byte RAM visualization */}
          <div className="cpu-ram">
            <div className="row-gap between" style={{ marginBottom: 6 }}>
              <b>Arbeitsspeicher (RAM · 16 Zellen)</b>
              <small className="muted">Zellen 0–9: Programm · Zellen 10–15: Daten</small>
            </div>
            <div className="cpu-ram-grid">
              {cpu.ram.map((val, addr) => {
                const isPc = addr === cpu.pc && cpu.phase !== 'HALT';
                const isLast = addr === cpu.lastRamAddr;
                const isCode = addr < 10 && val !== 0;
                const lbl = activeProg.labels[addr];
                return (
                  <div key={addr} className={`cpu-cell${isPc ? ' pc' : ''}${isLast ? ' hit' : ''}${addr >= 10 ? ' data' : ''}`}>
                    <span className="cpu-addr">[{addr}]</span>
                    <strong className="mono">{isCode ? decodeInstruction(val).mnemonic : val}</strong>
                    {lbl && <small className="muted">{lbl}</small>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
