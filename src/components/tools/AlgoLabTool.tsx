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
import { addXp } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import { IconCheck, IconPause, IconPlay, IconRefresh, IconShuffle, IconSparkle } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

type LabMode = 'sort' | 'graph' | 'bst';

export type AlgoLabToolProps = {
  embedded?: boolean;
  initialAlgo?: string;
  initialPreset?: string;
  interactive?: boolean;
};

function makeRandomArray(len = 10): number[] {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 78) + 12);
}

const DEFAULT_BST_VALUES = [50, 28, 74, 16, 39, 62, 88];
const SORT_IDS = Object.keys(SORT_ALGO_META) as SortAlgoId[];
const GRAPH_IDS: GraphAlgoId[] = ['bfs', 'dfs', 'dijkstra'];

function resolveInitialAlgo(raw?: string): { mode: LabMode; sortAlgo?: SortAlgoId; graphAlgo?: GraphAlgoId } | null {
  if (!raw) return null;
  const k = raw.trim().toLowerCase();
  if (k === 'bubble' || k === 'bubblesort' || k === 'bubble-sort') return { mode: 'sort', sortAlgo: 'bubble' };
  if (k === 'insertion' || k === 'insertionsort' || k === 'insertion-sort') return { mode: 'sort', sortAlgo: 'insertion' };
  if (k === 'merge' || k === 'mergesort' || k === 'merge-sort') return { mode: 'sort', sortAlgo: 'merge' };
  if (k === 'quick' || k === 'quicksort' || k === 'quick-sort') return { mode: 'sort', sortAlgo: 'quick' };
  if (k === 'sort' || k === 'sorting') return { mode: 'sort' };
  if (k === 'bfs' || k === 'breitensuche') return { mode: 'graph', graphAlgo: 'bfs' };
  if (k === 'dfs' || k === 'tiefensuche') return { mode: 'graph', graphAlgo: 'dfs' };
  if (k === 'dijkstra' || k === 'graph' || k === 'shortest-path') return { mode: 'graph', graphAlgo: 'dijkstra' };
  if (k === 'bst' || k === 'tree' || k === 'suchbaum' || k === 'binary-tree') return { mode: 'bst' };
  return null;
}

function resolveGraphPresetId(raw?: string): string | undefined {
  if (!raw) return undefined;
  const k = raw.trim().toLowerCase();
  return GRAPH_PRESETS.find((p) => p.id.toLowerCase() === k || p.name.toLowerCase().includes(k))?.id;
}

function pickBstTarget(vals: number[], exclude?: number): number {
  const nonRoot = vals.slice(1).filter((v) => v !== exclude);
  if (nonRoot.length) return nonRoot[Math.floor(Math.random() * nonRoot.length)];
  const fallback = vals.filter((v) => v !== exclude);
  return fallback[0] ?? vals[0] ?? 39;
}

type QuizFeedback = { ok: boolean; msg: string };

/** Interactive Algorithms & Data Structures Visualizer (Sorting, BFS/DFS/Dijkstra, Binary Search Tree) + „Du bist der Algorithmus!“ interactive trainer – 100% offline. */
export function AlgoLabTool({
  embedded = false,
  initialAlgo,
  initialPreset,
  interactive = false,
}: AlgoLabToolProps = {}) {
  const initResolved = useMemo(() => resolveInitialAlgo(initialAlgo), [initialAlgo]);
  const [mode, setMode] = useState<LabMode>(() => initResolved?.mode ?? 'sort');
  const [youMode, setYouMode] = useState<boolean>(interactive);

  // --- Sorting state ---
  const [sortAlgo, setSortAlgo] = useState<SortAlgoId>(() => initResolved?.sortAlgo ?? 'quick');
  const [baseArr, setBaseArr] = useState<number[]>(() =>
    interactive ? [42, 18, 63, 29, 51, 14] : [42, 18, 75, 29, 63, 14, 88, 35, 51, 24],
  );
  const sortFrames = useMemo(() => generateSortSteps(sortAlgo, baseArr), [sortAlgo, baseArr]);
  const [sortStep, setSortStep] = useState(0);
  const [sortPlay, setSortPlay] = useState(false);
  const [speedMs, setSpeedMs] = useState(320);

  // --- Interactive Sort Quiz state („Du bist der Algorithmus!“) ---
  const sortActionIndices = useMemo(() => {
    const out: number[] = [];
    for (let i = 1; i < sortFrames.length; i++) {
      if (sortFrames[i].swapping.length > 0) out.push(i);
    }
    return out;
  }, [sortFrames]);
  const [sortQuizPos, setSortQuizPos] = useState(0);
  const [sortSelected, setSortSelected] = useState<number[]>([]);
  const [sortHits, setSortHits] = useState(0);
  const [sortMisses, setSortMisses] = useState(0);
  const [sortHintOpen, setSortHintOpen] = useState(false);
  const [sortFeedback, setSortFeedback] = useState<QuizFeedback | null>(null);
  const [sortXpGiven, setSortXpGiven] = useState(false);

  // --- Graph state ---
  const [graphAlgo, setGraphAlgo] = useState<GraphAlgoId>(() => initResolved?.graphAlgo ?? 'dijkstra');
  const [presetId, setPresetId] = useState(() => resolveGraphPresetId(initialPreset) ?? GRAPH_PRESETS[0].id);
  const preset = GRAPH_PRESETS.find((p) => p.id === presetId) ?? GRAPH_PRESETS[0];
  const [startNode, setStartNode] = useState(preset.start);
  const [targetNode, setTargetNode] = useState(preset.target);
  const graphFrames = useMemo(
    () => generateGraphSteps(graphAlgo, preset, startNode, targetNode),
    [graphAlgo, preset, startNode, targetNode],
  );
  const [graphStep, setGraphStep] = useState(0);
  const [graphPlay, setGraphPlay] = useState(false);

  // --- Interactive Graph Quiz state ---
  const graphVisitIndices = useMemo(() => {
    const out: number[] = [];
    for (let i = 1; i < graphFrames.length; i++) {
      if (graphFrames[i].visited.length > graphFrames[i - 1].visited.length && graphFrames[i].current) {
        out.push(i);
      }
    }
    return out;
  }, [graphFrames]);
  const [graphQuizPos, setGraphQuizPos] = useState(0);
  const [graphHits, setGraphHits] = useState(0);
  const [graphMisses, setGraphMisses] = useState(0);
  const [graphHintOpen, setGraphHintOpen] = useState(false);
  const [graphFeedback, setGraphFeedback] = useState<QuizFeedback | null>(null);
  const [graphXpGiven, setGraphXpGiven] = useState(false);

  // --- BST state ---
  const [bstVals, setBstVals] = useState<number[]>(DEFAULT_BST_VALUES);
  const [bstInput, setBstInput] = useState('');
  const [bstSearch, setBstSearch] = useState('');
  const [bstTrace, setBstTrace] = useState<{ path: number[]; found: boolean; target: number } | null>(null);

  // --- Interactive BST Quiz state ---
  const [bstQuizTarget, setBstQuizTarget] = useState<number>(() => 39);
  const [bstQuizStep, setBstQuizStep] = useState(0);
  const [bstHits, setBstHits] = useState(0);
  const [bstMisses, setBstMisses] = useState(0);
  const [bstHintOpen, setBstHintOpen] = useState(false);
  const [bstFeedback, setBstFeedback] = useState<QuizFeedback | null>(null);
  const [bstXpGiven, setBstXpGiven] = useState(false);

  // Sync external props
  useEffect(() => {
    const res = resolveInitialAlgo(initialAlgo);
    if (res) {
      setMode(res.mode);
      if (res.sortAlgo) setSortAlgo(res.sortAlgo);
      if (res.graphAlgo) setGraphAlgo(res.graphAlgo);
    }
  }, [initialAlgo]);

  useEffect(() => {
    const pid = resolveGraphPresetId(initialPreset);
    if (pid) setPresetId(pid);
  }, [initialPreset]);

  useEffect(() => {
    setYouMode(interactive);
  }, [interactive]);

  // Reset sorting state on algo/array change
  useEffect(() => {
    setSortStep(0);
    setSortPlay(false);
    setSortQuizPos(0);
    setSortSelected([]);
    setSortHits(0);
    setSortMisses(0);
    setSortHintOpen(false);
    setSortFeedback(null);
    setSortXpGiven(false);
  }, [sortAlgo, baseArr]);

  useEffect(() => {
    if (youMode) {
      setSortPlay(false);
      setGraphPlay(false);
    }
  }, [youMode]);

  useEffect(() => {
    if (!sortPlay || mode !== 'sort' || youMode) return;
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
  }, [sortPlay, sortStep, sortFrames.length, speedMs, mode, youMode]);

  // Determine active sort frame (in interactive mode, show state right before next expected swap/write)
  const sortQuizDone = sortQuizPos >= sortActionIndices.length;
  const nextSortActionIdx = !sortQuizDone ? sortActionIndices[sortQuizPos] : sortFrames.length - 1;
  const nextSortActionFrame = !sortQuizDone ? sortFrames[nextSortActionIdx] : null;
  const sortDisplayIdx = youMode
    ? sortQuizDone
      ? sortFrames.length - 1
      : Math.max(0, nextSortActionIdx - 1)
    : Math.min(sortStep, sortFrames.length - 1);
  const curSort = sortFrames[sortDisplayIdx];
  const maxBar = Math.max(1, ...baseArr);
  const meta = SORT_ALGO_META[sortAlgo];

  const resetSortQuiz = (newArray?: number[]) => {
    if (newArray) setBaseArr(newArray);
    setSortQuizPos(0);
    setSortSelected([]);
    setSortHits(0);
    setSortMisses(0);
    setSortHintOpen(false);
    setSortFeedback(null);
    setSortXpGiven(false);
  };

  const handleSortBarClick = (idx: number) => {
    if (!youMode || sortQuizDone || !nextSortActionFrame) return;
    const expected = nextSortActionFrame.swapping;
    if (expected.length === 1) {
      if (idx === expected[0]) {
        const nextPos = sortQuizPos + 1;
        setSortHits((h) => h + 1);
        setSortQuizPos(nextPos);
        setSortSelected([]);
        setSortHintOpen(false);
        setSortFeedback({ ok: true, msg: `Richtig! ${nextSortActionFrame.note}` });
        if (nextPos >= sortActionIndices.length && !sortXpGiven) {
          setSortXpGiven(true);
          addXp(15);
          playUi('level');
        } else {
          playUi('right');
        }
      } else {
        setSortMisses((m) => m + 1);
        playUi('wrong');
        setSortFeedback({
          ok: false,
          msg: `Index ${idx} (Wert ${curSort.arr[idx]}) passt nicht als Zielposition. Schau auf den Pseudocode-Schritt oder nutze „Tipp“.`,
        });
      }
      return;
    }

    // Two-element swap/shift selection
    if (sortSelected.includes(idx)) {
      setSortSelected((prev) => prev.filter((x) => x !== idx));
      return;
    }
    const nextSel = [...sortSelected, idx];
    if (nextSel.length < 2) {
      setSortSelected(nextSel);
      setSortFeedback(null);
      return;
    }
    const expSet = new Set(expected);
    const matches = nextSel.length === expected.length && nextSel.every((x) => expSet.has(x));
    if (matches) {
      const nextPos = sortQuizPos + 1;
      setSortHits((h) => h + 1);
      setSortQuizPos(nextPos);
      setSortSelected([]);
      setSortHintOpen(false);
      setSortFeedback({ ok: true, msg: `Volltreffer! ${nextSortActionFrame.note}` });
      if (nextPos >= sortActionIndices.length && !sortXpGiven) {
        setSortXpGiven(true);
        addXp(15);
        playUi('level');
      } else {
        playUi('right');
      }
    } else {
      setSortMisses((m) => m + 1);
      setSortSelected([]);
      playUi('wrong');
      setSortFeedback({
        ok: false,
        msg: `Paar (${curSort.arr[nextSel[0]]}, ${curSort.arr[nextSel[1]]}) ist nicht der nächste Tausch in ${meta.label}. Versuch es noch einmal!`,
      });
    }
  };

  // --- Graph effects ---
  useEffect(() => {
    setStartNode(preset.start);
    setTargetNode(preset.target);
  }, [preset]);

  useEffect(() => {
    setGraphStep(0);
    setGraphPlay(false);
    setGraphQuizPos(0);
    setGraphHits(0);
    setGraphMisses(0);
    setGraphHintOpen(false);
    setGraphFeedback(null);
    setGraphXpGiven(false);
  }, [graphAlgo, presetId, startNode, targetNode]);

  useEffect(() => {
    if (!graphPlay || mode !== 'graph' || youMode) return;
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
  }, [graphPlay, graphStep, graphFrames.length, mode, youMode]);

  const graphQuizDone = graphQuizPos >= graphVisitIndices.length;
  const nextGraphVisitIdx = !graphQuizDone ? graphVisitIndices[graphQuizPos] : graphFrames.length - 1;
  const nextGraphVisitFrame = !graphQuizDone ? graphFrames[nextGraphVisitIdx] : null;
  const graphDisplayIdx = youMode
    ? graphQuizDone
      ? graphFrames.length - 1
      : Math.max(0, nextGraphVisitIdx - 1)
    : Math.min(graphStep, graphFrames.length - 1);
  const curGraph = graphFrames[graphDisplayIdx];

  const pathPairs = new Set<string>();
  for (let i = 0; i < curGraph.path.length - 1; i++) {
    pathPairs.add(`${curGraph.path[i]}-${curGraph.path[i + 1]}`);
    pathPairs.add(`${curGraph.path[i + 1]}-${curGraph.path[i]}`);
  }

  const resetGraphQuiz = () => {
    setGraphQuizPos(0);
    setGraphHits(0);
    setGraphMisses(0);
    setGraphHintOpen(false);
    setGraphFeedback(null);
    setGraphXpGiven(false);
  };

  const handleGraphNodeClick = (nodeId: string) => {
    if (!youMode || graphQuizDone || !nextGraphVisitFrame?.current) return;
    const expected = nextGraphVisitFrame.current;
    if (nodeId === expected) {
      const nextPos = graphQuizPos + 1;
      setGraphHits((h) => h + 1);
      setGraphQuizPos(nextPos);
      setGraphHintOpen(false);
      setGraphFeedback({ ok: true, msg: `Richtig! ${nextGraphVisitFrame.note}` });
      if (nextPos >= graphVisitIndices.length && !graphXpGiven) {
        setGraphXpGiven(true);
        addXp(15);
        playUi('level');
      } else {
        playUi('right');
      }
    } else {
      setGraphMisses((m) => m + 1);
      playUi('wrong');
      const ruleHint =
        graphAlgo === 'bfs'
          ? 'BFS (Queue / FIFO) nimmt immer das erste Element vorne aus der Queue.'
          : graphAlgo === 'dfs'
            ? 'DFS (Stack / LIFO) nimmt immer das zuletzt eingefügte Element vom Stack.'
            : 'Dijkstra wählt stets den unbesuchten Knoten mit der kleinsten aktuellen Distanz.';
      setGraphFeedback({ ok: false, msg: `Knoten ${nodeId} ist nicht dran. ${ruleHint}` });
    }
  };

  // --- BST computations ---
  const bstRoot = useMemo(() => {
    let root: BstNode | undefined;
    for (const v of bstVals) root = insertBst(root, v);
    return root;
  }, [bstVals]);
  const bstNodes = useMemo(() => layoutBst(bstRoot, 560), [bstRoot]);

  // Keep BST quiz target valid when tree changes
  useEffect(() => {
    if (bstVals.length === 0) return;
    if (!bstVals.includes(bstQuizTarget)) {
      setBstQuizTarget(pickBstTarget(bstVals));
      setBstQuizStep(0);
      setBstFeedback(null);
      setBstHintOpen(false);
      setBstXpGiven(false);
    }
  }, [bstVals, bstQuizTarget]);

  const bstExpectedPath = useMemo(() => searchBstPath(bstRoot, bstQuizTarget).path, [bstRoot, bstQuizTarget]);
  const bstQuizDone = bstExpectedPath.length > 0 && bstQuizStep >= bstExpectedPath.length;
  const bstVisitedSoFar = useMemo(() => bstExpectedPath.slice(0, bstQuizStep), [bstExpectedPath, bstQuizStep]);

  const startNewBstQuiz = (vals = bstVals) => {
    if (vals.length === 0) return;
    setBstQuizTarget(pickBstTarget(vals, bstQuizTarget));
    setBstQuizStep(0);
    setBstHintOpen(false);
    setBstFeedback(null);
    setBstXpGiven(false);
  };

  const handleBstNodeClick = (val: number) => {
    if (!youMode || bstQuizDone || bstExpectedPath.length === 0) return;
    const expected = bstExpectedPath[bstQuizStep];
    if (val === expected) {
      const nextStep = bstQuizStep + 1;
      setBstHits((h) => h + 1);
      setBstQuizStep(nextStep);
      setBstHintOpen(false);
      if (nextStep >= bstExpectedPath.length) {
        setBstFeedback({
          ok: true,
          msg: `Ziel ${bstQuizTarget} in ${bstExpectedPath.length} Schritten gefunden (${bstExpectedPath.join(' → ')})!`,
        });
        if (!bstXpGiven) {
          setBstXpGiven(true);
          addXp(15);
          playUi('level');
        }
      } else {
        setBstFeedback({
          ok: true,
          msg: `Richtig (${val})! Vergleiche jetzt ${bstQuizTarget} mit ${val}: ${bstQuizTarget < val ? 'kleiner → gehe nach links.' : 'größer → gehe nach rechts.'}`,
        });
        playUi('right');
      }
    } else {
      setBstMisses((m) => m + 1);
      playUi('wrong');
      const prevVal = bstQuizStep > 0 ? bstExpectedPath[bstQuizStep - 1] : null;
      const reason =
        prevVal === null
          ? `Eine BST-Suche beginnt immer an der Wurzel (${bstExpectedPath[0]}).`
          : `Von ${prevVal} aus gilt ${bstQuizTarget} ${bstQuizTarget < prevVal ? '<' : '>'} ${prevVal} → gehe nach ${bstQuizTarget < prevVal ? 'links' : 'rechts'}.`;
      setBstFeedback({ ok: false, msg: `Knoten ${val} stimmt nicht. ${reason}` });
    }
  };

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

  // --- SaveCardButton dynamic content ---
  const saveCardProps = useMemo(() => {
    if (mode === 'sort') {
      return {
        front: `${meta.label}: Laufzeit, Stabilität & Funktionsweise?`,
        back: `Laufzeit: ${meta.complexity} · ${meta.stable}\n\nPseudocode:\n${meta.code.join('\n')}\n\nBeispiel-Schritt: ${curSort.note}`,
        hint: `Vergleiche: ${curSort.comparisons} · Schreibschritte: ${curSort.swaps}`,
      };
    }
    if (mode === 'graph') {
      const name = graphAlgo === 'bfs' ? 'BFS (Breitensuche)' : graphAlgo === 'dfs' ? 'DFS (Tiefensuche)' : 'Dijkstra';
      const desc =
        graphAlgo === 'bfs'
          ? 'Nutzt eine Queue (FIFO), besucht Knoten schichtweise und findet kürzeste Pfade nach Kantenanzahl.'
          : graphAlgo === 'dfs'
            ? 'Nutzt einen Stack (LIFO) bzw. Rekursion und erkundet Pfade zuerst vollständig in die Tiefe.'
            : 'Nutzt eine Priority-Queue, wählt stets den unbesuchten Knoten mit minimaler Distanz und relaxiert Nachbarkanten (Gewichte ≥ 0).';
      return {
        front: `${name}: Datenstruktur & Auswahlregel?`,
        back: `${desc}\n\nAktueller Schritt (${startNode} → ${targetNode}): ${curGraph.note}`,
        hint: curGraph.path.length ? `Pfad: ${curGraph.path.join(' → ')}` : `Frontier: ${curGraph.frontier.join(', ') || 'leer'}`,
      };
    }
    return {
      front: 'Binärer Suchbaum (BST): Suchregel & Zeitkomplexität?',
      back: `Für jeden Knoten gilt: Alle Werte im linken Teilbaum sind kleiner, alle im rechten Teilbaum sind größer.\nSuche/Einfügen: Ø O(log n), Worst-Case (unbalanciert): O(n).${bstTrace ? `\n\nSuchpfad für ${bstTrace.target}: ${bstTrace.path.join(' → ')}` : ''}`,
      hint: 'Kleiner → links, größer → rechts',
    };
  }, [mode, meta, curSort, graphAlgo, startNode, targetNode, curGraph, bstTrace]);

  const inner = (
    <>
      {!embedded && (
        <div className="panel-head">
          <div>
            <h2>Algo-Labor (Sortieren, Graphen &amp; Bäume)</h2>
            <p className="muted small">
              Verstehe Algorithmen &amp; Datenstrukturen Schritt für Schritt mit Pseudocode, Distanztabelle und interaktivem „Du bist der Algorithmus!“-Modus.
            </p>
          </div>
        </div>
      )}

      <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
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

        <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`btn sm ${youMode ? 'primary' : 'outline'}`}
            aria-pressed={youMode}
            onClick={() => setYouMode((v) => !v)}
          >
            <IconSparkle size={13} /> {youMode ? 'Du bist der Algorithmus: AN' : 'Du bist der Algorithmus!'}
          </button>
          <SaveCardButton compact front={saveCardProps.front} back={saveCardProps.back} hint={saveCardProps.hint} />
        </div>
      </div>

      {mode === 'sort' && (
        <div className="algo-studio">
          <div className="algo-main">
            <div className="chips">
              {SORT_IDS.map((id) => (
                <button key={id} type="button" className={'chip' + (sortAlgo === id ? ' on' : '')} onClick={() => setSortAlgo(id)}>
                  {SORT_ALGO_META[id].label}
                </button>
              ))}
            </div>

            {youMode && (
              <div className="algo-card" style={{ marginBottom: 8 }}>
                <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <b>
                    <IconSparkle size={13} /> Du bist {meta.label}!
                  </b>
                  <div className="row-gap" style={{ gap: 6 }}>
                    <span className="badge ok">✓ {sortHits}</span>
                    {sortMisses > 0 && <span className="badge warn">✗ {sortMisses}</span>}
                    <span className="badge">
                      Zug {Math.min(sortQuizPos + 1, Math.max(1, sortActionIndices.length))} / {Math.max(1, sortActionIndices.length)}
                    </span>
                  </div>
                </div>
                {sortQuizDone ? (
                  <div className="form-ok" style={{ marginTop: 6 }}>
                    <IconCheck size={14} /> Array komplett selbst sortiert! ({sortHits} Treffer, {sortMisses} Fehlversuche{sortXpGiven ? ' · +15 XP' : ''})
                  </div>
                ) : nextSortActionFrame ? (
                  <p className="small" style={{ margin: '6px 0 0' }}>
                    {nextSortActionFrame.swapping.length === 2
                      ? `Klicke die 2 Balken an, die ${meta.label} als Nächstes tauscht/verschiebt${sortSelected.length === 1 ? ` (1. Wahl: Index ${sortSelected[0]} = ${curSort.arr[sortSelected[0]]})` : ''}.`
                      : `Klicke die Zielposition (Balken) an, an die ${meta.label} als Nächstes schreibt.`}
                  </p>
                ) : null}
                {sortFeedback && (
                  <div className={sortFeedback.ok ? 'form-ok' : 'form-error'} style={{ marginTop: 6 }}>
                    {sortFeedback.msg}
                  </div>
                )}
                {sortHintOpen && nextSortActionFrame && !sortQuizDone && (
                  <small className="muted" style={{ display: 'block', marginTop: 6 }}>
                    Tipp: Betroffen ist u. a. Index <b>{nextSortActionFrame.swapping[0]}</b> (aktuell Wert {curSort.arr[nextSortActionFrame.swapping[0]]})
                    {nextSortActionFrame.swapping.length === 2 ? ` mit einem Nachbarn/Partner.` : '.'}
                  </small>
                )}
              </div>
            )}

            <div className="algo-bars" role="img" aria-label={`Sortier-Visualisierung ${meta.label}`}>
              {curSort.arr.map((val, idx) => {
                const isSwap = !youMode && curSort.swapping.includes(idx);
                const isCmp = curSort.comparing.includes(idx);
                const isPivot = curSort.pivot === idx;
                const isSorted = curSort.sorted.includes(idx);
                const isPicked = youMode && sortSelected.includes(idx);
                const cls = isPicked ? 'swap' : isSwap ? 'swap' : isPivot ? 'pivot' : isCmp ? 'cmp' : isSorted ? 'done' : '';
                const maxH = embedded ? 135 : 180;
                return (
                  <button
                    key={idx}
                    type="button"
                    className="algo-bar-col"
                    onClick={() => handleSortBarClick(idx)}
                    disabled={!youMode || sortQuizDone}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: youMode && !sortQuizDone ? 'pointer' : 'default',
                      outline: isPicked ? '2px solid var(--primary)' : undefined,
                      borderRadius: 6,
                    }}
                    title={youMode ? `Index ${idx} · Wert ${val}` : undefined}
                  >
                    <span className="algo-bar-val">{val}</span>
                    <div className={`algo-bar ${cls}`} style={{ height: `${Math.max(12, Math.round((val / maxBar) * maxH))}px` }} />
                    {youMode && <small className="muted" style={{ fontSize: 10 }}>[{idx}]</small>}
                  </button>
                );
              })}
            </div>

            {!youMode && <p className="algo-note">{curSort.note}</p>}

            <div className="algo-controls">
              {youMode ? (
                <>
                  <button type="button" className="btn outline sm" disabled={sortQuizDone} onClick={() => setSortHintOpen((v) => !v)}>
                    {sortHintOpen ? 'Tipp ausblenden' : 'Tipp'}
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    disabled={sortQuizDone}
                    onClick={() => {
                      if (!nextSortActionFrame) return;
                      setSortQuizPos((p) => p + 1);
                      setSortSelected([]);
                      setSortHintOpen(false);
                      setSortFeedback({ ok: true, msg: `Übersprungen: ${nextSortActionFrame.note}` });
                    }}
                  >
                    Schritt zeigen ›
                  </button>
                  <button type="button" className="btn outline sm" onClick={() => resetSortQuiz(makeRandomArray(6))}>
                    <IconShuffle size={13} /> Neue Trainings-Runde (6)
                  </button>
                  <button type="button" className="btn ghost sm" onClick={() => resetSortQuiz()}>
                    <IconRefresh size={13} /> Reset
                  </button>
                </>
              ) : (
                <>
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
                  <button type="button" className="btn outline sm" onClick={() => setBaseArr(makeRandomArray(embedded ? 8 : 10))}>
                    <IconShuffle size={13} /> Neu mischen
                  </button>
                  <label className="algo-speed">
                    <small className="muted">Tempo</small>
                    <input type="range" min={80} max={700} step={40} value={780 - speedMs} onChange={(e) => setSpeedMs(780 - Number(e.target.value))} />
                  </label>
                </>
              )}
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
              <div className="algo-card-kicker">Pseudocode (Schritt {sortDisplayIdx + 1} / {sortFrames.length})</div>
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
                {GRAPH_IDS.map((id) => (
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

            {youMode && (
              <div className="algo-card" style={{ marginTop: 8, marginBottom: 8 }}>
                <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <b>
                    <IconSparkle size={13} /> Du bist {graphAlgo.toUpperCase()}!
                  </b>
                  <div className="row-gap" style={{ gap: 6 }}>
                    <span className="badge ok">✓ {graphHits}</span>
                    {graphMisses > 0 && <span className="badge warn">✗ {graphMisses}</span>}
                    <span className="badge">
                      Besuch {Math.min(graphQuizPos + 1, Math.max(1, graphVisitIndices.length))} / {Math.max(1, graphVisitIndices.length)}
                    </span>
                  </div>
                </div>
                {graphQuizDone ? (
                  <div className="form-ok" style={{ marginTop: 6 }}>
                    <IconCheck size={14} /> Ziel {targetNode} mit {graphAlgo.toUpperCase()} erreicht! ({graphHits} Treffer, {graphMisses} Fehlversuche{graphXpGiven ? ' · +15 XP' : ''})
                  </div>
                ) : (
                  <p className="small" style={{ margin: '6px 0 0' }}>
                    Klicke im Graphen den Knoten an, den <b>{graphAlgo.toUpperCase()}</b> als Nächstes besucht (Start: {startNode}, Ziel: {targetNode}).
                  </p>
                )}
                {graphFeedback && (
                  <div className={graphFeedback.ok ? 'form-ok' : 'form-error'} style={{ marginTop: 6 }}>
                    {graphFeedback.msg}
                  </div>
                )}
                {graphHintOpen && nextGraphVisitFrame?.current && !graphQuizDone && (
                  <small className="muted" style={{ display: 'block', marginTop: 6 }}>
                    Tipp:{' '}
                    {graphAlgo === 'bfs'
                      ? `Schau ganz vorne in die Queue: [${curGraph.frontier.join(', ')}].`
                      : graphAlgo === 'dfs'
                        ? `Schau ganz rechts/oben auf den Stack: [${curGraph.frontier.join(', ')}].`
                        : `Vergleiche die Distanzen der aktiven Kandidaten (${curGraph.frontier.map((id) => `${id}=${curGraph.dist[id]}`).join(', ')}).`}
                  </small>
                )}
              </div>
            )}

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
                    <g
                      key={n.id}
                      className={`algo-node ${cls}`}
                      style={{ cursor: youMode && !graphQuizDone ? 'pointer' : 'default' }}
                      onClick={() => handleGraphNodeClick(n.id)}
                    >
                      <circle cx={n.x} cy={n.y} r={20} />
                      <text x={n.x} y={n.y + 5} textAnchor="middle">{n.id}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {!youMode && <p className="algo-note">{curGraph.note}</p>}

            <div className="algo-controls">
              {youMode ? (
                <>
                  <button type="button" className="btn outline sm" disabled={graphQuizDone} onClick={() => setGraphHintOpen((v) => !v)}>
                    {graphHintOpen ? 'Tipp ausblenden' : 'Tipp'}
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    disabled={graphQuizDone}
                    onClick={() => {
                      if (!nextGraphVisitFrame) return;
                      setGraphQuizPos((p) => p + 1);
                      setGraphHintOpen(false);
                      setGraphFeedback({ ok: true, msg: `Gezeigt: ${nextGraphVisitFrame.note}` });
                    }}
                  >
                    Knoten zeigen ›
                  </button>
                  <button type="button" className="btn ghost sm" onClick={resetGraphQuiz}>
                    <IconRefresh size={13} /> Neu starten
                  </button>
                </>
              ) : (
                <>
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
                </>
              )}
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
              {!youMode && (
                <>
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
                </>
              )}
              <button type="button" className="btn ghost sm" onClick={() => (setBstVals(DEFAULT_BST_VALUES), setBstTrace(null))}>
                <IconRefresh size={13} /> Standard
              </button>
              <button type="button" className="btn ghost sm" onClick={() => (setBstVals([]), setBstTrace(null))}>
                Leeren
              </button>
            </div>

            {youMode && bstVals.length > 0 && (
              <div className="algo-card" style={{ marginTop: 8, marginBottom: 8 }}>
                <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <b>
                    <IconSparkle size={13} /> BST-Suche: Finde den Wert {bstQuizTarget}!
                  </b>
                  <div className="row-gap" style={{ gap: 6 }}>
                    <span className="badge ok">✓ {bstHits}</span>
                    {bstMisses > 0 && <span className="badge warn">✗ {bstMisses}</span>}
                    <span className="badge">
                      Schritt {Math.min(bstQuizStep + 1, Math.max(1, bstExpectedPath.length))} / {Math.max(1, bstExpectedPath.length)}
                    </span>
                  </div>
                </div>
                {bstQuizDone ? (
                  <div className="row-gap between" style={{ marginTop: 6, flexWrap: 'wrap' }}>
                    <span className="form-ok">
                      <IconCheck size={14} /> Gefunden!{bstXpGiven ? ' (+15 XP)' : ''}
                    </span>
                    <button type="button" className="btn primary sm" onClick={() => startNewBstQuiz()}>
                      Neuer Ziel-Wert →
                    </button>
                  </div>
                ) : (
                  <p className="small" style={{ margin: '6px 0 0' }}>
                    Klicke jeden Knoten in der exakten Suchreihenfolge an, bis du <b>{bstQuizTarget}</b> erreichst.
                  </p>
                )}
                {bstFeedback && (
                  <div className={bstFeedback.ok ? 'form-ok' : 'form-error'} style={{ marginTop: 6 }}>
                    {bstFeedback.msg}
                  </div>
                )}
                {bstHintOpen && !bstQuizDone && bstExpectedPath.length > 0 && (
                  <small className="muted" style={{ display: 'block', marginTop: 6 }}>
                    Tipp:{' '}
                    {bstQuizStep === 0
                      ? `Starte oben bei der Wurzel (${bstExpectedPath[0]}).`
                      : `Du stehst bei ${bstExpectedPath[bstQuizStep - 1]}. Da ${bstQuizTarget} ${bstQuizTarget < bstExpectedPath[bstQuizStep - 1] ? '<' : '>'} ${bstExpectedPath[bstQuizStep - 1]}, klicke das ${bstQuizTarget < bstExpectedPath[bstQuizStep - 1] ? 'linke' : 'rechte'} Kind.`}
                  </small>
                )}
                <div className="row-gap" style={{ marginTop: 6 }}>
                  <button type="button" className="btn outline sm" disabled={bstQuizDone} onClick={() => setBstHintOpen((v) => !v)}>
                    {bstHintOpen ? 'Tipp ausblenden' : 'Tipp'}
                  </button>
                  <button type="button" className="btn ghost sm" onClick={() => startNewBstQuiz()}>
                    <IconShuffle size={13} /> Anderer Ziel-Wert
                  </button>
                </div>
              </div>
            )}

            <div className="algo-svg-box">
              <svg viewBox="0 0 560 270" className="algo-svg">
                {bstNodes.map((n) =>
                  n.parentX !== undefined && n.parentY !== undefined ? (
                    <line key={`e-${n.val}`} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y} className="algo-edge" />
                  ) : null,
                )}
                {bstNodes.map((n) => {
                  const inTrace = youMode ? bstVisitedSoFar.includes(n.val) : bstTrace?.path.includes(n.val);
                  const isHit = youMode ? bstQuizDone && n.val === bstQuizTarget : bstTrace?.found && bstTrace.target === n.val;
                  return (
                    <g
                      key={n.val}
                      className={`algo-node ${isHit ? 'path' : inTrace ? 'cur' : ''}`}
                      style={{ cursor: youMode && !bstQuizDone ? 'pointer' : 'default' }}
                      onClick={() => handleBstNodeClick(n.val)}
                    >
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
            {!youMode && bstTrace && (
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
