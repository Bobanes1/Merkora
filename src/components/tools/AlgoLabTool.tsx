import { useEffect, useMemo, useState } from 'react';
import {
  generateGraphSteps,
  generateSortSteps,
  GRAPH_PRESETS,
  insertBst,
  layoutBst,
  searchBstPath,
  SORT_ALGO_META,
  type BstNode,
  type GraphAlgoId,
  type SortAlgoId,
} from '../../lib/algoSim';
import { IconPause, IconPlay, IconRefresh, IconShuffle } from '../Icons';

type LabMode = 'sort' | 'graph' | 'bst';

function makeRandomArray(len = 10): number[] {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 78) + 12);
}

const DEFAULT_BST_VALUES = [50, 28, 74, 16, 39, 62, 88];

/** Interactive Algorithms & Data Structures Visualizer (Sorting, BFS/DFS/Dijkstra, Binary Search Tree) – 100% offline. */
export function AlgoLabTool({ embedded = false }: { embedded?: boolean }) {
  const [mode, setMode] = useState<LabMode>('sort');

  // --- Sorting state ---
  const [sortAlgo, setSortAlgo] = useState<SortAlgoId>('quick');
  const [baseArr, setBaseArr] = useState<number[]>(() => [42, 18, 75, 29, 63, 14, 88, 35, 51, 24]);
  const sortFrames = useMemo(() => generateSortSteps(sortAlgo, baseArr), [sortAlgo, baseArr]);
  const [sortStep, setSortStep] = useState(0);
  const [sortPlay, setSortPlay] = useState(false);
  const [speedMs, setSpeedMs] = useState(320);

  useEffect(() => {
    setSortStep(0);
    setSortPlay(false);
  }, [sortAlgo, baseArr]);

  useEffect(() => {
    if (!sortPlay || mode !== 'sort') return;
    if (sortStep >= sortFrames.length - 1) {
      setSortPlay(false);
      return;
    }
    const id = window.setInterval(() => {
      setSortStep((s) => {
        if (s + 1 >= sortFrames.length - 1) {
          setSortPlay(false);
          return sortFrames.length - 1;
        }
        return s + 1;
      });
    }, speedMs);
    return () => window.clearInterval(id);
  }, [sortPlay, sortStep, sortFrames.length, speedMs, mode]);

  const curSort = sortFrames[Math.min(sortStep, sortFrames.length - 1)];
  const maxBar = Math.max(1, ...baseArr);
  const meta = SORT_ALGO_META[sortAlgo];

  // --- Graph state ---
  const [graphAlgo, setGraphAlgo] = useState<GraphAlgoId>('dijkstra');
  const [presetId, setPresetId] = useState(GRAPH_PRESETS[0].id);
  const preset = GRAPH_PRESETS.find((p) => p.id === presetId) ?? GRAPH_PRESETS[0];
  const [startNode, setStartNode] = useState(preset.start);
  const [targetNode, setTargetNode] = useState(preset.target);
  const graphFrames = useMemo(
    () => generateGraphSteps(graphAlgo, preset, startNode, targetNode),
    [graphAlgo, preset, startNode, targetNode],
  );
  const [graphStep, setGraphStep] = useState(0);
  const [graphPlay, setGraphPlay] = useState(false);

  useEffect(() => {
    setStartNode(preset.start);
    setTargetNode(preset.target);
  }, [preset]);

  useEffect(() => {
    setGraphStep(0);
    setGraphPlay(false);
  }, [graphAlgo, presetId, startNode, targetNode]);

  useEffect(() => {
    if (!graphPlay || mode !== 'graph') return;
    if (graphStep >= graphFrames.length - 1) {
      setGraphPlay(false);
      return;
    }
    const id = window.setInterval(() => {
      setGraphStep((s) => {
        if (s + 1 >= graphFrames.length - 1) {
          setGraphPlay(false);
          return graphFrames.length - 1;
        }
        return s + 1;
      });
    }, 650);
    return () => window.clearInterval(id);
  }, [graphPlay, graphStep, graphFrames.length, mode]);

  const curGraph = graphFrames[Math.min(graphStep, graphFrames.length - 1)];
  const pathPairs = new Set<string>();
  for (let i = 0; i < curGraph.path.length - 1; i++) {
    pathPairs.add(`${curGraph.path[i]}-${curGraph.path[i + 1]}`);
    pathPairs.add(`${curGraph.path[i + 1]}-${curGraph.path[i]}`);
  }

  // --- BST state ---
  const [bstVals, setBstVals] = useState<number[]>(DEFAULT_BST_VALUES);
  const [bstInput, setBstInput] = useState('');
  const [bstSearch, setBstSearch] = useState('');
  const [bstTrace, setBstTrace] = useState<{ path: number[]; found: boolean; target: number } | null>(null);

  const bstRoot = useMemo(() => {
    let root: BstNode | undefined;
    for (const v of bstVals) root = insertBst(root, v);
    return root;
  }, [bstVals]);
  const bstNodes = useMemo(() => layoutBst(bstRoot, 560), [bstRoot]);

  const handleBstInsert = () => {
    const n = Number(bstInput.trim());
    if (!Number.isInteger(n) || n < 0 || n > 999 || bstVals.includes(n) || bstVals.length >= 15) return;
    setBstVals((prev) => [...prev, n]);
    setBstInput('');
    setBstTrace(null);
  };

  const handleBstSearch = () => {
    const n = Number(bstSearch.trim());
    if (!Number.isInteger(n)) return;
    const res = searchBstPath(bstRoot, n);
    setBstTrace({ ...res, target: n });
  };

  const inner = (
    <>
      {!embedded && (
        <div className="panel-head">
          <div>
            <h2>Algo-Labor (Sortieren, Graphen &amp; Bäume)</h2>
            <p className="muted small">
              Verstehe Algorithmen &amp; Datenstrukturen Schritt für Schritt mit Pseudocode, Distanztabelle und Live-Suchpfad.
            </p>
          </div>
        </div>
      )}

      <div className="seg wrap" role="tablist" aria-label="Algo-Labor Modus">
        <button type="button" role="tab" aria-selected={mode === 'sort'} className={mode === 'sort' ? 'on' : ''} onClick={() => setMode('sort')}>
          Sortieren
        </button>
        <button type="button" role="tab" aria-selected={mode === 'graph'} className={mode === 'graph' ? 'on' : ''} onClick={() => setMode('graph')}>
          Graphen (BFS · DFS · Dijkstra)
        </button>
        <button type="button" role="tab" aria-selected={mode === 'bst'} className={mode === 'bst' ? 'on' : ''} onClick={() => setMode('bst')}>
          Binärer Suchbaum
        </button>
      </div>

      {mode === 'sort' && (
        <div className="algo-studio">
          <div className="algo-main">
            <div className="chips">
              {(Object.keys(SORT_ALGO_META) as SortAlgoId[]).map((id) => (
                <button key={id} type="button" className={'chip' + (sortAlgo === id ? ' on' : '')} onClick={() => setSortAlgo(id)}>
                  {SORT_ALGO_META[id].label}
                </button>
              ))}
            </div>

            <div className="algo-bars" role="img" aria-label={`Sortier-Visualisierung ${meta.label}`}>
              {curSort.arr.map((val, idx) => {
                const isSwap = curSort.swapping.includes(idx);
                const isCmp = curSort.comparing.includes(idx);
                const isPivot = curSort.pivot === idx;
                const isSorted = curSort.sorted.includes(idx);
                const cls = isSwap ? 'swap' : isPivot ? 'pivot' : isCmp ? 'cmp' : isSorted ? 'done' : '';
                return (
                  <div key={idx} className="algo-bar-col">
                    <span className="algo-bar-val">{val}</span>
                    <div className={`algo-bar ${cls}`} style={{ height: `${Math.max(12, Math.round((val / maxBar) * 180))}px` }} />
                  </div>
                );
              })}
            </div>

            <p className="algo-note">{curSort.note}</p>

            <div className="algo-controls">
              <button
                type="button"
                className="btn primary sm"
                onClick={() => {
                  if (sortStep >= sortFrames.length - 1) setSortStep(0);
                  setSortPlay((v) => !v);
                }}
              >
                {sortPlay ? <IconPause size={13} /> : <IconPlay size={13} />} {sortPlay ? 'Pause' : 'Abspielen'}
              </button>
              <button type="button" className="btn ghost sm" disabled={sortStep <= 0} onClick={() => (setSortPlay(false), setSortStep((s) => Math.max(0, s - 1)))}>
                ‹ Schritt
              </button>
              <button type="button" className="btn ghost sm" disabled={sortStep >= sortFrames.length - 1} onClick={() => (setSortPlay(false), setSortStep((s) => Math.min(sortFrames.length - 1, s + 1)))}>
                Schritt ›
              </button>
              <button type="button" className="btn outline sm" onClick={() => setBaseArr(makeRandomArray(10))}>
                <IconShuffle size={13} /> Neu mischen
              </button>
              <label className="algo-speed">
                <small className="muted">Tempo</small>
                <input type="range" min={80} max={700} step={40} value={780 - speedMs} onChange={(e) => setSpeedMs(780 - Number(e.target.value))} />
              </label>
            </div>
          </div>

          <aside className="algo-side">
            <div className="algo-card">
              <div className="algo-card-kicker">Kennzahlen</div>
              <div className="algo-metrics">
                <div><small className="muted">Laufzeit</small><b>{meta.complexity}</b></div>
                <div><small className="muted">Eigenschaft</small><b>{meta.stable}</b></div>
                <div><small className="muted">Vergleiche</small><b>{curSort.comparisons}</b></div>
                <div><small className="muted">Schreibschritte</small><b>{curSort.swaps}</b></div>
              </div>
            </div>

            <div className="algo-card">
              <div className="algo-card-kicker">Pseudocode (Schritt {sortStep + 1} / {sortFrames.length})</div>
              <ol className="algo-code">
                {meta.code.map((ln, idx) => (
                  <li key={idx} className={curSort.line === idx ? 'on' : ''}>
                    <code>{ln}</code>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      )}

      {mode === 'graph' && (
        <div className="algo-studio">
          <div className="algo-main">
            <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="chips">
                {(['bfs', 'dfs', 'dijkstra'] as GraphAlgoId[]).map((id) => (
                  <button key={id} type="button" className={'chip' + (graphAlgo === id ? ' on' : '')} onClick={() => setGraphAlgo(id)}>
                    {id === 'bfs' ? 'BFS (Breitensuche)' : id === 'dfs' ? 'DFS (Tiefensuche)' : 'Dijkstra (Kürzester Weg)'}
                  </button>
                ))}
              </div>
              <select className="input sm" value={presetId} onChange={(e) => setPresetId(e.target.value)} aria-label="Graph-Vorlage">
                {GRAPH_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <select className="input sm" value={startNode} onChange={(e) => setStartNode(e.target.value)} aria-label="Startknoten">
                {preset.nodes.map((n) => (
                  <option key={n.id} value={n.id}>Start: {n.id}</option>
                ))}
              </select>
              <select className="input sm" value={targetNode} onChange={(e) => setTargetNode(e.target.value)} aria-label="Zielknoten">
                {preset.nodes.map((n) => (
                  <option key={n.id} value={n.id}>Ziel: {n.id}</option>
                ))}
              </select>
            </div>

            <div className="algo-svg-box">
              <svg viewBox="0 0 600 265" className="algo-svg">
                {preset.edges.map((e, i) => {
                  const a = preset.nodes.find((n) => n.id === e.from)!;
                  const b = preset.nodes.find((n) => n.id === e.to)!;
                  const inPath = pathPairs.has(`${e.from}-${e.to}`);
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2;
                  return (
                    <g key={i}>
                      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`algo-edge${inPath ? ' path' : ''}`} />
                      {graphAlgo === 'dijkstra' && (
                        <>
                          <circle cx={mx} cy={my} r={10} className="algo-weight-bg" />
                          <text x={mx} y={my + 3.5} textAnchor="middle" className="algo-weight-txt">{e.weight}</text>
                        </>
                      )}
                    </g>
                  );
                })}
                {preset.nodes.map((n) => {
                  const isCur = curGraph.current === n.id;
                  const isPath = curGraph.path.includes(n.id);
                  const isVis = curGraph.visited.includes(n.id);
                  const isFront = curGraph.frontier.includes(n.id);
                  const cls = isPath ? 'path' : isCur ? 'cur' : isVis ? 'vis' : isFront ? 'front' : '';
                  return (
                    <g key={n.id} className={`algo-node ${cls}`}>
                      <circle cx={n.x} cy={n.y} r={20} />
                      <text x={n.x} y={n.y + 5} textAnchor="middle">{n.id}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="algo-note">{curGraph.note}</p>

            <div className="algo-controls">
              <button
                type="button"
                className="btn primary sm"
                onClick={() => {
                  if (graphStep >= graphFrames.length - 1) setGraphStep(0);
                  setGraphPlay((v) => !v);
                }}
              >
                {graphPlay ? <IconPause size={13} /> : <IconPlay size={13} />} {graphPlay ? 'Pause' : 'Abspielen'}
              </button>
              <button type="button" className="btn ghost sm" disabled={graphStep <= 0} onClick={() => (setGraphPlay(false), setGraphStep((s) => Math.max(0, s - 1)))}>
                ‹ Schritt
              </button>
              <button type="button" className="btn ghost sm" disabled={graphStep >= graphFrames.length - 1} onClick={() => (setGraphPlay(false), setGraphStep((s) => Math.min(graphFrames.length - 1, s + 1)))}>
                Schritt ›
              </button>
              <button type="button" className="btn ghost sm" onClick={() => (setGraphPlay(false), setGraphStep(0))}>
                <IconRefresh size={13} /> Reset
              </button>
            </div>
          </div>

          <aside className="algo-side">
            <div className="algo-card">
              <div className="algo-card-kicker">{graphAlgo === 'bfs' ? 'Queue (Warteschlange)' : graphAlgo === 'dfs' ? 'Stack (Stapel)' : 'Aktive Kandidaten'}</div>
              <div className="chips">
                {curGraph.frontier.length ? curGraph.frontier.map((id, i) => <span key={id + i} className="badge">{id}</span>) : <small className="muted">Leer</small>}
              </div>
            </div>

            <div className="algo-card">
              <div className="algo-card-kicker">Distanzen ab {startNode}</div>
              <div className="algo-dist-grid">
                {preset.nodes.map((n) => (
                  <div key={n.id} className={`algo-dist-cell${curGraph.current === n.id ? ' on' : ''}`}>
                    <span>{n.id}</span>
                    <b>{Number.isFinite(curGraph.dist[n.id]) ? curGraph.dist[n.id] : '∞'}</b>
                  </div>
                ))}
              </div>
            </div>

            {curGraph.path.length > 0 && (
              <div className="algo-card">
                <div className="algo-card-kicker">Gefundener Pfad</div>
                <b>{curGraph.path.join(' → ')}</b>
              </div>
            )}
          </aside>
        </div>
      )}

      {mode === 'bst' && (
        <div className="algo-studio">
          <div className="algo-main">
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <input
                type="number"
                className="input sm"
                style={{ width: 120 }}
                placeholder="Zahl (0–999)"
                value={bstInput}
                onChange={(e) => setBstInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleBstInsert()}
              />
              <button type="button" className="btn primary sm" onClick={handleBstInsert} disabled={!bstInput.trim()}>
                Einfügen
              </button>
              <input
                type="number"
                className="input sm"
                style={{ width: 120 }}
                placeholder="Suchen …"
                value={bstSearch}
                onChange={(e) => setBstSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleBstSearch()}
              />
              <button type="button" className="btn outline sm" onClick={handleBstSearch} disabled={!bstSearch.trim()}>
                Suchen
              </button>
              <button type="button" className="btn ghost sm" onClick={() => (setBstVals(DEFAULT_BST_VALUES), setBstTrace(null))}>
                <IconRefresh size={13} /> Standard
              </button>
              <button type="button" className="btn ghost sm" onClick={() => (setBstVals([]), setBstTrace(null))}>
                Leeren
              </button>
            </div>

            <div className="algo-svg-box">
              <svg viewBox="0 0 560 270" className="algo-svg">
                {bstNodes.map((n) =>
                  n.parentX !== undefined && n.parentY !== undefined ? (
                    <line key={`e-${n.val}`} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y} className="algo-edge" />
                  ) : null,
                )}
                {bstNodes.map((n) => {
                  const inTrace = bstTrace?.path.includes(n.val);
                  const isHit = bstTrace?.found && bstTrace.target === n.val;
                  return (
                    <g key={n.val} className={`algo-node ${isHit ? 'path' : inTrace ? 'cur' : ''}`}>
                      <circle cx={n.x} cy={n.y} r={17} />
                      <text x={n.x} y={n.y + 4.5} textAnchor="middle">{n.val}</text>
                    </g>
                  );
                })}
                {bstNodes.length === 0 && (
                  <text x={280} y={135} textAnchor="middle" fontSize={13} fill="currentColor" opacity={0.45}>
                    Baum ist leer – füge oben eine Zahl ein.
                  </text>
                )}
              </svg>
            </div>
          </div>

          <aside className="algo-side">
            <div className="algo-card">
              <div className="algo-card-kicker">Regel des Suchbaums</div>
              <p className="muted small" style={{ margin: 0 }}>
                Links stehen immer kleinere Werte, rechts immer größere Werte. So halbiert jeder Vergleich idealerweise den Suchraum – <b>O(log n)</b>.
              </p>
            </div>
            {bstTrace && (
              <div className="algo-card">
                <div className="algo-card-kicker">Suchpfad für {bstTrace.target}</div>
                <p style={{ margin: 0, fontSize: 13 }}>
                  <b>{bstTrace.path.join(' → ') || '–'}</b>
                </p>
                <small className={bstTrace.found ? 'form-ok' : 'muted'}>
                  {bstTrace.found ? `Gefunden in ${bstTrace.path.length} Schritten!` : `Nicht im Baum (${bstTrace.path.length} Vergleiche).`}
                </small>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );

  return embedded ? <div className="algo-tool embedded">{inner}</div> : <section className="panel algo-tool">{inner}</section>;
}
