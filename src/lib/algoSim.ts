export type SortAlgoId = 'bubble' | 'insertion' | 'merge' | 'quick';

export type SortFrame = {
  arr: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivot?: number;
  line: number;
  note: string;
  comparisons: number;
  swaps: number;
};

export const SORT_ALGO_META: Record<
  SortAlgoId,
  { label: string; complexity: string; stable: string; code: string[] }
> = {
  bubble: {
    label: 'Bubble Sort',
    complexity: 'O(n²)',
    stable: 'Stabil',
    code: [
      'für i = 0 bis n - 2:',
      '  für j = 0 bis n - i - 2:',
      '    falls A[j] > A[j + 1]:',
      '      tausche A[j] und A[j + 1]',
      'Element n - 1 - i ist sortiert',
    ],
  },
  insertion: {
    label: 'Insertion Sort',
    complexity: 'O(n²) · fast sortiert O(n)',
    stable: 'Stabil',
    code: [
      'für i = 1 bis n - 1:',
      '  key = A[i], j = i - 1',
      '  solange j >= 0 und A[j] > key:',
      '    A[j + 1] = A[j]; j--',
      '  A[j + 1] = key',
    ],
  },
  merge: {
    label: 'Merge Sort',
    complexity: 'O(n log n)',
    stable: 'Stabil',
    code: [
      'teile A[l..r] in Mitte m',
      'sortiere linke & rechte Hälfte',
      'vergleiche linkes & rechtes Element',
      'übernehme kleineres Element',
      'Teilbereich A[l..r] ist gemerged',
    ],
  },
  quick: {
    label: 'Quick Sort',
    complexity: 'Ø O(n log n)',
    stable: 'Instabil',
    code: [
      'wähle Pivot = A[rechts]',
      'vergleiche A[j] mit Pivot',
      'falls A[j] <= Pivot: tausche nach links',
      'setze Pivot an finale Position',
      'sortiere linke & rechte Partition',
    ],
  },
};

export function generateSortSteps(algo: SortAlgoId, input: number[]): SortFrame[] {
  const a = [...input];
  const n = a.length;
  const frames: SortFrame[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sortedSet = new Set<number>();

  const push = (
    comparing: number[],
    swapping: number[],
    line: number,
    note: string,
    pivot?: number,
  ) => {
    frames.push({
      arr: [...a],
      comparing,
      swapping,
      sorted: [...sortedSet].sort((x, y) => x - y),
      pivot,
      line,
      note,
      comparisons,
      swaps,
    });
  };

  push([], [], 0, `Starte ${SORT_ALGO_META[algo].label} mit ${n} Elementen.`);

  if (algo === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        push([j, j + 1], [], 2, `Vergleiche ${a[j]} und ${a[j + 1]}.`);
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swaps++;
          swapped = true;
          push([], [j, j + 1], 3, `Tausche ${a[j + 1]} und ${a[j]}.`);
        }
      }
      sortedSet.add(n - 1 - i);
      push([], [], 4, `Position ${n - 1 - i} (${a[n - 1 - i]}) steht fest.`);
      if (!swapped) {
        for (let k = 0; k < n; k++) sortedSet.add(k);
        break;
      }
    }
    sortedSet.add(0);
  } else if (algo === 'insertion') {
    sortedSet.add(0);
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      push([i], [], 1, `Nimm Schlüssel ${key} (Index ${i}).`);
      while (j >= 0) {
        comparisons++;
        push([j, j + 1], [], 2, `Vergleiche ${a[j]} mit Schlüssel ${key}.`);
        if (a[j] > key) {
          a[j + 1] = a[j];
          swaps++;
          push([], [j, j + 1], 3, `Verschiebe ${a[j]} nach rechts.`);
          j--;
        } else {
          break;
        }
      }
      a[j + 1] = key;
      for (let k = 0; k <= i; k++) sortedSet.add(k);
      push([], [j + 1], 4, `Setze ${key} an Position ${j + 1}.`);
    }
  } else if (algo === 'merge') {
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      push([l, m, r], [], 0, `Teile Bereich [${l}..${r}] bei Mitte ${m}.`);
      mergeSort(l, m);
      mergeSort(m + 1, r);
      const left = a.slice(l, m + 1);
      const right = a.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        comparisons++;
        push([l + i, m + 1 + j], [], 2, `Merge: vergleiche ${left[i]} und ${right[j]}.`);
        if (left[i] <= right[j]) {
          a[k] = left[i++];
        } else {
          a[k] = right[j++];
        }
        swaps++;
        push([], [k], 3, `Schreibe ${a[k]} an Position ${k}.`);
        k++;
      }
      while (i < left.length) {
        a[k] = left[i++];
        swaps++;
        push([], [k], 3, `Übernehme Rest ${a[k]} links.`);
        k++;
      }
      while (j < right.length) {
        a[k] = right[j++];
        swaps++;
        push([], [k], 3, `Übernehme Rest ${a[k]} rechts.`);
        k++;
      }
      if (l === 0 && r === n - 1) {
        for (let idx = 0; idx < n; idx++) sortedSet.add(idx);
      }
      push([], [], 4, `Bereich [${l}..${r}] fertig gemerged.`);
    };
    mergeSort(0, n - 1);
  } else if (algo === 'quick') {
    const quickSort = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        sortedSet.add(lo);
        return;
      }
      const pivotVal = a[hi];
      push([], [], 0, `Wähle Pivot ${pivotVal} (Index ${hi}).`, hi);
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        push([j, hi], [], 1, `Vergleiche ${a[j]} mit Pivot ${pivotVal}.`, hi);
        if (a[j] <= pivotVal) {
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            swaps++;
            push([], [i, j], 2, `${a[i]} <= ${pivotVal}: tausche Index ${i} und ${j}.`, hi);
          }
          i++;
        }
      }
      if (i !== hi) {
        [a[i], a[hi]] = [a[hi], a[i]];
        swaps++;
      }
      sortedSet.add(i);
      push([], [i], 3, `Pivot ${pivotVal} liegt final an Position ${i}.`, i);
      quickSort(lo, i - 1);
      quickSort(i + 1, hi);
    };
    quickSort(0, n - 1);
  }

  for (let k = 0; k < n; k++) sortedSet.add(k);
  push([], [], SORT_ALGO_META[algo].code.length - 1, `Fertig sortiert! ${comparisons} Vergleiche · ${swaps} Schreib-/Tauschschritte.`);
  return frames;
}

// ---------- Graph Traversal & Shortest Path (BFS / DFS / Dijkstra) ----------

export type GraphAlgoId = 'bfs' | 'dfs' | 'dijkstra';

export type GraphNode = { id: string; x: number; y: number };
export type GraphEdge = { from: string; to: string; weight: number };
export type GraphPreset = { id: string; name: string; nodes: GraphNode[]; edges: GraphEdge[]; start: string; target: string };

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'campus',
    name: 'Campus-Netz (6 Knoten)',
    start: 'A',
    target: 'F',
    nodes: [
      { id: 'A', x: 80, y: 140 },
      { id: 'B', x: 210, y: 65 },
      { id: 'C', x: 210, y: 215 },
      { id: 'D', x: 370, y: 65 },
      { id: 'E', x: 370, y: 215 },
      { id: 'F', x: 510, y: 140 },
    ],
    edges: [
      { from: 'A', to: 'B', weight: 4 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'C', weight: 1 },
      { from: 'B', to: 'D', weight: 5 },
      { from: 'C', to: 'E', weight: 7 },
      { from: 'C', to: 'D', weight: 8 },
      { from: 'D', to: 'E', weight: 2 },
      { from: 'D', to: 'F', weight: 6 },
      { from: 'E', to: 'F', weight: 3 },
    ],
  },
  {
    id: 'tree',
    name: 'Verzweigungsbaum (7 Knoten)',
    start: 'A',
    target: 'G',
    nodes: [
      { id: 'A', x: 300, y: 42 },
      { id: 'B', x: 170, y: 120 },
      { id: 'C', x: 430, y: 120 },
      { id: 'D', x: 100, y: 215 },
      { id: 'E', x: 235, y: 215 },
      { id: 'F', x: 365, y: 215 },
      { id: 'G', x: 500, y: 215 },
    ],
    edges: [
      { from: 'A', to: 'B', weight: 3 },
      { from: 'A', to: 'C', weight: 2 },
      { from: 'B', to: 'D', weight: 4 },
      { from: 'B', to: 'E', weight: 2 },
      { from: 'C', to: 'F', weight: 5 },
      { from: 'C', to: 'G', weight: 4 },
      { from: 'E', to: 'F', weight: 1 },
    ],
  },
];

export type GraphFrame = {
  current: string | null;
  visited: string[];
  frontier: string[];
  dist: Record<string, number>;
  path: string[];
  note: string;
};

export function generateGraphSteps(
  algo: GraphAlgoId,
  preset: GraphPreset,
  start = preset.start,
  target = preset.target,
): GraphFrame[] {
  const adj = new Map<string, { to: string; w: number }[]>();
  for (const n of preset.nodes) adj.set(n.id, []);
  for (const e of preset.edges) {
    adj.get(e.from)?.push({ to: e.to, w: e.weight });
    adj.get(e.to)?.push({ to: e.from, w: e.weight });
  }
  for (const list of adj.values()) list.sort((a, b) => a.to.localeCompare(b.to));

  const frames: GraphFrame[] = [];
  const visited: string[] = [];
  const visitedSet = new Set<string>();
  const prev: Record<string, string | null> = {};
  const dist: Record<string, number> = {};
  for (const n of preset.nodes) {
    dist[n.id] = n.id === start ? 0 : Infinity;
    prev[n.id] = null;
  }

  const buildPath = (endId: string): string[] => {
    const out: string[] = [];
    let cur: string | null = endId;
    while (cur) {
      out.unshift(cur);
      cur = prev[cur] ?? null;
    }
    return out[0] === start ? out : [];
  };

  if (algo === 'bfs' || algo === 'dfs') {
    const frontier: string[] = [start];
    const seen = new Set<string>([start]);
    frames.push({
      current: null,
      visited: [],
      frontier: [...frontier],
      dist: { ...dist },
      path: [],
      note: `${algo === 'bfs' ? 'Breitensuche (Queue)' : 'Tiefensuche (Stack)'} startet bei ${start}.`,
    });

    while (frontier.length > 0) {
      const cur = algo === 'bfs' ? frontier.shift()! : frontier.pop()!;
      if (visitedSet.has(cur)) continue;
      visitedSet.add(cur);
      visited.push(cur);
      frames.push({
        current: cur,
        visited: [...visited],
        frontier: [...frontier],
        dist: { ...dist },
        path: cur === target ? buildPath(target) : [],
        note: `Besuche Knoten ${cur}${cur === target ? ` — Ziel ${target} erreicht!` : '.'}`,
      });
      if (cur === target) break;

      const neighbors = adj.get(cur) ?? [];
      const ordered = algo === 'dfs' ? [...neighbors].reverse() : neighbors;
      for (const nb of ordered) {
        if (!seen.has(nb.to)) {
          seen.add(nb.to);
          prev[nb.to] = cur;
          dist[nb.to] = dist[cur] + 1;
          frontier.push(nb.to);
        }
      }
      frames.push({
        current: cur,
        visited: [...visited],
        frontier: [...frontier],
        dist: { ...dist },
        path: [],
        note: `Nachbarn von ${cur} in ${algo === 'bfs' ? 'Queue' : 'Stack'}: [${frontier.join(', ') || 'leer'}].`,
      });
    }
  } else {
    // Dijkstra shortest path
    const unvisited = new Set(preset.nodes.map((n) => n.id));
    frames.push({
      current: null,
      visited: [],
      frontier: [start],
      dist: { ...dist },
      path: [],
      note: `Dijkstra startet bei ${start} (Distanz 0, alle anderen ∞).`,
    });

    while (unvisited.size > 0) {
      let cur: string | null = null;
      let best = Infinity;
      for (const id of unvisited) {
        if (dist[id] < best) {
          best = dist[id];
          cur = id;
        }
      }
      if (!cur || !Number.isFinite(best)) break;
      unvisited.delete(cur);
      visitedSet.add(cur);
      visited.push(cur);

      const frontier = [...unvisited].filter((id) => Number.isFinite(dist[id]));
      frames.push({
        current: cur,
        visited: [...visited],
        frontier,
        dist: { ...dist },
        path: cur === target ? buildPath(target) : [],
        note: `Wähle ${cur} mit kleinster Distanz (${dist[cur]})${cur === target ? ` — kürzester Weg nach ${target} gefunden!` : '.'}`,
      });
      if (cur === target) break;

      for (const nb of adj.get(cur) ?? []) {
        if (visitedSet.has(nb.to)) continue;
        const cand = dist[cur] + nb.w;
        if (cand < dist[nb.to]) {
          dist[nb.to] = cand;
          prev[nb.to] = cur;
          frames.push({
            current: cur,
            visited: [...visited],
            frontier: [...unvisited].filter((id) => Number.isFinite(dist[id])),
            dist: { ...dist },
            path: [],
            note: `Relaxiere Kante ${cur}→${nb.to} (+${nb.w}): neue Distanz zu ${nb.to} = ${cand}.`,
          });
        }
      }
    }
  }

  return frames;
}

// ---------- Binary Search Tree Layout Helper ----------

export type BstNode = { val: number; left?: BstNode; right?: BstNode };
export type BstPositioned = { val: number; x: number; y: number; parentX?: number; parentY?: number };

export function insertBst(root: BstNode | undefined, val: number): BstNode {
  if (!root) return { val };
  if (val === root.val) return root;
  if (val < root.val) return { ...root, left: insertBst(root.left, val) };
  return { ...root, right: insertBst(root.right, val) };
}

export function searchBstPath(root: BstNode | undefined, target: number): { path: number[]; found: boolean } {
  const path: number[] = [];
  let cur = root;
  while (cur) {
    path.push(cur.val);
    if (cur.val === target) return { path, found: true };
    cur = target < cur.val ? cur.left : cur.right;
  }
  return { path, found: false };
}

export function layoutBst(root: BstNode | undefined, width = 560): BstPositioned[] {
  const out: BstPositioned[] = [];
  const walk = (n: BstNode | undefined, x: number, y: number, spread: number, px?: number, py?: number) => {
    if (!n) return;
    out.push({ val: n.val, x, y, parentX: px, parentY: py });
    const nextSpread = Math.max(36, spread * 0.52);
    walk(n.left, x - spread, y + 58, nextSpread, x, y);
    walk(n.right, x + spread, y + 58, nextSpread, x, y);
  };
  walk(root, width / 2, 34, width * 0.23);
  return out;
}
