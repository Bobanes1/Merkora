/**
 * Offline Diagram Studio parser & standalone SVG renderer for:
 * - Flowchart (`flowchart TD` / `LR`)
 * - UML Class Diagram (`classDiagram`)
 * - Sequence Diagram (`sequenceDiagram`)
 * - Entity-Relationship Diagram (`erDiagram`)
 * Zero external dependencies, Node-safe & tested in scripts/test-srs.mts.
 */

export type DiagramKind = 'flowchart' | 'class' | 'sequence' | 'er' | 'state' | 'gantt' | 'mindmap';

export const DIAGRAM_TEMPLATES: Record<DiagramKind, { label: string; code: string }> = {
  flowchart: {
    label: 'Flowchart',
    code: `flowchart TD
A(Start) --> B[Eingabe prüfen]
B --> C{Gültig?}
C -->|Ja| D[Verarbeiten]
C -->|Nein| E[Fehlermeldung]
D --> F(Ende)
E -.-> B`,
  },
  class: {
    label: 'UML-Klassen',
    code: `classDiagram
class Benutzer {
  +id: string
  +name: string
  +anmelden() bool
}
class Deck {
  +titel: string
  +karten: Card[]
  +lernen() void
}
class Karte {
  +frage: string
  +antwort: string
}
Benutzer --> Deck : besitzt
Deck *-- Karte : enthält`,
  },
  sequence: {
    label: 'Sequenzdiagramm',
    code: `sequenceDiagram
participant Client
participant API
participant DB
Client->>API: GET /decks
API->>DB: SELECT * FROM decks
DB-->>API: Datensätze (JSON)
API-->>Client: 200 OK`,
  },
  er: {
    label: 'ER-Diagramm',
    code: `erDiagram
STUDENT {
  int id PK
  string name
  string email
}
KURS {
  int id PK
  string titel
  int ects
}
BELEGUNG {
  int student_id FK
  int kurs_id FK
  float note
}
STUDENT ||--o{ BELEGUNG : schreibt
KURS ||--o{ BELEGUNG : enthält`,
  },
  state: {
    label: 'Zustandsdiagramm',
    code: `stateDiagram-v2
[*] --> Entwurf
Entwurf --> Aktiv : Starten
Aktiv --> Pausiert : Unterbrechen
Pausiert --> Aktiv : Fortsetzen
Aktiv --> Abgeschlossen : Prüfung bestehen
Abgeschlossen --> [*]`,
  },
  gantt: {
    label: 'Gantt-Zeitplan',
    code: `gantt
    title Lernplan bis zur Prüfung
    dateFormat  YYYY-MM-DD
    section Grundlagen
    Zusammenfassung lesen    :a1, 2026-12-01, 3d
    Karten schreiben         :after a1, 3d
    section Vertiefung
    Übungsaufgaben lösen     :2026-12-06, 4d
    Probeprüfung             :2026-12-10, 2d`,
  },
  mindmap: {
    label: 'Mindmap',
    code: `mindmap
  root((Lernen))
    Active Recall
      Selbsttests
      Feynman-Methode
    Spaced Repetition
      FSRS-Algorithmus
      Prüfungsmodus
    Fokus
      Pomodoro
      Keine Ablenkung`,
  },
};

const escXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function detectDiagramKind(code: string): DiagramKind {
  const first = code
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('%%'));
  if (!first) return 'flowchart';
  if (/^classDiagram\b/i.test(first)) return 'class';
  if (/^sequenceDiagram\b/i.test(first)) return 'sequence';
  if (/^erDiagram\b/i.test(first)) return 'er';
  if (/^stateDiagram\b|^stateDiagram-v2\b/i.test(first)) return 'state';
  if (/^gantt\b/i.test(first)) return 'gantt';
  if (/^mindmap\b/i.test(first)) return 'mindmap';
  return 'flowchart';
}

type Palette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  accent: string;
  text: string;
  muted: string;
};

const paletteOf = (theme: 'light' | 'dark'): Palette =>
  theme === 'dark'
    ? {
        bg: '#0f172a',
        surface: '#1e293b',
        surfaceAlt: '#0b2530',
        border: '#38bdf8',
        accent: '#14b8a6',
        text: '#f1f5f9',
        muted: '#94a3b8',
      }
    : {
        bg: '#ffffff',
        surface: '#f8fafc',
        surfaceAlt: '#ecfeff',
        border: '#0d9488',
        accent: '#0f766e',
        text: '#0f172a',
        muted: '#475569',
      };

const svgHeader = (w: number, h: number, p: Palette) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="system-ui,-apple-system,Segoe UI,sans-serif">
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${p.accent}"/>
    </marker>
    <marker id="tri" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
      <path d="M 0 1 L 11 6 L 0 11 z" fill="${p.bg}" stroke="${p.accent}" stroke-width="1.5"/>
    </marker>
  </defs>
  <rect width="${w}" height="${h}" rx="12" fill="${p.bg}"/>`;

// ---------- 1. Flowchart ----------
function renderFlowchart(lines: string[], p: Palette) {
  const dirMatch = /^(?:flowchart|graph)\s+(LR|TD|TB)\b/i.exec(lines[0] ?? '');
  const horiz = dirMatch?.[1]?.toUpperCase() === 'LR';

  type FNode = { id: string; label: string; shape: 'rect' | 'diamond' | 'round' };
  type FEdge = { from: string; to: string; label?: string; dashed?: boolean };
  const nodes = new Map<string, FNode>();
  const edges: FEdge[] = [];

  const parseNodeTok = (raw: string): FNode => {
    const t = raw.trim();
    const mDiam = /^([A-Za-z0-9_-]+)\{(.+)\}$/.exec(t);
    if (mDiam) return { id: mDiam[1], label: mDiam[2].trim(), shape: 'diamond' };
    const mRnd = /^([A-Za-z0-9_-]+)\((.+)\)$/.exec(t);
    if (mRnd) return { id: mRnd[1], label: mRnd[2].trim(), shape: 'round' };
    const mRect = /^([A-Za-z0-9_-]+)\[(.+)\]$/.exec(t);
    if (mRect) return { id: mRect[1], label: mRect[2].trim(), shape: 'rect' };
    return { id: t, label: t, shape: 'rect' };
  };
  const ensure = (tok: string) => {
    const parsed = parseNodeTok(tok);
    const prev = nodes.get(parsed.id);
    if (!prev || (prev.label === prev.id && parsed.label !== parsed.id)) {
      nodes.set(parsed.id, parsed);
    }
    return parsed.id;
  };

  for (const rawLine of lines.slice(1)) {
    const m = /^(.+?)\s*(-->|-\.->|==>)(?:\|([^|]+)\|)?\s*(.+)$/.exec(rawLine);
    if (m) {
      const from = ensure(m[1]);
      const to = ensure(m[4]);
      edges.push({ from, to, label: m[3]?.trim(), dashed: m[2] === '-.->' });
    } else if (/^[A-Za-z0-9_-]+[\[\(\{]/.test(rawLine)) {
      ensure(rawLine);
    }
  }

  // Assign topological levels via longest-path BFS (cycle-guarded)
  const level = new Map<string, number>();
  for (const id of nodes.keys()) level.set(id, 0);
  for (let pass = 0; pass < nodes.size + 1; pass++) {
    let changed = false;
    for (const e of edges) {
      const cand = (level.get(e.from) ?? 0) + 1;
      if (cand > (level.get(e.to) ?? 0) && cand <= nodes.size) {
        level.set(e.to, cand);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const layers = new Map<number, FNode[]>();
  for (const n of nodes.values()) {
    const lv = level.get(n.id) ?? 0;
    const arr = layers.get(lv) ?? [];
    arr.push(n);
    layers.set(lv, arr);
  }

  const boxW = 156;
  const boxH = 48;
  const gapX = horiz ? 72 : 44;
  const gapY = horiz ? 34 : 56;
  const pad = 36;
  const maxPerLayer = Math.max(1, ...[...layers.values()].map((a) => a.length));
  const numLayers = Math.max(1, layers.size);

  const width = horiz
    ? pad * 2 + numLayers * boxW + (numLayers - 1) * gapX
    : pad * 2 + maxPerLayer * boxW + (maxPerLayer - 1) * gapX;
  const height = horiz
    ? pad * 2 + maxPerLayer * boxH + (maxPerLayer - 1) * gapY
    : pad * 2 + numLayers * boxH + (numLayers - 1) * gapY;

  const pos = new Map<string, { x: number; y: number }>();
  const sortedLayerKeys = [...layers.keys()].sort((a, b) => a - b);
  sortedLayerKeys.forEach((lk, li) => {
    const list = layers.get(lk)!;
    const totalW = list.length * boxW + (list.length - 1) * gapX;
    const totalH = list.length * boxH + (list.length - 1) * gapY;
    list.forEach((node, idx) => {
      const x = horiz
        ? pad + li * (boxW + gapX)
        : (width - totalW) / 2 + idx * (boxW + gapX);
      const y = horiz
        ? (height - totalH) / 2 + idx * (boxH + gapY)
        : pad + li * (boxH + gapY);
      pos.set(node.id, { x, y });
    });
  });

  const body: string[] = [];
  for (const e of edges) {
    const a = pos.get(e.from);
    const b = pos.get(e.to);
    if (!a || !b) continue;
    const x1 = horiz ? a.x + boxW : a.x + boxW / 2;
    const y1 = horiz ? a.y + boxH / 2 : a.y + boxH;
    const x2 = horiz ? b.x : b.x + boxW / 2;
    const y2 = horiz ? b.y + boxH / 2 : b.y;
    const dash = e.dashed ? ' stroke-dasharray="5 4"' : '';
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    body.push(`<path d="M${x1},${y1} L${x2},${y2}" fill="none" stroke="${p.accent}" stroke-width="2"${dash} marker-end="url(#arr)"/>`);
    if (e.label) {
      body.push(`<rect x="${midX - 24}" y="${midY - 10}" width="48" height="18" rx="4" fill="${p.bg}"/>`);
      body.push(`<text x="${midX}" y="${midY + 3}" text-anchor="middle" font-size="11" font-weight="600" fill="${p.text}">${escXml(e.label)}</text>`);
    }
  }

  for (const n of nodes.values()) {
    const pt = pos.get(n.id)!;
    const cx = pt.x + boxW / 2;
    const cy = pt.y + boxH / 2;
    if (n.shape === 'diamond') {
      body.push(
        `<polygon points="${cx},${pt.y - 4} ${pt.x + boxW + 6},${cy} ${cx},${pt.y + boxH + 4} ${pt.x - 6},${cy}" fill="${p.surfaceAlt}" stroke="${p.border}" stroke-width="2"/>`,
      );
    } else if (n.shape === 'round') {
      body.push(`<rect x="${pt.x}" y="${pt.y}" width="${boxW}" height="${boxH}" rx="24" fill="${p.surfaceAlt}" stroke="${p.border}" stroke-width="2"/>`);
    } else {
      body.push(`<rect x="${pt.x}" y="${pt.y}" width="${boxW}" height="${boxH}" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="2"/>`);
    }
    body.push(`<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="13" font-weight="600" fill="${p.text}">${escXml(n.label.slice(0, 22))}</text>`);
  }

  return { svg: `${svgHeader(width, height, p)}${body.join('')}</svg>`, nodeCount: nodes.size, edgeCount: edges.length };
}

// ---------- 2. UML Class Diagram ----------
function renderClassDiagram(lines: string[], p: Palette) {
  type Cls = { name: string; members: string[] };
  type Rel = { from: string; to: string; kind: string; label?: string };
  const classes = new Map<string, Cls>();
  const rels: Rel[] = [];
  let cur: Cls | null = null;

  const ensure = (name: string) => {
    const clean = name.trim();
    if (!classes.has(clean)) classes.set(clean, { name: clean, members: [] });
    return classes.get(clean)!;
  };

  for (const line of lines.slice(1)) {
    if (line === '}') {
      cur = null;
      continue;
    }
    const cOpen = /^class\s+([A-Za-z0-9_]+)\s*\{?$/.exec(line);
    if (cOpen) {
      const c = ensure(cOpen[1]);
      if (line.endsWith('{')) cur = c;
      continue;
    }
    if (cur) {
      cur.members.push(line);
      continue;
    }
    const rm = /^([A-Za-z0-9_]+)\s*(<\|--|\*--|o--|-->|--)\s*([A-Za-z0-9_]+)(?:\s*:\s*(.+))?$/.exec(line);
    if (rm) {
      ensure(rm[1]);
      ensure(rm[3]);
      rels.push({ from: rm[1], to: rm[3], kind: rm[2], label: rm[4]?.trim() });
    }
  }

  const list = [...classes.values()];
  const cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(list.length))));
  const boxW = 200;
  const gapX = 56;
  const gapY = 56;
  const pad = 32;

  const boxHOf = (c: Cls) => 42 + Math.max(1, c.members.length) * 20;
  const rows = Math.ceil(Math.max(1, list.length) / cols);
  const rowHeights = Array.from({ length: rows }, (_, r) =>
    Math.max(76, ...list.slice(r * cols, (r + 1) * cols).map(boxHOf)),
  );
  const width = pad * 2 + cols * boxW + Math.max(0, cols - 1) * gapX;
  const height = pad * 2 + rowHeights.reduce((a, b) => a + b, 0) + Math.max(0, rows - 1) * gapY;

  const pos = new Map<string, { x: number; y: number; w: number; h: number }>();
  let curY = pad;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const item = list[r * cols + c];
      if (!item) continue;
      pos.set(item.name, { x: pad + c * (boxW + gapX), y: curY, w: boxW, h: boxHOf(item) });
    }
    curY += rowHeights[r] + gapY;
  }

  const body: string[] = [];
  for (const rel of rels) {
    const a = pos.get(rel.from);
    const b = pos.get(rel.to);
    if (!a || !b) continue;
    const x1 = a.x + a.w / 2;
    const y1 = a.y + a.h / 2;
    const x2 = b.x + b.w / 2;
    const y2 = b.y + b.h / 2;
    const marker = rel.kind === '<|--' ? 'url(#tri)' : 'url(#arr)';
    body.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p.accent}" stroke-width="1.8" marker-end="${marker}"/>`);
    if (rel.label) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      body.push(`<rect x="${mx - 30}" y="${my - 9}" width="60" height="16" rx="4" fill="${p.bg}"/>`);
      body.push(`<text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="11" fill="${p.muted}">${escXml(rel.label)}</text>`);
    }
  }

  for (const c of list) {
    const pt = pos.get(c.name)!;
    body.push(`<rect x="${pt.x}" y="${pt.y}" width="${pt.w}" height="${pt.h}" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="2"/>`);
    body.push(`<rect x="${pt.x}" y="${pt.y}" width="${pt.w}" height="32" rx="8" fill="${p.surfaceAlt}"/>`);
    body.push(`<line x1="${pt.x}" y1="${pt.y + 32}" x2="${pt.x + pt.w}" y2="${pt.y + 32}" stroke="${p.border}" stroke-width="1.5"/>`);
    body.push(`<text x="${pt.x + pt.w / 2}" y="${pt.y + 21}" text-anchor="middle" font-size="13" font-weight="700" fill="${p.text}">${escXml(c.name)}</text>`);
    c.members.forEach((m, idx) => {
      body.push(`<text x="${pt.x + 10}" y="${pt.y + 50 + idx * 20}" font-size="11.5" fill="${p.muted}">${escXml(m.slice(0, 28))}</text>`);
    });
  }

  return { svg: `${svgHeader(width, height, p)}${body.join('')}</svg>`, nodeCount: list.length, edgeCount: rels.length };
}

// ---------- 3. Sequence Diagram ----------
function renderSequenceDiagram(lines: string[], p: Palette) {
  const parts: string[] = [];
  const addPart = (name: string) => {
    const clean = name.trim();
    if (clean && !parts.includes(clean)) parts.push(clean);
  };
  const msgs: { from: string; to: string; label: string; dashed: boolean }[] = [];

  for (const line of lines.slice(1)) {
    const pm = /^participant\s+(.+)$/i.exec(line);
    if (pm) {
      addPart(pm[1]);
      continue;
    }
    const mm = /^([A-Za-z0-9_äöüÄÖÜß-]+)\s*(-->>|->>|->|-->)\s*([A-Za-z0-9_äöüÄÖÜß-]+)\s*:\s*(.+)$/.exec(line);
    if (mm) {
      addPart(mm[1]);
      addPart(mm[3]);
      msgs.push({ from: mm[1], to: mm[3], dashed: mm[2].startsWith('--'), label: mm[4].trim() });
    }
  }

  const colW = 165;
  const pad = 34;
  const rowH = 48;
  const topY = 26;
  const startMsgY = topY + 62;
  const width = pad * 2 + Math.max(1, parts.length) * colW;
  const height = startMsgY + Math.max(1, msgs.length) * rowH + 36;
  const xOf = (name: string) => pad + parts.indexOf(name) * colW + colW / 2;

  const body: string[] = [];
  for (const name of parts) {
    const cx = xOf(name);
    body.push(`<rect x="${cx - 56}" y="${topY}" width="112" height="34" rx="8" fill="${p.surfaceAlt}" stroke="${p.border}" stroke-width="2"/>`);
    body.push(`<text x="${cx}" y="${topY + 21}" text-anchor="middle" font-size="13" font-weight="700" fill="${p.text}">${escXml(name)}</text>`);
    body.push(`<line x1="${cx}" y1="${topY + 34}" x2="${cx}" y2="${height - 20}" stroke="${p.muted}" stroke-dasharray="4 4" stroke-width="1.3"/>`);
  }

  msgs.forEach((m, i) => {
    const y = startMsgY + i * rowH;
    const x1 = xOf(m.from);
    const x2 = xOf(m.to);
    const dash = m.dashed ? ' stroke-dasharray="5 4"' : '';
    body.push(`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${p.accent}" stroke-width="2"${dash} marker-end="url(#arr)"/>`);
    body.push(`<text x="${(x1 + x2) / 2}" y="${y - 7}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${p.text}">${escXml(m.label)}</text>`);
  });

  return { svg: `${svgHeader(width, height, p)}${body.join('')}</svg>`, nodeCount: parts.length, edgeCount: msgs.length };
}

// ---------- 4. ER Diagram ----------
function renderErDiagram(lines: string[], p: Palette) {
  type Ent = { name: string; attrs: string[] };
  type Rel = { from: string; card: string; to: string; label?: string };
  const ents = new Map<string, Ent>();
  const rels: Rel[] = [];
  let cur: Ent | null = null;
  const ensure = (n: string) => {
    const k = n.trim();
    if (!ents.has(k)) ents.set(k, { name: k, attrs: [] });
    return ents.get(k)!;
  };

  for (const line of lines.slice(1)) {
    if (line === '}') {
      cur = null;
      continue;
    }
    const eOpen = /^([A-Za-z0-9_äöüÄÖÜß-]+)\s*\{$/.exec(line);
    if (eOpen) {
      cur = ensure(eOpen[1]);
      continue;
    }
    if (cur) {
      cur.attrs.push(line);
      continue;
    }
    const rm = /^([A-Za-z0-9_]+)\s+([|}{o-]+)\s+([A-Za-z0-9_]+)(?:\s*:\s*(.+))?$/.exec(line);
    if (rm) {
      ensure(rm[1]);
      ensure(rm[3]);
      rels.push({ from: rm[1], card: rm[2], to: rm[3], label: rm[4]?.trim() });
    }
  }

  const list = [...ents.values()];
  const cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(list.length))));
  const boxW = 200;
  const gapX = 56;
  const gapY = 56;
  const pad = 32;
  const boxHOf = (e: Ent) => 42 + Math.max(1, e.attrs.length) * 20;
  const rows = Math.ceil(Math.max(1, list.length) / cols);
  const rowHeights = Array.from({ length: rows }, (_, r) =>
    Math.max(76, ...list.slice(r * cols, (r + 1) * cols).map(boxHOf)),
  );
  const width = pad * 2 + cols * boxW + Math.max(0, cols - 1) * gapX;
  const height = pad * 2 + rowHeights.reduce((a, b) => a + b, 0) + Math.max(0, rows - 1) * gapY;

  const pos = new Map<string, { x: number; y: number; w: number; h: number }>();
  let curY = pad;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const item = list[r * cols + c];
      if (!item) continue;
      pos.set(item.name, { x: pad + c * (boxW + gapX), y: curY, w: boxW, h: boxHOf(item) });
    }
    curY += rowHeights[r] + gapY;
  }

  const body: string[] = [];
  for (const rel of rels) {
    const a = pos.get(rel.from);
    const b = pos.get(rel.to);
    if (!a || !b) continue;
    const x1 = a.x + a.w / 2;
    const y1 = a.y + a.h / 2;
    const x2 = b.x + b.w / 2;
    const y2 = b.y + b.h / 2;
    body.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p.accent}" stroke-width="2"/>`);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const txt = rel.label ? `${rel.card} ${rel.label}` : rel.card;
    body.push(`<rect x="${mx - 42}" y="${my - 9}" width="84" height="17" rx="4" fill="${p.bg}"/>`);
    body.push(`<text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="11" fill="${p.muted}">${escXml(txt)}</text>`);
  }

  for (const ent of list) {
    const pt = pos.get(ent.name)!;
    body.push(`<rect x="${pt.x}" y="${pt.y}" width="${pt.w}" height="${pt.h}" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="2"/>`);
    body.push(`<rect x="${pt.x}" y="${pt.y}" width="${pt.w}" height="32" rx="8" fill="${p.surfaceAlt}"/>`);
    body.push(`<text x="${pt.x + pt.w / 2}" y="${pt.y + 21}" text-anchor="middle" font-size="13" font-weight="700" fill="${p.text}">${escXml(ent.name)}</text>`);
    ent.attrs.forEach((a, idx) => {
      body.push(`<text x="${pt.x + 10}" y="${pt.y + 50 + idx * 20}" font-size="11.5" fill="${p.muted}">${escXml(a.slice(0, 28))}</text>`);
    });
  }

  return { svg: `${svgHeader(width, height, p)}${body.join('')}</svg>`, nodeCount: list.length, edgeCount: rels.length };
}

export function renderDiagramSvg(
  code: string,
  theme: 'light' | 'dark' = 'light',
): {
  svg: string;
  kind: DiagramKind;
  nodeCount: number;
  edgeCount: number;
} {
  const kind = detectDiagramKind(code);
  const lines = code
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('%%'));
  const p = paletteOf(theme);

  if (kind === 'class') return { ...renderClassDiagram(lines, p), kind };
  if (kind === 'sequence') return { ...renderSequenceDiagram(lines, p), kind };
  if (kind === 'er') return { ...renderErDiagram(lines, p), kind };
  return { ...renderFlowchart(lines, p), kind };
}
