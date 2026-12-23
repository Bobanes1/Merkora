/**
 * Diagrams on cards: the AI only describes a graphic (type + short labels), Merkora draws it itself with
 * fixed templates – clean layout without overlaps, Merkora colours, light and dark.
 * Pure (no DOM) – tested in scripts/test-srs.mts.
 */
import DOMPurify from 'dompurify';
import { ICON_NAMES, ICONS } from './diagramIcons';
import {
  calloutAnchorForPart,
  ILLUSTRATION_NAMES,
  illustrationMotion,
  matchIllustration,
  renderIllustration,
  type IllustrationPalette,
} from './illustrations';
import { midiOf, parseNote } from './music';
import { compileExpr, sampleCurve } from './plotExpr';
import { resolveVisualPreset, type PresetPalette, type VisualPreset } from './visualPresets';

export type ForceDir = 'up' | 'down' | 'left' | 'right' | 'up-left' | 'up-right' | 'down-left' | 'down-right';
export type ForceVec = { dir: ForceDir; label: string; note?: string; size?: 's' | 'm' | 'l' };
export type ForceState = { name: string; note?: string; sizes?: Partial<Record<ForceDir, 's' | 'm' | 'l'>>; tilt?: number };
export type SceneActor = { id: string; label: string; icon?: string; sub?: string };
export type SceneArrow = { from: string; to: string; label?: string; both?: boolean; dashed?: boolean };
export type CalloutPart = { side: 'left' | 'right'; label: string; note?: string };
export type LayerItem = { label: string; note?: string; icon?: string };
export type OrbitRing = { label: string; note?: string; count?: number };
export type WaveCurve = { label: string; freq?: number; amp?: number };
export type BalanceSide = { label: string; items?: string[]; weight?: number };
export type BalanceState = { name: string; tilt: number; note?: string };
export type ZoomLevel = { label: string; note?: string; icon?: string; scale?: string };
export type PianoTone = 'ok' | 'warn' | 'primary' | 'accent' | 'bad';
export type PianoKeyHighlight = { note: string; label?: string; tone?: PianoTone; noteText?: string };
export type PianoGroup = { notes: string[]; label: string; tone?: PianoTone };
export type PianoState = { name: string; note?: string; highlight: PianoKeyHighlight[]; groups?: PianoGroup[] };
export type IllustrationPart = { id: string; label: string; note?: string };
export type WorkspaceArea = 'topbar' | 'left' | 'main' | 'right' | 'bottom' | 'status';
export type WorkspaceRegion = {
  id: string;
  area: WorkspaceArea;
  label: string;
  note?: string;
  items?: string[];
  active?: boolean;
};
export type SegmentItem = {
  id: string;
  label: string;
  size: number;
  range?: string;
  note?: string;
  sample?: string;
};
export type SegmentState = {
  name: string;
  samples?: string[];
  highlight?: string;
  note?: string;
};
export type MemoryCell = {
  id: string;
  index?: string;
  label?: string;
  value: string;
  note?: string;
  highlight?: boolean;
};
export type MemoryPointer = {
  label: string;
  to: number;
};
export type MemoryState = {
  name: string;
  values?: string[];
  pointerTo?: number;
  highlight?: string;
  note?: string;
};

export type Diagram = DiagramBase & {
  /** Small symbol per box: box label → symbol name (see lib/diagramIcons.ts). */
  icons?: Record<string, string>;
};
type DiagramBase =
  | { type: 'flow'; title?: string; steps: string[]; highlight?: string }
  | { type: 'cycle'; title?: string; steps: string[]; highlight?: string }
  | { type: 'hierarchy'; title?: string; root: string; children: { label: string; children?: string[] }[]; highlight?: string }
  | { type: 'compare'; title?: string; columns: { title: string; items: string[]; icon?: string }[] }
  | { type: 'table'; title?: string; headers: string[]; rows: string[][] }
  | { type: 'timeline'; title?: string; events: { when: string; label: string }[] }
  | { type: 'concept'; title?: string; center: string; branches: string[]; highlight?: string }
  | { type: 'matrix'; title?: string; x: string; y: string; cells: string[] }
  | { type: 'axes'; title?: string; x: string; y: string; shape: Shape; marks?: { at: number; label: string }[]; label?: string; second?: { shape: Shape; label: string } }
  | { type: 'model'; title?: string; nodes: string[]; links: ModelLink[]; highlight?: string }
  | { type: 'venn'; title?: string; sets: { label: string; items: string[] }[]; shared: string[] }
  | { type: 'pyramid'; title?: string; levels: string[] }
  | { type: 'bars'; title?: string; unit?: string; bars: { label: string; value: number }[] }
  | { type: 'decision'; title?: string; question: string; yes: DecisionBranch; no: DecisionBranch }
  | { type: 'mindmap'; title?: string; center: string; branches: { label: string; children: string[] }[] }
  | { type: 'plot'; title?: string; x: PlotAxis; y: PlotAxis; functions: { label: string; expr: string }[]; points?: { x: number; label: string }[] }
  | { type: 'pie'; title?: string; unit?: string; slices: { label: string; value: number }[] }
  | { type: 'fishbone'; title?: string; effect: string; causes: { label: string; items: string[] }[] }
  | { type: 'numberline'; title?: string; min: number; max: number; unit?: string; marks: { value: number; label: string }[]; ranges?: { from: number; to: number; label: string }[] }
  | { type: 'network'; title?: string; nodes: string[]; links: { from: string; to: string; label?: string }[] }
  | { type: 'forces'; title?: string; subject: string; icon?: string; vectors: ForceVec[]; states?: ForceState[] }
  | { type: 'scene'; title?: string; actors: SceneActor[]; arrows: SceneArrow[] }
  | { type: 'callout'; title?: string; subject: string; icon?: string; parts: CalloutPart[] }
  | { type: 'layers'; title?: string; layers: LayerItem[] }
  | { type: 'preset'; title?: string; preset: string; highlight?: string; notes?: Record<string, string> }
  | { type: 'orbit'; title?: string; center: string; rings: OrbitRing[]; highlight?: string }
  | { type: 'wave'; title?: string; x?: string; y?: string; waves: WaveCurve[]; showLength?: boolean; showAmp?: boolean }
  | { type: 'balance'; title?: string; left: BalanceSide; right: BalanceSide; fulcrum?: string; states?: BalanceState[] }
  | { type: 'zoom'; title?: string; levels: ZoomLevel[] }
  | { type: 'workspace'; title?: string; app?: string; regions: WorkspaceRegion[]; highlight?: string }
  | { type: 'segments'; title?: string; unit?: string; total?: number; segments: SegmentItem[]; states?: SegmentState[]; highlight?: string }
  | { type: 'memory'; title?: string; cells: MemoryCell[]; pointers?: MemoryPointer[]; states?: MemoryState[]; highlight?: string }
  | { type: 'piano'; title?: string; from?: string; to?: string; highlight: PianoKeyHighlight[]; groups?: PianoGroup[]; states?: PianoState[] }
  | { type: 'illustration'; title?: string; width: number; height: number; svg: string; parts?: IllustrationPart[]; highlight?: string };

export type PlotAxis = { label: string; min: number; max: number };

/** Arrow of a model. `to` is a box – or "A -> B": then the arrow points at the middle of the arrow A→B (moderator). */
export type ModelLink = { from: string; to: string; label?: string; both?: boolean; dashed?: boolean };
export type DecisionBranch = string | { question: string; yes: string; no: string };

export type Shape = 'steigend' | 'fallend' | 'u' | 'umgekehrtes-u' | 's-kurve' | 'linear';
const SHAPES: Shape[] = ['steigend', 'fallend', 'u', 'umgekehrtes-u', 's-kurve', 'linear'];

// ---------- checking ----------
const MAX_LABEL = 60;
const str = (v: unknown, max = MAX_LABEL) => {
  const s = typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim() : '';
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
};
const list = (v: unknown, max: number) =>
  (Array.isArray(v) ? v : [])
    .map((x) => str(x))
    .filter(Boolean)
    .slice(0, max);

/** Checks and repairs an AI description; null if it cannot become a useful diagram. */
const key = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
/** The label in `labels` that `h` names (case and spaces ignored), else undefined. */
const pick = (h: unknown, labels: string[]) => {
  const k = key(str(h));
  return k ? labels.find((l) => key(l) === k) : undefined;
};
const shapeOf = (v: unknown): Shape => {
  const s = String(v ?? '').toLowerCase().replace(/[\s_]+/g, '-');
  return (SHAPES.find((k) => k === s) ?? (/(fall|sink|decreas)/.test(s) ? 'fallend' : /(umgekehrt|invert)/.test(s) ? 'umgekehrtes-u' : /^u/.test(s) ? 'u' : /s/.test(s) ? 's-kurve' : 'steigend')) as Shape;
};
const EDGE_RE = /^(.+?)\s*(?:->|→|-->|=>)\s*(.+)$/;

function parseModel(r: Record<string, unknown>, title: string | undefined): DiagramBase | null {
  const nodes: string[] = [];
  const alias = new Map<string, string>(); // ids the AI may use in links → label
  for (const n of Array.isArray(r.nodes) ? r.nodes : []) {
    const o = n as { label?: unknown; name?: unknown; id?: unknown };
    const label = typeof n === 'string' || typeof n === 'number' ? str(n) : str(o?.label ?? o?.name ?? o?.id);
    if (!label || nodes.some((x) => key(x) === key(label)) || nodes.length >= 8) continue;
    nodes.push(label);
    if (typeof n === 'object' && n && o.id != null) alias.set(key(str(o.id)), label);
  }
  const resolve = (v: unknown): string | undefined => {
    const s = str(v);
    if (!s) return undefined;
    const found = alias.get(key(s)) ?? pick(s, nodes);
    if (found) return found;
    if (nodes.length >= 8) return undefined;
    nodes.push(s); // unknown box → added
    return s;
  };
  const raws = (Array.isArray(r.links) ? r.links : Array.isArray(r.edges) ? r.edges : []) as Record<string, unknown>[];
  const links: ModelLink[] = [];
  const has = (from: string, to: string) => links.some((l) => l.from === from && l.to === to);
  const extra = (l: Record<string, unknown>) => {
    const label = str(l?.label);
    return { ...(label ? { label } : {}), ...(l?.both === true ? { both: true } : {}), ...(l?.dashed === true ? { dashed: true } : {}) };
  };
  const target = (l: Record<string, unknown>) => EDGE_RE.exec(str(l?.to, 140));
  // ordinary arrows first, then arrows onto arrows (their target arrow must exist)
  for (const l of raws) {
    if (!l || typeof l !== 'object' || target(l)) continue;
    const from = resolve(l.from), to = resolve(l.to);
    if (from && to && from !== to && !has(from, to) && links.length < 10) links.push({ from, to, ...extra(l) });
  }
  for (const l of raws) {
    const m = l && typeof l === 'object' ? target(l) : null;
    if (!m) continue;
    const from = resolve(l.from), a = resolve(m[1]), b = resolve(m[2]);
    if (!from || !a || !b || a === b || from === a || from === b || links.length >= 10) continue;
    if (!has(a, b) && !has(b, a)) {
      if (links.length >= 9) continue;
      links.push({ from: a, to: b });
    }
    const to = has(a, b) ? `${a} -> ${b}` : `${b} -> ${a}`;
    if (!has(from, to)) links.push({ from, to, ...extra(l) });
  }
  if (nodes.length < 2 || !links.length) return null;
  const used = new Set(links.flatMap((l) => [l.from, ...(EDGE_RE.exec(l.to)?.slice(1) ?? [l.to])]));
  const kept = nodes.filter((n) => used.has(n)).concat(nodes.filter((n) => !used.has(n)).slice(0, 2)); // a few loose boxes are fine
  const highlight = pick(r.highlight, kept);
  return { type: 'model', title, nodes: kept, links, ...(highlight ? { highlight } : {}) };
}

function parseBranch(v: unknown, deep: boolean): DecisionBranch | null {
  if (typeof v === 'string' || typeof v === 'number') return str(v) || null;
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const q = str(o.question);
  if (deep && q) {
    const yes = parseBranch(o.yes, false), no = parseBranch(o.no, false);
    if (typeof yes === 'string' && typeof no === 'string') return { question: q, yes, no };
  }
  return str(o.label ?? o.answer ?? o.question) || null;
}

/** The labels of a diagram that are drawn in boxes (they can carry a symbol). */
function boxLabels(d: DiagramBase): string[] {
  switch (d.type) {
    case 'flow':
    case 'cycle':
      return d.steps;
    case 'concept':
      return [d.center, ...d.branches];
    case 'hierarchy':
      return [d.root, ...d.children.flatMap((c) => [c.label, ...(c.children ?? [])])];
    case 'compare':
      return d.columns.map((c) => c.title);
    case 'table':
      return [...d.headers, ...d.rows.flat()];
    case 'matrix':
      return d.cells;
    case 'model':
      return d.nodes;
    case 'pyramid':
      return d.levels;
    case 'mindmap':
      return [d.center, ...d.branches.flatMap((b) => [b.label, ...b.children])];
    case 'network':
      return d.nodes;
    case 'fishbone':
      return [d.effect, ...d.causes.map((c) => c.label)];
    case 'decision': {
      const sub = (b: DecisionBranch) => (typeof b === 'string' ? [b] : [b.question, b.yes, b.no]);
      return [d.question, ...sub(d.yes), ...sub(d.no)];
    }
    case 'workspace':
      return d.regions.map((rg) => rg.label);
    case 'segments':
      return d.segments.map((sg) => sg.label);
    case 'memory':
      return d.cells.map((c) => c.label || c.value);
    case 'piano':
      return d.highlight.map((h) => h.label || h.note);
    default:
      return [];
  }
}
const iconKey = (v: unknown) =>
  String(v ?? '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z]/g, '');

/** Other names the AI uses for the forms (German or English). */
const TYPE_ALIASES: Record<string, string> = {
  process: 'flow', ablauf: 'flow', prozess: 'flow', steps: 'flow', sequence: 'flow', flowchart: 'flow',
  kreislauf: 'cycle', zyklus: 'cycle', loop: 'cycle',
  tree: 'hierarchy', gliederung: 'hierarchy', baum: 'hierarchy',
  comparison: 'compare', vergleich: 'compare',
  table: 'table', tabelle: 'table', datentabelle: 'table', dataframe: 'table', 'data-frame': 'table', grid: 'table',
  zeitstrahl: 'timeline', zeitleiste: 'timeline',
  begriff: 'concept', merkmale: 'concept',
  quadrant: 'matrix', vierfeldertafel: 'matrix', swot: 'matrix',
  modell: 'model', causal: 'model',
  stufen: 'pyramid', stufenmodell: 'pyramid',
  bar: 'bars', balken: 'bars', 'bar-chart': 'bars', barchart: 'bars', balkendiagramm: 'bars',
  entscheidungsbaum: 'decision', 'decision-tree': 'decision',
  function: 'plot', graph: 'plot', kurve: 'plot', funktion: 'plot',
  kreisdiagramm: 'pie', 'pie-chart': 'pie', piechart: 'pie', tortendiagramm: 'pie',
  ishikawa: 'fishbone', 'ursache-wirkung': 'fishbone', 'cause-effect': 'fishbone',
  zahlenstrahl: 'numberline', 'number-line': 'numberline', skala: 'numberline', scale: 'numberline',
  netz: 'network', netzwerk: 'network', begriffsnetz: 'network', 'concept-map': 'network', graphnetwork: 'network',
  kraft: 'forces', kraefte: 'forces', kräfte: 'forces', force: 'forces', vektor: 'forces', vektoren: 'forces', vectors: 'forces',
  szene: 'scene', akteure: 'scene', wechselwirkung: 'scene', interaction: 'scene',
  beschriftung: 'callout', aufbau: 'callout', teile: 'callout', anatomie: 'callout', querschnitt: 'callout', annotated: 'callout',
  schichten: 'layers', schichtenmodell: 'layers', ebenen: 'layers', stack: 'layers', stapel: 'layers',
  vorlage: 'preset', thema: 'preset', animation: 'preset', visual: 'preset', schaubild: 'preset',
  umlaufbahn: 'orbit', umlaufbahnen: 'orbit', schalen: 'orbit', schalenmodell: 'orbit', orbits: 'orbit',
  welle: 'wave', wellen: 'wave', schwingung: 'wave', schwingungen: 'wave', sinus: 'wave', frequenz: 'wave',
  waage: 'balance', gleichgewicht: 'balance', hebel: 'balance', abwaegung: 'balance', bilanz: 'balance',
  massstab: 'zoom', maßstab: 'zoom', lupe: 'zoom', skalierung: 'zoom', 'ebenen-zoom': 'zoom',
  oberflaeche: 'workspace', oberfläche: 'workspace', ide: 'workspace', ui: 'workspace', fenster: 'workspace', layout: 'workspace',
  svg: 'illustration', skizze: 'illustration', zeichnung: 'illustration', bild: 'illustration', sketch: 'illustration',
  segment: 'segments', segmente: 'segments', bitlayout: 'segments', bits: 'segments', bitstreifen: 'segments', header: 'segments', paketaufbau: 'segments', aufteilung: 'segments', strip: 'segments',
  speicher: 'memory', array: 'memory', ram: 'memory', pointer: 'memory', zeiger: 'memory', cells: 'memory', zellen: 'memory', heap: 'memory', speicherzellen: 'memory',
};

/**
 * Small mistakes of the AI are forgiven: the diagram as a JSON text, wrapped once more ({"diagram": {…}}),
 * or with another name for the form ("ablauf", "kreisdiagramm" …). A curve without formula stays a sketch ("axes").
 */
export function normalizeDiagram(raw: unknown): unknown {
  let r = raw;
  if (typeof r === 'string') {
    try {
      r = JSON.parse(r);
    } catch {
      return null;
    }
  }
  if (r && typeof r === 'object' && !Array.isArray(r)) {
    const o = r as Record<string, unknown>;
    if (!o.type && o.diagram && typeof o.diagram === 'object') return normalizeDiagram(o.diagram);
    if (!o.type && typeof o.preset === 'string') return { ...o, type: 'preset' };
    const t = String(o.type ?? '').toLowerCase().trim().replace(/[\s_]+/g, '-');
    const alias = TYPE_ALIASES[t] ?? TYPE_ALIASES[t.replace(/-/g, '')];
    const hasStructuredData =
      Array.isArray(
        o.parts ??
          o.regions ??
          o.panels ??
          o.labels ??
          o.items ??
          o.layers ??
          o.vectors ??
          o.actors ??
          o.rings ??
          o.waves ??
          o.levels ??
          o.steps ??
          o.columns ??
          o.nodes ??
          o.links ??
          o.sets ??
          o.bars ??
          o.slices ??
          o.events ??
          o.functions ??
          o.marks ??
          o.causes ??
          o.branches ??
          o.cells,
      ) || !!(o.left && o.right);
    if (!hasStructuredData) {
      // If the AI passed a preset id directly as "type" (e.g. {"type":"sonnensystem"} or {"type":"anatomie"} without structured fields)
      const directPreset = resolveVisualPreset(t);
      if (directPreset && (!alias || alias === 'preset' || t === 'anatomie' || t === 'hebel')) {
        return { ...o, type: 'preset', preset: directPreset.id };
      }
    }
    let type = alias ?? t;
    if (type === 'plot' && !Array.isArray(o.functions)) type = 'axes';
    if (type !== o.type) return { ...o, type };
  }
  return r;
}

export function parseDiagram(input: unknown): Diagram | null {
  const raw = normalizeDiagram(input);
  const d = parseBase(raw);
  if (!d) return null;
  const given = (raw as { icons?: unknown }).icons;
  if (!given || typeof given !== 'object') return d;
  const labels = boxLabels(d);
  const icons: Record<string, string> = {};
  for (const [k, v] of Object.entries(given as Record<string, unknown>)) {
    const label = pick(k, labels);
    const name = ICON_NAMES.find((n) => n === iconKey(v));
    if (label && name && !icons[label] && Object.keys(icons).length < 12) icons[label] = name;
  }
  return Object.keys(icons).length ? { ...d, icons } : d;
}

function parseBase(raw: unknown): DiagramBase | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const title = str(r.title, 70) || undefined;
  const t = String(r.type ?? '').toLowerCase();
  const hl = (labels: string[]) => {
    const h = pick(r.highlight, labels);
    return h ? { highlight: h } : {};
  };
  switch (t) {
    case 'flow':
    case 'cycle': {
      const steps = list(r.steps, 8);
      if (steps.length < (t === 'flow' ? 2 : 3)) return null;
      return { type: t, title, steps, ...hl(steps) };
    }
    case 'model':
      return parseModel(r, title);
    case 'venn': {
      const sets = (Array.isArray(r.sets) ? r.sets : [])
        .map((s) => ({ label: str((s as { label?: unknown })?.label ?? s), items: list((s as { items?: unknown })?.items, 5) }))
        .filter((s) => s.label)
        .slice(0, 2);
      if (sets.length < 2) return null;
      return { type: 'venn', title, sets, shared: list(r.shared ?? r.both, 5) };
    }
    case 'pyramid': {
      const levels = list(r.levels ?? r.steps, 6);
      if (levels.length < 3) return null;
      return { type: 'pyramid', title, levels };
    }
    case 'bars': {
      const bars = (Array.isArray(r.bars) ? r.bars : [])
        .map((b) => ({ label: str((b as { label?: unknown })?.label), value: Number(String((b as { value?: unknown })?.value ?? '').replace(',', '.')) }))
        .filter((b) => b.label && Number.isFinite(b.value))
        .slice(0, 8);
      if (bars.length < 2) return null;
      const unit = str(r.unit, 12);
      return { type: 'bars', title, ...(unit ? { unit } : {}), bars };
    }
    case 'mindmap': {
      const center = str(r.center ?? r.root);
      const branches = (Array.isArray(r.branches) ? r.branches : Array.isArray(r.children) ? r.children : [])
        .map((b) => (typeof b === 'string' ? { label: str(b), children: [] } : { label: str((b as { label?: unknown })?.label), children: list((b as { children?: unknown })?.children, 5) }))
        .filter((b) => b.label)
        .slice(0, 8);
      if (!center || branches.length < 3) return null;
      return { type: 'mindmap', title, center, branches };
    }
    case 'decision': {
      const question = str(r.question);
      const yes = parseBranch(r.yes, true), no = parseBranch(r.no, true);
      if (!question || !yes || !no) return null;
      return { type: 'decision', title, question, yes, no };
    }
    case 'hierarchy': {
      const root = str(r.root);
      const children = (Array.isArray(r.children) ? r.children : [])
        .map((c) => (typeof c === 'string' ? { label: str(c) } : { label: str((c as { label?: unknown })?.label), children: list((c as { children?: unknown })?.children, 4) }))
        .filter((c) => c.label)
        .slice(0, 5)
        .map((c) => (c.children?.length ? c : { label: c.label }));
      if (!root || children.length < 2) return null;
      return { type: 'hierarchy', title, root, children, ...hl(children.map((c) => c.label)) };
    }
    case 'compare': {
      const columns = (Array.isArray(r.columns) ? r.columns : [])
        .map((c) => {
          const o = (c ?? {}) as { title?: unknown; items?: unknown; icon?: unknown; motif?: unknown };
          const icon = str(o.icon ?? o.motif, 30) || undefined;
          return { title: str(o.title), items: list(o.items, 6), ...(icon ? { icon } : {}) };
        })
        .filter((c) => c.title && c.items.length)
        .slice(0, 3);
      if (columns.length < 2) return null;
      return { type: 'compare', title, columns };
    }
    case 'table': {
      const rawCols = Array.isArray(r.headers) ? r.headers : Array.isArray(r.columns) ? r.columns : Array.isArray(r.cols) ? r.cols : [];
      const headers = rawCols.map((c) => str(typeof c === 'string' ? c : (c as { title?: unknown; label?: unknown })?.title ?? (c as { label?: unknown })?.label, 32)).filter(Boolean).slice(0, 6);
      if (headers.length < 2) return null;
      const rawRows = Array.isArray(r.rows) ? r.rows : [];
      const rows = rawRows
        .map((row) => {
          if (Array.isArray(row)) {
            return headers.map((_, ci) => str(row[ci] ?? '', 72));
          }
          if (row && typeof row === 'object') {
            const obj = row as Record<string, unknown>;
            return headers.map((h) => str(obj[h] ?? obj[h.toLowerCase()] ?? '', 72));
          }
          return null;
        })
        .filter((row): row is string[] => !!row && row.some((cell) => cell.length > 0))
        .slice(0, 8);
      if (!rows.length) return null;
      return { type: 'table', title, headers, rows };
    }
    case 'timeline': {
      const events = (Array.isArray(r.events) ? r.events : [])
        .map((e) => ({ when: str((e as { when?: unknown })?.when, 20), label: str((e as { label?: unknown })?.label) }))
        .filter((e) => e.when && e.label)
        .slice(0, 8);
      if (events.length < 2) return null;
      return { type: 'timeline', title, events };
    }
    case 'concept': {
      const center = str(r.center);
      const branches = list(r.branches, 8);
      if (!center || branches.length < 3) return null;
      return { type: 'concept', title, center, branches, ...hl(branches) };
    }
    case 'matrix': {
      const cells = list(r.cells, 4);
      const x = str(r.x), y = str(r.y);
      if (cells.length !== 4 || !x || !y) return null;
      return { type: 'matrix', title, x, y, cells };
    }
    case 'plot': {
      const axis = (v: unknown): PlotAxis | null => {
        const o = (v ?? {}) as Record<string, unknown>;
        const min = num(o.min), max = num(o.max);
        if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return null;
        return { label: str(o.label, 40), min, max };
      };
      const x = axis(r.x), y = axis(r.y);
      const functions = (Array.isArray(r.functions) ? r.functions : [])
        .map((f) => ({ label: str((f as { label?: unknown })?.label, 30), expr: String((f as { expr?: unknown })?.expr ?? '').slice(0, 120) }))
        .filter((f) => f.expr && compileExpr(f.expr))
        .slice(0, 3);
      if (!x || !y || !functions.length) return null;
      const points = (Array.isArray(r.points) ? r.points : [])
        .map((pt) => ({ x: num((pt as { x?: unknown })?.x), label: str((pt as { label?: unknown })?.label, 30) }))
        .filter((pt) => Number.isFinite(pt.x) && pt.x >= x.min && pt.x <= x.max && pt.label)
        .slice(0, 3);
      return { type: 'plot', title, x, y, functions, ...(points.length ? { points } : {}) };
    }
    case 'pie': {
      const slices = (Array.isArray(r.slices) ? r.slices : [])
        .map((b) => ({ label: str((b as { label?: unknown })?.label, 40), value: num((b as { value?: unknown })?.value) }))
        .filter((b) => b.label && Number.isFinite(b.value) && b.value > 0)
        .slice(0, 6);
      if (slices.length < 2) return null;
      const unit = str(r.unit, 12);
      return { type: 'pie', title, ...(unit ? { unit } : {}), slices };
    }
    case 'fishbone': {
      const effect = str(r.effect ?? r.problem);
      const causes = (Array.isArray(r.causes) ? r.causes : [])
        .map((c) => ({ label: str((c as { label?: unknown })?.label ?? c, 30), items: list((c as { items?: unknown })?.items, 3) }))
        .filter((c) => c.label)
        .slice(0, 6);
      if (!effect || causes.length < 2) return null;
      return { type: 'fishbone', title, effect, causes };
    }
    case 'numberline': {
      const min = num(r.min), max = num(r.max);
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return null;
      const marks = (Array.isArray(r.marks) ? r.marks : [])
        .map((m) => ({ value: num((m as { value?: unknown })?.value), label: str((m as { label?: unknown })?.label, 30) }))
        .filter((m) => Number.isFinite(m.value) && m.value >= min && m.value <= max && m.label)
        .slice(0, 6);
      const ranges = (Array.isArray(r.ranges) ? r.ranges : [])
        .map((m) => ({ from: num((m as { from?: unknown })?.from), to: num((m as { to?: unknown })?.to), label: str((m as { label?: unknown })?.label, 30) }))
        .filter((m) => Number.isFinite(m.from) && Number.isFinite(m.to) && m.to > m.from && m.label)
        .map((m) => ({ ...m, from: Math.max(min, m.from), to: Math.min(max, m.to) }))
        .slice(0, 3);
      if (!marks.length && !ranges.length) return null;
      const unit = str(r.unit, 12);
      return { type: 'numberline', title, min, max, ...(unit ? { unit } : {}), marks, ...(ranges.length ? { ranges } : {}) };
    }
    case 'network': {
      const nodes = list(r.nodes, 8);
      const links = (Array.isArray(r.links) ? r.links : [])
        .map((l) => ({ from: pick((l as { from?: unknown })?.from, nodes), to: pick((l as { to?: unknown })?.to, nodes), label: str((l as { label?: unknown })?.label, 24) }))
        .filter((l): l is { from: string; to: string; label: string } => !!l.from && !!l.to && l.from !== l.to)
        .slice(0, 12)
        .map((l) => (l.label ? l : { from: l.from, to: l.to }));
      if (nodes.length < 3 || !links.length) return null;
      return { type: 'network', title, nodes, links };
    }
    case 'axes': {
      const x = str(r.x, 40), y = str(r.y, 40);
      const shape = shapeOf(r.shape);
      const sec = r.second as { shape?: unknown; label?: unknown } | undefined;
      const second = sec && typeof sec === 'object' && str(sec.label, 30) ? { second: { shape: shapeOf(sec.shape), label: str(sec.label, 30) } } : {};
      const label = str(r.label, 30);
      const marks = (Array.isArray(r.marks) ? r.marks : [])
        .map((m) => ({ at: Math.min(0.95, Math.max(0.05, Number((m as { at?: unknown })?.at))), label: str((m as { label?: unknown })?.label, 30) }))
        .filter((m) => Number.isFinite(m.at) && m.label)
        .slice(0, 3);
      if (!x || !y) return null;
      return { type: 'axes', title, x, y, shape, ...(marks.length ? { marks } : {}), ...(label ? { label } : {}), ...second };
    }
    case 'forces': {
      const subject = str(r.subject ?? r.center ?? r.object ?? r.label, 40);
      if (!subject) return null;
      const icon = str(r.icon ?? r.motif, 30) || undefined;
      const seen = new Set<ForceDir>();
      const vectors: ForceVec[] = [];
      for (const rawV of Array.isArray(r.vectors ?? r.forces) ? ((r.vectors ?? r.forces) as unknown[]) : []) {
        const o = (rawV ?? {}) as Record<string, unknown>;
        const dir = parseForceDir(o.dir ?? o.direction ?? o.pos);
        const label = str(o.label ?? o.name, 40);
        if (!dir || !label || seen.has(dir)) continue;
        seen.add(dir);
        const note = str(o.note ?? o.text, 55) || undefined;
        const size = parseForceSize(o.size);
        vectors.push({ dir, label, ...(note ? { note } : {}), ...(size ? { size } : {}) });
        if (vectors.length >= 6) break;
      }
      if (vectors.length < 2) return null;
      const states: ForceState[] = [];
      for (const rawS of Array.isArray(r.states) ? (r.states as unknown[]) : []) {
        const o = (rawS ?? {}) as Record<string, unknown>;
        const name = str(o.name ?? o.label, 28);
        if (!name) continue;
        const note = str(o.note ?? o.text, 140) || undefined;
        const sizes: Partial<Record<ForceDir, 's' | 'm' | 'l'>> = {};
        if (o.sizes && typeof o.sizes === 'object') {
          for (const [dk, dv] of Object.entries(o.sizes as Record<string, unknown>)) {
            const d2 = parseForceDir(dk);
            const sz = parseForceSize(dv);
            if (d2 && sz) sizes[d2] = sz;
          }
        }
        const tiltNum = Number(o.tilt);
        const tilt = Number.isFinite(tiltNum) ? Math.max(-18, Math.min(18, Math.round(tiltNum))) : undefined;
        states.push({ name, ...(note ? { note } : {}), ...(Object.keys(sizes).length ? { sizes } : {}), ...(tilt !== undefined ? { tilt } : {}) });
        if (states.length >= 4) break;
      }
      return { type: 'forces', title, subject, ...(icon ? { icon } : {}), vectors, ...(states.length >= 2 ? { states } : {}) };
    }
    case 'scene': {
      const actors: SceneActor[] = [];
      const alias = new Map<string, string>();
      for (const rawA of Array.isArray(r.actors ?? r.nodes) ? ((r.actors ?? r.nodes) as unknown[]) : []) {
        const o = (rawA ?? {}) as Record<string, unknown>;
        const label = typeof rawA === 'string' || typeof rawA === 'number' ? str(rawA, 36) : str(o.label ?? o.name ?? o.id, 36);
        if (!label || actors.some((a) => key(a.label) === key(label)) || actors.length >= 4) continue;
        const id = typeof rawA === 'object' && rawA && o.id != null ? str(o.id, 24) || label : label;
        const icon = typeof rawA === 'object' && rawA ? str(o.icon ?? o.motif, 30) || undefined : undefined;
        const sub = typeof rawA === 'object' && rawA ? str(o.sub ?? o.note ?? o.role, 36) || undefined : undefined;
        actors.push({ id, label, ...(icon ? { icon } : {}), ...(sub ? { sub } : {}) });
        alias.set(key(id), id);
        alias.set(key(label), id);
      }
      if (actors.length < 2) return null;
      const resolveActor = (v: unknown) => alias.get(key(str(v, 36)));
      const arrows: SceneArrow[] = [];
      for (const rawL of Array.isArray(r.arrows ?? r.links) ? ((r.arrows ?? r.links) as unknown[]) : []) {
        const o = (rawL ?? {}) as Record<string, unknown>;
        const from = resolveActor(o.from), to = resolveActor(o.to);
        if (!from || !to || from === to) continue;
        if (arrows.some((a) => a.from === from && a.to === to)) continue;
        const label = str(o.label, 34) || undefined;
        arrows.push({ from, to, ...(label ? { label } : {}), ...(o.both === true ? { both: true } : {}), ...(o.dashed === true ? { dashed: true } : {}) });
        if (arrows.length >= 6) break;
      }
      if (!arrows.length) return null;
      return { type: 'scene', title, actors, arrows };
    }
    case 'callout': {
      const subject = str(r.subject ?? r.center ?? r.object, 40);
      if (!subject) return null;
      const icon = str(r.icon ?? r.motif, 30) || undefined;
      const rawParts = Array.isArray(r.parts ?? r.labels ?? r.items) ? ((r.parts ?? r.labels ?? r.items) as unknown[]) : [];
      const parts: CalloutPart[] = [];
      rawParts.forEach((rawP, idx) => {
        if (parts.length >= 6) return;
        const o = (rawP ?? {}) as Record<string, unknown>;
        const label = typeof rawP === 'string' || typeof rawP === 'number' ? str(rawP, 36) : str(o.label ?? o.name ?? o.text, 36);
        if (!label) return;
        const sideRaw = String(o.side ?? '').toLowerCase().trim();
        const side: 'left' | 'right' = sideRaw === 'left' || sideRaw === 'links' ? 'left' : sideRaw === 'right' || sideRaw === 'rechts' ? 'right' : idx % 2 === 0 ? 'left' : 'right';
        const note = typeof rawP === 'object' && rawP ? str(o.note ?? o.desc, 48) || undefined : undefined;
        parts.push({ side, label, ...(note ? { note } : {}) });
      });
      if (parts.length < 2) return null;
      return { type: 'callout', title, subject, ...(icon ? { icon } : {}), parts };
    }
    case 'layers': {
      const rawLayers = Array.isArray(r.layers ?? r.levels ?? r.items) ? ((r.layers ?? r.levels ?? r.items) as unknown[]) : [];
      const layers: LayerItem[] = [];
      for (const rawL of rawLayers) {
        if (layers.length >= 7) break;
        const o = (rawL ?? {}) as Record<string, unknown>;
        const label = typeof rawL === 'string' || typeof rawL === 'number' ? str(rawL, 42) : str(o.label ?? o.name ?? o.title, 42);
        if (!label) continue;
        const note = typeof rawL === 'object' && rawL ? str(o.note ?? o.desc ?? o.sub, 72) || undefined : undefined;
        const icon = typeof rawL === 'object' && rawL ? str(o.icon ?? o.motif, 30) || undefined : undefined;
        layers.push({ label, ...(note ? { note } : {}), ...(icon ? { icon } : {}) });
      }
      if (layers.length < 2) return null;
      return { type: 'layers', title, layers };
    }
    case 'preset': {
      const pr = resolveVisualPreset(str(r.preset ?? r.name ?? r.subject ?? r.id, 60));
      if (!pr) return null;
      const hlRaw = str(r.highlight ?? r.focus, 40);
      const hlPart = hlRaw
        ? pr.parts.find((pt) => key(pt.id) === key(hlRaw) || key(pt.label) === key(hlRaw) || key(pt.label).includes(key(hlRaw)))
        : undefined;
      const notes: Record<string, string> = {};
      if (r.notes && typeof r.notes === 'object' && !Array.isArray(r.notes)) {
        for (const [k, v] of Object.entries(r.notes as Record<string, unknown>)) {
          const val = str(v, 180);
          if (!val) continue;
          const pt = pr.parts.find((x) => key(x.id) === key(k) || key(x.label) === key(k));
          if (pt) notes[pt.id] = val;
        }
      }
      return {
        type: 'preset',
        title: title ?? pr.title,
        preset: pr.id,
        ...(hlPart ? { highlight: hlPart.id } : {}),
        ...(Object.keys(notes).length ? { notes } : {}),
      };
    }
    case 'orbit': {
      const center = str(r.center ?? r.core ?? r.subject, 36);
      if (!center) return null;
      const rawRings = Array.isArray(r.rings ?? r.orbits ?? r.shells ?? r.items) ? ((r.rings ?? r.orbits ?? r.shells ?? r.items) as unknown[]) : [];
      const rings: OrbitRing[] = [];
      for (const rawR of rawRings) {
        if (rings.length >= 5) break;
        const o = (rawR ?? {}) as Record<string, unknown>;
        const label = typeof rawR === 'string' || typeof rawR === 'number' ? str(rawR, 38) : str(o.label ?? o.name ?? o.title, 38);
        if (!label) continue;
        const note = typeof rawR === 'object' && rawR ? str(o.note ?? o.desc ?? o.sub, 56) || undefined : undefined;
        const cntRaw = typeof rawR === 'object' && rawR ? Number(o.count ?? o.dots) : NaN;
        const count = Number.isFinite(cntRaw) ? Math.max(1, Math.min(6, Math.round(cntRaw))) : undefined;
        rings.push({ label, ...(note ? { note } : {}), ...(count ? { count } : {}) });
      }
      if (!rings.length) return null;
      return { type: 'orbit', title, center, rings, ...hl([center, ...rings.map((x) => x.label)]) };
    }
    case 'wave': {
      const rawW = Array.isArray(r.waves ?? r.curves ?? r.signals) ? ((r.waves ?? r.curves ?? r.signals) as unknown[]) : [];
      const waves: WaveCurve[] = [];
      for (const item of rawW) {
        if (waves.length >= 2) break;
        const o = (item ?? {}) as Record<string, unknown>;
        const label = typeof item === 'string' ? str(item, 36) : str(o.label ?? o.name, 36);
        if (!label) continue;
        const fRaw = o.freq ?? o.frequency;
        const aRaw = o.amp ?? o.amplitude;
        const f = fRaw !== undefined && fRaw !== '' ? num(fRaw) : NaN;
        const a = aRaw !== undefined && aRaw !== '' ? num(aRaw) : NaN;
        waves.push({
          label,
          freq: Number.isFinite(f) ? Math.max(0.5, Math.min(4, f)) : waves.length === 0 ? 1.5 : 3,
          amp: Number.isFinite(a) ? Math.max(0.25, Math.min(1, a)) : waves.length === 0 ? 0.82 : 0.55,
        });
      }
      if (!waves.length) return null;
      const x = str(r.x, 32) || undefined;
      const y = str(r.y, 32) || undefined;
      return {
        type: 'wave',
        title,
        ...(x ? { x } : {}),
        ...(y ? { y } : {}),
        waves,
        ...(r.showLength === false ? { showLength: false } : { showLength: true }),
        ...(r.showAmp === false ? { showAmp: false } : { showAmp: true }),
      };
    }
    case 'balance': {
      const parseSide = (rawS: unknown): BalanceSide | null => {
        if (typeof rawS === 'string' || typeof rawS === 'number') {
          const label = str(rawS, 40);
          return label ? { label } : null;
        }
        if (!rawS || typeof rawS !== 'object') return null;
        const o = rawS as Record<string, unknown>;
        const label = str(o.label ?? o.title ?? o.name, 40);
        if (!label) return null;
        const items = list(o.items ?? o.points, 4);
        const wRaw = o.weight ?? o.value;
        const w = wRaw !== undefined && wRaw !== '' ? num(wRaw) : NaN;
        return { label, ...(items.length ? { items } : {}), ...(Number.isFinite(w) ? { weight: Math.max(1, Math.min(10, w)) } : {}) };
      };
      const left = parseSide(r.left ?? r.links ?? r.a);
      const right = parseSide(r.right ?? r.rechts ?? r.b);
      if (!left || !right) return null;
      const fulcrum = str(r.fulcrum ?? r.center ?? r.pivot, 32) || undefined;
      const states: BalanceState[] = [];
      for (const rawSt of Array.isArray(r.states) ? (r.states as unknown[]) : []) {
        if (states.length >= 4) break;
        const o = (rawSt ?? {}) as Record<string, unknown>;
        const name = str(o.name ?? o.label, 28);
        if (!name) continue;
        const tNum = Number(o.tilt ?? 0);
        const tilt = Number.isFinite(tNum) ? Math.max(-14, Math.min(14, Math.round(tNum))) : 0;
        const note = str(o.note ?? o.text, 140) || undefined;
        states.push({ name, tilt, ...(note ? { note } : {}) });
      }
      return { type: 'balance', title, left, right, ...(fulcrum ? { fulcrum } : {}), ...(states.length >= 2 ? { states } : {}) };
    }
    case 'zoom': {
      const rawZ = Array.isArray(r.levels ?? r.steps ?? r.stages ?? r.items) ? ((r.levels ?? r.steps ?? r.stages ?? r.items) as unknown[]) : [];
      const levels: ZoomLevel[] = [];
      for (const rawL of rawZ) {
        if (levels.length >= 5) break;
        const o = (rawL ?? {}) as Record<string, unknown>;
        const label = typeof rawL === 'string' || typeof rawL === 'number' ? str(rawL, 32) : str(o.label ?? o.name ?? o.title, 32);
        if (!label) continue;
        const note = typeof rawL === 'object' && rawL ? str(o.note ?? o.desc ?? o.sub, 44) || undefined : undefined;
        const icon = typeof rawL === 'object' && rawL ? str(o.icon ?? o.motif, 30) || undefined : undefined;
        const scale = typeof rawL === 'object' && rawL ? str(o.scale ?? o.size, 18) || undefined : undefined;
        levels.push({ label, ...(note ? { note } : {}), ...(icon ? { icon } : {}), ...(scale ? { scale } : {}) });
      }
      if (levels.length < 2) return null;
      return { type: 'zoom', title, levels };
    }
    case 'workspace': {
      const AREA_MAP: Record<string, WorkspaceArea> = {
        topbar: 'topbar', top: 'topbar', menu: 'topbar', menubar: 'topbar', toolbar: 'topbar', oben: 'topbar',
        left: 'left', sidebar: 'left', explorer: 'left', nav: 'left', links: 'left',
        main: 'main', center: 'main', editor: 'main', canvas: 'main', viewport: 'main', mitte: 'main',
        right: 'right', inspector: 'right', properties: 'right', details: 'right', rechts: 'right',
        bottom: 'bottom', terminal: 'bottom', console: 'bottom', output: 'bottom', unten: 'bottom',
        status: 'status', statusbar: 'status', footer: 'status',
      };
      const fallbackAreas: WorkspaceArea[] = ['left', 'main', 'right', 'bottom', 'topbar', 'status'];
      const rawRegs = Array.isArray(r.regions ?? r.panels ?? r.areas) ? ((r.regions ?? r.panels ?? r.areas) as unknown[]) : [];
      const regions: WorkspaceRegion[] = [];
      const usedIds = new Set<string>();
      rawRegs.forEach((rawReg, idx) => {
        if (regions.length >= 6) return;
        const o = (rawReg ?? {}) as Record<string, unknown>;
        const label = typeof rawReg === 'string' ? str(rawReg, 36) : str(o.label ?? o.title ?? o.name, 36);
        if (!label) return;
        const rawArea = typeof rawReg === 'object' && rawReg ? String(o.area ?? o.pos ?? o.side ?? '').toLowerCase().trim() : '';
        const area = AREA_MAP[rawArea] ?? fallbackAreas[idx % fallbackAreas.length];
        const baseId =
          (typeof rawReg === 'object' && rawReg ? str(o.id ?? o.part, 28) : '')
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, '') ||
          label
            .toLowerCase()
            .replace(/ä/g, 'ae')
            .replace(/ö/g, 'oe')
            .replace(/ü/g, 'ue')
            .replace(/ß/g, 'ss')
            .replace(/[^a-z0-9_-]/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 24) ||
          `r${idx}`;
        let id = baseId;
        let suffix = 2;
        while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
        usedIds.add(id);
        const note = typeof rawReg === 'object' && rawReg ? str(o.note ?? o.desc ?? o.description, 180) || undefined : undefined;
        const items = typeof rawReg === 'object' && rawReg ? list(o.items ?? o.lines ?? o.contents, 4).map((x) => x.slice(0, 42)) : [];
        const active = typeof rawReg === 'object' && rawReg && o.active === true ? true : undefined;
        regions.push({ id, area, label, ...(note ? { note } : {}), ...(items.length ? { items } : {}), ...(active ? { active } : {}) });
      });
      if (regions.length < 2) return null;
      const app = str(r.app ?? r.program ?? r.software, 40) || undefined;
      const hlRaw = str(r.highlight ?? r.focus, 36).toLowerCase();
      const hlMatch = hlRaw
        ? regions.find((rg) => rg.id === hlRaw || key(rg.label) === key(hlRaw) || rg.area === AREA_MAP[hlRaw])
        : regions.find((rg) => rg.active);
      return {
        type: 'workspace',
        title,
        ...(app ? { app } : {}),
        regions,
        ...(hlMatch ? { highlight: hlMatch.id } : {}),
      };
    }
    case 'segments': {
      const rawSegs = Array.isArray(r.segments ?? r.parts ?? r.blocks ?? r.items)
        ? ((r.segments ?? r.parts ?? r.blocks ?? r.items) as unknown[])
        : [];
      const segments: SegmentItem[] = [];
      const usedIds = new Set<string>();
      rawSegs.forEach((rawS, idx) => {
        if (segments.length >= 8) return;
        const o = (rawS ?? {}) as Record<string, unknown>;
        const label = typeof rawS === 'string' ? str(rawS, 40) : str(o.label ?? o.name ?? o.title, 40);
        if (!label) return;
        const rawSize = Number(o.size ?? o.bits ?? o.bytes ?? o.value ?? o.width ?? o.weight ?? 1);
        const size = Number.isFinite(rawSize) && rawSize > 0 ? rawSize : 1;
        let id = str(o.id ?? `seg-${idx}`, 28)
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '');
        if (!id || usedIds.has(id)) id = `seg-${idx}`;
        usedIds.add(id);
        const range = str(o.range ?? o.span ?? o.pos, 24) || undefined;
        const note = str(o.note ?? o.desc ?? o.sub, 96) || undefined;
        const sample = str(o.sample ?? o.example ?? o.valueText, 36) || undefined;
        segments.push({ id, label, size, ...(range ? { range } : {}), ...(note ? { note } : {}), ...(sample ? { sample } : {}) });
      });
      if (segments.length < 2) return null;
      const unit = str(r.unit, 16) || undefined;
      const rawTotal = Number(r.total);
      const total = Number.isFinite(rawTotal) && rawTotal > 0 ? rawTotal : undefined;
      const states: SegmentState[] = [];
      for (const rawSt of Array.isArray(r.states) ? (r.states as unknown[]) : []) {
        if (states.length >= 4) break;
        const o = (rawSt ?? {}) as Record<string, unknown>;
        const name = str(o.name ?? o.label, 28);
        if (!name) continue;
        const samples = Array.isArray(o.samples) ? (o.samples as unknown[]).map((x) => str(x, 36)) : undefined;
        const highlight = str(o.highlight ?? o.focus, 28) || undefined;
        const note = str(o.note ?? o.desc, 120) || undefined;
        states.push({ name, ...(samples?.length ? { samples } : {}), ...(highlight ? { highlight } : {}), ...(note ? { note } : {}) });
      }
      const hlRaw = str(r.highlight ?? r.focus, 32).toLowerCase();
      const hlMatch = hlRaw ? segments.find((sg) => sg.id === hlRaw || key(sg.label) === key(hlRaw)) : undefined;
      return {
        type: 'segments',
        title,
        ...(unit ? { unit } : {}),
        ...(total ? { total } : {}),
        segments,
        ...(states.length >= 2 ? { states } : {}),
        ...(hlMatch ? { highlight: hlMatch.id } : {}),
      };
    }
    case 'memory': {
      const rawCells = Array.isArray(r.cells ?? r.items ?? r.slots ?? r.values)
        ? ((r.cells ?? r.items ?? r.slots ?? r.values) as unknown[])
        : [];
      const cells: MemoryCell[] = [];
      const usedIds = new Set<string>();
      rawCells.forEach((rawC, idx) => {
        if (cells.length >= 8) return;
        if (typeof rawC === 'string' || typeof rawC === 'number') {
          const val = str(rawC, 22);
          if (!val) return;
          cells.push({ id: `cell-${idx}`, index: String(idx), value: val });
          usedIds.add(`cell-${idx}`);
          return;
        }
        const o = (rawC ?? {}) as Record<string, unknown>;
        const value = str(o.value ?? o.val ?? o.content ?? o.text, 22);
        if (!value) return;
        let id = str(o.id ?? `cell-${idx}`, 28)
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '');
        if (!id || usedIds.has(id)) id = `cell-${idx}`;
        usedIds.add(id);
        const index = o.index !== undefined ? str(o.index, 14) : String(idx);
        const label = str(o.label ?? o.name ?? o.var, 20) || undefined;
        const note = str(o.note ?? o.desc, 96) || undefined;
        const highlight = o.highlight === true ? true : undefined;
        cells.push({ id, index, value, ...(label ? { label } : {}), ...(note ? { note } : {}), ...(highlight ? { highlight } : {}) });
      });
      if (cells.length < 2) return null;
      const pointers: MemoryPointer[] = [];
      for (const rawP of Array.isArray(r.pointers) ? (r.pointers as unknown[]) : []) {
        if (pointers.length >= 3) break;
        const o = (rawP ?? {}) as Record<string, unknown>;
        const label = str(o.label ?? o.name, 18);
        const to = Math.round(Number(o.to ?? o.index ?? o.target));
        if (!label || !Number.isFinite(to) || to < 0 || to >= cells.length) continue;
        pointers.push({ label, to });
      }
      const states: MemoryState[] = [];
      for (const rawSt of Array.isArray(r.states) ? (r.states as unknown[]) : []) {
        if (states.length >= 4) break;
        const o = (rawSt ?? {}) as Record<string, unknown>;
        const name = str(o.name ?? o.label, 28);
        if (!name) continue;
        const values = Array.isArray(o.values) ? (o.values as unknown[]).map((x) => str(x, 22)) : undefined;
        const ptRaw = o.pointerTo !== undefined ? Math.round(Number(o.pointerTo)) : NaN;
        const pointerTo = Number.isFinite(ptRaw) && ptRaw >= 0 && ptRaw < cells.length ? ptRaw : undefined;
        const highlight = str(o.highlight ?? o.focus, 28) || undefined;
        const note = str(o.note ?? o.desc, 120) || undefined;
        states.push({
          name,
          ...(values?.length ? { values } : {}),
          ...(pointerTo !== undefined ? { pointerTo } : {}),
          ...(highlight ? { highlight } : {}),
          ...(note ? { note } : {}),
        });
      }
      const hlRaw = str(r.highlight ?? r.focus, 32).toLowerCase();
      const hlMatch = hlRaw
        ? cells.find((c) => c.id === hlRaw || key(c.label ?? '') === key(hlRaw) || key(c.index ?? '') === key(hlRaw))
        : cells.find((c) => c.highlight);
      return {
        type: 'memory',
        title,
        cells,
        ...(pointers.length ? { pointers } : {}),
        ...(states.length >= 2 ? { states } : {}),
        ...(hlMatch ? { highlight: hlMatch.id } : {}),
      };
    }
    case 'piano':
    case 'keyboard':
    case 'klaviatur': {
      const parseTone = (v: unknown): PianoTone | undefined => {
        const t = String(v ?? '').toLowerCase();
        if (t === 'ok' || t === 'green' || t === 'emerald') return 'ok';
        if (t === 'warn' || t === 'amber' || t === 'orange' || t === 'yellow') return 'warn';
        if (t === 'accent' || t === 'purple' || t === 'violet') return 'accent';
        if (t === 'bad' || t === 'red') return 'bad';
        if (t === 'primary' || t === 'teal' || t === 'blue') return 'primary';
        return undefined;
      };
      const normPianoNote = (v: unknown): string | null => {
        const raw = str(v, 16);
        if (!raw) return null;
        const withOct = /-?\d$/.test(raw) ? raw : `${raw}4`;
        const parsed = parseNote(withOct);
        if (!parsed) return null;
        const m = midiOf(parsed);
        if (m < 24 || m > 108) return null;
        return midiToCanonical(m);
      };
      const parseHighlights = (raw: unknown): PianoKeyHighlight[] => {
        if (!Array.isArray(raw)) return [];
        const out: PianoKeyHighlight[] = [];
        for (const item of raw) {
          if (out.length >= 24) break;
          if (typeof item === 'string' || typeof item === 'number') {
            const note = normPianoNote(item);
            if (!note) continue;
            out.push({ note, label: pianoKeyShortLabel(note) });
            continue;
          }
          const o = (item ?? {}) as Record<string, unknown>;
          const note = normPianoNote(o.note ?? o.key ?? o.pitch ?? o.id);
          if (!note) continue;
          const label = str(o.label ?? o.text, 10) || undefined;
          const tone = parseTone(o.tone ?? o.color);
          const noteText = str(o.noteText ?? o.desc ?? o.info ?? o.explain, 120) || undefined;
          out.push({ note, ...(label ? { label } : {}), ...(tone ? { tone } : {}), ...(noteText ? { noteText } : {}) });
        }
        return out;
      };
      const parseGroups = (raw: unknown): PianoGroup[] => {
        if (!Array.isArray(raw)) return [];
        const out: PianoGroup[] = [];
        for (const item of raw) {
          if (out.length >= 4) break;
          const o = (item ?? {}) as Record<string, unknown>;
          const notes = (Array.isArray(o.notes ?? o.keys) ? ((o.notes ?? o.keys) as unknown[]) : [])
            .map(normPianoNote)
            .filter((x): x is string => !!x);
          const label = str(o.label ?? o.name, 28);
          if (!notes.length || !label) continue;
          const tone = parseTone(o.tone ?? o.color);
          out.push({ notes, label, ...(tone ? { tone } : {}) });
        }
        return out;
      };
      const highlight = parseHighlights(r.highlight ?? r.keys ?? r.notes);
      const groups = parseGroups(r.groups ?? r.brackets);
      const states: PianoState[] = [];
      for (const rawSt of Array.isArray(r.states) ? (r.states as unknown[]) : []) {
        if (states.length >= 5) break;
        const o = (rawSt ?? {}) as Record<string, unknown>;
        const name = str(o.name ?? o.label, 30);
        if (!name) continue;
        const sh = parseHighlights(o.highlight ?? o.keys ?? o.notes);
        const sg = parseGroups(o.groups ?? o.brackets);
        const note = str(o.note ?? o.desc, 140) || undefined;
        if (!sh.length && !sg.length) continue;
        states.push({ name, ...(note ? { note } : {}), highlight: sh, ...(sg.length ? { groups: sg } : {}) });
      }
      if (!highlight.length && !states.length && !groups.length) return null;
      const from = normPianoNote(r.from ?? r.start) ?? undefined;
      const to = normPianoNote(r.to ?? r.end) ?? undefined;
      return {
        type: 'piano',
        title,
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
        highlight: highlight.length ? highlight : states[0]?.highlight ?? [],
        ...(groups.length ? { groups } : {}),
        ...(states.length >= 2 ? { states } : {}),
      };
    }
    case 'illustration': {
      const cleaned = sanitizeSvg(r.svg, r.width, r.height);
      if (!cleaned) return null;
      const parts: IllustrationPart[] = [];
      for (const rawP of Array.isArray(r.parts) ? (r.parts as unknown[]) : []) {
        if (parts.length >= 8) break;
        const o = (rawP ?? {}) as Record<string, unknown>;
        const id = str(o.id ?? o.part, 32)
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '');
        const label = str(o.label ?? o.name ?? o.title, 36);
        if (!id || !label) continue;
        const note = str(o.note ?? o.text ?? o.desc, 180) || undefined;
        parts.push({ id, label, ...(note ? { note } : {}) });
      }
      const hlRaw = str(r.highlight ?? r.focus, 32)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '');
      const highlight = hlRaw && parts.some((pt) => pt.id === hlRaw) ? hlRaw : undefined;
      return {
        type: 'illustration',
        title,
        width: cleaned.width,
        height: cleaned.height,
        svg: cleaned.svg,
        ...(parts.length ? { parts } : {}),
        ...(highlight ? { highlight } : {}),
      };
    }
    default:
      return null;
  }
}

const FORCE_DIR_MAP: Record<string, ForceDir> = {
  up: 'up', oben: 'up', nord: 'up', n: 'up', hoch: 'up', top: 'up',
  down: 'down', unten: 'down', sued: 'down', s: 'down', runter: 'down', bottom: 'down',
  right: 'right', rechts: 'right', vorn: 'right', vorne: 'right', ost: 'right', e: 'right', forward: 'right', front: 'right',
  left: 'left', links: 'left', hinten: 'left', west: 'left', w: 'left', back: 'left', backward: 'left',
  'up-left': 'up-left', 'oben-links': 'up-left', 'links-oben': 'up-left', nw: 'up-left',
  'up-right': 'up-right', 'oben-rechts': 'up-right', 'rechts-oben': 'up-right', 'oben-vorn': 'up-right', ne: 'up-right',
  'down-left': 'down-left', 'unten-links': 'down-left', 'links-unten': 'down-left', sw: 'down-left',
  'down-right': 'down-right', 'unten-rechts': 'down-right', 'rechts-unten': 'down-right', se: 'down-right',
};
function parseForceDir(v: unknown): ForceDir | null {
  const k = String(v ?? '').toLowerCase().replace(/ü/g, 'ue').replace(/[\s_]+/g, '-').trim();
  return FORCE_DIR_MAP[k] ?? null;
}
function parseForceSize(v: unknown): 's' | 'm' | 'l' | undefined {
  const k = String(v ?? '').toLowerCase().trim();
  if (k === 's' || k === 'small' || k === 'klein' || k === 'kurz') return 's';
  if (k === 'm' || k === 'medium' || k === 'mittel' || k === 'normal') return 'm';
  if (k === 'l' || k === 'large' || k === 'gross' || k === 'groß' || k === 'lang') return 'l';
  return undefined;
}

const SVG_ALLOWED_TAGS = new Set([
  'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'defs', 'marker', 'lineargradient', 'radialgradient', 'stop',
]);
const SVG_SHAPE_TAGS = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
/** Leaf SVG tags that cannot contain any allowed child elements — always self-closed so an unclosed `<rect>` never swallows subsequent shapes/text. */
const SVG_LEAF_TAGS = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'stop']);
const SVG_ALLOWED_ATTRS = new Set([
  'd', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'points',
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
  'opacity', 'transform', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'dx', 'dy',
  'id', 'class', 'data-part', 'marker-end', 'marker-start', 'viewbox', 'refx', 'refy', 'markerwidth', 'markerheight', 'orient',
  'offset', 'stop-color', 'stop-opacity', 'gradientunits',
]);
export const SVG_SAFE_CLASSES = new Set([
  'dg-float', 'dg-bob', 'dg-pulse', 'dg-flow', 'dg-flow-rev', 'dg-flow-fast',
  'dg-spin', 'dg-spin-slow', 'dg-rock', 'dg-breathe', 'dg-glow', 'dg-blink',
  'dg-slide-r', 'dg-slide-u', 'dg-draw', 'dg-orbit', 'dg-fade-in',
]);
const SVG_ATTR_CASE: Record<string, string> = {
  viewbox: 'viewBox', refx: 'refX', refy: 'refY', markerwidth: 'markerWidth', markerheight: 'markerHeight', gradientunits: 'gradientUnits',
};
const SVG_TAG_CASE: Record<string, string> = { lineargradient: 'linearGradient', radialgradient: 'radialGradient' };

const SVG_ALLOWED_TAG_PATTERN =
  'g|path|circle|ellipse|rect|line|polyline|polygon|text|tspan|defs|marker|linearGradient|radialGradient|stop';
const STRAY_LT_RE = new RegExp(`<(?!/?(?:${SVG_ALLOWED_TAG_PATTERN})(?:[\\s/>]))`, 'g');

/**
 * Strictly sanitizes AI-generated Studyflix SVG snippets (100% Node-safe, plus DOMPurify in browsers).
 * Uses fixed-point multi-pass tag/attribute sanitization against recombination bypasses (`<<x>img onerror=...>`),
 * strips `<`/`>` inside attribute values and dangling `<` before tags, and requires at least 2 shapes.
 */
export function sanitizeSvg(raw: unknown, widthHint?: unknown, heightHint?: unknown): { svg: string; width: number; height: number } | null {
  if (typeof raw !== 'string') return null;
  let text = raw.trim();
  if (!text || text.length > 16000) return null;
  let w = Number(widthHint), h = Number(heightHint);
  const vb = /\bviewBox\s*=\s*["']\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*["']/i.exec(text);
  if (vb) {
    if (!Number.isFinite(w)) w = Number(vb[1]);
    if (!Number.isFinite(h)) h = Number(vb[2]);
  }
  const width = Number.isFinite(w) ? Math.max(320, Math.min(800, Math.round(w))) : 600;
  const height = Number.isFinite(h) ? Math.max(180, Math.min(480, Math.round(h))) : 320;

  let shapes = 0;
  let out = text;
  // Loop until fixed point to prevent multi-pass recombination bypasses like `<<x>img onerror=...>` or `<scr<x>ipt>`.
  for (let pass = 0; pass < 12; pass++) {
    let passShapes = 0;
    const stripped = out
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|foreignobject|iframe|object|embed|animate|set)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/<\/?svg\b[^<>]*>/gi, '')
      .trim();
    if (!stripped) return null;

    let next = stripped.replace(/<(\/?)([a-zA-Z][\w:-]*)([^<>]*?)(\/?)>/g, (_m, close: string, rawTag: string, rawAttrs: string, selfClose: string) => {
      const tag = rawTag.toLowerCase();
      if (!SVG_ALLOWED_TAGS.has(tag)) return '';
      const canonTag = SVG_TAG_CASE[tag] ?? tag;
      if (close) return SVG_LEAF_TAGS.has(tag) ? '' : `</${canonTag}>`;
      const safeAttrs: string[] = [];
      let hasEmptyPath = false;
      const attrRe = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
      let m: RegExpExecArray | null;
      while ((m = attrRe.exec(rawAttrs))) {
        const k = m[1].toLowerCase();
        let v = (m[2] ?? m[3] ?? '').replace(/[<>]/g, '').trim();
        if (k.startsWith('on') || !SVG_ALLOWED_ATTRS.has(k)) continue;
        if (k === 'd' && tag === 'path' && !v) hasEmptyPath = true;
        if (k === 'font-size') {
          const fs = Number.parseFloat(v);
          if (Number.isFinite(fs)) v = String(Math.max(10, Math.min(28, Math.round(fs * 10) / 10)));
        }
        if (k === 'class') {
          v = v.split(/\s+/).filter((c) => SVG_SAFE_CLASSES.has(c)).join(' ');
          if (!v) continue;
        }
        if (k === 'data-part') {
          v = v.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
          if (!v) continue;
        }
        if (/javascript:|data:|vbscript:|expression\(|https?:\/\//i.test(v)) continue;
        if (/url\(/i.test(v) && !/^url\(#[\w-]+\)$/i.test(v)) continue;
        const canonAttr = SVG_ATTR_CASE[k] ?? k;
        safeAttrs.push(`${canonAttr}="${v.replace(/"/g, '&quot;')}"`);
      }
      if (tag === 'path' && !safeAttrs.some((a) => a.startsWith('d="'))) hasEmptyPath = true;
      if (SVG_SHAPE_TAGS.has(tag) && !hasEmptyPath) passShapes++;
      const isSelfClosing = Boolean(selfClose) || SVG_LEAF_TAGS.has(tag);
      return `<${canonTag}${safeAttrs.length ? ' ' + safeAttrs.join(' ') : ''}${isSelfClosing ? '/' : ''}>`;
    });

    // Remove dangling `<` immediately before another tag and strip unclosed trailing tags
    next = next
      .replace(/<+(?=<)/g, '')
      .replace(/<\/?[a-zA-Z!][^>]*$/g, '')
      .trim();
    shapes = passShapes;
    if (next === out) break;
    out = next;
  }

  // Neutralize any remaining stray or unclosed `<` that does not start an allowed canonical tag
  out = out.replace(STRAY_LT_RE, '&lt;').trim();
  if (!out) return null;

  if (typeof window !== 'undefined' && DOMPurify.isSupported) {
    const cleaned = DOMPurify.sanitize(`<svg xmlns="http://www.w3.org/2000/svg">${out}</svg>`, {
      USE_PROFILES: { svg: true, svgFilters: true },
      FORBID_TAGS: ['script', 'foreignobject', 'foreignObject', 'iframe', 'a', 'use', 'image', 'style', 'animate', 'set'],
      FORBID_ATTR: ['href', 'xlink:href', 'style'],
      ALLOW_DATA_ATTR: false,
      ADD_ATTR: ['data-part'],
    });
    out = cleaned.replace(/^<svg\b[^>]*>|<\/svg>$/gi, '').trim();
    if (!out) return null;
  }

  return shapes >= 2 ? { svg: out, width, height } : null;
}

// ---------- layout ----------
/** Round tick values for an axis (about `count` of them). */
export function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min;
  if (!(span > 0)) return [min];
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out.map((v) => Number(v.toPrecision(12)));
}
const fmtNum = (v: number) => (Math.abs(v) >= 1e5 || (Math.abs(v) > 0 && Math.abs(v) < 1e-3) ? v.toExponential(1) : String(Number(v.toPrecision(6))).replace('.', ','));
const tickX = (tx: number) => Math.min(W - 2 - 44, Math.max(2, tx - 22));
const num = (v: unknown) => Number(String(v ?? '').replace(',', '.'));

export const W = 600;
const PAD = 16;
const FS = 15; // label font size
const charW = (fs: number) => fs * 0.58;

/** Word wrap by estimated width. Never shortens: the box grows instead (labels are at most 60 characters anyway). */
export function wrap(text: string, maxW: number, fs = FS, _maxLines?: number): string[] {
  const per = Math.max(4, Math.floor(maxW / charW(fs)));
  const lines: string[] = [];
  let cur = '';
  for (let word of text.split(' ')) {
    while (word.length > per) {
      if (cur) (lines.push(cur), (cur = ''));
      lines.push(word.slice(0, per - 1) + '-');
      word = word.slice(per - 1);
    }
    if (!cur) cur = word;
    else if ((cur + ' ' + word).length <= per) cur += ' ' + word;
    else (lines.push(cur), (cur = word));
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * node/accent: boxes (accent = highlighted); node2/accent2: the same in the second colour; soft: light box;
 * label: grey text; bold: heading; tag: small label on an arrow; text/textOn: text on a drawn area (dark / light text).
 */
export type Box = {
  x: number; y: number; w: number; h: number; lines: string[];
  kind: 'node' | 'accent' | 'soft' | 'label' | 'bold' | 'node2' | 'accent2' | 'tag' | 'text' | 'textOn';
  /** colour 1–5 (see Palette.tones); node2/accent2 mean colour 2 */
  align?: 'middle' | 'start' | 'end'; fs?: number; tone?: number;
  /** symbol name (lib/diagramIcons.ts), drawn left of the text */
  icon?: string;
  /** optional small circular step badge drawn on the top-left corner */
  badge?: string;
  /** optional interactive part id for click-to-inspect focus */
  partId?: string;
  /** 0-based step index for step-by-step tag/connector reveal */
  step?: number;
};
const ICON_KINDS = new Set<Box['kind']>(['node', 'accent', 'node2', 'accent2', 'soft', 'text', 'textOn']);
export type Line = { pts: [number, number][]; arrow?: boolean; dashed?: boolean; curve?: boolean; both?: boolean; tone?: number; muted?: boolean; width?: number; quad?: [number, number]; dotStart?: boolean; step?: number };
/** Filled areas behind everything (Venn circles, pyramid steps), in colour `hue` (1–5). */
export type Area = { circle?: [number, number, number]; poly?: [number, number][]; fill: 'node' | 'accent' | 'soft'; hue?: number };
/** Illustrated motif or circular badge placed inside a visual diagram (forces, scene, callout, layers, flow, compare, cycle). */
export type ArtItem = { icon?: string; subject?: string; badge?: string; x: number; y: number; w: number; h: number; tilt?: number; tone?: number };
const hueOf = (i: number) => (i % 5) + 1;

/**
 * Picks a meaningful semantic palette tone (1..10) when a diagram label explicitly refers to a colour
 * (e.g. "Rot-Kanal", "Grün-Kanal", "Blau-Kanal", CMYK, spectrum) or strong polarity ("Vorteil"/"Nachteil",
 * "Säure"/"Base"); otherwise falls back to the regular rotating accent palette.
 */
export function semanticTone(text: string | undefined, fallbackIdx: number): number {
  const s = String(text ?? '').trim();
  if (!s) return hueOf(fallbackIdx);
  // Check explicit colour words first (German & English, including compound prefixes like "Rot-Kanal")
  if (/(?:^|[\s(/–-])(?:rot(?:e[nrsm]?|-|kanal|licht|ton|anteil|wert)?|infrarot|red|crimson|r-kanal)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 6;
  if (/(?:^|[\s(/–-])(?:grün(?:e[nrsm]?|-|kanal|licht|ton|anteil|wert)?|gruen(?:e[nrsm]?|-|kanal)?|green|g-kanal|chlorophyll)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 7;
  if (/(?:^|[\s(/–-])(?:blau(?:e[nrsm]?|-|kanal|licht|ton|anteil|wert)?|blue|b-kanal)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 4;
  if (/(?:^|[\s(/–-])(?:cyan(?:e[nrsm]?|-|kanal)?|türkis|tuerkis|aqua)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 9;
  if (/(?:^|[\s(/–-])(?:magenta(?:e[nrsm]?|-|kanal)?|pink(?:e[nrsm]?|-)?|rosa(?:rot)?)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 2;
  if (/(?:^|[\s(/–-])(?:gelb(?:e[nrsm]?|-|kanal|licht|ton)?|yellow|gold(?:en)?)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 3;
  if (/(?:^|[\s(/–-])(?:orange(?:n|farb\w*|-)?)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 8;
  if (/(?:^|[\s(/–-])(?:violett(?:e[nrsm]?|-)?|ultraviolett|uv|lila|purple|purpur|indigo)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 5;
  if (/(?:^|[\s(/–-])(?:grau(?:e[nrsm]?|-|stufe|wert)?|schwarz(?:e[nrsm]?|-|kanal)?|key-kanal|gray|grey|black|monochrom)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 10;
  // Secondary semantic cues (polarity, chemistry, thermal)
  if (/(?:^|[\s(/–-])(?:positiv\w*|vorteile?|richtig|erfolg\w*|pro|bestanden|ja)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 7;
  if (/(?:^|[\s(/–-])(?:negativ\w*|nachteile?|fehler|gefahr\w*|kontra|contra|risik(?:o|en)|säure|saeure|arterie|sauerstoffreich|falsch|nein)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 6;
  if (/(?:^|[\s(/–-])(?:base|basisch|lauge|wasser|kalt|kälte|vene|sauerstoffarm)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 4;
  if (/(?:^|[\s(/–-])(?:warnung|achtung|hitze|feuer|wärme|waerme)(?=$|[\s)/.,:;!?–-])/i.test(s)) return 8;
  return hueOf(fallbackIdx);
}
export type Layout = {
  width: number; height: number; boxes: Box[]; lines: Line[]; areas: Area[]; art?: ArtItem[];
  rawSvg?: { svg: string; width: number; height: number; y: number; highlight?: string };
  presetSlot?: { preset: VisualPreset; y: number; highlight?: string; notes?: Record<string, string> };
  orbitSlot?: { cx: number; cy: number; coreR: number; rings: { r: number; count: number; tone: number; dur: number; active: boolean }[] };
  waveSlot?: { x0: number; x1: number; y0: number; y1: number; waves: { freq: number; amp: number; tone: number }[]; showLength?: boolean; showAmp?: boolean };
  balanceSlot?: { cx: number; y: number; tilt: number; leftLabel: string; rightLabel: string; fulcrum?: string };
  numberlineSlot?: {
    top: number;
    bottom: number;
    x0: number;
    x1: number;
    lineY: number;
    min: number;
    max: number;
    unit?: string;
    ticks: { x: number; label: string }[];
    minorXs: number[];
    ranges: { x0: number; x1: number; y: number; h: number; label: string; tone: number; labelBelow?: boolean }[];
    marks: { mx: number; px: number; py: number; pw: number; ph: number; lines: string[]; tone: number }[];
  };
  timelineSlot?: {
    top: number;
    bottom: number;
    x0: number;
    x1: number;
    lineY: number;
    events: { x: number; up: boolean; stemEndY: number; targetCx: number; tone: number }[];
  };
  barsSlot?: {
    top: number;
    bottom: number;
    x0: number;
    maxW: number;
    rows: { y: number; h: number; bw: number; isTop: boolean; tone: number }[];
  };
  pieSlot?: {
    top: number;
    bottom: number;
    cx: number;
    cy: number;
    rOut: number;
    rIn: number;
    centerLabel: string;
    legendX: number;
    legendW: number;
    slices: { a0: number; a1: number; pct: number; labelLines: string[]; ly: number; lh: number; tone: number }[];
  };
  tableSlot?: {
    x: number;
    y: number;
    w: number;
    totalH: number;
    headerH: number;
    colWidths: number[];
    headersWrapped: string[][];
    rowsWrapped: string[][][];
    rowHeights: number[];
  };
  workspaceSlot?: {
    x: number;
    y: number;
    w: number;
    h: number;
    app: string;
    highlight?: string;
    regions: (WorkspaceRegion & { rx: number; ry: number; rw: number; rh: number; tone: number })[];
  };
  segmentsSlot?: {
    x: number;
    y: number;
    barY: number;
    barH: number;
    sampleY?: number;
    unit?: string;
    total: number;
    highlight?: string;
    items: {
      id: string;
      label: string;
      size: number;
      pct: number;
      range?: string;
      note?: string;
      sample?: string;
      sx: number;
      sw: number;
      ly: number;
      lh: number;
      noteLines: string[];
      tone: number;
    }[];
  };
  memorySlot?: {
    x: number;
    y: number;
    cellsY: number;
    cellH: number;
    highlight?: string;
    cells: {
      id: string;
      index: string;
      label?: string;
      value: string;
      note?: string;
      cx: number;
      cw: number;
      tone: number;
      active: boolean;
    }[];
    pointers: { label: string; to: number; px: number; tone: number }[];
  };
  layersSlot?: {
    x: number;
    w: number;
    rows: {
      id: string;
      label: string;
      note?: string;
      icon?: string;
      y: number;
      h: number;
      tone: number;
      labelLines: string[];
      noteLines: string[];
      labelW: number;
      iconCol: number;
    }[];
    gapY: number;
  };
  fs: number;
};

const SIZED_LAYER_RE = /^(\d+(?:[.,]\d+)?)\s*(Bits?|Bytes?|KiB|MiB|KB|MB|GB|%)\b(?:\s*[:–—-]\s*|\s+)?(.*)$/i;

function canonicalSizeUnit(raw: string): string {
  const low = raw.toLowerCase();
  if (low === 'bit' || low === 'bits') return 'Bits';
  if (low === 'byte' || low === 'bytes') return 'Bytes';
  if (low === '%') return '%';
  return raw;
}

/**
 * Automatically upgrades a `layers` diagram whose entries describe proportional bit/byte/% parts
 * (e.g. "1 Bit Vorzeichen", "11 Bits Exponent", "52 Bits Mantisse") into an interactive proportional `segments` strip.
 */
export function upgradeSizedLayers(d: Extract<Diagram, { type: 'layers' }>): Extract<Diagram, { type: 'segments' }> | null {
  if (d.layers.length < 2) return null;
  const parsed: { size: number; unit: string; label: string; note?: string }[] = [];
  for (const layer of d.layers) {
    const m = SIZED_LAYER_RE.exec(layer.label.trim());
    if (!m) return null;
    const size = Number(m[1].replace(',', '.'));
    if (!Number.isFinite(size) || size <= 0) return null;
    const unit = canonicalSizeUnit(m[2]);
    const rest = (m[3] || '').trim() || layer.label.trim();
    parsed.push({ size, unit, label: rest, note: layer.note });
  }
  const unit0 = parsed[0].unit;
  if (!parsed.every((p) => p.unit === unit0)) return null;
  const sum = parsed.reduce((acc, p) => acc + p.size, 0);
  // Compute MSB-first bit ranges when total is a standard bit width (8, 16, 32, 64)
  const isBitWidth = unit0 === 'Bits' && [8, 16, 32, 64].includes(Math.round(sum)) && parsed.every((p) => Number.isInteger(p.size));
  let cursor = Math.round(sum) - 1;
  const segments: SegmentItem[] = parsed.map((p, idx) => {
    let range: string | undefined;
    if (isBitWidth) {
      const hi = cursor;
      const lo = cursor - p.size + 1;
      range = hi === lo ? `Bit ${hi}` : `Bits ${hi} … ${lo}`;
      cursor = lo - 1;
    }
    return {
      id: `seg-${idx}`,
      label: p.label,
      size: p.size,
      ...(range ? { range } : {}),
      ...(p.note ? { note: p.note } : {}),
    };
  });
  return {
    type: 'segments',
    ...(d.title ? { title: d.title } : {}),
    unit: unit0,
    total: sum,
    segments,
  };
}

const PIANO_PC_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const PIANO_PC_DE = ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H'] as const;
const PIANO_IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false] as const;

function midiToCanonical(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return `${PIANO_PC_NAMES[pc]}${oct}`;
}

function pianoKeyShortLabel(canonical: string): string {
  const n = parseNote(canonical);
  if (!n) return canonical.replace(/\d+$/, '');
  const m = midiOf(n);
  return PIANO_PC_DE[((m % 12) + 12) % 12];
}

/**
 * Upgrades text-box `flow` diagrams that describe finding keys or intervals on a piano keyboard
 * (e.g. "C auf der Tastatur finden" -> "Zwei schwarze Tasten suchen -> links gehen -> C") into a
 * real playable graphical `piano` diagram with interactive step states.
 */
export function upgradePianoFlowDiagram(d: Diagram): Extract<Diagram, { type: 'piano' }> | null {
  if (d.type !== 'flow') return null;
  const hay = `${d.title ?? ''} ${d.steps.join(' ')}`.toLowerCase();
  const isKeyboardTopic =
    /(klaviatur|klavier|tastatur)/.test(hay) &&
    /(schwarze\w*\s+taste|weiße\w*\s+taste|weisse\w*\s+taste|oktave|halbton|ganzton|\bc\b|\bf\b)/.test(hay);
  if (!isKeyboardTopic) return null;

  if (/halbton|ganzton/.test(hay)) {
    return {
      type: 'piano',
      title: d.title || 'Halbton & Ganzton auf der Klaviatur',
      from: 'C4',
      to: 'C5',
      highlight: [
        { note: 'C4', label: 'C', tone: 'primary', noteText: 'Startton C4.' },
        { note: 'C#4', label: 'Cis', tone: 'warn', noteText: 'Direkt benachbarte Taste = 1 Halbton (HT).' },
      ],
      groups: [{ notes: ['C4', 'C#4'], label: 'Halbton (direkt daneben)', tone: 'warn' }],
      states: [
        {
          name: '1. Halbton (weiß → schwarz)',
          note: 'Ein Halbtonschritt ist immer die allernächste Taste — hier von C zu Cis.',
          highlight: [
            { note: 'C4', label: 'C', tone: 'primary', noteText: 'Startton C.' },
            { note: 'C#4', label: 'Cis', tone: 'warn', noteText: 'Direkt benachbarte schwarze Taste = 1 Halbton.' },
          ],
          groups: [{ notes: ['C4', 'C#4'], label: '1 Halbton', tone: 'warn' }],
        },
        {
          name: '2. Halbton (weiß → weiß)',
          note: 'Zwischen E und F liegt keine schwarze Taste — deshalb sind E und F direkt ein Halbton!',
          highlight: [
            { note: 'E4', label: 'E', tone: 'ok', noteText: 'Zwischen E und F fehlt die schwarze Taste.' },
            { note: 'F4', label: 'F', tone: 'ok', noteText: 'Direkt neben E = ebenfalls 1 Halbton.' },
          ],
          groups: [{ notes: ['E4', 'F4'], label: '1 Halbton (ohne schwarze Taste)', tone: 'ok' }],
        },
        {
          name: '3. Ganzton (2 Halbtöne)',
          note: 'Ein Ganzton überspringt genau eine Taste dazwischen (hier liegt Cis zwischen C und D).',
          highlight: [
            { note: 'C4', label: 'C', tone: 'primary', noteText: 'Startton C.' },
            { note: 'D4', label: 'D', tone: 'primary', noteText: 'Eine Taste (Cis) liegt dazwischen = 1 Ganzton.' },
          ],
          groups: [{ notes: ['C4', 'D4'], label: '1 Ganzton (2 Halbtöne)', tone: 'primary' }],
        },
      ],
    };
  }

  if (/(drei\s+schwarze|3\s+schwarze)/.test(hay) && /\bf\b/.test(hay) && !/(zwei\s+schwarze|2\s+schwarze)/.test(hay)) {
    return {
      type: 'piano',
      title: d.title || 'F auf der Klaviatur finden',
      from: 'C4',
      to: 'E5',
      highlight: [
        { note: 'F4', label: 'F', tone: 'ok', noteText: 'Die weiße Taste direkt links neben den 3 schwarzen Tasten ist immer F.' },
        { note: 'F#4', tone: 'warn', noteText: 'Erste Taste der Dreiergruppe.' },
        { note: 'G#4', tone: 'warn', noteText: 'Zweite Taste der Dreiergruppe.' },
        { note: 'A#4', tone: 'warn', noteText: 'Dritte Taste der Dreiergruppe.' },
      ],
      groups: [{ notes: ['F#4', 'G#4', 'A#4'], label: '3 schwarze Tasten', tone: 'warn' }],
      states: [
        {
          name: '1. Drei schwarze Tasten',
          note: 'Suche zuerst eine Dreiergruppe schwarzer Tasten auf der Klaviatur.',
          highlight: [
            { note: 'F#4', tone: 'warn', noteText: 'Erste schwarze Taste der Dreiergruppe.' },
            { note: 'G#4', tone: 'warn', noteText: 'Mittlere schwarze Taste der Dreiergruppe.' },
            { note: 'A#4', tone: 'warn', noteText: 'Letzte schwarze Taste der Dreiergruppe.' },
          ],
          groups: [{ notes: ['F#4', 'G#4', 'A#4'], label: '3 schwarze Tasten', tone: 'warn' }],
        },
        {
          name: '2. Links daneben = F',
          note: 'Gehe von der Dreiergruppe eine weiße Taste nach links — dort liegt immer F!',
          highlight: [
            { note: 'F4', label: 'F', tone: 'ok', noteText: 'Direkt links neben den 3 schwarzen Tasten liegt F.' },
            { note: 'F#4', tone: 'warn' },
            { note: 'G#4', tone: 'warn' },
            { note: 'A#4', tone: 'warn' },
          ],
          groups: [{ notes: ['F#4', 'G#4', 'A#4'], label: '3 schwarze Tasten', tone: 'warn' }],
        },
      ],
    };
  }

  return {
    type: 'piano',
    title: d.title || 'C auf der Klaviatur finden',
    from: 'C4',
    to: 'E5',
    highlight: [
      { note: 'C4', label: 'C', tone: 'ok', noteText: 'Die weiße Taste direkt links neben den zwei schwarzen Tasten ist immer C.' },
      { note: 'C#4', tone: 'warn', noteText: 'Erste Taste der Zweiergruppe schwarzer Tasten.' },
      { note: 'D#4', tone: 'warn', noteText: 'Zweite Taste der Zweiergruppe schwarzer Tasten.' },
    ],
    groups: [
      { notes: ['C#4', 'D#4'], label: '2 schwarze Tasten', tone: 'warn' },
      { notes: ['F#4', 'G#4', 'A#4'], label: '3 schwarze Tasten', tone: 'primary' },
    ],
    states: [
      {
        name: '1. Zwei schwarze Tasten',
        note: 'Suche zuerst eine Zweiergruppe schwarzer Tasten — sie ist dein Anker auf jeder Klaviatur.',
        highlight: [
          { note: 'C#4', tone: 'warn', noteText: 'Erste Taste der Zweiergruppe.' },
          { note: 'D#4', tone: 'warn', noteText: 'Zweite Taste der Zweiergruppe.' },
        ],
        groups: [{ notes: ['C#4', 'D#4'], label: '2 schwarze Tasten', tone: 'warn' }],
      },
      {
        name: '2. Links daneben = C',
        note: 'Gehe von den zwei schwarzen Tasten eine weiße Taste nach links — das ist immer C! (Klicke die Tasten zum Anhören.)',
        highlight: [
          { note: 'C4', label: 'C', tone: 'ok', noteText: 'Direkt links neben den 2 schwarzen Tasten liegt immer C.' },
          { note: 'C#4', tone: 'warn', noteText: 'Zweiergruppe als Orientierung.' },
          { note: 'D#4', tone: 'warn', noteText: 'Zweiergruppe als Orientierung.' },
        ],
        groups: [{ notes: ['C#4', 'D#4'], label: '2 schwarze Tasten', tone: 'warn' }],
      },
      {
        name: '3. Nächstes C (Oktave)',
        note: 'Vor der nächsten Zweiergruppe liegt das nächste C — genau eine Oktave (12 Halbtöne) höher.',
        highlight: [
          { note: 'C4', label: 'C', tone: 'ok', noteText: 'Eingestrichenes C (C4).' },
          { note: 'C5', label: 'C', tone: 'ok', noteText: 'Nächstes C (C5) — wieder direkt links neben 2 schwarzen Tasten.' },
          { note: 'C#5', tone: 'warn', noteText: 'Nächste Zweiergruppe.' },
          { note: 'D#5', tone: 'warn', noteText: 'Nächste Zweiergruppe.' },
        ],
        groups: [
          { notes: ['C4', 'C5'], label: '1 Oktave (C → C)', tone: 'ok' },
          { notes: ['C#5', 'D#5'], label: '2 schwarze', tone: 'warn' },
        ],
      },
    ],
  };
}

let NF = FS; // font size of the boxes of the diagram being laid out
/** Symbols of the diagram being laid out (by label, spaces/hyphens ignored); a box with a symbol has 24 px less room for text. */
const IW = 24;
let ICON_OF = new Map<string, string>();
const nk = (s: string) => s.toLowerCase().replace(/[\s-]+/g, '');
const iw = (label: string) => (ICON_OF.has(nk(label)) ? IW : 0);
const nlh = () => Math.round(NF * 1.3);
const boxH = (lines: string[], py = 10) => lines.length * nlh() + 2 * py;

/** All box labels of a diagram, with the width they get – to pick one font size for the whole diagram. */
function nodeFont(labels: { text: string; w: number }[]): number {
  const fits = (fs: number) => labels.every((l) => l.text.split(' ').every((word) => word.length * charW(fs) <= l.w));
  return fits(FS) ? FS : fits(14) ? 14 : 13;
}

/** Point where the line from the box centre towards (tx, ty) leaves the box (plus a small gap). */
function edge(b: Box, tx: number, ty: number, gap = 4): [number, number] {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return [cx, cy];
  const s = Math.min(Math.abs((b.w / 2 + gap) / (dx || 1e-9)), Math.abs((b.h / 2 + gap) / (dy || 1e-9)));
  return [cx + dx * s, cy + dy * s];
}
const centre = (b: Box): [number, number] => [b.x + b.w / 2, b.y + b.h / 2];
function connect(a: Box, b: Box): Line {
  const [bx, by] = centre(b), [ax, ay] = centre(a);
  return { pts: [edge(a, bx, by), edge(b, ax, ay, 6)], arrow: true };
}

const TAG_FS = 12;
/** Small label on an arrow, centred on (cx, cy). */
function tag(text: string, cx: number, cy: number, maxW: number): Box {
  const room = Math.max(20, maxW - 12);
  // whole words: one step smaller rather than splitting a long word
  const fs = text.split(' ').every((w) => w.length * charW(TAG_FS) <= room) ? TAG_FS : 11;
  const ls = wrap(text, room, fs);
  const w = Math.min(maxW, Math.max(...ls.map((l) => l.length)) * charW(fs) + 14);
  const h = ls.length * (fs + 3) + 6;
  return { x: cx - w / 2, y: cy - h / 2, w, h, lines: ls, kind: 'tag', fs };
}
const tagW = (text: string) => Math.min(120, text.length * charW(TAG_FS) + 14);
const mid = (p: [number, number][]): [number, number] => {
  // middle of the longest segment
  let best = 0, at: [number, number] = p[0];
  for (let i = 1; i < p.length; i++) {
    const len = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (len > best) (best = len), (at = [(p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2]);
  }
  return at;
};

/** Boxes with arrows between them: ranks from the causes to the effects, arrows onto arrows for moderators. */
function layoutModel(d: Extract<Diagram, { type: 'model' }>, top: number, boxes: Box[], lines: Line[]): number {
  const inner = W - 2 * PAD;
  const n = d.nodes.length;
  const idx = new Map(d.nodes.map((l, i) => [l, i]));
  type E = { a: number; b: number; label?: string; both?: boolean; dashed?: boolean };
  const edges: E[] = [];
  const mods: { m: number; e: number; label?: string; dashed?: boolean }[] = [];
  for (const l of d.links) if (!EDGE_RE.test(l.to)) edges.push({ a: idx.get(l.from)!, b: idx.get(l.to)!, label: l.label, both: l.both, dashed: l.dashed });
  for (const l of d.links) {
    const m = EDGE_RE.exec(l.to);
    if (!m) continue;
    const e = edges.findIndex((x) => x.a === idx.get(m[1]) && x.b === idx.get(m[2]));
    if (e >= 0) mods.push({ m: idx.get(l.from)!, e, label: l.label, dashed: l.dashed });
  }
  const inEdge = new Set(edges.flatMap((e) => [e.a, e.b]));
  const isMod = d.nodes.map((_, i) => !inEdge.has(i) && mods.some((m) => m.m === i));
  const main = d.nodes.map((_, i) => i).filter((i) => !isMod[i]);

  // ranks: longest path over the directed arrows, arrows that close a loop are drawn back as a detour
  const out = new Map<number, number[]>();
  edges.forEach((e, k) => !e.both && out.set(e.a, [...(out.get(e.a) ?? []), k]));
  const state = new Array(n).fill(0);
  const back = new Set<number>();
  const order: number[] = [];
  const visit = (u: number) => {
    state[u] = 1;
    for (const k of out.get(u) ?? []) {
      const v = edges[k].b;
      if (state[v] === 1) back.add(k);
      else if (!state[v]) visit(v);
    }
    state[u] = 2;
    order.unshift(u);
  };
  main.forEach((u) => !state[u] && visit(u));
  const rank = new Array(n).fill(0);
  for (const u of order) for (const k of out.get(u) ?? []) if (!back.has(k)) rank[edges[k].b] = Math.max(rank[edges[k].b], rank[u] + 1);
  const R = Math.max(...main.map((i) => rank[i])) + 1;
  const layers: number[][] = Array.from({ length: R }, () => []);
  main.forEach((i) => layers[rank[i]].push(i));
  // order inside a layer by the average place of the neighbours (fewer crossings)
  const pos = new Map<number, number>();
  const setPos = () => layers.forEach((L) => L.forEach((v, k) => pos.set(v, k - (L.length - 1) / 2)));
  setPos();
  const nb = (v: number, dir: 1 | -1) => edges.filter((e) => (dir === 1 ? e.b === v && rank[e.a] < rank[v] : e.a === v && rank[e.b] > rank[v])).map((e) => pos.get(dir === 1 ? e.a : e.b)!);
  const sweep = (r: number, dir: 1 | -1) => {
    const bc = (v: number) => {
      const p = nb(v, dir);
      return p.length ? p.reduce((s, x) => s + x, 0) / p.length : pos.get(v)!;
    };
    layers[r].sort((u, v) => bc(u) - bc(v));
    setPos();
  };
  for (let r = 1; r < R; r++) sweep(r, 1);
  for (let r = R - 2; r >= 0; r--) sweep(r, -1);

  const adjacent = (e: E) => Math.abs(rank[e.a] - rank[e.b]) === 1 && !back.has(edges.indexOf(e));
  const sameRank = (e: E) => rank[e.a] === rank[e.b];
  const straightTags = edges.filter((e) => e.label && (adjacent(e) || sameRank(e))).map((e) => tagW(e.label!));
  const detours = edges.filter((e) => !adjacent(e) && !sameRank(e));
  const modTarget = new Set(mods.map((m) => m.e));
  const look = (e: E): Partial<Line> => (e.both ? { tone: 4 } : e.dashed ? { muted: true } : {});
  const node = (i: number): Box['kind'] => (d.highlight === d.nodes[i] ? 'accent' : isMod[i] ? 'node2' : 'node');

  // left → right if it fits (≤ 4 ranks, boxes at least 110 wide), else top → bottom
  const side = detours.length ? 22 : 0;
  // boxes up to 170 wide; spare room goes into the gaps (up to 110), so arrows and their labels breathe
  // labels between stacked boxes sit right of their arrow: keep room for them on the right
  const sameRight = Math.max(0, ...edges.filter((e) => sameRank(e) && e.label).map((e) => Math.min(160, e.label!.length * charW(TAG_FS) + 14) + 14));
  const room = inner - 2 * side - sameRight;
  const gapX = Math.max(48, ...straightTags.map((w) => w + 16), R > 1 ? Math.min(110, (room - R * 170) / (R - 1)) : 0);
  const bwH = Math.min(190, (room - (R - 1) * gapX) / R);
  const horizontal = R <= 4 && bwH >= 110;
  const by = new Map<number, Box>();
  const modBoxes: Box[] = [];
  const tagsOut: Box[] = [];
  let bottom = top;

  if (horizontal) {
    const bw = bwH;
    const mw = Math.min(bw, 170);
    NF = nodeFont(d.nodes.map((t, i) => ({ text: t, w: (isMod[i] ? mw : bw) - 16 - iw(t) })));
    const ls = d.nodes.map((t, i) => wrap(t, (isMod[i] ? mw : bw) - 16 - iw(t), NF, 3));
    const bh = Math.max(...ls.map((l) => boxH(l)));
    const sameTagH = Math.max(0, ...edges.filter((e) => sameRank(e) && e.label).map((e) => tag(e.label!, 0, 0, bw).h));
    const gapY = sameTagH ? Math.max(44, sameTagH + 24) : 26;
    const detourStep = Math.max(26, ...detours.filter((e) => e.label).map((e) => tag(e.label!, 0, 0, 160).h + 8));
    const maxCol = Math.max(...layers.map((L) => L.length));
    const colH = maxCol * bh + (maxCol - 1) * gapY;
    const modTagH = Math.max(0, ...mods.map((m) => (m.label ? tag(m.label, 0, 0, 120).h : 0)));
    const bandGap = 30 + modTagH;
    // moderators go above, unless the arrow they point at is a detour below
    const above = mods.some((m) => isMod[m.m] && !detours.includes(edges[m.e]));
    const y0 = top + (above ? bh + bandGap : 0);
    const used = R * bw + (R - 1) * gapX;
    const x0 = PAD + (inner - sameRight - used) / 2;
    layers.forEach((L, r) => {
      const h = L.length * bh + (L.length - 1) * gapY;
      L.forEach((v, k) => {
        const b: Box = { x: x0 + r * (bw + gapX), y: y0 + (colH - h) / 2 + k * (bh + gapY), w: bw, h: bh, lines: ls[v], kind: node(v) };
        by.set(v, b);
        boxes.push(b);
      });
    });
    bottom = y0 + colH;
    // arrows
    const edgeLine = new Map<number, Line>();
    let level = 0;
    edges.forEach((e, k) => {
      const a = by.get(e.a)!, b = by.get(e.b)!;
      let ln: Line;
      if (adjacent(e) || sameRank(e)) ln = { ...connect(a, b), both: e.both, dashed: e.dashed, ...look(e) };
      else {
        // detour below the boxes, along the gaps between the columns
        const yk = y0 + colH + 22 + level * detourStep;
        const right = b.x > a.x;
        const gx1 = right ? a.x + a.w + 10 + level * 6 : a.x - 10 - level * 6;
        const gx2 = right ? b.x - 10 - level * 6 : b.x + b.w + 10 + level * 6;
        const ay = a.y + a.h / 2, byy = b.y + b.h / 2;
        // the lowest box of a column is left / entered from below, the others from the side
        const lowest = (v: number) => layers[rank[v]][layers[rank[v]].length - 1] === v;
        const start: [number, number][] = lowest(e.a) ? [[a.x + a.w / 2 + level * 8, a.y + a.h + 4]] : [[right ? a.x + a.w + 4 : a.x - 4, ay], [gx1, ay]];
        const end: [number, number][] = lowest(e.b) ? [[b.x + b.w / 2 - level * 8, b.y + b.h + 6]] : [[gx2, byy], [right ? b.x - 6 : b.x + b.w + 6, byy]];
        ln = { pts: [...start, [start[start.length - 1][0], yk], [end[0][0], yk], ...end], arrow: true, both: e.both, dashed: e.dashed, ...look(e) };
        bottom = Math.max(bottom, yk + 12);
        level++;
      }
      edgeLine.set(k, ln);
      lines.push(ln);
      if (e.label) {
        const [mx, my] = mid(ln.pts);
        const detour = ln.pts.length > 2;
        const t = tag(e.label, mx, my, detour ? 160 : sameRank(e) ? bw : gapX - 12);
        // an arrow that a moderator points at keeps its middle free; between stacked boxes the label goes beside the arrow
        if (modTarget.has(k)) t.y = my + 6;
        else if (sameRank(e)) t.x = Math.min(mx + 10, W - PAD - t.w);
        tagsOut.push(t);
        if (detour) bottom = Math.max(bottom, t.y + t.h + 4);
      }
    });
    // moderators: centred over (or under) the middle of their arrow
    const placed: { m: number; box: Box; p: [number, number]; label?: string; dashed?: boolean; below: boolean; own?: boolean }[] = [];
    for (const md of mods) {
      const ln = edgeLine.get(md.e)!;
      // a detour: the middle of its bottom segment
      const yb = Math.max(...ln.pts.map((q) => q[1]));
      const k = ln.pts.findIndex((q, i) => i > 0 && q[1] === yb && ln.pts[i - 1][1] === yb);
      const p: [number, number] = ln.pts.length > 2 && k > 0 ? [(ln.pts[k - 1][0] + ln.pts[k][0]) / 2, yb] : mid(ln.pts);
      if (!isMod[md.m]) {
        // the box is already part of the model: just an arrow from it
        placed.push({ m: md.m, box: by.get(md.m)!, p, label: md.label, dashed: md.dashed, below: false, own: true });
        continue;
      }
      const existing = placed.find((x) => x.m === md.m);
      if (existing) {
        placed.push({ ...existing, p, label: md.label, dashed: md.dashed });
        continue;
      }
      const below = ln.pts.length > 2;
      const box: Box = { x: p[0] - mw / 2, y: below ? bottom + bandGap : top, w: mw, h: bh, lines: ls[md.m], kind: node(md.m) };
      by.set(md.m, box);
      placed.push({ m: md.m, box, p, label: md.label, dashed: md.dashed, below });
    }
    // no two moderators on top of each other, all inside the picture
    for (const row of [false, true]) {
      const bx = [...new Set(placed.filter((x) => x.below === row && !x.own).map((x) => x.box))].sort((a, b) => a.x - b.x);
      bx.forEach((b, i) => (b.x = Math.max(PAD, i ? Math.max(b.x, bx[i - 1].x + bx[i - 1].w + 12) : b.x)));
      const over = bx.length ? bx[bx.length - 1].x + bx[bx.length - 1].w - (W - PAD) : 0;
      if (over > 0) bx.forEach((b) => (b.x = Math.max(PAD, b.x - over)));
      modBoxes.push(...bx);
      if (row && bx.length) bottom = Math.max(bottom, bx[0].y + bh);
    }
    boxes.push(...modBoxes);
    for (const pl of placed) {
      const [px, py] = pl.p;
      lines.push({ pts: [edge(pl.box, px, py, 4), [px, py]], arrow: true, tone: 2, dashed: pl.dashed });
      if (pl.label && pl.own) tagsOut.push({ ...tag(pl.label, (pl.box.x + pl.box.w / 2 + px) / 2, (pl.box.y + pl.box.h / 2 + py) / 2, 120), tone: 2 });
      else if (pl.label) {
        const cx = pl.box.x + pl.box.w / 2;
        const t = tag(pl.label, cx, 0, 120);
        t.y = pl.below ? pl.box.y - t.h - 6 : pl.box.y + pl.box.h + 6;
        tagsOut.push({ ...t, tone: 2 });
      }
    }
  } else {
    // top → bottom: one row per rank, moderators in a band on the left
    const band = mods.some((m) => isMod[m.m]) ? 150 : 0;
    const right = detours.length ? 26 : 0;
    const maxRow = Math.max(...layers.map((L) => L.length));
    const area = inner - (band ? band + 20 : 0) - right;
    const bw = Math.min(180, (area - (maxRow - 1) * 20) / maxRow);
    NF = nodeFont(d.nodes.map((t, i) => ({ text: t, w: (isMod[i] ? band : bw) - 16 - iw(t) })));
    const ls = d.nodes.map((t, i) => wrap(t, (isMod[i] ? band : bw) - 16 - iw(t), NF, 3));
    const bh = Math.max(...ls.map((l) => boxH(l)));
    const tagH = Math.max(0, ...edges.map((e) => (e.label ? tag(e.label, 0, 0, 140).h : 0)));
    const gapY = Math.max(40, tagH + 22);
    const ax0 = PAD + (band ? band + 20 : 0);
    layers.forEach((L, r) => {
      const used = L.length * bw + (L.length - 1) * 20;
      L.forEach((v, k) => {
        const b: Box = { x: ax0 + (area - used) / 2 + k * (bw + 20), y: top + r * (bh + gapY), w: bw, h: bh, lines: ls[v], kind: node(v) };
        by.set(v, b);
        boxes.push(b);
      });
    });
    bottom = top + R * bh + (R - 1) * gapY;
    const all = [...by.values()];
    const xr = Math.max(...all.map((b) => b.x + b.w)) + 12;
    const xl = Math.min(...all.map((b) => b.x)) - 12;
    const lastIn = (v: number, end: 'first' | 'last') => {
      const L = layers[rank[v]];
      return (end === 'first' ? L[0] : L[L.length - 1]) === v;
    };
    const edgeLine = new Map<number, Line>();
    let levelR = 0, levelL = 0;
    edges.forEach((e, k) => {
      const a = by.get(e.a)!, b = by.get(e.b)!;
      let ln: Line;
      if (adjacent(e) || sameRank(e)) ln = { ...connect(a, b), both: e.both, dashed: e.dashed, ...look(e) };
      else {
        // detour along the outside, on the side where no other box of the row is in the way
        const left = !(lastIn(e.a, 'last') && lastIn(e.b, 'last')) && lastIn(e.a, 'first') && lastIn(e.b, 'first');
        const ay = a.y + a.h / 2, byy = b.y + b.h / 2;
        if (left) {
          const x = xl - levelL++ * 7;
          ln = { pts: [[a.x - 4, ay], [x, ay], [x, byy], [b.x - 6, byy]], arrow: true, both: e.both, dashed: e.dashed, ...look(e) };
        } else {
          const x = xr + levelR++ * 7;
          ln = { pts: [[a.x + a.w + 4, ay], [x, ay], [x, byy], [b.x + b.w + 6, byy]], arrow: true, both: e.both, dashed: e.dashed, ...look(e) };
        }
      }
      edgeLine.set(k, ln);
      lines.push(ln);
      if (e.label && ln.pts.length === 2) {
        const [mx, my] = mid(ln.pts);
        const t = tag(e.label, mx, my, 140);
        // an arrow that a moderator points at keeps its middle free: label beside it
        if (modTarget.has(k)) t.x = mx + 10;
        tagsOut.push(t);
      }
    });
    let lastBottom = -Infinity;
    const placed = new Map<number, Box>();
    for (const md of [...mods].sort((a, b) => mid(edgeLine.get(a.e)!.pts)[1] - mid(edgeLine.get(b.e)!.pts)[1])) {
      const ln = edgeLine.get(md.e)!;
      const [px, py] = mid(ln.pts);
      let box = placed.get(md.m);
      if (!box) {
        if (!isMod[md.m]) box = by.get(md.m)!;
        else {
          const y = Math.max(py - bh / 2, lastBottom + 30, top);
          box = { x: PAD, y, w: band, h: bh, lines: ls[md.m], kind: node(md.m) };
          lastBottom = y + bh;
          boxes.push(box);
          bottom = Math.max(bottom, lastBottom);
          if (md.label) {
            const t = tag(md.label, PAD + band / 2, 0, band);
            tagsOut.push({ ...t, y: y + bh + 4, tone: 2 });
            lastBottom = y + bh + 8 + t.h;
            bottom = Math.max(bottom, lastBottom);
          }
        }
        placed.set(md.m, box);
      }
      lines.push({ pts: [edge(box, px, py, 4), [px, py]], arrow: true, tone: 2, dashed: md.dashed });
    }
  }
  boxes.push(...tagsOut);
  return bottom;
}

const isMatrixYTopDown = (label: string) =>
  /\boben\b.*\bunten\b|\btop\b.*\bbottom\b|\bzeilen?\b|\bvon\s+oben\b/i.test(label);

const NODE_KINDS = (hl: boolean, i: number, highlightIndex: number): Box['kind'] => (hl ? (i === highlightIndex ? 'accent' : 'node') : i === 0 ? 'accent' : 'node');

export function layoutDiagram(d: Diagram, stateIndex?: number): Layout {
  NF = FS;
  ICON_OF = new Map(Object.entries(d.icons ?? {}).map(([l, i]) => [nk(l), i]));
  const boxes: Box[] = [];
  const lines: Line[] = [];
  const areas: Area[] = [];
  const art: ArtItem[] = [];
  let rawSvg: Layout['rawSvg'];
  let presetSlot: Layout['presetSlot'];
  let orbitSlot: Layout['orbitSlot'];
  let waveSlot: Layout['waveSlot'];
  let balanceSlot: Layout['balanceSlot'];
  let numberlineSlot: Layout['numberlineSlot'];
  let timelineSlot: Layout['timelineSlot'];
  let barsSlot: Layout['barsSlot'];
  let pieSlot: Layout['pieSlot'];
  let tableSlot: Layout['tableSlot'];
  let workspaceSlot: Layout['workspaceSlot'];
  let segmentsSlot: Layout['segmentsSlot'];
  let memorySlot: Layout['memorySlot'];
  let layersSlot: Layout['layersSlot'];
  let y = PAD;
  if (d.title) {
    const tl = wrap(d.title, W - 2 * PAD, 17);
    boxes.push({ x: PAD, y, w: W - 2 * PAD, h: tl.length * 22, lines: tl, kind: 'bold' });
    y += tl.length * 22 + 12;
  }
  const inner = W - 2 * PAD;

  if (d.type === 'flow') {
    const n = d.steps.length;
    const cols = n <= 4 ? n : Math.ceil(n / Math.ceil(n / 4));
    const matched = d.steps.map((s) => matchIllustration(s));
    const hasArt = n <= 6 && matched.some(Boolean);
    const stagePad = hasArt ? 0 : 12;
    const flowInner = inner - 2 * stagePad;
    const gap = cols <= 3 ? 34 : 30;
    const bw = (flowInner - (cols - 1) * gap) / cols;
    const artH = hasArt ? (cols <= 3 ? 54 : 46) : 0;
    const artW = hasArt ? Math.min(bw - 12, cols <= 3 ? 86 : 72) : 0;
    NF = nodeFont(d.steps.map((t) => ({ text: t, w: bw - 16 - iw(t) })));
    const stageTop = y;
    if (!hasArt) y += 16;
    const rows: Box[][] = [];
    for (let i = 0; i < n; i += cols) {
      const slice = d.steps.slice(i, i + cols);
      const row = slice.map((s) => wrap(s, bw - 16 - iw(s), NF));
      const h = Math.max(...row.map((l) => boxH(l)));
      const rowTop = y;
      const boxY = hasArt ? rowTop + artH + 10 : rowTop;
      const rowW = slice.length * bw + (slice.length - 1) * gap;
      const rowX0 = !hasArt && slice.length < cols ? PAD + stagePad + (flowInner - rowW) / 2 : PAD + stagePad;
      const rowBoxes: Box[] = [];
      row.forEach((l, k) => {
        const idx = i + k;
        const bx = rowX0 + k * (bw + gap);
        const tone = semanticTone(d.steps[idx], idx);
        if (hasArt) {
          boxes.push({ x: bx, y: rowTop, w: bw, h: artH + 10 + h + 4, lines: [], kind: 'soft', tone });
          const m = matched[idx];
          if (m) art.push({ icon: m, subject: d.steps[idx], x: bx + (bw - artW) / 2, y: rowTop + 5, w: artW, h: artH, tone });
          else art.push({ badge: String(idx + 1), x: bx + bw / 2 - 18, y: rowTop + 5 + (artH - 36) / 2, w: 36, h: 36, tone });
        }
        rowBoxes.push({
          x: bx,
          y: boxY,
          w: bw,
          h,
          lines: l,
          kind: NODE_KINDS(!!d.highlight, idx, d.steps.indexOf(d.highlight ?? '')),
          tone,
          ...(!hasArt ? { badge: String(idx + 1) } : {}),
        });
      });
      rows.push(rowBoxes);
      y = boxY + h + (hasArt ? 38 : 44);
    }
    y -= hasArt ? 34 : 30;
    if (!hasArt) {
      boxes.push({ x: PAD, y: stageTop, w: inner, h: y - stageTop, lines: [], kind: 'soft', tone: 1 });
    }
    const flat = rows.flat();
    boxes.push(...flat);
    flat.forEach((b, i) => {
      const nb = flat[i + 1];
      if (!nb) return;
      const arrowTone = b.tone ?? hueOf(i);
      const arrowW = hasArt ? 2.6 : 2.2;
      if (nb.y === b.y) {
        lines.push({ pts: [[b.x + b.w + 3, b.y + b.h / 2], [nb.x - 3, nb.y + nb.h / 2]], arrow: true, tone: arrowTone, width: arrowW, step: i + 1 });
      } else {
        const midY = b.y + b.h + 20;
        lines.push({
          pts: [
            [b.x + b.w / 2, b.y + b.h + 4],
            [b.x + b.w / 2, midY],
            [nb.x + nb.w / 2, midY],
            [nb.x + nb.w / 2, nb.y - (hasArt ? artH + 14 : 4)],
          ],
          arrow: true,
          tone: arrowTone,
          width: arrowW,
          step: i + 1,
        });
      }
    });
  } else if (d.type === 'cycle' || d.type === 'concept') {
    const items = d.type === 'cycle' ? d.steps : d.branches;
    const n = items.length;
    const bw = n > 6 ? 130 : 150;
    NF = nodeFont(items.map((t) => ({ text: t, w: bw - 16 - iw(t) })));
    const ls = items.map((s) => wrap(s, bw - 16 - iw(s), NF, 3));
    const bh = Math.max(...ls.map((l) => boxH(l, 8)));
    const minR = (bw + 14) / (2 * Math.sin(Math.PI / n));
    const centreBox = d.type === 'concept' ? wrap(d.center, 160 - iw(d.center), 16, 3) : null;
    const rX = Math.max(minR, 150);
    const R = centreBox ? inner / 2 - bw / 2 : Math.min(rX, inner / 2 - bw / 2);
    let rY = Math.max(R * 0.72, bh + (centreBox ? boxH(centreBox) / 2 + 16 : 30));
    if (centreBox) {
      // branches beside the centre box must clear it vertically
      const ch2 = boxH(centreBox) / 2;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const sideGap = Math.abs(R * Math.cos(a)) - bw / 2 - 90;
        if (sideGap < 10 && Math.abs(Math.sin(a)) > 0.05) rY = Math.max(rY, (ch2 + bh / 2 + 12) / Math.abs(Math.sin(a)));
      }
    }
    const cx = W / 2;
    const place = (ry: number) => {
      const cy = y + ry + bh / 2;
      const nodes = ls.map((l, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const x = cx + R * Math.cos(a), yy = cy + ry * Math.sin(a);
        return { x: x - bw / 2, y: yy - bh / 2, w: bw, h: bh, lines: l, kind: (items[i] === d.highlight ? 'accent' : 'node') as Box['kind'], tone: semanticTone(items[i], i) };
      });
      const cb: Box | null = centreBox ? { x: cx - 90, y: cy - boxH(centreBox) / 2, w: 180, h: boxH(centreBox), lines: centreBox, kind: 'accent' } : null;
      return { cy, nodes, cb };
    };
    const clash = (a: Box, b: Box) => a.x < b.x + b.w + 6 && b.x < a.x + a.w + 6 && a.y < b.y + b.h + 6 && b.y < a.y + a.h + 6;
    // tall boxes (long labels): stretch the circle until no two boxes touch
    let pl = place(rY);
    for (let k = 0; k < 40; k++) {
      const all = pl.cb ? [...pl.nodes, pl.cb] : pl.nodes;
      if (!all.some((a, i) => all.slice(i + 1).some((b) => clash(a, b)))) break;
      rY += 10;
      pl = place(rY);
    }
    const { cy, nodes } = pl;
    boxes.push(...nodes);
    if (pl.cb) {
      const cb = pl.cb;
      boxes.push(cb);
      nodes.forEach((b, i) => lines.push({ ...connect(cb, b), arrow: false, tone: b.tone ?? hueOf(i) }));
    } else {
      const centerArt = matchIllustration(d.title) || matchIllustration(items.join(' '));
      if (centerArt && R >= 110 && rY >= 70) {
        art.push({ icon: centerArt, subject: d.title, x: cx - 44, y: cy - 30, w: 88, h: 60, tone: 1 });
      }
      nodes.forEach((b, i) => lines.push({ ...connect(b, nodes[(i + 1) % n]), curve: true, tone: b.tone ?? hueOf(i), step: i < n - 1 ? i + 1 : n - 1 }));
    }
    y = cy + rY + bh / 2;
  } else if (d.type === 'hierarchy') {
    // a long root gets a wider box instead of many lines
    const rw = wrap(d.root, 220 - iw(d.root), 16).length > 2 ? Math.min(inner, 380) : 240;
    const rl = wrap(d.root, rw - 20 - iw(d.root), 16);
    const root: Box = { x: W / 2 - rw / 2, y, w: rw, h: rl.length * 21 + 20, lines: rl, kind: 'accent', fs: 16 };
    boxes.push(root);
    y += root.h + 36;
    const k = d.children.length;
    const gap = 14;
    const cw = (inner - (k - 1) * gap) / k;
    NF = nodeFont(d.children.map((c) => ({ text: c.label, w: cw - 14 - iw(c.label) })));
    const cl = d.children.map((c) => wrap(c.label, cw - 14 - iw(c.label), NF, 3));
    const ch = Math.max(...cl.map((l) => boxH(l)));
    const busY = y - 18;
    lines.push({ pts: [[root.x + root.w / 2, root.y + root.h], [root.x + root.w / 2, busY]] });
    let bottom = y + ch;
    d.children.forEach((c, i) => {
      const hue = semanticTone(c.label, i);
      const b: Box = { x: PAD + i * (cw + gap), y, w: cw, h: ch, lines: cl[i], kind: c.label === d.highlight ? 'accent' : 'node', tone: hue };
      boxes.push(b);
      lines.push({ pts: [[root.x + root.w / 2, busY], [b.x + b.w / 2, busY], [b.x + b.w / 2, b.y - 6]], arrow: true, tone: hue });
      let gy = b.y + b.h + 10;
      for (const g of c.children ?? []) {
        const gl = wrap(g, cw - 26 - iw(g), 13, 3);
        const gb: Box = { x: b.x + 12, y: gy, w: cw - 12, h: gl.length * 17 + 12, lines: gl, kind: 'soft', align: 'start', tone: hue };
        boxes.push(gb);
        lines.push({ pts: [[b.x + 6, gy - 10], [b.x + 6, gb.y + gb.h / 2], [gb.x - 2, gb.y + gb.h / 2]], tone: hue });
        gy += gb.h + 8;
      }
      bottom = Math.max(bottom, gy - 8);
    });
    y = bottom;
  } else if (d.type === 'compare') {
    const k = d.columns.length;
    const colArt = d.columns.map((c) => c.icon || matchIllustration(c.title) || matchIllustration(c.items.join(' ')));
    const hasArt = colArt.some(Boolean);
    const gap = hasArt && k === 2 ? 26 : k === 2 ? 24 : 14;
    const cw = (inner - (k - 1) * gap) / k;
    NF = nodeFont(d.columns.map((c) => ({ text: c.title, w: cw - 16 - iw(c.title) })));
    const heads = d.columns.map((c) => wrap(c.title, cw - 16 - iw(c.title), NF, 2));
    const hh = Math.max(...heads.map((l) => boxH(l, 8)));
    const bodies = d.columns.map((c) => c.items.flatMap((it) => wrap('• ' + it, cw - 20, 14, 3)));
    const bh = Math.max(...bodies.map((l) => l.length * 19 + 20));
    const stageH = hasArt ? 64 : 0;
    const headY = hasArt ? y + stageH + 6 : y;
    d.columns.forEach((col, i) => {
      const x = PAD + i * (cw + gap);
      const tone = semanticTone(col.title, i);
      if (hasArt) {
        boxes.push({ x, y, w: cw, h: stageH, lines: [], kind: 'soft', tone });
        if (colArt[i]) art.push({ icon: colArt[i]!, subject: col.title, x: x + (cw - 84) / 2, y: y + 5, w: 84, h: 54, tone });
        else art.push({ badge: String(i + 1), x: x + cw / 2 - 18, y: y + 14, w: 36, h: 36, tone });
      }
      boxes.push({ x, y: headY, w: cw, h: hh, lines: heads[i], kind: 'accent', tone });
      boxes.push({ x, y: headY + hh + 6, w: cw, h: bh, lines: bodies[i], kind: 'soft', align: 'start', tone });
    });
    if (k === 2) {
      art.push({
        badge: 'VS',
        x: W / 2 - (hasArt ? 17 : 13),
        y: hasArt ? y + (stageH - 34) / 2 : headY + (hh - 26) / 2,
        w: hasArt ? 34 : 26,
        h: hasArt ? 34 : 26,
        tone: 2,
      });
    }
    y = headY + hh + 6 + bh;
  } else if (d.type === 'timeline') {
    const top = y;
    const x0 = PAD + 26, x1 = W - PAD - 40;
    const n = d.events.length;
    const step = (x1 - x0) / n;
    const lw = Math.min(164, Math.max(96, step * 1.65));
    const topRight: number[] = [];
    const topMaxH: number[] = [];
    const botRight: number[] = [];
    const botMaxH: number[] = [];
    const staged: {
      x: number; up: boolean; when: string; px: number; pw: number; ph: number; row: number; lines: string[]; tone: number;
    }[] = [];

    d.events.forEach((e, i) => {
      const x = x0 + step * (i + 0.5);
      const up = i % 2 === 0;
      const linesEv = wrap(e.label, lw - 18, 12.5);
      const maxLineW = Math.max(...linesEv.map((l) => l.length * charW(12.5)));
      const pw = Math.min(lw, Math.max(76, Math.ceil(maxLineW) + 22));
      const ph = linesEv.length * 16 + 12;
      const px = Math.min(W - PAD - 8 - pw, Math.max(PAD + 8, x - pw / 2));
      const rr = up ? topRight : botRight;
      const mh = up ? topMaxH : botMaxH;
      let row = 0;
      while ((rr[row] ?? -Infinity) + 8 > px) row++;
      rr[row] = px + pw;
      mh[row] = Math.max(mh[row] ?? 0, ph);
      staged.push({ x, up, when: e.when, px, pw, ph, row, lines: linesEv, tone: semanticTone(e.label, i) });
    });

    const laneGap = 40; // keeps clear of 14..32px opposite-side date pills
    const topStackH = topMaxH.reduce((acc, h, idx) => acc + h + (idx > 0 ? 10 : 0), 0);
    const botStackH = botMaxH.reduce((acc, h, idx) => acc + h + (idx > 0 ? 10 : 0), 0);
    const lineY = top + 14 + Math.max(36, laneGap + topStackH);
    const topRowBot: number[] = [];
    let curTop = lineY - laneGap;
    for (let r = 0; r < topMaxH.length; r++) {
      topRowBot[r] = curTop;
      curTop -= topMaxH[r] + 10;
    }
    const botRowTop: number[] = [];
    let curBot = lineY + laneGap;
    for (let r = 0; r < botMaxH.length; r++) {
      botRowTop[r] = curBot;
      curBot += botMaxH[r] + 10;
    }

    const events = staged.map((ev) => {
      const py = ev.up ? topRowBot[ev.row] - ev.ph : botRowTop[ev.row];
      const whenY = ev.up ? lineY + 21 : lineY - 21;
      const whenW = Math.min(82, Math.max(40, Math.ceil(ev.when.length * charW(11)) + 14));
      const whenX = Math.min(W - PAD - 8 - whenW, Math.max(PAD + 8, ev.x - whenW / 2));
      boxes.push({ x: whenX, y: whenY - 9, w: whenW, h: 18, lines: [ev.when], kind: 'tag', fs: 11, tone: ev.tone });
      boxes.push({ x: ev.px, y: py, w: ev.pw, h: ev.ph, lines: ev.lines, kind: 'node', fs: 12.5, tone: ev.tone });
      return {
        x: ev.x,
        up: ev.up,
        stemEndY: ev.up ? py + ev.ph + 1 : py - 1,
        targetCx: ev.px + ev.pw / 2,
        tone: ev.tone,
      };
    });
    const bottom = lineY + Math.max(36, laneGap + botStackH) + 14;
    timelineSlot = { top, bottom, x0, x1, lineY, events };
    y = bottom;
  } else if (d.type === 'matrix') {
    const lab = 26;
    const cw = (inner - lab - 10) / 2;
    NF = nodeFont(d.cells.map((c) => ({ text: c, w: cw - 20 - iw(c) })));
    const cl = d.cells.map((c) => wrap(c, cw - 20 - iw(c), NF, 4));
    const chh = Math.max(64, ...cl.map((l) => boxH(l, 12)));
    const x0 = PAD + lab + 10;
    cl.forEach((l, i) => boxes.push({ x: x0 + (i % 2) * (cw + 6), y: y + Math.floor(i / 2) * (chh + 6), w: cw - 3, h: chh, lines: l, kind: 'node', tone: hueOf(i) }));
    const gridH = 2 * chh + 6;
    const yDown = isMatrixYTopDown(d.y);
    lines.push({
      pts: yDown ? [[x0 - 8, y - 2], [x0 - 8, y + gridH + 2]] : [[x0 - 8, y + gridH], [x0 - 8, y - 4]],
      arrow: true,
    });
    lines.push({ pts: [[x0 - 8, y + gridH + 8], [W - PAD, y + gridH + 8]], arrow: true });
    boxes.push({ x: PAD, y, w: lab, h: gridH, lines: [d.y], kind: 'label' }); // drawn rotated
    boxes.push({ x: x0, y: y + gridH + 14, w: W - PAD - x0, h: 20, lines: [d.x], kind: 'label' });
    y += gridH + 34;
  } else if (d.type === 'table') {
    const ncols = d.headers.length;
    const colWeights = d.headers.map((h, ci) => {
      const maxLen = Math.max(h.length + 2, ...d.rows.map((r) => (r[ci] ?? '').length));
      return Math.max(6, Math.min(28, maxLen));
    });
    const sumW = colWeights.reduce((a, b) => a + b, 0) || ncols;
    const minColW = Math.min(72, Math.floor((inner * 0.72) / ncols));
    const remW = Math.max(0, inner - minColW * ncols);
    const colWidths = colWeights.map((wt) => minColW + (remW * wt) / sumW);
    const cellPadX = 16;
    const headersWrapped = d.headers.map((h, ci) => wrap(h, Math.max(32, colWidths[ci] - cellPadX), 13, 2));
    const headerLines = Math.max(1, ...headersWrapped.map((ls) => ls.length));
    const headerH = headerLines * 17 + 16;
    const rowsWrapped = d.rows.map((row) =>
      d.headers.map((_, ci) => wrap(row[ci] ?? '', Math.max(32, colWidths[ci] - cellPadX), 12.5, 3)),
    );
    const rowHeights = rowsWrapped.map((rCols) => {
      const mx = Math.max(1, ...rCols.map((ls) => ls.length));
      return mx * 16.5 + 14;
    });
    const totalH = headerH + rowHeights.reduce((a, b) => a + b, 0);
    tableSlot = { x: PAD, y, w: inner, totalH, headerH, colWidths, headersWrapped, rowsWrapped, rowHeights };
    y += totalH + 6;
  } else if (d.type === 'axes') {
    const plotH = 230;
    const x0 = PAD + 30, y0 = y + 26 + plotH, x1 = W - PAD - 10, y1 = y + 26;
    boxes.push({ x: x0, y: y1, w: x1 - x0, h: plotH, lines: [], kind: 'soft', tone: 1 });
    lines.push({ pts: [[x0, y0], [x0, y1 - 8]], arrow: true });
    lines.push({ pts: [[x0, y0], [x1, y0]], arrow: true });
    boxes.push({ x: x0 + 6, y: y, w: 400, h: 20, lines: [d.y], kind: 'bold', align: 'start' });
    boxes.push({ x: x1 - 400, y: y0 + 8, w: 400, h: 20, lines: [d.x], kind: 'bold', align: 'end' });
    const f = curve(d.shape);
    const pts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.push([x0 + 12 + t * (x1 - x0 - 30), y0 - 14 - f(t) * (plotH - 40)]);
    }
    areas.push({ poly: [...pts, [pts[pts.length - 1][0], y0], [pts[0][0], y0]], fill: 'soft', hue: 1 });
    lines.push({ pts, curve: false, arrow: false, width: 2.8 });
    if (d.second) {
      const g = curve(d.second.shape);
      const p2: [number, number][] = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        p2.push([x0 + 12 + t * (x1 - x0 - 30), y0 - 14 - g(t) * (plotH - 40)]);
      }
      lines.push({ pts: p2, tone: 2, width: 2.6 });
    }
    for (const m of d.marks ?? []) {
      const mx = x0 + 12 + m.at * (x1 - x0 - 30);
      const my = y0 - 14 - f(m.at) * (plotH - 40);
      lines.push({ pts: [[mx, y0], [mx, my]], dashed: true, muted: true });
      areas.push({ circle: [mx, my, 4.5], fill: 'accent', hue: 1 });
      const lw = 136;
      const ml = wrap(m.label, lw - 12, 12);
      const mh = Math.max(22, ml.length * 16 + 6);
      boxes.push({ x: Math.min(x1 - lw, Math.max(x0 + 4, mx - lw / 2)), y: Math.max(y1, my - 14 - mh), w: lw, h: mh, lines: ml, kind: 'tag', fs: 12 });
    }
    y = y0 + 30;
    if (d.second) {
      // legend: which curve is which
      const items: [string, 1 | 2][] = [[d.label || 'Kurve 1', 1], [d.second.label, 2]];
      let lx = x0;
      for (const [text, tone] of items) {
        lines.push({ pts: [[lx, y + 10], [lx + 26, y + 10]], ...(tone === 2 ? { tone: 2 } : {}) });
        const w = Math.min(200, text.length * charW(13) + 12);
        boxes.push({ x: lx + 32, y, w, h: 20, lines: [text], kind: 'label', align: 'start', fs: 13 });
        lx += 32 + w + 24;
      }
      y += 26;
    }
  } else if (d.type === 'plot') {
    const plotH = 240;
    const x0 = PAD + 46, y0 = y + 28 + plotH, x1 = W - PAD - 12, y1 = y + 28;
    const sx = (v: number) => x0 + ((v - d.x.min) / (d.x.max - d.x.min)) * (x1 - x0);
    const sy = (v: number) => y0 - ((v - d.y.min) / (d.y.max - d.y.min)) * (y0 - y1);
    boxes.push({ x: x0, y: y1, w: x1 - x0, h: plotH, lines: [], kind: 'soft', tone: 1 });
    lines.push({ pts: [[x0, y0], [x0, y1 - 8]], arrow: true });
    lines.push({ pts: [[x0, y0], [x1 + 6, y0]], arrow: true });
    if (d.y.label) boxes.push({ x: x0 + 6, y, w: 400, h: 20, lines: [d.y.label], kind: 'bold', align: 'start' });
    if (d.x.label) boxes.push({ x: x1 - 400, y: y0 + 28, w: 400, h: 20, lines: [d.x.label], kind: 'bold', align: 'end' });
    for (const t of niceTicks(d.x.min, d.x.max)) {
      const tx = sx(t);
      if (tx > x0 + 4 && tx < x1 - 4) lines.push({ pts: [[tx, y0], [tx, y1]], dashed: true, muted: true, width: 0.9 });
      lines.push({ pts: [[tx, y0], [tx, y0 + 5]], muted: true });
      boxes.push({ x: tickX(tx), y: y0 + 9, w: 44, h: 16, lines: [fmtNum(t)], kind: 'label', fs: 11 });
    }
    for (const t of niceTicks(d.y.min, d.y.max)) {
      const ty = sy(t);
      if (ty > y1 + 4 && ty < y0 - 4) lines.push({ pts: [[x0, ty], [x1, ty]], dashed: true, muted: true, width: 0.9 });
      lines.push({ pts: [[x0 - 5, ty], [x0, ty]], muted: true });
      boxes.push({ x: x0 - 50, y: ty - 8, w: 43, h: 16, lines: [fmtNum(t)], kind: 'label', fs: 11, align: 'end' });
    }
    const fns = d.functions.map((f) => compileExpr(f.expr)!);
    fns.forEach((f, i) => {
      let seg: [number, number][] = [];
      const flush = () => {
        if (seg.length > 1) {
          if (i === 0 && d.functions.length === 1) {
            areas.push({ poly: [...seg, [seg[seg.length - 1][0], y0], [seg[0][0], y0]], fill: 'soft', hue: 1 });
          }
          lines.push({ pts: seg, ...(i ? { tone: i + 1 } : {}) });
        }
        seg = [];
      };
      for (const pt of sampleCurve(f, d.x.min, d.x.max, 160)) {
        if (!pt || pt.y < d.y.min - 1e-9 || pt.y > d.y.max + 1e-9) flush();
        else seg.push([sx(pt.x), sy(pt.y)]);
      }
      flush();
    });
    for (const pt of d.points ?? []) {
      const v = fns[0](pt.x);
      if (!Number.isFinite(v) || v < d.y.min || v > d.y.max) continue;
      const px = sx(pt.x), py = sy(v);
      lines.push({ pts: [[px, y0], [px, py]], dashed: true, muted: true });
      areas.push({ circle: [px, py, 5], fill: 'accent', hue: 1 });
      const lw = 144;
      const ml = wrap(pt.label, lw - 12, 12);
      const mh = Math.max(22, ml.length * 16 + 6);
      boxes.push({ x: Math.min(x1 - lw, Math.max(x0 + 4, px - lw / 2)), y: Math.max(y1, py - 15 - mh), w: lw, h: mh, lines: ml, kind: 'tag', fs: 12 });
    }
    y = y0 + 54;
    if (d.functions.length > 1 || d.functions[0].label) {
      let lx = x0;
      d.functions.forEach((f, i) => {
        const text = f.label || f.expr;
        lines.push({ pts: [[lx, y + 10], [lx + 26, y + 10]], ...(i ? { tone: i + 1 } : {}) });
        const w = Math.min(200, text.length * charW(13) + 12);
        boxes.push({ x: lx + 32, y, w, h: 20, lines: [text], kind: 'label', align: 'start', fs: 13 });
        lx += 32 + w + 24;
      });
      y += 26;
    }
  } else if (d.type === 'pie') {
    const top = y;
    const rOut = 106, rIn = 56, cx = PAD + 16 + rOut, cy = top + 16 + rOut;
    const total = d.slices.reduce((a, b) => a + b.value, 0) || 1;
    let a0 = -Math.PI / 2;
    const legendX = cx + rOut + 28;
    const legendW = W - PAD - 12 - legendX;
    const stagedSlices: { a0: number; a1: number; pct: number; labelLines: string[]; lh: number; tone: number }[] = [];
    d.slices.forEach((sl, i) => {
      const a1 = a0 + (sl.value / total) * Math.PI * 2;
      const pct = Math.round((sl.value / total) * 100);
      const labelLines = wrap(sl.label, legendW - 76, 12.5, 2);
      const lh = Math.max(28, labelLines.length * 16 + 10);
      stagedSlices.push({ a0, a1, pct, labelLines, lh, tone: semanticTone(sl.label, i) });
      a0 = a1;
    });
    const legendTotalH = stagedSlices.reduce((s, sl) => s + sl.lh, 0) + Math.max(0, stagedSlices.length - 1) * 6;
    const contentH = Math.max(2 * rOut + 32, legendTotalH + 28);
    const adjCy = top + contentH / 2;
    let ly = adjCy - legendTotalH / 2;
    const slices = stagedSlices.map((sl) => {
      const row = { ...sl, ly };
      ly += sl.lh + 6;
      return row;
    });
    const bottom = top + contentH;
    pieSlot = {
      top,
      bottom,
      cx,
      cy: adjCy,
      rOut,
      rIn,
      centerLabel: d.unit ? d.unit : '100 %',
      legendX,
      legendW,
      slices,
    };
    y = bottom;
  } else if (d.type === 'fishbone') {
    const effW = 130;
    const n = d.causes.length;
    const top = d.causes.filter((_, i) => i % 2 === 0), bottom = d.causes.filter((_, i) => i % 2 === 1);
    const perSide = Math.max(top.length, bottom.length);
    const spineX0 = PAD, spineX1 = W - PAD - effW - 8;
    const slot = (spineX1 - spineX0) / perSide;
    const itemH = (c: { items: string[] }) => c.items.reduce((h, t) => h + wrap(t, slot - 26, 12).length * 15, 0);
    const side = Math.max(...d.causes.map((c) => 34 + 8 + itemH(c))) + 14;
    const spineY = y + side;
    const effL = wrap(d.effect, effW - 16, 14);
    const effH = Math.max(46, effL.length * 19 + 14);
    boxes.push({ x: W - PAD - effW, y: spineY - effH / 2, w: effW, h: effH, lines: effL, kind: 'accent', fs: 14 });
    lines.push({ pts: [[spineX0, spineY], [spineX1, spineY]], arrow: true });
    const draw = (cs: typeof d.causes, up: boolean) =>
      cs.forEach((c, k) => {
        const bx = spineX0 + slot * k + 8;
        const lw = slot - 18;
        const cl = wrap(c.label, lw - 12, 13);
        const ch = cl.length * 17 + 10;
        const by = up ? y : spineY + side - ch;
        boxes.push({ x: bx, y: by, w: lw, h: ch, lines: cl, kind: 'node', fs: 13, tone: semanticTone(c.label, d.causes.indexOf(c)) });
        const meet = bx + lw * 0.85;
        lines.push({ pts: [[bx + lw / 2, up ? by + ch : by], [meet, spineY]], muted: true });
        let iy = up ? by + ch + 6 : spineY + 8;
        for (const it of c.items) {
          const il = wrap(it, lw - 30, 12);
          boxes.push({ x: bx + 4, y: iy, w: lw - 30, h: il.length * 15, lines: il, kind: 'label', align: 'start', fs: 12 });
          iy += il.length * 15;
        }
      });
    draw(top, true);
    draw(bottom, false);
    y = spineY + (bottom.length ? side : effH / 2) + (n ? 0 : 0);
  } else if (d.type === 'numberline') {
    const top = y;
    const x0 = PAD + 30, x1 = W - PAD - 44;
    const sx = (v: number) => x0 + ((v - d.min) / (d.max - d.min)) * (x1 - x0);
    const sorted = d.marks.slice().sort((a, b) => a.value - b.value);
    const rowRight: number[] = [];
    const rowMaxH: number[] = [];
    const staged: { mx: number; px: number; pw: number; ph: number; row: number; lines: string[]; tone: number }[] = [];

    sorted.forEach((m, i) => {
      const mx = sx(m.value);
      const valStr = fmtNum(m.value);
      const escapedVal = valStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const hasVal = new RegExp(`(?:^|[(\\s])${escapedVal}(?:$|[)\\s°%a-zA-Z])`).test(m.label);
      const fullLabel = hasVal ? m.label : `${m.label} (${valStr})`;
      const ml = wrap(fullLabel, 128, 12);
      const maxLineW = Math.max(...ml.map((l) => l.length * charW(12)));
      const pw = Math.min(144, Math.max(66, Math.ceil(maxLineW) + 22));
      const ph = ml.length * 15 + 12;
      const px = Math.min(W - PAD - 8 - pw, Math.max(PAD + 8, mx - pw / 2));
      let row = 0;
      while ((rowRight[row] ?? -Infinity) + 10 > px) row++;
      rowRight[row] = px + pw;
      rowMaxH[row] = Math.max(rowMaxH[row] ?? 0, ph);
      staged.push({ mx, px, pw, ph, row, lines: ml, tone: semanticTone(m.label, i) });
    });

    const stackH = rowMaxH.reduce((acc, h, idx) => acc + h + (idx > 0 ? 12 : 0), 0);
    const lineY = top + 14 + stackH + 26;
    const rowBottomY: number[] = [];
    let curBot = lineY - 26;
    for (let r = 0; r < rowMaxH.length; r++) {
      rowBottomY[r] = curBot;
      curBot -= rowMaxH[r] + 12;
    }

    const marks = staged.map((m) => ({
      mx: m.mx,
      px: m.px,
      py: rowBottomY[m.row] - m.ph,
      pw: m.pw,
      ph: m.ph,
      lines: m.lines,
      tone: m.tone,
    }));

    const minorXs: number[] = [];
    if (Number.isInteger(d.min) && Number.isInteger(d.max) && d.max - d.min >= 2 && d.max - d.min <= 16) {
      for (let v = d.min; v <= d.max; v++) minorXs.push(sx(v));
    }

    const ticks = niceTicks(d.min, d.max, 8).map((t) => ({
      x: sx(t),
      label: fmtNum(t) + (d.unit && t === d.max ? ' ' + d.unit : ''),
    }));

    const ranges = (d.ranges ?? []).map((r, i) => {
      const rx0 = sx(r.from) + 1.5;
      const rx1 = sx(r.to) - 1.5;
      const labelBelow = rx1 - rx0 < r.label.length * charW(11.5) + 16;
      return {
        x0: rx0,
        x1: Math.max(rx0 + 4, rx1),
        y: lineY + 14,
        h: 22,
        label: r.label,
        tone: semanticTone(r.label, i + 1),
        ...(labelBelow ? { labelBelow: true } : {}),
      };
    });
    const hasBelowLabel = ranges.some((r) => r.labelBelow);
    const bottom = lineY + (ranges.length ? (hasBelowLabel ? 72 : 58) : 38);

    numberlineSlot = {
      top,
      bottom,
      x0,
      x1,
      lineY,
      min: d.min,
      max: d.max,
      ...(d.unit ? { unit: d.unit } : {}),
      ticks,
      minorXs,
      ranges,
      marks,
    };
    y = bottom;
  } else if (d.type === 'network') {
    const n = d.nodes.length;
    const bw = 130;
    NF = nodeFont(d.nodes.map((t) => ({ text: t, w: bw - 16 - iw(t) })));
    const ls = d.nodes.map((t) => wrap(t, bw - 16 - iw(t), NF, 3));
    const bh = Math.max(...ls.map((l) => boxH(l, 8)));
    const rx = (inner - bw) / 2, ry = n <= 4 ? 90 : 120;
    const cx = W / 2, cy = y + ry + bh / 2;
    const pos = d.nodes.map((_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return { x: cx + rx * Math.cos(a) - bw / 2, y: cy + ry * Math.sin(a) - bh / 2 };
    });
    d.nodes.forEach((nd, i) => boxes.push({ x: pos[i].x, y: pos[i].y, w: bw, h: bh, lines: ls[i], kind: 'node', tone: semanticTone(nd, i) }));
    const edge = (i: number, tx: number, ty: number): [number, number] => {
      const c = [pos[i].x + bw / 2, pos[i].y + bh / 2];
      const dx = tx - c[0], dy = ty - c[1];
      const t = Math.min((bw / 2 + 4) / Math.abs(dx || 1e-6), (bh / 2 + 4) / Math.abs(dy || 1e-6));
      return [c[0] + dx * t, c[1] + dy * t];
    };
    for (const l of d.links) {
      const a = d.nodes.indexOf(l.from), b = d.nodes.indexOf(l.to);
      const ca = [pos[a].x + bw / 2, pos[a].y + bh / 2], cb = [pos[b].x + bw / 2, pos[b].y + bh / 2];
      const p1 = edge(a, cb[0], cb[1]), p2 = edge(b, ca[0], ca[1]);
      lines.push({ pts: [p1, p2], arrow: true });
      if (l.label) {
        const tw = Math.min(140, l.label.length * charW(12) + 14);
        boxes.push({ x: (p1[0] + p2[0]) / 2 - tw / 2, y: (p1[1] + p2[1]) / 2 - 10, w: tw, h: 20, lines: [l.label], kind: 'tag', fs: 12 });
      }
    }
    y = cy + ry + bh / 2;
  } else if (d.type === 'model') {
    y = layoutModel(d, y, boxes, lines);
  } else if (d.type === 'venn') {
    const R = 150, dx = 80, cx = W / 2;
    const setL = d.sets.map((st) => wrap(st.label, 190, 15));
    const labH = Math.max(...setL.map((l) => l.length)) * 20 + 2;
    const cy = y + labH + 8 + R;
    areas.push({ circle: [cx - dx, cy, R], fill: 'soft', hue: semanticTone(d.sets[0].label, 0) }, { circle: [cx + dx, cy, R], fill: 'soft', hue: semanticTone(d.sets[1].label, 1) });
    boxes.push({ x: cx - dx - 150, y, w: 200, h: labH, lines: setL[0], kind: 'bold', fs: 15 });
    boxes.push({ x: cx + dx - 50, y, w: 200, h: labH, lines: setL[1], kind: 'bold', fs: 15 });
    const region = (items: string[], x: number, w: number) => {
      // whole words: a smaller font rather than splitting a word
      const fs = [13, 12, 11].find((f) => items.every((t) => t.split(' ').every((wd) => wd.length * charW(f) <= w - 8))) ?? 11;
      const lh = Math.round(fs * 1.3);
      const ls = items.flatMap((t) => wrap(t, w - 8, fs, 2));
      if (!ls.length) return;
      const h = ls.length * lh + 6;
      boxes.push({ x: x - w / 2, y: cy - h / 2, w, h, lines: ls, kind: 'text', fs });
    };
    region(d.sets[0].items, cx - dx - (R - dx), 140);
    region(d.shared, cx, 2 * (R - dx) - 24);
    region(d.sets[1].items, cx + dx + (R - dx), 140);
    y = cy + R;
  } else if (d.type === 'pyramid') {
    const n = d.levels.length;
    const aTop = 170, aBottom = inner;
    const widthAt = (k: number) => aTop + ((aBottom - aTop) * k) / n;
    // text of each step first: the step height follows the longest text
    const texts = d.levels.map((t, i) => {
      const tw = Math.max(60, (widthAt(i) + widthAt(i + 1)) / 2 - 36);
      const fs = [14, 13, 12].find((f) => t.split(' ').every((wd) => wd.length * charW(f) <= tw - iw(t))) ?? 12;
      return { tw, fs, ls: wrap(t, tw - iw(t), fs), lh: Math.round(fs * 1.3) };
    });
    const rowH = Math.max(52, ...texts.map((x) => x.ls.length * x.lh + 20));
    texts.forEach(({ tw, fs, ls, lh }, i) => {
      const yt = y + i * rowH, yb = yt + rowH - 4;
      const wt = widthAt(i), wb = widthAt(i + 1) - ((aBottom - aTop) / n) * (4 / rowH);
      const pTone = semanticTone(d.levels[i], i);
      areas.push({ poly: [[W / 2 - wt / 2, yt], [W / 2 + wt / 2, yt], [W / 2 + wb / 2, yb], [W / 2 - wb / 2, yb]], fill: i === 0 ? 'accent' : 'node', hue: pTone });
      boxes.push({ x: W / 2 - tw / 2, y: yt + (rowH - 4) / 2 - (ls.length * lh) / 2, w: tw, h: ls.length * lh, lines: ls, kind: i === 0 ? 'textOn' : 'text', fs, tone: pTone });
    });
    y += n * rowH - 4;
  } else if (d.type === 'bars') {
    const topY = y;
    const labW = 148, valSlotW = 86;
    const x0 = PAD + 10 + labW + 10, maxW = W - PAD - 12 - valSlotW - x0;
    const max = Math.max(...d.bars.map((b) => Math.abs(b.value))) || 1;
    const fmt = (v: number) => (Math.round(v * 100) / 100).toString().replace('.', ',') + (d.unit ? (d.unit === '%' ? ' %' : ' ' + d.unit) : '');
    const topVal = Math.max(...d.bars.map((b) => b.value));
    let cy = topY + 14;
    const rows: NonNullable<Layout['barsSlot']>['rows'] = [];
    d.bars.forEach((b, i) => {
      const ls = wrap(b.label, labW - 6, 12.5);
      const h = Math.max(30, ls.length * 17 + 8);
      const bw = Math.max(8, (Math.abs(b.value) / max) * maxW);
      const bTone = semanticTone(b.label, i);
      const valText = fmt(b.value);
      const valW = Math.min(valSlotW - 4, Math.max(42, Math.ceil(valText.length * charW(11.5)) + 16));
      boxes.push({ x: PAD + 10, y: cy, w: labW, h, lines: ls, kind: 'text', align: 'end', fs: 12.5 });
      boxes.push({ x: x0 + bw + 8, y: cy + h / 2 - 10, w: valW, h: 20, lines: [valText], kind: 'tag', fs: 11.5, tone: bTone });
      rows.push({
        y: cy,
        h,
        bw,
        isTop: b.value === topVal,
        tone: bTone,
      });
      cy += h + 9;
    });
    const bottom = cy + 6;
    barsSlot = { top: topY, bottom, x0, maxW, rows };
    y = bottom;
  } else if (d.type === 'mindmap') {
    const cw = 190, gap = 24;
    const midW = inner - 2 * cw - 2 * gap;
    NF = nodeFont(d.branches.map((b) => ({ text: b.label, w: cw - 16 - iw(b.label) })));
    type G = { i: number; label: string; head: string[]; kids: string[][]; h: number };
    const groups: G[] = d.branches.map((b, i) => {
      const head = wrap(b.label, cw - 16 - iw(b.label), NF);
      const kids = b.children.map((c) => wrap(c, cw - 40 - iw(c), 13));
      const h = boxH(head) + kids.reduce((n, k) => n + 8 + k.length * 17 + 10, 0);
      return { i, label: b.label, head, kids, h };
    });
    const sides = [groups.filter((g) => g.i % 2 === 0), groups.filter((g) => g.i % 2 === 1)];
    const sideH = sides.map((gs) => gs.reduce((n, g) => n + g.h, 0) + Math.max(0, gs.length - 1) * 22);
    const cl = wrap(d.center, midW - 20 - iw(d.center), 16);
    const ch = cl.length * 21 + 24;
    const total = Math.max(...sideH, ch);
    const centre: Box = { x: PAD + cw + gap, y: y + (total - ch) / 2, w: midW, h: ch, lines: cl, kind: 'accent', fs: 16 };
    sides.forEach((gs, side) => {
      let gy = y + (total - sideH[side]) / 2;
      const x = side === 0 ? PAD : W - PAD - cw;
      for (const g of gs) {
        const hue = semanticTone(g.label, g.i + 1);
        const head: Box = { x, y: gy, w: cw, h: boxH(g.head), lines: g.head, kind: 'accent', tone: hue };
        boxes.push(head);
        // curved link from the centre to the branch
        const sx = side === 0 ? centre.x - 2 : centre.x + centre.w + 2, sy = centre.y + centre.h / 2;
        const ex = side === 0 ? head.x + head.w + 2 : head.x - 2, ey = head.y + head.h / 2;
        const pts: [number, number][] = [];
        for (let k = 0; k <= 16; k++) {
          const t = k / 16, mt = 1 - t, mx = (sx + ex) / 2;
          // cubic Bézier with horizontal ends
          pts.push([mt ** 3 * sx + 3 * mt * mt * t * mx + 3 * mt * t * t * mx + t ** 3 * ex, mt ** 3 * sy + 3 * mt * mt * t * sy + 3 * mt * t * t * ey + t ** 3 * ey]);
        }
        lines.push({ pts, tone: hue });
        let ky = head.y + head.h + 8;
        for (const k of g.kids) {
          const kb: Box = { x: x + 20, y: ky, w: cw - 20, h: k.length * 17 + 10, lines: k, kind: 'soft', align: 'start', fs: 13, tone: hue };
          boxes.push(kb);
          lines.push({ pts: [[x + 9, ky - 8], [x + 9, kb.y + kb.h / 2], [kb.x - 2, kb.y + kb.h / 2]], tone: hue });
          ky += kb.h + 8;
        }
        gy += g.h + 22;
      }
    });
    boxes.push(centre);
    y += total;
  } else if (d.type === 'decision') {
    // leaves left → right: the yes side, then the no side
    type N = { text: string; depth: number; kids: { n: N; yes: boolean }[]; leaf0: number; leaves: number; no?: boolean };
    let leaf = 0;
    const build = (text: string, depth: number, yes?: DecisionBranch, no?: DecisionBranch): N => {
      const nd: N = { text, depth, kids: [], leaf0: leaf, leaves: 0 };
      if (yes === undefined || no === undefined) {
        leaf++;
        nd.leaves = 1;
        return nd;
      }
      for (const [b, isYes] of [[yes, true], [no, false]] as const) {
        const child = typeof b === 'string' ? build(b, depth + 1) : build(b.question, depth + 1, b.yes, b.no);
        nd.kids.push({ n: child, yes: isYes });
      }
      nd.leaves = leaf - nd.leaf0;
      return nd;
    };
    const root = build(d.question, 0, d.yes, d.no);
    // Semantic coloring: every "Ja" branch stays teal (tone 1), every "Nein" branch stays berry (tone 2)
    const mark = (nd: N, no: boolean) => ((nd.no = no), nd.kids.forEach((k) => mark(k.n, !k.yes)));
    mark(root, false);
    const cols = root.leaves, gap = 14;
    const cw = (inner - (cols - 1) * gap) / cols;
    const all: N[] = [];
    const walk = (nd: N) => (all.push(nd), nd.kids.forEach((k) => walk(k.n)));
    walk(root);
    const widthOf = (nd: N) => (nd.depth === 0 ? Math.min(300, inner) : Math.min(260, nd.leaves * cw + (nd.leaves - 1) * gap));
    const isQ = (nd: N) => nd.kids.length > 0;
    NF = nodeFont(all.filter(isQ).map((nd) => ({ text: nd.text, w: widthOf(nd) - 16 - iw(nd.text) })));
    const label = (nd: N) => wrap(nd.text, widthOf(nd) - 16 - iw(nd.text), isQ(nd) ? NF : 13, 3);
    const depthH = [0, 1, 2].map((dp) => Math.max(0, ...all.filter((nd) => nd.depth === dp).map((nd) => (isQ(nd) ? boxH(label(nd)) : label(nd).length * 17 + 16))));
    const rowGap = 66;
    const rowY = [y, y + depthH[0] + rowGap, y + depthH[0] + depthH[1] + 2 * rowGap];
    const place = new Map<N, Box>();
    const stepOfNode = new Map<N, number>();
    for (const [idx, nd] of all.entries()) {
      const span = nd.leaves * cw + (nd.leaves - 1) * gap;
      const cx = PAD + nd.leaf0 * (cw + gap) + span / 2;
      const w = widthOf(nd);
      const ls = label(nd);
      const h = isQ(nd) ? boxH(ls) : ls.length * 17 + 16;
      const b: Box = { x: cx - w / 2, y: rowY[nd.depth], w, h, lines: ls, kind: nd.depth === 0 ? 'accent' : isQ(nd) ? 'node' : 'soft', ...(isQ(nd) ? {} : { fs: 13 }), ...(nd.no ? { tone: 2 } : {}) };
      place.set(nd, b);
      stepOfNode.set(nd, idx);
      boxes.push(b);
      y = Math.max(y, b.y + b.h);
    }
    for (const nd of all) {
      const p = place.get(nd)!;
      for (const { n: c, yes } of nd.kids) {
        const b = place.get(c)!;
        const cStep = stepOfNode.get(c);
        const px = p.x + p.w / 2, cx = b.x + b.w / 2, midY = p.y + p.h + 16;
        lines.push({ pts: [[px, p.y + p.h + 2], [px, midY], [cx, midY], [cx, b.y - 3]], arrow: true, ...(c.no ? { tone: 2 } : {}), ...(cStep !== undefined ? { step: cStep } : {}) });
        boxes.push({ ...tag(yes ? 'Ja' : 'Nein', cx, midY + 18, 60), ...(c.no ? { tone: 2 } : {}), ...(cStep !== undefined ? { step: cStep } : {}) });
      }
    }
  } else if (d.type === 'forces') {
    const cx = W / 2;
    const artW = 152, artH = 98;
    const st = stateIndex !== undefined ? d.states?.[stateIndex] : undefined;
    const tilt = st?.tilt ?? 0;
    const dy = tilt ? Math.max(-7, Math.min(7, Math.round(tilt * 0.75))) : 0;
    const hasTop = d.vectors.some((v) => v.dir === 'up' || v.dir === 'up-left' || v.dir === 'up-right');
    const hasBot = d.vectors.some((v) => v.dir === 'down' || v.dir === 'down-left' || v.dir === 'down-right');
    const cy = y + (hasTop ? 156 : 74);
    art.push({ icon: d.icon, subject: d.subject, x: cx - artW / 2, y: cy - artH / 2 + dy, w: artW, h: artH, tilt, tone: 1 });
    // Show subtle subject caption only when no downward vector claims the space right beneath the object
    if (!d.vectors.some((v) => v.dir === 'down')) {
      const sl = wrap(d.subject, 170, 13);
      boxes.push({ x: cx - 85, y: cy + artH / 2 + 6, w: 170, h: sl.length * 17, lines: sl, kind: 'label', fs: 13 });
    }
    const dirTone: Record<ForceDir, number> = { up: 1, down: 2, right: 3, left: 4, 'up-right': 3, 'up-left': 4, 'down-right': 5, 'down-left': 2 };
    const lenOf = (sz?: 's' | 'm' | 'l') => (sz === 's' ? 42 : sz === 'l' ? 74 : 58);
    let maxY = cy + artH / 2 + (hasBot ? 148 : 34);
    for (const v of d.vectors) {
      const tone = dirTone[v.dir];
      const len = lenOf(st?.sizes?.[v.dir] ?? v.size);
      const isLR = v.dir === 'left' || v.dir === 'right';
      const maxBW = isLR ? 132 : 164;
      const linesV = wrap(v.label, maxBW - 18, 14);
      const bw = Math.min(maxBW, Math.max(96, Math.max(...linesV.map((l) => l.length)) * charW(14) + 26));
      const bh = linesV.length * 18 + 14;
      let sx = cx, sy = cy, ex = cx, ey = cy, bx = cx - bw / 2, by = cy - bh / 2;
      if (v.dir === 'up') {
        sy = cy - artH / 2 - 4;
        ey = sy - len;
        bx = cx - bw / 2;
        by = Math.max(y, ey - bh - 10);
      } else if (v.dir === 'down') {
        sy = cy + artH / 2 + 4;
        ey = sy + len;
        bx = cx - bw / 2;
        by = ey + 10;
      } else if (v.dir === 'right') {
        sx = cx + artW / 2 + 4;
        ex = sx + len;
        bx = Math.min(W - PAD - bw, ex + 10);
        by = cy - bh / 2;
      } else if (v.dir === 'left') {
        sx = cx - artW / 2 - 4;
        ex = sx - len;
        bx = Math.max(PAD, ex - 10 - bw);
        by = cy - bh / 2;
      } else {
        const dx = v.dir.endsWith('right') ? 1 : -1;
        const vy = v.dir.startsWith('up') ? -1 : 1;
        const dLen = Math.round(len * 0.82);
        sx = cx + dx * 60;
        sy = cy + vy * 38;
        ex = sx + dx * dLen;
        ey = sy + vy * dLen;
        bx = dx > 0 ? Math.min(W - PAD - bw, ex + 8) : Math.max(PAD, ex - 8 - bw);
        by = vy < 0 ? Math.max(y, ey - bh - 4) : ey + 4;
      }
      lines.push({ pts: [[sx, sy], [ex, ey]], arrow: true, tone, width: 4 });
      boxes.push({ x: bx, y: by, w: bw, h: bh, lines: linesV, kind: 'node', fs: 14, tone });
      let bottom = by + bh;
      if (v.note) {
        const nl = wrap(v.note, Math.max(bw, 130), 12);
        const nw = Math.max(bw, 130);
        const nx = Math.max(PAD, Math.min(W - PAD - nw, bx + bw / 2 - nw / 2));
        const ny = by + bh + 4;
        boxes.push({ x: nx, y: ny, w: nw, h: nl.length * 15, lines: nl, kind: 'label', fs: 12 });
        bottom = ny + nl.length * 15;
      }
      maxY = Math.max(maxY, bottom);
    }
    y = maxY + 4;
  } else if (d.type === 'scene') {
    const n = d.actors.length;
    const cardW = n === 2 ? 164 : n === 3 ? 148 : 172;
    const artW = n === 3 ? 82 : 94;
    const artH = n === 3 ? 54 : 62;
    const placed = new Map<string, { x: number; y: number; w: number; h: number; cx: number; cy: number }>();
    const hasSub = d.actors.some((a) => !!a.sub);
    const cardH = artH + (hasSub ? 66 : 48);
    // Reserve space above row 1 if two actors exchange opposing arrows (top curve)
    const hasPairOpp = d.arrows.some((a) => d.arrows.some((b) => b.from === a.to && b.to === a.from));
    const topY = y + (n <= 3 && hasPairOpp ? 24 : 8);
    const coords: [number, number][] =
      n === 2
        ? [[24, topY], [W - 24 - cardW, topY]]
        : n === 3
          ? [[16, topY], [Math.round((W - cardW) / 2), topY], [W - 16 - cardW, topY]]
          : [[24, topY], [W - 24 - cardW, topY], [24, topY + cardH + 68], [W - 24 - cardW, topY + cardH + 68]];
    let maxY = topY + cardH;
    d.actors.forEach((a, idx) => {
      const [x0, y0] = coords[idx];
      const tone = semanticTone(`${a.label} ${a.sub ?? ''}`, idx);
      // Soft Studyflix stage card behind motif + label
      boxes.push({ x: x0, y: y0, w: cardW, h: cardH, lines: [], kind: 'soft', tone });
      art.push({ icon: a.icon, subject: a.label, x: x0 + (cardW - artW) / 2, y: y0 + 8, w: artW, h: artH, tone });
      const ll = wrap(a.label, cardW - 16, 14);
      const lh = ll.length * 18 + 8;
      boxes.push({ x: x0 + 6, y: y0 + artH + 10, w: cardW - 12, h: lh, lines: ll, kind: 'node', fs: 14, tone });
      if (a.sub) {
        const sl = wrap(a.sub, cardW - 14, 12);
        boxes.push({ x: x0 + 7, y: y0 + artH + 12 + lh, w: cardW - 14, h: sl.length * 15, lines: sl, kind: 'label', fs: 12 });
      }
      placed.set(a.id, { x: x0, y: y0, w: cardW, h: cardH, cx: x0 + cardW / 2, cy: y0 + cardH / 2 });
      maxY = Math.max(maxY, y0 + cardH);
    });
    const usedPair = new Set<string>();
    d.arrows.forEach((ar, idx) => {
      const A = placed.get(ar.from), B = placed.get(ar.to);
      if (!A || !B) return;
      const opp = d.arrows.some((o) => o.from === ar.to && o.to === ar.from);
      const pairKey = [ar.from, ar.to].sort().join('|');
      const secondOfPair = opp && usedPair.has(pairKey);
      usedPair.add(pairKey);
      const tone = semanticTone(ar.label, idx);
      const dx = B.cx - A.cx, dy = B.cy - A.cy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist, ny = dx / dist;
      const longJump = n === 3 && Math.abs(dx) > 300;
      const bow = longJump ? 68 : opp ? (secondOfPair ? 34 : -34) : 0;
      const sPt: [number, number] = Math.abs(dx) >= Math.abs(dy)
        ? [A.cx + Math.sign(dx) * (A.w / 2 + 4), A.cy + (opp ? (secondOfPair ? 14 : -14) : longJump ? A.h / 2 + 4 : 0)]
        : [A.cx + (opp ? (secondOfPair ? 16 : -16) : 0), A.cy + Math.sign(dy) * (A.h / 2 + 4)];
      const ePt: [number, number] = Math.abs(dx) >= Math.abs(dy)
        ? [B.cx - Math.sign(dx) * (B.w / 2 + 6), B.cy + (opp ? (secondOfPair ? 14 : -14) : longJump ? B.h / 2 + 4 : 0)]
        : [B.cx + (opp ? (secondOfPair ? 16 : -16) : 0), B.cy - Math.sign(dy) * (B.h / 2 + 6)];
      const mx = (sPt[0] + ePt[0]) / 2 + (longJump ? 0 : nx * bow);
      const my = (sPt[1] + ePt[1]) / 2 + (longJump ? bow : ny * bow);
      if (bow) lines.push({ pts: [sPt, ePt], quad: [mx, my], arrow: true, both: ar.both, dashed: ar.dashed, tone, width: 3 });
      else lines.push({ pts: [sPt, ePt], arrow: true, both: ar.both, dashed: ar.dashed, tone, width: 3 });
      if (ar.label) {
        // Point on quadratic Bezier at t=0.5 is 0.25*P0 + 0.5*Q + 0.25*P1
        const tx = bow ? 0.25 * sPt[0] + 0.5 * mx + 0.25 * ePt[0] : (sPt[0] + ePt[0]) / 2;
        const ty = (bow ? 0.25 * sPt[1] + 0.5 * my + 0.25 * ePt[1] : (sPt[1] + ePt[1]) / 2) + (longJump ? 14 : opp ? (secondOfPair ? 14 : -14) : -14);
        const tb = tag(ar.label, tx, ty, n === 2 ? 190 : 124);
        boxes.push({ ...tb, tone });
        maxY = Math.max(maxY, tb.y + tb.h);
      }
      if (longJump) maxY = Math.max(maxY, my);
    });
    y = maxY + 6;
  } else if (d.type === 'callout') {
    const lefts = d.parts.filter((p) => p.side === 'left');
    const rights = d.parts.filter((p) => p.side === 'right');
    // Balance automatically if all parts ended up on one side
    if (!lefts.length || !rights.length) {
      const allP = [...d.parts];
      lefts.length = 0;
      rights.length = 0;
      allP.forEach((p, idx) => (idx % 2 === 0 ? lefts : rights).push(p));
    }
    const bw = 166;
    const rows = Math.max(lefts.length, rights.length, 2);
    const stepH = 66;
    const blockH = Math.max(138, rows * stepH);
    const artW = 164, artH = 112;
    const cx = W / 2, cy = y + blockH / 2;
    const artX = cx - artW / 2, artY = cy - artH / 2 - 6;
    art.push({ icon: d.icon, subject: d.subject, x: artX, y: artY, w: artW, h: artH, tone: 1 });
    const sl = wrap(d.subject, 170, 13);
    boxes.push({ x: cx - 85, y: cy + artH / 2 - 2, w: 170, h: sl.length * 17, lines: sl, kind: 'bold', fs: 13 });
    let maxY = cy + artH / 2 + sl.length * 17 + 8;
    const placeCol = (col: CalloutPart[], isLeft: boolean, toneStart: number) => {
      const colStep = blockH / Math.max(1, col.length);
      col.forEach((part, idx) => {
        const exact = calloutAnchorForPart(
          d.icon,
          d.subject,
          `${part.label} ${part.note ?? ''}`,
          isLeft,
          artX,
          artY,
          artW,
          artH,
        );
        const tone = exact?.tone ?? semanticTone(`${part.label} ${part.note ?? ''}`, toneStart + idx);
        const py = y + idx * colStep + colStep / 2;
        const pl = wrap(part.label, bw - 18, 14);
        const bh = pl.length * 18 + 14;
        const bx = isLeft ? PAD : W - PAD - bw;
        const by = Math.max(y, py - bh / 2);
        boxes.push({ x: bx, y: by, w: bw, h: bh, lines: pl, kind: 'node', fs: 14, tone });
        let bottom = by + bh;
        if (part.note) {
          const nl = wrap(part.note, bw, 12);
          boxes.push({ x: bx, y: by + bh + 3, w: bw, h: nl.length * 15, lines: nl, kind: 'label', fs: 12 });
          bottom = by + bh + 3 + nl.length * 15;
        }
        maxY = Math.max(maxY, bottom);
        const midY = by + bh / 2;
        const anchorY =
          exact?.y ??
          (cy - artH * 0.28 + (col.length > 1 ? (idx / (col.length - 1)) * (artH * 0.56) : artH * 0.28));
        const anchorX = exact?.x ?? (isLeft ? cx - artW * 0.27 : cx + artW * 0.27);
        const elbowX = isLeft ? bx + bw + 18 : bx - 18;
        const boxEdgeX = isLeft ? bx + bw + 2 : bx - 2;
        lines.push({ pts: [[anchorX, anchorY], [elbowX, midY], [boxEdgeX, midY]], tone, width: 2.2, dotStart: true });
      });
    };
    placeCol(lefts, true, 0);
    placeCol(rights, false, lefts.length);
    y = maxY + 4;
  } else if (d.type === 'layers' || d.type === 'segments') {
    const segDiag = d.type === 'segments' ? d : upgradeSizedLayers(d);
    if (segDiag) {
      const st = segDiag.states?.length ? segDiag.states[Math.max(0, Math.min(stateIndex ?? 0, segDiag.states.length - 1))] : undefined;
      const n = segDiag.segments.length;
      const total = segDiag.total ?? segDiag.segments.reduce((s, sg) => s + sg.size, 0);
      const sum = Math.max(0.0001, segDiag.segments.reduce((s, sg) => s + sg.size, 0));
      const gapX = 4;
      const availW = inner - gapX * (n - 1);
      const minW = Math.min(66, Math.floor(availW / (n * 2.2)));
      const flexW = Math.max(0, availW - minW * n);
      const widths = segDiag.segments.map((sg) => minW + (sg.size / sum) * flexW);
      const hasRange = segDiag.segments.some((sg) => !!sg.range);
      const barY = y + (hasRange ? 22 : 6);
      const barH = 62;
      const activeSamples = segDiag.segments.map((sg, idx) => st?.samples?.[idx] ?? sg.sample);
      const hasSample = activeSamples.some(Boolean);
      const sampleY = hasSample ? barY + barH + 10 : undefined;
      let ly = (sampleY !== undefined ? sampleY + 30 : barY + barH) + 14;
      const legendNoteW = inner - 260;
      let curX = PAD;
      const items = segDiag.segments.map((sg, idx) => {
        const sw = widths[idx];
        const sx = curX;
        curX += sw + gapX;
        const pct = Math.round((sg.size / sum) * 1000) / 10;
        const noteLines = sg.note ? wrap(sg.note, Math.max(120, legendNoteW), 12.5) : [];
        const lh = Math.max(38, noteLines.length * 16 + 14);
        const itemY = ly;
        ly += lh + 7;
        return {
          id: sg.id,
          label: sg.label,
          size: sg.size,
          pct,
          range: sg.range,
          note: sg.note,
          sample: activeSamples[idx],
          sx,
          sw,
          ly: itemY,
          lh,
          noteLines,
          tone: semanticTone(`${sg.label} ${sg.note ?? ''}`, idx),
        };
      });
      segmentsSlot = {
        x: PAD,
        y,
        barY,
        barH,
        ...(sampleY !== undefined ? { sampleY } : {}),
        unit: segDiag.unit,
        total,
        highlight: st?.highlight ?? segDiag.highlight,
        items,
      };
      y = ly - 4;
    } else if (d.type === 'layers') {
      const hasNotes = d.layers.some((l) => !!l.note);
      const iconW = 62;
      const labelW = hasNotes ? 210 : inner - iconW - 24;
      const noteW = inner - iconW - labelW - 32;
      const gapY = 10;
      d.layers.forEach((layer, idx) => {
        const tone = semanticTone(`${layer.label} ${layer.note ?? ''}`, idx);
        const labelLines = wrap(layer.label, labelW - 18, 14);
        const noteLines = layer.note ? wrap(layer.note, noteW - 10, 13) : [];
        const h = Math.max(56, labelLines.length * 18 + 16, noteLines.length * 17 + 16);
        const partId = `layer-${idx}`;
        // Soft full-width layer ribbon
        boxes.push({ x: PAD, y, w: inner, h, lines: [], kind: 'soft', tone, partId });
        // Studyflix illustration icon or numbered badge
        const iconName = layer.icon || matchIllustration(layer.label) || matchIllustration(layer.note) || 'stufen';
        art.push({
          icon: iconName,
          subject: layer.label,
          x: PAD + 8,
          y: y + (h - 42) / 2,
          w: 50,
          h: 42,
          tone,
        });
        // Label node box (quiz-eligible!)
        const lh = labelLines.length * 18 + 14;
        const ly = y + (h - lh) / 2;
        boxes.push({
          x: PAD + iconW + 6,
          y: ly,
          w: labelW,
          h: lh,
          lines: labelLines,
          kind: 'node',
          tone,
          partId,
        });
        // Optional explanation note
        if (noteLines.length) {
          const nh = noteLines.length * 17 + 4;
          boxes.push({
            x: PAD + iconW + labelW + 18,
            y: y + (h - nh) / 2,
            w: noteW,
            h: nh,
            lines: noteLines,
            kind: 'label',
            align: 'start',
            tone,
            partId,
          });
        }
        if (idx < d.layers.length - 1) {
          lines.push({
            pts: [
              [PAD + 33, y + h],
              [PAD + 33, y + h + gapY],
            ],
            tone,
          });
        }
        y += h + gapY;
      });
      y -= gapY;
    }
  } else if (d.type === 'memory') {
    const st = d.states?.length ? d.states[Math.max(0, Math.min(stateIndex ?? 0, d.states.length - 1))] : undefined;
    const n = d.cells.length;
    const gapX = 6;
    const cellW = Math.min(118, (inner - gapX * (n - 1)) / n);
    const totalW = n * cellW + gapX * (n - 1);
    const startX = PAD + (inner - totalW) / 2;
    const rawPointers = (d.pointers ?? []).map((pt, idx) => ({
      label: pt.label,
      to: idx === 0 && st?.pointerTo !== undefined ? st.pointerTo : pt.to,
    }));
    const hasPointers = rawPointers.length > 0;
    const hasLabels = d.cells.some((c) => !!c.label);
    const cellsY = y + (hasPointers ? 54 : 24);
    const cellH = 56;
    const cells = d.cells.map((c, idx) => {
      const cx = startX + idx * (cellW + gapX);
      const val = st?.values?.[idx] ?? c.value;
      const pointed = rawPointers.some((pt) => pt.to === idx);
      const active = pointed || Boolean(c.highlight) || (st?.highlight ? c.id === st.highlight : false);
      return {
        id: c.id,
        index: c.index ?? String(idx),
        label: c.label,
        value: val,
        note: c.note,
        cx,
        cw: cellW,
        tone: active ? 1 : hueOf(idx),
        active,
      };
    });
    const pointers = rawPointers.map((pt, idx) => {
      const target = cells[Math.max(0, Math.min(pt.to, cells.length - 1))];
      return {
        label: pt.label,
        to: pt.to,
        px: target.cx + target.cw / 2,
        tone: hueOf(idx + 1),
      };
    });
    memorySlot = {
      x: startX,
      y,
      cellsY,
      cellH,
      highlight: st?.highlight ?? d.highlight,
      cells,
      pointers,
    };
    y = cellsY + cellH + (hasLabels ? 28 : 10);
  } else if (d.type === 'preset') {
    const pr = resolveVisualPreset(d.preset);
    if (pr) {
      const scaledH = Math.round(((W - 2 * PAD) * pr.height) / pr.width);
      presetSlot = { preset: pr, y, ...(d.highlight ? { highlight: d.highlight } : {}), ...(d.notes ? { notes: d.notes } : {}) };
      y += scaledH;
    }
  } else if (d.type === 'orbit') {
    const n = d.rings.length;
    const rx0 = 318, rw = W - PAD - rx0;
    const rowItems = [{ label: d.center, note: undefined as string | undefined, isCenter: true, tone: semanticTone(d.center, 0) }, ...d.rings.map((rg, idx) => ({ label: rg.label, note: rg.note, isCenter: false, tone: semanticTone(`${rg.label} ${rg.note ?? ''}`, idx + 1) }))];
    let ry = y;
    const rowMidY: number[] = [];
    for (const it of rowItems) {
      const ll = wrap(it.label, rw - 18, 13.5);
      const lh = ll.length * 18 + 12;
      const isHl = it.isCenter ? !d.highlight || d.highlight === it.label : d.highlight === it.label;
      boxes.push({ x: rx0, y: ry, w: rw, h: lh, lines: ll, kind: isHl ? 'accent' : 'node', fs: 13.5, tone: it.tone });
      rowMidY.push(ry + lh / 2);
      ry += lh + 4;
      if (it.note) {
        const nl = wrap(it.note, rw - 8, 12);
        const nh = nl.length * 15;
        boxes.push({ x: rx0 + 4, y: ry, w: rw - 8, h: nh, lines: nl, kind: 'label', align: 'start', fs: 12 });
        ry += nh + 4;
      }
      ry += 6;
    }
    const blockH = Math.max(236, ry - y - 6);
    const cx = 152, cy = y + blockH / 2;
    const coreR = 24;
    const maxR = Math.min(116, blockH / 2 - 10);
    const ringSpecs = d.rings.map((rg, idx) => {
      const r = n === 1 ? Math.min(82, maxR) : coreR + 22 + ((maxR - coreR - 22) * idx) / (n - 1);
      return {
        r,
        count: rg.count ?? Math.min(4, idx + 1),
        tone: semanticTone(`${rg.label} ${rg.note ?? ''}`, idx + 1),
        dur: 6.5 + idx * 3.8,
        active: d.highlight === rg.label,
      };
    });
    orbitSlot = { cx, cy, coreR, rings: ringSpecs };
    // Clean non-crossing leader lines from center & each orbit ring right edge to its label box
    lines.push({ pts: [[cx + coreR + 2, cy], [rx0 - 24, rowMidY[0]], [rx0 - 4, rowMidY[0]]], tone: 1, width: 1.8, dotStart: true });
    ringSpecs.forEach((rg, idx) => {
      const ang = -0.55 + (n > 1 ? (1.1 * idx) / (n - 1) : 0);
      const ax = cx + rg.r * Math.cos(ang), ay = cy + rg.r * Math.sin(ang);
      const ty = rowMidY[idx + 1];
      lines.push({ pts: [[ax, ay], [rx0 - 20, ty], [rx0 - 4, ty]], tone: rg.tone, width: 1.8, dotStart: true });
    });
    y += blockH;
  } else if (d.type === 'wave') {
    const plotH = 176;
    const x0 = PAD + 30, y1 = y + 24, y0 = y1 + plotH, x1 = W - PAD - 12;
    if (d.y) boxes.push({ x: x0 + 4, y, w: 320, h: 20, lines: [d.y], kind: 'bold', align: 'start', fs: 13 });
    if (d.x) boxes.push({ x: x1 - 300, y: y0 + 6, w: 300, h: 20, lines: [d.x], kind: 'bold', align: 'end', fs: 13 });
    waveSlot = {
      x0, x1, y0, y1,
      waves: d.waves.map((w, idx) => ({ freq: w.freq ?? (idx === 0 ? 1.5 : 3), amp: w.amp ?? (idx === 0 ? 0.82 : 0.55), tone: semanticTone(w.label, idx) })),
      showLength: d.showLength,
      showAmp: d.showAmp,
    };
    y = y0 + 30;
    const gap = 12;
    const nw = d.waves.length;
    const maxLw = Math.floor((inner - (nw - 1) * gap) / nw);
    const lws = d.waves.map((w) => Math.min(maxLw, Math.max(76, w.label.length * charW(13) + 26)));
    const wls = d.waves.map((w, idx) => wrap(w.label, lws[idx] - 14, 13, 2));
    const wh = Math.max(26, ...wls.map((l) => l.length * 17 + 8));
    const totalW = lws.reduce((a, b) => a + b, 0) + (nw - 1) * gap;
    let lx = PAD + (inner - totalW) / 2;
    d.waves.forEach((w, idx) => {
      boxes.push({ x: lx, y, w: lws[idx], h: wh, lines: wls[idx], kind: 'node', fs: 13, tone: semanticTone(w.label, idx) });
      lx += lws[idx] + gap;
    });
    y += wh;
  } else if (d.type === 'balance') {
    const st = stateIndex !== undefined ? d.states?.[stateIndex] : undefined;
    const lw = d.left.weight ?? 5, rw = d.right.weight ?? 5;
    const tilt = st ? st.tilt : Math.max(-12, Math.min(12, Math.round((rw - lw) * 2.8)));
    balanceSlot = { cx: W / 2, y, tilt, leftLabel: d.left.label, rightLabel: d.right.label, fulcrum: d.fulcrum };
    y += 158;
    const gap = 18;
    const cw = (inner - gap) / 2;
    const sides = [d.left, d.right];
    const headLines = sides.map((s) => wrap(s.label, cw - 18, 14));
    const headH = Math.max(...headLines.map((l) => l.length * 18 + 14));
    const itemLines = sides.map((s) => (s.items ?? []).flatMap((it) => wrap('• ' + it, cw - 20, 13.5, 3)));
    const hasItems = itemLines.some((l) => l.length > 0);
    const bodyH = hasItems ? Math.max(...itemLines.map((l) => Math.max(36, l.length * 18 + 16))) : 0;
    sides.forEach((s, idx) => {
      const x = PAD + idx * (cw + gap);
      const tone = semanticTone(s.label, idx);
      boxes.push({ x, y, w: cw, h: headH, lines: headLines[idx], kind: 'accent', fs: 14, tone });
      if (hasItems && itemLines[idx].length) {
        boxes.push({ x, y: y + headH + 6, w: cw, h: bodyH, lines: itemLines[idx], kind: 'soft', align: 'start', fs: 13.5, tone });
      }
    });
    y += headH + (hasItems ? 6 + bodyH : 0);
  } else if (d.type === 'zoom') {
    const n = d.levels.length;
    const gap = n >= 5 ? 12 : 18;
    const cw = (inner - (n - 1) * gap) / n;
    const hasScale = d.levels.some((l) => !!l.scale);
    const hasNote = d.levels.some((l) => !!l.note);
    const artH = n >= 4 ? 54 : 66;
    const artW = Math.min(cw - 14, n >= 4 ? 76 : 96);
    const labels = d.levels.map((l) => wrap(l.label, cw - 14, n >= 5 ? 12.5 : 13.5));
    const notes = d.levels.map((l) => (l.note ? wrap(l.note, cw - 12, 11.5) : []));
    const labH = Math.max(...labels.map((l) => l.length * 17 + 12));
    const noteH = hasNote ? Math.max(0, ...notes.map((l) => l.length * 15)) : 0;
    const topOff = hasScale ? 26 : 6;
    const cardH = topOff + artH + 10 + labH + (hasNote ? noteH + 8 : 6);
    d.levels.forEach((lv, idx) => {
      const x = PAD + idx * (cw + gap);
      const tone = semanticTone(`${lv.label} ${lv.note ?? ''}`, idx);
      boxes.push({ x, y, w: cw, h: cardH, lines: [], kind: 'soft', tone });
      if (lv.scale) {
        boxes.push({ x: x + 6, y: y + 4, w: cw - 12, h: 20, lines: [lv.scale], kind: 'tag', fs: 11, tone });
      }
      const m = lv.icon || matchIllustration(lv.label) || matchIllustration(lv.note);
      if (m) art.push({ icon: m, subject: lv.label, x: x + (cw - artW) / 2, y: y + topOff, w: artW, h: artH, tone });
      else art.push({ badge: `${idx + 1}×`, x: x + cw / 2 - 18, y: y + topOff + (artH - 36) / 2, w: 36, h: 36, tone });
      const ly = y + topOff + artH + 8;
      boxes.push({ x: x + 5, y: ly, w: cw - 10, h: labH, lines: labels[idx], kind: idx === n - 1 ? 'accent' : 'node', fs: n >= 5 ? 12.5 : 13.5, tone });
      if (notes[idx].length) {
        boxes.push({ x: x + 5, y: ly + labH + 4, w: cw - 10, h: notes[idx].length * 15, lines: notes[idx], kind: 'label', fs: 11.5 });
      }
      if (idx < n - 1) {
        const ax = x + cw + 2, bx = x + cw + gap - 2, midY = y + topOff + artH / 2;
        lines.push({ pts: [[ax, midY], [bx, midY]], arrow: true, tone, width: 2.2 });
      }
    });
    y += cardH;
  } else if (d.type === 'workspace') {
    const winX = PAD;
    const winY = y;
    const winW = inner;
    const titleBarH = 30;
    const padIn = 10;
    const gap = 8;
    const hasTop = d.regions.some((r) => r.area === 'topbar');
    const hasLeft = d.regions.some((r) => r.area === 'left');
    const hasRight = d.regions.some((r) => r.area === 'right');
    const hasBottom = d.regions.some((r) => r.area === 'bottom');
    const hasStatus = d.regions.some((r) => r.area === 'status');
    const topH = hasTop ? 36 : 0;
    const statusH = hasStatus ? 26 : 0;
    const bodyTotalH = 264;
    const winH = titleBarH + padIn * 2 + topH + (hasTop ? gap : 0) + bodyTotalH + (hasStatus ? gap + statusH : 0);
    const contentX = winX + padIn;
    const contentW = winW - padIn * 2;
    let curY = winY + titleBarH + padIn;
    const topY = curY;
    if (hasTop) curY += topH + gap;
    const bodyY = curY;
    const bottomH = hasBottom ? 78 : 0;
    const middleH = bodyTotalH - (hasBottom ? bottomH + gap : 0);
    const leftW = hasLeft ? Math.round(contentW * (hasRight ? 0.23 : 0.27)) : 0;
    const rightW = hasRight ? Math.round(contentW * (hasLeft ? 0.24 : 0.28)) : 0;
    const mainX = contentX + (hasLeft ? leftW + gap : 0);
    const mainW = Math.max(120, contentW - (hasLeft ? leftW + gap : 0) - (hasRight ? rightW + gap : 0));
    const bottomY = bodyY + middleH + gap;
    const statusY = winY + winH - padIn - statusH;

    const areaRect: Record<WorkspaceArea, { x: number; y: number; w: number; h: number }> = {
      topbar: { x: contentX, y: topY, w: contentW, h: topH },
      left: { x: contentX, y: bodyY, w: leftW || mainW, h: hasRight ? middleH : bodyTotalH },
      main: { x: mainX, y: bodyY, w: mainW, h: middleH },
      right: { x: contentX + contentW - rightW, y: bodyY, w: rightW || mainW, h: middleH },
      bottom: {
        x: hasLeft && !hasRight ? contentX + leftW + gap : contentX,
        y: bottomY,
        w: hasLeft && !hasRight ? contentW - leftW - gap : contentW,
        h: bottomH,
      },
      status: { x: contentX, y: statusY, w: contentW, h: statusH },
    };

    const byArea = new Map<WorkspaceArea, WorkspaceRegion[]>();
    d.regions.forEach((rg) => {
      const listA = byArea.get(rg.area) ?? [];
      listA.push(rg);
      byArea.set(rg.area, listA);
    });

    const laid: (WorkspaceRegion & { rx: number; ry: number; rw: number; rh: number; tone: number })[] = [];
    d.regions.forEach((rg, idx) => {
      const box = areaRect[rg.area];
      const siblings = byArea.get(rg.area) ?? [rg];
      const posIdx = siblings.indexOf(rg);
      const count = siblings.length;
      let rx = box.x;
      let ry = box.y;
      let rw = box.w;
      let rh = box.h;
      if (count > 1) {
        if (rg.area === 'topbar' || rg.area === 'bottom' || rg.area === 'status' || (rg.area === 'main' && rw > 220)) {
          const eachW = (rw - (count - 1) * gap) / count;
          rx = rx + posIdx * (eachW + gap);
          rw = eachW;
        } else {
          const eachH = (rh - (count - 1) * gap) / count;
          ry = ry + posIdx * (eachH + gap);
          rh = eachH;
        }
      }
      laid.push({ ...rg, rx, ry, rw, rh, tone: hueOf(idx) });
    });

    workspaceSlot = {
      x: winX,
      y: winY,
      w: winW,
      h: winH,
      app: d.app || d.title || 'Arbeitsbereich',
      ...(d.highlight ? { highlight: d.highlight } : {}),
      regions: laid,
    };
    y += winH + 4;
  } else if (d.type === 'illustration') {
    const scaledH = Math.round(((W - 2 * PAD) * d.height) / d.width);
    rawSvg = { svg: d.svg, width: d.width, height: d.height, y, ...(d.highlight ? { highlight: d.highlight } : {}) };
    y += scaledH;
  }
  // symbols: on the boxes whose label has one (the text was wrapped narrower for it above)
  if (ICON_OF.size)
    for (const b of boxes) {
      if (!b.lines.length || !ICON_KINDS.has(b.kind)) continue;
      const ic = ICON_OF.get(nk(b.lines.join(' ')));
      if (ic) b.icon = ic;
    }
  return {
    width: W, height: Math.ceil(y + PAD), boxes, lines, areas,
    ...(art.length ? { art } : {}),
    ...(rawSvg ? { rawSvg } : {}),
    ...(presetSlot ? { presetSlot } : {}),
    ...(orbitSlot ? { orbitSlot } : {}),
    ...(waveSlot ? { waveSlot } : {}),
    ...(balanceSlot ? { balanceSlot } : {}),
    ...(numberlineSlot ? { numberlineSlot } : {}),
    ...(timelineSlot ? { timelineSlot } : {}),
    ...(barsSlot ? { barsSlot } : {}),
    ...(pieSlot ? { pieSlot } : {}),
    ...(tableSlot ? { tableSlot } : {}),
    ...(workspaceSlot ? { workspaceSlot } : {}),
    ...(segmentsSlot ? { segmentsSlot } : {}),
    ...(memorySlot ? { memorySlot } : {}),
    ...(layersSlot ? { layersSlot } : {}),
    fs: NF,
  };
}

function curve(s: Shape): (t: number) => number {
  switch (s) {
    case 'fallend':
      return (t) => 1 - Math.pow(t, 0.6);
    case 'u':
      return (t) => 4 * (t - 0.5) ** 2;
    case 'umgekehrtes-u':
      return (t) => 1 - 4 * (t - 0.5) ** 2;
    case 's-kurve':
      return (t) => 1 / (1 + Math.exp(-10 * (t - 0.5)));
    case 'linear':
      return (t) => t;
    default:
      return (t) => Math.pow(t, 1.6);
  }
}

// ---------- drawing ----------
/** One colour: accent = filled with white text, node = box fill, stroke = border, line = lines/arrows, soft = very light fill. */
export type Tone = { accent: string; node: string; stroke: string; line: string; soft: string };
/** tones: 1 teal, 2 berry, 3 amber, 4 blue, 5 violet. The single fields are colour 1 (kept for convenience). */
export type Palette = {
  bg?: string; text: string; onAccent: string; muted: string; shadow: string; tones: Tone[];
  node: string; nodeStroke: string; accent: string; soft: string; line: string;
};
const tone = (accent: string, node: string, stroke: string, soft: string): Tone => ({ accent, node, stroke, line: stroke, soft });
const LIGHT: Tone[] = [
  tone('#09817e', '#dff5f4', '#0b8f8b', '#f2fcfb'), // 1: Teal
  tone('#be2e72', '#fce8f2', '#c8347a', '#fef4f9'), // 2: Rose / Magenta
  tone('#b87400', '#fef3d6', '#ca8204', '#fffbeb'), // 3: Amber / Gold
  tone('#2563eb', '#e2edfd', '#2563eb', '#f2f7ff'), // 4: Sapphire Blue
  tone('#6d3ed6', '#eee7fd', '#7546e0', '#f7f3ff'), // 5: Violet / Purple
  tone('#dc2626', '#fee2e2', '#dc2626', '#fef2f2'), // 6: Red / Crimson
  tone('#059669', '#dcfce7', '#059669', '#f0fdf4'), // 7: Emerald Green
  tone('#ea580c', '#ffedd5', '#ea580c', '#fff7ed'), // 8: Orange
  tone('#0284c7', '#e0f2fe', '#0284c7', '#f0f9ff'), // 9: Cyan / Sky
  tone('#475569', '#e8edf3', '#64748b', '#f4f7fa'), // 10: Slate / Neutral
];
const DARK: Tone[] = [
  tone('#148f89', '#103533', '#2dd4bf', '#0c2423'), // 1: Teal
  tone('#b83878', '#3c182c', '#f472b6', '#26101d'), // 2: Rose / Magenta
  tone('#b8790e', '#3a2a0d', '#fbbf24', '#241a08'), // 3: Amber / Gold
  tone('#2563eb', '#132746', '#60a5fa', '#0e1b31'), // 4: Sapphire Blue
  tone('#6d44cc', '#251943', '#a78bfa', '#19122e'), // 5: Violet / Purple
  tone('#c82828', '#3b1518', '#f87171', '#260e11'), // 6: Red / Crimson
  tone('#0d8a5e', '#0f3325', '#34d399', '#0b2219'), // 7: Emerald Green
  tone('#c9520c', '#3b1e0d', '#fb923c', '#261409'), // 8: Orange
  tone('#0b7fb8', '#0e2d3f', '#38bdf8', '#0a1e2b'), // 9: Cyan / Sky
  tone('#4f6078', '#1d2735', '#94a3b8', '#141b25'), // 10: Slate / Neutral
];
const pal = (tones: Tone[], text: string, muted: string, shadow: string): Palette => ({
  text, muted, shadow, onAccent: '#ffffff', tones,
  node: tones[0].node, nodeStroke: tones[0].stroke, accent: tones[0].accent, soft: tones[0].soft, line: tones[0].line,
});
export const PALETTES: Record<'light' | 'dark', Palette> = {
  light: pal(LIGHT, '#002a29', '#4f6f6d', 'rgba(0,42,41,0.16)'),
  dark: pal(DARK, '#e2f4f3', '#9fbfbd', 'rgba(0,0,0,0.55)'),
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = (n: number) => Math.round(n * 10) / 10;

/** How a graphic is shown while learning: one label covered ("?") or shown as the answer, or built up step by step. */
export type DiagramView = { hide?: number; reveal?: number; steps?: boolean; /** built up step by step: only the first `upto` text boxes are shown */ upto?: number; /** several labels covered, numbered 1, 2, 3 … (labelling tasks) */ hideMany?: number[];
  /** labelling by drag & drop: the term placed on covered box k (shown instead of the number) */ filled?: (string | undefined)[];
  /** after checking: covered box k right (green) or wrong (red) */ marks?: (boolean | undefined)[];
  /** active state index for interactive `forces`, `balance` or `preset` diagrams */ state?: number;
  /** focused part id for interactive `preset` diagrams */ focus?: string;
  /** Studyflix-style entrance & ambient motion (used in skill explanations) */ animate?: boolean };

/** A term inside a covered box: as many words per line as fit, at most two lines (the rest shortened). */
function fitLines(text: string, width: number, fs: number): string[] {
  const max = Math.max(4, Math.floor((width - 14) / (fs * 0.55)));
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > 2) lines.splice(1, lines.length - 1, lines.slice(1).join(' '));
  return lines.map((l) => (l.length > max ? l.slice(0, max - 1) + '…' : l));
}

/** Kinds of boxes that hold a label one can be asked about (not titles, axis labels or small notes). */
const QUIZ_KINDS = new Set<Box['kind']>(['node', 'node2', 'accent', 'accent2', 'soft']);
/** Text of a box as one string (words broken by wrap() are joined again). */
const boxText = (b: Box) => b.lines.reduce((t, l, i) => (i === 0 ? l : /\p{L}-$/u.test(b.lines[i - 1]) ? t.slice(0, -1) + l : t + ' ' + l), '');
function quizBoxes(L: Layout): number[] {
  const seen = new Set<string>();
  const out: number[] = [];
  L.boxes.forEach((b, i) => {
    const t = boxText(b).trim();
    if (!b.lines.length || !QUIZ_KINDS.has(b.kind) || t.length < 2 || /^[\d\s.,%+-]+$/.test(t) || seen.has(t.toLowerCase())) return;
    seen.add(t.toLowerCase());
    out.push(i);
  });
  return out;
}

/** The labels of a graphic one can be asked about, in drawing order. */
export function diagramLabels(d: Diagram): string[] {
  if (d.type === 'workspace') return d.regions.map((r) => r.label);
  const L = layoutDiagram(d);
  return quizBoxes(L).map((i) => boxText(L.boxes[i]));
}

/** Covers label i: the view for the question side, the one for the answer side and the hidden text. */
export function hideLabel(d: Diagram, i: number): { label: string; front: DiagramView; back: DiagramView } | null {
  const labels = diagramLabels(d);
  if (i < 0 || i >= labels.length) return null;
  return { label: labels[i], front: { hide: i }, back: { reveal: i } };
}

function isStepBox(b: Box, bi: number, d: Diagram): boolean {
  return !!b.lines.length && b.kind !== 'tag' && !(d.title && bi === 0 && b.kind === 'bold');
}

/** How many text boxes a graphic has (the steps when it is built up). */
export function diagramBoxCount(d: Diagram): number {
  if (d.type === 'workspace') return d.regions.length;
  if (d.type === 'segments') return d.segments.length;
  if (d.type === 'memory') return d.cells.length;
  if (d.type === 'piano') return Math.max(1, d.states?.length ?? d.highlight.length);
  if (d.type === 'layers') return d.layers.length;
  return layoutDiagram(d).boxes.filter((b, bi) => isStepBox(b, bi, d)).length;
}

/** Graphics that read best when they appear box by box. */
export const STEP_TYPES: Diagram['type'][] = ['flow', 'cycle', 'timeline', 'pyramid'];

/** Diagram kinds whose directed arrows carry an animated flow stream in skill explanations. */
const FLOW_STREAM_TYPES = new Set<Diagram['type']>(['scene', 'flow', 'cycle', 'forces', 'model', 'network', 'decision', 'zoom']);

function renderPianoDiagram(d: Extract<Diagram, { type: 'piano' }>, p: Palette, view?: DiagramView): string {
  const st = d.states?.length ? d.states[Math.max(0, Math.min(view?.state ?? 0, d.states.length - 1))] : undefined;
  const activeHighlights = st?.highlight ?? d.highlight;
  const activeGroups = st?.groups ?? d.groups ?? [];

  const toMidi = (noteStr?: string): number | null => {
    if (!noteStr) return null;
    const n = parseNote(/-?\d$/.test(noteStr) ? noteStr : `${noteStr}4`);
    return n ? midiOf(n) : null;
  };

  const allMidis: number[] = [];
  for (const h of [...d.highlight, ...(d.states?.flatMap((s) => s.highlight) ?? [])]) {
    const m = toMidi(h.note);
    if (m !== null) allMidis.push(m);
  }
  for (const g of [...(d.groups ?? []), ...(d.states?.flatMap((s) => s.groups ?? []) ?? [])]) {
    for (const ns of g.notes) {
      const m = toMidi(ns);
      if (m !== null) allMidis.push(m);
    }
  }

  let loMidi = toMidi(d.from) ?? (allMidis.length ? Math.min(...allMidis, 60) : 60);
  let hiMidi = toMidi(d.to) ?? (allMidis.length ? Math.max(...allMidis, 76) : 76);
  // Snap range boundaries outward to white keys
  while (loMidi > 36 && PIANO_IS_BLACK[((loMidi % 12) + 12) % 12]) loMidi--;
  while (hiMidi < 96 && PIANO_IS_BLACK[((hiMidi % 12) + 12) % 12]) hiMidi++;
  // Ensure at least 10 white keys (~C4..E5) so 2- and 3-black-key groups are clearly visible
  const countWhites = (a: number, b: number) => {
    let n = 0;
    for (let m = a; m <= b; m++) if (!PIANO_IS_BLACK[((m % 12) + 12) % 12]) n++;
    return n;
  };
  while (countWhites(loMidi, hiMidi) < 10 && hiMidi < 96) {
    hiMidi++;
    while (hiMidi < 96 && PIANO_IS_BLACK[((hiMidi % 12) + 12) % 12]) hiMidi++;
  }
  // Cap at 17 white keys so keys stay crisp and tappable
  while (countWhites(loMidi, hiMidi) > 17 && hiMidi > loMidi + 12) {
    hiMidi--;
    while (hiMidi > loMidi && PIANO_IS_BLACK[((hiMidi % 12) + 12) % 12]) hiMidi--;
  }

  const whites: { midi: number; canonical: string; label: string; x: number }[] = [];
  const blacks: { midi: number; canonical: string; label: string; x: number }[] = [];
  const keyW = 46;
  const keyH = 148;
  const blackW = 28;
  const blackH = 92;
  const padX = 24;
  const titleH = d.title ? 30 : 0;
  const groupsH = activeGroups.length ? 36 : 10;
  const topY = 14 + titleH + groupsH;
  const keyCenterX = new Map<number, number>();

  let wx = padX;
  for (let m = loMidi; m <= hiMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    const canonical = midiToCanonical(m);
    if (!PIANO_IS_BLACK[pc]) {
      whites.push({ midi: m, canonical, label: PIANO_PC_DE[pc], x: wx });
      keyCenterX.set(m, wx + keyW / 2);
      wx += keyW;
    } else {
      const bx = wx - blackW / 2;
      blacks.push({ midi: m, canonical, label: PIANO_PC_DE[pc], x: bx });
      keyCenterX.set(m, bx + blackW / 2);
    }
  }

  const width = Math.max(420, wx + padX);
  const height = topY + keyH + 22;
  const hlByMidi = new Map<number, PianoKeyHighlight>();
  for (const h of activeHighlights) {
    const m = toMidi(h.note);
    if (m !== null) hlByMidi.set(m, h);
  }
  const focusKey = (view?.focus ?? '').toLowerCase();
  const toneColor = (tone?: PianoTone) => {
    switch (tone) {
      case 'ok':
        return { fill: '#10b981', stroke: '#059669', soft: '#d1fae5', ink: '#ffffff', text: '#065f46' };
      case 'warn':
        return { fill: '#f59e0b', stroke: '#d97706', soft: '#fef3c7', ink: '#111827', text: '#92400e' };
      case 'accent':
        return { fill: '#8b5cf6', stroke: '#7c3aed', soft: '#ede9fe', ink: '#ffffff', text: '#5b21b6' };
      case 'bad':
        return { fill: '#ef4444', stroke: '#dc2626', soft: '#fee2e2', ink: '#ffffff', text: '#991b1b' };
      default:
        return { fill: '#0ea5e9', stroke: '#0284c7', soft: '#e0f2fe', ink: '#ffffff', text: '#075985' };
    }
  };

  const out: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" class="dg-type-piano" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="Manrope, Arial, sans-serif" role="img" aria-label="${esc(d.title || 'Klaviatur')}">`,
  ];

  if (d.title) {
    out.push(
      `<text x="${r1(width / 2)}" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="${p.text}">${esc(d.title)}</text>`,
    );
  }

  // Group brackets above keys
  activeGroups.forEach((g) => {
    const xs = g.notes
      .map((ns) => toMidi(ns))
      .filter((m): m is number => m !== null && keyCenterX.has(m))
      .map((m) => keyCenterX.get(m)!);
    if (!xs.length) return;
    const x1 = Math.min(...xs) - 10;
    const x2 = Math.max(...xs) + 10;
    const mid = (x1 + x2) / 2;
    const tc = toneColor(g.tone ?? 'warn');
    const by = topY - 8;
    const pillW = Math.max(76, g.label.length * 6.8 + 18);
    out.push(
      `<g class="dg-piano-group">`,
      `<path d="M ${r1(x1)} ${r1(by + 4)} L ${r1(x1)} ${r1(by - 2)} L ${r1(x2)} ${r1(by - 2)} L ${r1(x2)} ${r1(by + 4)}" fill="none" stroke="${tc.fill}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<rect x="${r1(mid - pillW / 2)}" y="${r1(by - 24)}" width="${r1(pillW)}" height="20" rx="10" fill="${tc.fill}"/>`,
      `<text x="${r1(mid)}" y="${r1(by - 14)}" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="800" fill="${tc.ink}">${esc(g.label)}</text>`,
      `</g>`,
    );
  });

  // Outer piano frame
  out.push(
    `<rect x="${r1(padX - 4)}" y="${r1(topY - 3)}" width="${r1(wx - padX + 8)}" height="${r1(keyH + 7)}" rx="10" fill="#0f172a" opacity="0.9"/>`,
  );

  // White keys
  for (const wk of whites) {
    const hl = hlByMidi.get(wk.midi);
    const isFocused = !!focusKey && wk.canonical.toLowerCase() === focusKey;
    const tc = hl ? toneColor(hl.tone ?? 'ok') : null;
    const fill = tc ? tc.soft : '#f8fafc';
    const stroke = isFocused ? '#38bdf8' : tc ? tc.stroke : '#cbd5e1';
    const sw = isFocused ? 2.6 : tc ? 2.2 : 1.2;
    const isC = ((wk.midi % 12) + 12) % 12 === 0;
    const lbl = hl?.label || wk.label;
    out.push(
      `<g class="ps-part dg-piano-key is-white${hl ? ' is-hl' : ''}${isFocused ? ' ps-focus' : ''}" data-part="${esc(wk.canonical)}" data-midi="${wk.midi}" style="cursor:pointer">`,
      `<rect x="${r1(wk.x + 0.8)}" y="${r1(topY)}" width="${r1(keyW - 1.6)}" height="${r1(keyH)}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      tc
        ? `<circle cx="${r1(wk.x + keyW / 2)}" cy="${r1(topY + keyH - 24)}" r="14" fill="${tc.fill}"/><text x="${r1(wk.x + keyW / 2)}" y="${r1(topY + keyH - 24)}" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="800" fill="${tc.ink}">${esc(lbl)}</text>`
        : `<text x="${r1(wk.x + keyW / 2)}" y="${r1(topY + keyH - 16)}" text-anchor="middle" dominant-baseline="central" font-size="${isC ? '12.5' : '11'}" font-weight="${isC ? '800' : '600'}" fill="${isC ? '#0f172a' : '#64748b'}">${esc(wk.label)}</text>`,
      `</g>`,
    );
  }

  // Black keys (drawn on top)
  for (const bk of blacks) {
    const hl = hlByMidi.get(bk.midi);
    const isFocused = !!focusKey && bk.canonical.toLowerCase() === focusKey;
    const tc = hl ? toneColor(hl.tone ?? 'warn') : null;
    const fill = tc ? tc.fill : '#1e293b';
    const stroke = isFocused ? '#38bdf8' : tc ? tc.stroke : '#0f172a';
    const sw = isFocused ? 2.6 : 1.4;
    out.push(
      `<g class="ps-part dg-piano-key is-black${hl ? ' is-hl' : ''}${isFocused ? ' ps-focus' : ''}" data-part="${esc(bk.canonical)}" data-midi="${bk.midi}" style="cursor:pointer">`,
      `<rect x="${r1(bk.x)}" y="${r1(topY)}" width="${r1(blackW)}" height="${r1(blackH)}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      !tc ? `<rect x="${r1(bk.x + 3)}" y="${r1(topY + 3)}" width="${r1(blackW - 6)}" height="${r1(blackH - 16)}" rx="2" fill="#334155" opacity="0.45"/>` : '',
      hl?.label
        ? `<text x="${r1(bk.x + blackW / 2)}" y="${r1(topY + blackH - 14)}" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="800" fill="${tc!.ink}">${esc(hl.label)}</text>`
        : '',
      `</g>`,
    );
  }

  out.push('</svg>');
  return out.join('');
}

export function renderDiagram(d: Diagram, p: Palette = PALETTES.light, view?: DiagramView): string {
  const pianoUpgraded = d.type === 'piano' ? d : upgradePianoFlowDiagram(d);
  if (pianoUpgraded) return renderPianoDiagram(pianoUpgraded, p, view);
  const L = layoutDiagram(d, view?.state);
  const quiz = view && (view.hide !== undefined || view.reveal !== undefined || view.hideMany?.length) ? quizBoxes(L) : [];
  const steps = !!view?.steps && STEP_TYPES.includes(d.type);
  const anim = !!view?.animate && !quiz.length && view?.upto === undefined;
  const dly = (base: number, idx: number, stepS = 0.08, maxS = 0.95) => Math.min(maxS, base + idx * stepS).toFixed(2);
  let step = 0;
  // ids per colour scheme, so several diagrams on one page never borrow each other's arrow colours
  const id = 'dg' + (p.tones[0].line + p.tones[1].line + (p.bg ?? '')).replace(/[^0-9a-z]/gi, '');
  const tn = (h?: number) => p.tones[(Math.max(1, h ?? 1) - 1) % p.tones.length];
  const out: string[] = [];
  const marker = (name: string, color: string, mw = 10, mh = 8) =>
    `<marker id="${id}-${name}" viewBox="0 0 10 8" refX="2.4" refY="4" markerWidth="${mw}" markerHeight="${mh}" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.4 0.8 L9.6 4 L0.4 7.2 L2.4 4 z" fill="${color}"/></marker>`;
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg"${anim ? ` class="dg-animated dg-type-${d.type}"` : ''} viewBox="0 0 ${L.width} ${L.height}" width="${L.width}" height="${L.height}" font-family="Manrope, Arial, sans-serif" role="img">`,
    `<defs>${p.tones.map((t, i) => marker('a' + (i + 1), t.line) + marker('b' + (i + 1), t.line, 13, 10.4)).join('')}${marker('m', p.muted)}<filter id="${id}-s" x="-10%" y="-10%" width="120%" height="150%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="${p.shadow}"/></filter>${L.waveSlot ? `<clipPath id="${id}-wc"><rect x="${r1(L.waveSlot.x0)}" y="${r1(L.waveSlot.y1)}" width="${r1(L.waveSlot.x1 - L.waveSlot.x0)}" height="${r1(L.waveSlot.y0 - L.waveSlot.y1)}"/></clipPath>` : ''}${L.tableSlot ? `<clipPath id="${id}-tc"><rect x="${r1(L.tableSlot.x)}" y="${r1(L.tableSlot.y)}" width="${r1(L.tableSlot.w)}" height="${r1(L.tableSlot.totalH)}" rx="12"/></clipPath>` : ''}${L.numberlineSlot || L.timelineSlot ? `<linearGradient id="${id}-nlg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${p.tones[0].line}"/><stop offset="55%" stop-color="${p.tones[3].line}"/><stop offset="100%" stop-color="${p.tones[4].line}"/></linearGradient>` : ''}</defs>`,
  );
  const stepBoxList = view?.upto !== undefined
    ? L.boxes.map((b, bi) => (isStepBox(b, bi, d) ? b : null)).filter((b): b is Box => b !== null)
    : [];
  const AXIS_DIAGRAMS = new Set<Diagram['type']>(['plot', 'axes', 'matrix', 'bars', 'timeline', 'numberline', 'balance', 'wave']);
  const nearestStepIdx = (pt: [number, number]): number | undefined => {
    let best = Infinity;
    let bestIdx: number | undefined;
    for (let i = 0; i < stepBoxList.length; i++) {
      const b = stepBoxList[i];
      const cx = Math.max(b.x, Math.min(pt[0], b.x + b.w));
      const cy = Math.max(b.y, Math.min(pt[1], b.y + b.h));
      const dist = Math.hypot(pt[0] - cx, pt[1] - cy);
      if (dist < best) {
        best = dist;
        bestIdx = i;
      }
    }
    return best <= 90 ? bestIdx : undefined;
  };
  const lineRevealStep = (l: Line): number | undefined => {
    if (view?.upto === undefined) return undefined;
    if (l.step !== undefined) return l.step;
    if (AXIS_DIAGRAMS.has(d.type) || !l.pts.length || !stepBoxList.length) return undefined;
    const s = nearestStepIdx(l.pts[0]);
    const e = nearestStepIdx(l.pts[l.pts.length - 1]);
    if (s === undefined && e === undefined) return undefined;
    return Math.max(s ?? 0, e ?? 0);
  };
  if (p.bg) out.push(`<rect width="100%" height="100%" fill="${p.bg}"/>`);
  let areaIdx = 0;
  for (const a of L.areas) {
    const t = tn(a.hue);
    if (a.circle) {
      const [cx, cy, r] = a.circle;
      const aAttr = anim
        ? d.type === 'venn'
          ? ` class="${areaIdx === 0 ? 'dg-anim-venn-l' : 'dg-anim-venn-r'}" style="animation-delay:${dly(0.08, areaIdx, 0.12, 0.5)}s"`
          : ` class="dg-anim-dot" style="animation-delay:${dly(0.52, areaIdx, 0.1, 1.0)}s"`
        : '';
      areaIdx++;
      if (d.type !== 'venn' && r <= 6) {
        out.push(`<g${aAttr}><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r + 4.5)}" fill="${t.line}" fill-opacity="0.22"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${t.line}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/></g>`);
      } else {
        out.push(`<circle${aAttr} cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${t.line}" fill-opacity="0.16" stroke="${t.line}" stroke-width="2"/>`);
      }
    } else if (a.poly) {
      const isCurveFill = (d.type === 'plot' || d.type === 'axes') && a.fill === 'soft';
      const fill = isCurveFill ? t.line : a.fill === 'accent' ? t.accent : a.fill === 'soft' ? t.soft : t.node;
      const isPieWedge = d.type === 'pie' && a.poly.length > 4;
      const aAttr = anim
        ? isPieWedge
          ? ` class="dg-anim-pie" style="transform-origin:${r1(a.poly[0][0])}px ${r1(a.poly[0][1])}px;animation-delay:${dly(0.08, areaIdx, 0.08, 0.85)}s"`
          : ` class="dg-anim-area" style="animation-delay:${dly(0.1, areaIdx, 0.08, 0.85)}s"`
        : '';
      areaIdx++;
      if (isCurveFill) {
        out.push(`<polygon${aAttr} points="${a.poly.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" fill="${fill}" fill-opacity="0.11" stroke="none"/>`);
      } else {
        out.push(`<polygon${aAttr} points="${a.poly.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" fill="${fill}" stroke="${a.fill === 'accent' ? fill : t.stroke}" stroke-width="${d.type === 'pyramid' ? 1.6 : 1.4}" stroke-linejoin="round" filter="url(#${id}-s)"/>`);
      }
    }
  }
  // Empty soft backdrop cards (used in `scene`, `layers`, `zoom` behind illustrations) render before art and lines
  const backdrop = (b: Box) => !b.lines.length && b.kind === 'soft';
  let bdIdx = 0;
  for (const b of L.boxes) {
    if (!backdrop(b)) continue;
    const t = tn(b.tone);
    const bdAttr = anim ? ` class="dg-anim-backdrop" style="animation-delay:${dly(0.04, bdIdx++, 0.08, 0.72)}s"` : '';
    out.push(`<rect${bdAttr} x="${r1(b.x)}" y="${r1(b.y)}" width="${r1(b.w)}" height="${r1(b.h)}" rx="14" fill="${t.soft}" stroke="${t.stroke}" stroke-width="1.2" stroke-opacity="0.5"/>`);
  }
  if (L.presetSlot) {
    const { preset, y: py, highlight, notes } = L.presetSlot;
    const scale = (L.width - 2 * PAD) / preset.width;
    const pPal: PresetPalette = {
      teal: p.tones[0].line, tealSoft: p.tones[0].soft, tealNode: p.tones[0].node,
      berry: p.tones[1].line, berrySoft: p.tones[1].soft, berryNode: p.tones[1].node,
      amber: p.tones[2].line, amberSoft: p.tones[2].soft, amberNode: p.tones[2].node,
      blue: p.tones[3].line, blueSoft: p.tones[3].soft, blueNode: p.tones[3].node,
      violet: p.tones[4].line, violetSoft: p.tones[4].soft, violetNode: p.tones[4].node,
      text: p.text, muted: p.muted, onAccent: p.onAccent, bg: p.bg ?? p.tones[0].soft,
    };
    const body = preset.render(pPal, {
      highlight: view?.focus ?? highlight,
      state: view?.state,
      notes,
      animated: anim,
      uid: id,
    });
    out.push(`<g transform="translate(${PAD} ${r1(py)}) scale(${scale.toFixed(4)})"><g class="dg-preset">${body}</g></g>`);
  }
  if (L.orbitSlot) {
    const { cx, cy, coreR, rings } = L.orbitSlot;
    const outerR = (rings[rings.length - 1]?.r ?? coreR + 36) + 14;
    out.push(`<g class="dg-orbit-wrap">`);
    out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(outerR)}" fill="${p.tones[0].soft}" fill-opacity="0.6" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.2"/>`);
    rings.forEach((rg, idx) => {
      const t = tn(rg.tone);
      out.push(`<circle class="dg-orbit-ring" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rg.r)}" fill="none" stroke="${t.line}" stroke-width="${rg.active ? 2.4 : 1.5}" stroke-opacity="${rg.active ? 0.85 : 0.45}"${idx % 2 === 1 ? ' stroke-dasharray="4 4"' : ''}/>`);
      const rotAttr = anim ? ` class="dg-orbit-rot" style="transform-origin:${r1(cx)}px ${r1(cy)}px;animation-duration:${rg.dur.toFixed(1)}s"` : '';
      const dots: string[] = [];
      for (let k = 0; k < rg.count; k++) {
        const ang = (k * 2 * Math.PI) / rg.count - Math.PI / 2 + idx * 0.55;
        const dx = cx + rg.r * Math.cos(ang), dy = cy + rg.r * Math.sin(ang);
        dots.push(`<circle class="dg-orbit-dot" cx="${r1(dx)}" cy="${r1(dy)}" r="${rg.active ? 6.8 : 5.4}" fill="${t.line}" stroke="${p.onAccent}" stroke-width="1.6"/>`);
      }
      out.push(`<g${rotAttr}>${dots.join('')}</g>`);
    });
    if (anim) {
      out.push(`<circle class="dg-pulse" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(coreR + 7)}" fill="${tn(1).line}" fill-opacity="0.18"/>`);
    }
    out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(coreR)}" fill="${tn(1).accent}" stroke="${p.onAccent}" stroke-width="2.2" filter="url(#${id}-s)"/>`);
    out.push(`</g>`);
  }
  if (L.timelineSlot) {
    const { top, bottom, x0, x1, lineY, events } = L.timelineSlot;
    out.push(`<g class="dg-timeline">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    out.push(`<rect x="${r1(x0 - 10)}" y="${r1(lineY - 3)}" width="${r1(x1 - x0 + 30)}" height="6" rx="3" fill="url(#${id}-nlg)" fill-opacity="0.88"/>`);
    out.push(`<polygon points="${r1(x1 + 19)},${r1(lineY - 5.5)} ${r1(x1 + 29)},${r1(lineY)} ${r1(x1 + 19)},${r1(lineY + 5.5)}" fill="${p.tones[4].line}"/>`);
    events.forEach((ev, idx) => {
      const t = tn(ev.tone);
      const yStart = ev.up ? lineY - 9 : lineY + 9;
      const dPath =
        Math.abs(ev.targetCx - ev.x) < 1.5
          ? `M ${r1(ev.x)} ${r1(yStart)} L ${r1(ev.x)} ${r1(ev.stemEndY)}`
          : `M ${r1(ev.x)} ${r1(yStart)} C ${r1(ev.x)} ${r1((yStart + ev.stemEndY) / 2)}, ${r1(ev.targetCx)} ${r1((yStart + ev.stemEndY) / 2)}, ${r1(ev.targetCx)} ${r1(ev.stemEndY)}`;
      const lineCls = anim ? ` class="dg-anim-line" style="animation-delay:${dly(0.18, idx, 0.07, 0.72)}s"` : '';
      const dotCls = anim ? ` class="dg-anim-dot" style="animation-delay:${dly(0.14, idx, 0.07, 0.7)}s"` : '';
      out.push(`<path${lineCls} d="${dPath}" fill="none" stroke="${t.line}" stroke-width="1.8" stroke-opacity="0.72" stroke-linecap="round"/>`);
      out.push(`<g${dotCls}><circle cx="${r1(ev.x)}" cy="${r1(lineY)}" r="10" fill="${t.line}" fill-opacity="0.22"/><circle cx="${r1(ev.x)}" cy="${r1(lineY)}" r="5.5" fill="${t.line}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/></g>`);
    });
    out.push(`</g>`);
  }
  if (L.barsSlot) {
    const { top, bottom, x0, maxW, rows } = L.barsSlot;
    out.push(`<g class="dg-bars">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      const gx = x0 + maxW * f;
      out.push(`<line x1="${r1(gx)}" y1="${r1(top + 10)}" x2="${r1(gx)}" y2="${r1(bottom - 10)}" stroke="${p.muted}" stroke-opacity="0.2" stroke-dasharray="3 3" stroke-width="1"/>`);
    });
    out.push(`<line x1="${r1(x0)}" y1="${r1(top + 10)}" x2="${r1(x0)}" y2="${r1(bottom - 10)}" stroke="${p.muted}" stroke-opacity="0.45" stroke-width="1.2"/>`);
    rows.forEach((row, idx) => {
      const t = tn(row.tone);
      const barY = row.y + row.h / 2 - 11;
      out.push(`<rect x="${r1(x0)}" y="${r1(barY)}" width="${r1(maxW)}" height="22" rx="8" fill="${t.soft}" fill-opacity="0.55"/>`);
      const barAttr = anim ? ` class="dg-anim-bar" style="animation-delay:${dly(0.12, idx, 0.08, 0.85)}s"` : '';
      out.push(`<rect${barAttr} x="${r1(x0)}" y="${r1(barY)}" width="${r1(row.bw)}" height="22" rx="8" fill="${row.isTop ? t.accent : t.line}" fill-opacity="${row.isTop ? 1 : 0.88}"${row.isTop ? ` filter="url(#${id}-s)"` : ''}/>`);
    });
    out.push(`</g>`);
  }
  if (L.pieSlot) {
    const { top, bottom, cx, cy, rOut, rIn, centerLabel, legendX, legendW, slices } = L.pieSlot;
    const sep = p.bg || p.onAccent;
    out.push(`<g class="dg-pie">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    slices.forEach((sl, idx) => {
      const t = tn(sl.tone);
      const pieAttr = anim ? ` class="dg-anim-pie" style="transform-origin:${r1(cx)}px ${r1(cy)}px;animation-delay:${dly(0.08, idx, 0.08, 0.85)}s"` : '';
      if (sl.a1 - sl.a0 >= Math.PI * 1.999) {
        const ring = `M ${r1(cx + rOut)} ${r1(cy)} A ${r1(rOut)} ${r1(rOut)} 0 1 0 ${r1(cx - rOut)} ${r1(cy)} A ${r1(rOut)} ${r1(rOut)} 0 1 0 ${r1(cx + rOut)} ${r1(cy)} M ${r1(cx + rIn)} ${r1(cy)} A ${r1(rIn)} ${r1(rIn)} 0 1 1 ${r1(cx - rIn)} ${r1(cy)} A ${r1(rIn)} ${r1(rIn)} 0 1 1 ${r1(cx + rIn)} ${r1(cy)} Z`;
        out.push(`<path${pieAttr} d="${ring}" fill-rule="evenodd" fill="${t.line}" stroke="${sep}" stroke-width="1.8" filter="url(#${id}-s)"/>`);
      } else {
        const p1x = cx + rOut * Math.cos(sl.a0), p1y = cy + rOut * Math.sin(sl.a0);
        const p2x = cx + rOut * Math.cos(sl.a1), p2y = cy + rOut * Math.sin(sl.a1);
        const p3x = cx + rIn * Math.cos(sl.a1), p3y = cy + rIn * Math.sin(sl.a1);
        const p4x = cx + rIn * Math.cos(sl.a0), p4y = cy + rIn * Math.sin(sl.a0);
        const large = sl.a1 - sl.a0 > Math.PI ? 1 : 0;
        const arc = `M ${r1(p1x)} ${r1(p1y)} A ${r1(rOut)} ${r1(rOut)} 0 ${large} 1 ${r1(p2x)} ${r1(p2y)} L ${r1(p3x)} ${r1(p3y)} A ${r1(rIn)} ${r1(rIn)} 0 ${large} 0 ${r1(p4x)} ${r1(p4y)} Z`;
        out.push(`<path${pieAttr} d="${arc}" fill="${t.line}" fill-opacity="0.92" stroke="${sep}" stroke-width="1.8" stroke-linejoin="round" filter="url(#${id}-s)"/>`);
      }
      out.push(`<rect x="${r1(legendX)}" y="${r1(sl.ly)}" width="${r1(legendW)}" height="${r1(sl.lh)}" rx="10" fill="${t.node}" fill-opacity="0.72" stroke="${t.stroke}" stroke-opacity="0.45" stroke-width="1"/>`);
      out.push(`<circle cx="${r1(legendX + 14)}" cy="${r1(sl.ly + sl.lh / 2)}" r="5" fill="${t.line}"/>`);
      sl.labelLines.forEach((ln, li) => {
        const ty = sl.ly + (sl.lh - sl.labelLines.length * 16) / 2 + li * 16 + 8;
        out.push(`<text x="${r1(legendX + 26)}" y="${r1(ty)}" font-size="12.5" font-weight="600" fill="${p.text}" text-anchor="start" dominant-baseline="central">${esc(ln)}</text>`);
      });
      const pctText = `${sl.pct} %`;
      out.push(`<rect x="${r1(legendX + legendW - 48)}" y="${r1(sl.ly + sl.lh / 2 - 10)}" width="40" height="20" rx="10" fill="${t.soft}" stroke="${t.line}" stroke-opacity="0.55" stroke-width="1"/>`);
      out.push(`<text x="${r1(legendX + legendW - 28)}" y="${r1(sl.ly + sl.lh / 2)}" font-size="11.5" font-weight="800" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(pctText)}</text>`);
    });
    out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rIn - 2)}" fill="${p.tones[0].soft}" fill-opacity="0.55"/>`);
    out.push(`<text x="${r1(cx)}" y="${r1(cy)}" font-size="14" font-weight="800" fill="${p.muted}" text-anchor="middle" dominant-baseline="central">${esc(centerLabel)}</text>`);
    out.push(`</g>`);
  }
  if (L.tableSlot) {
    const ts = L.tableSlot;
    const t0 = tn(1);
    out.push(`<g class="dg-table"${anim ? ' style="animation-delay:0.06s"' : ''}>`);
    out.push(`<rect x="${r1(ts.x)}" y="${r1(ts.y)}" width="${r1(ts.w)}" height="${r1(ts.totalH)}" rx="12" fill="${t0.node}" stroke="${t0.stroke}" stroke-opacity="0.7" stroke-width="1.4" filter="url(#${id}-s)"/>`);
    out.push(`<g clip-path="url(#${id}-tc)">`);
    out.push(`<rect x="${r1(ts.x)}" y="${r1(ts.y)}" width="${r1(ts.w)}" height="${r1(ts.headerH)}" fill="${t0.soft}"/>`);
    let cx = ts.x;
    ts.colWidths.forEach((cw, ci) => {
      const colTone = tn((ci % 5) + 1);
      out.push(`<rect x="${r1(cx + 8)}" y="${r1(ts.y + ts.headerH - 2.5)}" width="${r1(Math.max(12, cw - 16))}" height="2.5" rx="1.2" fill="${colTone.line}" fill-opacity="0.78"/>`);
      const ls = ts.headersWrapped[ci];
      const topY = ts.y + ts.headerH / 2 - ((ls.length - 1) * 17) / 2;
      const spans = ls.map((ln, li) => `<tspan x="${r1(cx + 10)}" y="${r1(topY + li * 17)}">${esc(ln)}</tspan>`).join('');
      out.push(`<text font-size="13" font-weight="700" fill="${p.text}" text-anchor="start" dominant-baseline="middle">${spans}</text>`);
      if (ci > 0) {
        out.push(`<line x1="${r1(cx)}" y1="${r1(ts.y)}" x2="${r1(cx)}" y2="${r1(ts.y + ts.totalH)}" stroke="${t0.stroke}" stroke-opacity="0.28" stroke-width="1"/>`);
      }
      cx += cw;
    });
    out.push(`<line x1="${r1(ts.x)}" y1="${r1(ts.y + ts.headerH)}" x2="${r1(ts.x + ts.w)}" y2="${r1(ts.y + ts.headerH)}" stroke="${t0.line}" stroke-opacity="0.55" stroke-width="1.3"/>`);
    let ry = ts.y + ts.headerH;
    ts.rowsWrapped.forEach((rCols, ri) => {
      const rh = ts.rowHeights[ri];
      if (ri % 2 === 1) {
        out.push(`<rect x="${r1(ts.x)}" y="${r1(ry)}" width="${r1(ts.w)}" height="${r1(rh)}" fill="${t0.soft}" fill-opacity="0.34"/>`);
      }
      if (ri > 0) {
        out.push(`<line x1="${r1(ts.x)}" y1="${r1(ry)}" x2="${r1(ts.x + ts.w)}" y2="${r1(ry)}" stroke="${t0.stroke}" stroke-opacity="0.24" stroke-width="1"/>`);
      }
      let rcx = ts.x;
      rCols.forEach((ls, ci) => {
        const cw = ts.colWidths[ci];
        if (ls.length) {
          const topY = ry + rh / 2 - ((ls.length - 1) * 16.5) / 2;
          const spans = ls.map((ln, li) => `<tspan x="${r1(rcx + 10)}" y="${r1(topY + li * 16.5)}">${esc(ln)}</tspan>`).join('');
          out.push(`<text font-size="12.5" font-weight="${ci === 0 ? 600 : 500}" fill="${p.text}" text-anchor="start" dominant-baseline="middle">${spans}</text>`);
        }
        rcx += cw;
      });
      ry += rh;
    });
    out.push(`</g></g>`);
  }
  if (L.waveSlot) {
    const { x0, x1, y0, y1, waves, showLength, showAmp } = L.waveSlot;
    const plotW = x1 - x0;
    const midY = (y0 + y1) / 2;
    const maxAmpPx = (y0 - y1) / 2 - 14;
    out.push(`<g class="dg-wave">`);
    out.push(`<rect x="${r1(x0)}" y="${r1(y1)}" width="${r1(plotW)}" height="${r1(y0 - y1)}" rx="10" fill="${p.tones[0].soft}" fill-opacity="0.55" stroke="${p.tones[0].stroke}" stroke-opacity="0.25"/>`);
    out.push(`<line x1="${r1(x0)}" y1="${r1(midY)}" x2="${r1(x1 + 6)}" y2="${r1(midY)}" stroke="${p.muted}" stroke-width="1.6" marker-end="url(#${id}-m)"/>`);
    out.push(`<line x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x0)}" y2="${r1(y1 - 4)}" stroke="${p.muted}" stroke-width="1.6" marker-end="url(#${id}-m)"/>`);
    out.push(`<g clip-path="url(#${id}-wc)">`);
    waves.forEach((w) => {
      const t = tn(w.tone);
      const period = plotW / w.freq;
      const ampPx = maxAmpPx * w.amp;
      const samples = 96;
      const startX = x0 - period;
      const span = plotW + period;
      const pts: string[] = [];
      for (let k = 0; k <= samples; k++) {
        const px = startX + (span * k) / samples;
        const py = midY - ampPx * Math.sin(((px - x0) / period) * 2 * Math.PI);
        pts.push(`${k === 0 ? 'M' : 'L'}${r1(px)} ${r1(py)}`);
      }
      const dur = Math.max(1.8, 3.8 / Math.sqrt(w.freq)).toFixed(2);
      const runAttr = anim ? ` class="dg-wave-run" style="--wave-shift:${r1(period)}px;animation-duration:${dur}s"` : '';
      out.push(`<path${runAttr} d="${pts.join(' ')}" fill="none" stroke="${t.line}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    });
    out.push(`</g>`);
    const w0 = waves[0];
    if (w0) {
      const period = plotW / w0.freq;
      const ampPx = maxAmpPx * w0.amp;
      const pk1 = x0 + period * 0.25;
      const pk2 = x0 + period * 1.25;
      if (showLength && period <= plotW * 0.96) {
        const lx1 = pk2 <= x1 - 8 ? pk1 : x0 + 6;
        const lx2 = pk2 <= x1 - 8 ? pk2 : x0 + 6 + period;
        const ly = Math.max(y1 + 11, midY - ampPx - 10);
        const mx = (lx1 + lx2) / 2;
        out.push(`<line x1="${r1(lx1)}" y1="${r1(ly)}" x2="${r1(lx2)}" y2="${r1(ly)}" stroke="${p.tones[2].line}" stroke-width="1.8" marker-start="url(#${id}-b3)" marker-end="url(#${id}-b3)"/>`);
        out.push(`<rect x="${r1(mx - 12)}" y="${r1(ly - 9)}" width="24" height="18" rx="9" fill="${p.tones[2].soft}" stroke="${p.tones[2].line}" stroke-width="1.2"/>`);
        out.push(`<text x="${r1(mx)}" y="${r1(ly)}" font-size="12" font-weight="800" fill="${p.tones[2].line}" text-anchor="middle" dominant-baseline="central">λ</text>`);
      }
      if (showAmp && pk1 <= x1 - 16) {
        const topY = midY - ampPx;
        const ay = (midY + topY) / 2;
        out.push(`<line x1="${r1(pk1)}" y1="${r1(midY - 2)}" x2="${r1(pk1)}" y2="${r1(topY + 2)}" stroke="${p.tones[1].line}" stroke-width="1.8" stroke-dasharray="3 2" marker-start="url(#${id}-b2)" marker-end="url(#${id}-b2)"/>`);
        out.push(`<rect x="${r1(pk1 + 6)}" y="${r1(ay - 9)}" width="20" height="18" rx="9" fill="${p.tones[1].soft}" stroke="${p.tones[1].line}" stroke-width="1.2"/>`);
        out.push(`<text x="${r1(pk1 + 16)}" y="${r1(ay)}" font-size="11.5" font-weight="800" fill="${p.tones[1].line}" text-anchor="middle" dominant-baseline="central">A</text>`);
      }
    }
    out.push(`</g>`);
  }
  if (L.timelineSlot) {
    const { top, bottom, x0, x1, lineY, events } = L.timelineSlot;
    out.push(`<g class="dg-timeline">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    out.push(`<rect x="${r1(x0 - 10)}" y="${r1(lineY - 3)}" width="${r1(x1 - x0 + 30)}" height="6" rx="3" fill="url(#${id}-nlg)" fill-opacity="0.88"/>`);
    out.push(`<polygon points="${r1(x1 + 19)},${r1(lineY - 5.5)} ${r1(x1 + 29)},${r1(lineY)} ${r1(x1 + 19)},${r1(lineY + 5.5)}" fill="${p.tones[4].line}"/>`);
    events.forEach((ev, idx) => {
      const t = tn(ev.tone);
      const yStart = ev.up ? lineY - 9 : lineY + 9;
      const dPath =
        Math.abs(ev.targetCx - ev.x) < 1.5
          ? `M ${r1(ev.x)} ${r1(yStart)} L ${r1(ev.x)} ${r1(ev.stemEndY)}`
          : `M ${r1(ev.x)} ${r1(yStart)} C ${r1(ev.x)} ${r1((yStart + ev.stemEndY) / 2)}, ${r1(ev.targetCx)} ${r1((yStart + ev.stemEndY) / 2)}, ${r1(ev.targetCx)} ${r1(ev.stemEndY)}`;
      const lineCls = anim ? ` class="dg-anim-line" style="animation-delay:${dly(0.18, idx, 0.07, 0.72)}s"` : '';
      const dotCls = anim ? ` class="dg-anim-dot" style="animation-delay:${dly(0.14, idx, 0.07, 0.7)}s"` : '';
      out.push(`<path${lineCls} d="${dPath}" fill="none" stroke="${t.line}" stroke-width="1.8" stroke-opacity="0.72" stroke-linecap="round"/>`);
      out.push(`<g${dotCls}><circle cx="${r1(ev.x)}" cy="${r1(lineY)}" r="10" fill="${t.line}" fill-opacity="0.22"/><circle cx="${r1(ev.x)}" cy="${r1(lineY)}" r="5.5" fill="${t.line}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/></g>`);
    });
    out.push(`</g>`);
  }
  if (L.barsSlot) {
    const { top, bottom, x0, maxW, rows } = L.barsSlot;
    out.push(`<g class="dg-bars">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      const gx = x0 + maxW * f;
      out.push(`<line x1="${r1(gx)}" y1="${r1(top + 10)}" x2="${r1(gx)}" y2="${r1(bottom - 10)}" stroke="${p.muted}" stroke-opacity="0.2" stroke-dasharray="3 3" stroke-width="1"/>`);
    });
    out.push(`<line x1="${r1(x0)}" y1="${r1(top + 10)}" x2="${r1(x0)}" y2="${r1(bottom - 10)}" stroke="${p.muted}" stroke-opacity="0.45" stroke-width="1.2"/>`);
    rows.forEach((row, idx) => {
      const t = tn(row.tone);
      const barY = row.y + row.h / 2 - 11;
      out.push(`<rect x="${r1(x0)}" y="${r1(barY)}" width="${r1(maxW)}" height="22" rx="8" fill="${t.soft}" fill-opacity="0.55"/>`);
      const barAttr = anim ? ` class="dg-anim-bar" style="animation-delay:${dly(0.12, idx, 0.08, 0.85)}s"` : '';
      out.push(`<rect${barAttr} x="${r1(x0)}" y="${r1(barY)}" width="${r1(row.bw)}" height="22" rx="8" fill="${row.isTop ? t.accent : t.line}" fill-opacity="${row.isTop ? 1 : 0.88}"${row.isTop ? ` filter="url(#${id}-s)"` : ''}/>`);
    });
    out.push(`</g>`);
  }
  if (L.pieSlot) {
    const { top, bottom, cx, cy, rOut, rIn, centerLabel, legendX, legendW, slices } = L.pieSlot;
    const sep = p.bg || p.onAccent;
    out.push(`<g class="dg-pie">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    slices.forEach((sl, idx) => {
      const t = tn(sl.tone);
      const pieAttr = anim ? ` class="dg-anim-pie" style="transform-origin:${r1(cx)}px ${r1(cy)}px;animation-delay:${dly(0.08, idx, 0.08, 0.85)}s"` : '';
      if (sl.a1 - sl.a0 >= Math.PI * 1.999) {
        const ring = `M ${r1(cx + rOut)} ${r1(cy)} A ${r1(rOut)} ${r1(rOut)} 0 1 0 ${r1(cx - rOut)} ${r1(cy)} A ${r1(rOut)} ${r1(rOut)} 0 1 0 ${r1(cx + rOut)} ${r1(cy)} M ${r1(cx + rIn)} ${r1(cy)} A ${r1(rIn)} ${r1(rIn)} 0 1 1 ${r1(cx - rIn)} ${r1(cy)} A ${r1(rIn)} ${r1(rIn)} 0 1 1 ${r1(cx + rIn)} ${r1(cy)} Z`;
        out.push(`<path${pieAttr} d="${ring}" fill-rule="evenodd" fill="${t.line}" stroke="${sep}" stroke-width="1.8" filter="url(#${id}-s)"/>`);
      } else {
        const p1x = cx + rOut * Math.cos(sl.a0), p1y = cy + rOut * Math.sin(sl.a0);
        const p2x = cx + rOut * Math.cos(sl.a1), p2y = cy + rOut * Math.sin(sl.a1);
        const p3x = cx + rIn * Math.cos(sl.a1), p3y = cy + rIn * Math.sin(sl.a1);
        const p4x = cx + rIn * Math.cos(sl.a0), p4y = cy + rIn * Math.sin(sl.a0);
        const large = sl.a1 - sl.a0 > Math.PI ? 1 : 0;
        const arc = `M ${r1(p1x)} ${r1(p1y)} A ${r1(rOut)} ${r1(rOut)} 0 ${large} 1 ${r1(p2x)} ${r1(p2y)} L ${r1(p3x)} ${r1(p3y)} A ${r1(rIn)} ${r1(rIn)} 0 ${large} 0 ${r1(p4x)} ${r1(p4y)} Z`;
        out.push(`<path${pieAttr} d="${arc}" fill="${t.line}" fill-opacity="0.92" stroke="${sep}" stroke-width="1.8" stroke-linejoin="round" filter="url(#${id}-s)"/>`);
      }
      out.push(`<rect x="${r1(legendX)}" y="${r1(sl.ly)}" width="${r1(legendW)}" height="${r1(sl.lh)}" rx="10" fill="${t.node}" fill-opacity="0.72" stroke="${t.stroke}" stroke-opacity="0.45" stroke-width="1"/>`);
      out.push(`<circle cx="${r1(legendX + 14)}" cy="${r1(sl.ly + sl.lh / 2)}" r="5" fill="${t.line}"/>`);
      sl.labelLines.forEach((ln, li) => {
        const ty = sl.ly + (sl.lh - sl.labelLines.length * 16) / 2 + li * 16 + 8;
        out.push(`<text x="${r1(legendX + 26)}" y="${r1(ty)}" font-size="12.5" font-weight="600" fill="${p.text}" text-anchor="start" dominant-baseline="central">${esc(ln)}</text>`);
      });
      const pctText = `${sl.pct} %`;
      out.push(`<rect x="${r1(legendX + legendW - 48)}" y="${r1(sl.ly + sl.lh / 2 - 10)}" width="40" height="20" rx="10" fill="${t.soft}" stroke="${t.line}" stroke-opacity="0.55" stroke-width="1"/>`);
      out.push(`<text x="${r1(legendX + legendW - 28)}" y="${r1(sl.ly + sl.lh / 2)}" font-size="11.5" font-weight="800" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(pctText)}</text>`);
    });
    out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rIn - 2)}" fill="${p.tones[0].soft}" fill-opacity="0.55"/>`);
    out.push(`<text x="${r1(cx)}" y="${r1(cy)}" font-size="14" font-weight="800" fill="${p.muted}" text-anchor="middle" dominant-baseline="central">${esc(centerLabel)}</text>`);
    out.push(`</g>`);
  }
  if (L.tableSlot) {
    const ts = L.tableSlot;
    const t0 = tn(1);
    out.push(`<g class="dg-table"${anim ? ' style="animation-delay:0.06s"' : ''}>`);
    out.push(`<rect x="${r1(ts.x)}" y="${r1(ts.y)}" width="${r1(ts.w)}" height="${r1(ts.totalH)}" rx="12" fill="${t0.node}" stroke="${t0.stroke}" stroke-opacity="0.7" stroke-width="1.4" filter="url(#${id}-s)"/>`);
    out.push(`<g clip-path="url(#${id}-tc)">`);
    out.push(`<rect x="${r1(ts.x)}" y="${r1(ts.y)}" width="${r1(ts.w)}" height="${r1(ts.headerH)}" fill="${t0.soft}"/>`);
    let cx = ts.x;
    ts.colWidths.forEach((cw, ci) => {
      const colTone = tn((ci % 5) + 1);
      out.push(`<rect x="${r1(cx + 8)}" y="${r1(ts.y + ts.headerH - 2.5)}" width="${r1(Math.max(12, cw - 16))}" height="2.5" rx="1.2" fill="${colTone.line}" fill-opacity="0.78"/>`);
      const ls = ts.headersWrapped[ci];
      const topY = ts.y + ts.headerH / 2 - ((ls.length - 1) * 17) / 2;
      const spans = ls.map((ln, li) => `<tspan x="${r1(cx + 10)}" y="${r1(topY + li * 17)}">${esc(ln)}</tspan>`).join('');
      out.push(`<text font-size="13" font-weight="700" fill="${p.text}" text-anchor="start" dominant-baseline="middle">${spans}</text>`);
      if (ci > 0) {
        out.push(`<line x1="${r1(cx)}" y1="${r1(ts.y)}" x2="${r1(cx)}" y2="${r1(ts.y + ts.totalH)}" stroke="${t0.stroke}" stroke-opacity="0.28" stroke-width="1"/>`);
      }
      cx += cw;
    });
    out.push(`<line x1="${r1(ts.x)}" y1="${r1(ts.y + ts.headerH)}" x2="${r1(ts.x + ts.w)}" y2="${r1(ts.y + ts.headerH)}" stroke="${t0.line}" stroke-opacity="0.55" stroke-width="1.3"/>`);
    let ry = ts.y + ts.headerH;
    ts.rowsWrapped.forEach((rCols, ri) => {
      const rh = ts.rowHeights[ri];
      if (ri % 2 === 1) {
        out.push(`<rect x="${r1(ts.x)}" y="${r1(ry)}" width="${r1(ts.w)}" height="${r1(rh)}" fill="${t0.soft}" fill-opacity="0.34"/>`);
      }
      if (ri > 0) {
        out.push(`<line x1="${r1(ts.x)}" y1="${r1(ry)}" x2="${r1(ts.x + ts.w)}" y2="${r1(ry)}" stroke="${t0.stroke}" stroke-opacity="0.24" stroke-width="1"/>`);
      }
      let rcx = ts.x;
      rCols.forEach((ls, ci) => {
        const cw = ts.colWidths[ci];
        if (ls.length) {
          const topY = ry + rh / 2 - ((ls.length - 1) * 16.5) / 2;
          const spans = ls.map((ln, li) => `<tspan x="${r1(rcx + 10)}" y="${r1(topY + li * 16.5)}">${esc(ln)}</tspan>`).join('');
          out.push(`<text font-size="12.5" font-weight="${ci === 0 ? 600 : 500}" fill="${p.text}" text-anchor="start" dominant-baseline="middle">${spans}</text>`);
        }
        rcx += cw;
      });
      ry += rh;
    });
    out.push(`</g></g>`);
  }
  if (L.balanceSlot) {
    const { cx, y: by, tilt, leftLabel, rightLabel, fulcrum } = L.balanceSlot;
    const pivotY = by + 54;
    const baseY = by + 122;
    const arm = 164;
    const panDrop = 46;
    const lx = cx - arm + 16, rx = cx + arm - 16;
    const short = (t: string) => (t.length > 16 ? t.slice(0, 15) + '…' : t);
    const t1 = tn(1), t2 = tn(2), t3 = tn(3);
    out.push(`<g class="dg-balance">`);
    // Base & fulcrum
    out.push(`<rect x="${r1(cx - 58)}" y="${r1(baseY)}" width="116" height="10" rx="5" fill="${t3.accent}"/>`);
    out.push(`<polygon points="${r1(cx)},${r1(pivotY)} ${r1(cx - 24)},${r1(baseY)} ${r1(cx + 24)},${r1(baseY)}" fill="${t3.node}" stroke="${t3.stroke}" stroke-width="2" stroke-linejoin="round"/>`);
    if (fulcrum) {
      const fw = Math.min(200, Math.max(76, fulcrum.length * 7.2 + 22));
      out.push(`<rect x="${r1(cx - fw / 2)}" y="${r1(baseY + 14)}" width="${r1(fw)}" height="20" rx="10" fill="${t3.soft}" stroke="${t3.stroke}" stroke-width="1.2"/>`);
      out.push(`<text x="${r1(cx)}" y="${r1(baseY + 24)}" font-size="11.5" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(fulcrum)}</text>`);
    }
    // Tilting beam + gravity-aligned pans
    out.push(`<g class="dg-bal-beam" style="transform-origin:${r1(cx)}px ${r1(pivotY)}px;transform:rotate(${tilt}deg)">`);
    out.push(`<rect x="${r1(cx - arm)}" y="${r1(pivotY - 4.5)}" width="${r1(arm * 2)}" height="9" rx="4.5" fill="${t1.accent}" filter="url(#${id}-s)"/>`);
    // Left hanging pan
    out.push(`<g transform="rotate(${-tilt} ${r1(lx)} ${r1(pivotY)})">`);
    out.push(`<line x1="${r1(lx)}" y1="${r1(pivotY + 3)}" x2="${r1(lx - 34)}" y2="${r1(pivotY + panDrop)}" stroke="${t1.line}" stroke-width="1.6"/>`);
    out.push(`<line x1="${r1(lx)}" y1="${r1(pivotY + 3)}" x2="${r1(lx + 34)}" y2="${r1(pivotY + panDrop)}" stroke="${t1.line}" stroke-width="1.6"/>`);
    out.push(`<path d="M ${r1(lx - 44)} ${r1(pivotY + panDrop)} Q ${r1(lx)} ${r1(pivotY + panDrop + 20)} ${r1(lx + 44)} ${r1(pivotY + panDrop)} Z" fill="${t1.node}" stroke="${t1.stroke}" stroke-width="2"/>`);
    out.push(`<rect x="${r1(lx - 46)}" y="${r1(pivotY + panDrop - 24)}" width="92" height="20" rx="10" fill="${t1.soft}" stroke="${t1.stroke}" stroke-width="1.2"/>`);
    out.push(`<text x="${r1(lx)}" y="${r1(pivotY + panDrop - 14)}" font-size="11" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(short(leftLabel))}</text>`);
    out.push(`</g>`);
    // Right hanging pan
    out.push(`<g transform="rotate(${-tilt} ${r1(rx)} ${r1(pivotY)})">`);
    out.push(`<line x1="${r1(rx)}" y1="${r1(pivotY + 3)}" x2="${r1(rx - 34)}" y2="${r1(pivotY + panDrop)}" stroke="${t2.line}" stroke-width="1.6"/>`);
    out.push(`<line x1="${r1(rx)}" y1="${r1(pivotY + 3)}" x2="${r1(rx + 34)}" y2="${r1(pivotY + panDrop)}" stroke="${t2.line}" stroke-width="1.6"/>`);
    out.push(`<path d="M ${r1(rx - 44)} ${r1(pivotY + panDrop)} Q ${r1(rx)} ${r1(pivotY + panDrop + 20)} ${r1(rx + 44)} ${r1(pivotY + panDrop)} Z" fill="${t2.node}" stroke="${t2.stroke}" stroke-width="2"/>`);
    out.push(`<rect x="${r1(rx - 46)}" y="${r1(pivotY + panDrop - 24)}" width="92" height="20" rx="10" fill="${t2.soft}" stroke="${t2.stroke}" stroke-width="1.2"/>`);
    out.push(`<text x="${r1(rx)}" y="${r1(pivotY + panDrop - 14)}" font-size="11" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(short(rightLabel))}</text>`);
    out.push(`</g>`);
    out.push(`<circle cx="${r1(cx)}" cy="${r1(pivotY)}" r="7" fill="${p.onAccent}" stroke="${t1.accent}" stroke-width="2.6"/>`);
    out.push(`</g></g>`);
  }
  if (L.numberlineSlot) {
    const { top, bottom, x0, x1, lineY, ticks, minorXs, ranges, marks } = L.numberlineSlot;
    const hasBelowRangeLabel = ranges.some((r) => r.labelBelow);
    const tickTextY = ranges.length ? (hasBelowRangeLabel ? lineY + 60 : lineY + 46) : lineY + 23;
    out.push(`<g class="dg-numberline">`);
    // 1. Soft rounded backdrop plate
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    // 2. Range bands (if any)
    for (const rg of ranges) {
      const t = tn(rg.tone);
      out.push(`<rect x="${r1(rg.x0)}" y="${r1(rg.y)}" width="${r1(rg.x1 - rg.x0)}" height="${r1(rg.h)}" rx="7" fill="${t.soft}" stroke="${t.line}" stroke-opacity="0.55" stroke-width="1.2"/>`);
      const rCx = (rg.x0 + rg.x1) / 2;
      const rTy = rg.labelBelow ? rg.y + rg.h + 13 : rg.y + rg.h / 2;
      out.push(`<text x="${r1(rCx)}" y="${r1(rTy)}" font-size="11.5" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(rg.label)}</text>`);
    }
    // 3. Axis track & cleanly separated arrowhead
    out.push(`<rect x="${r1(x0 - 10)}" y="${r1(lineY - 3)}" width="${r1(x1 - x0 + 30)}" height="6" rx="3" fill="url(#${id}-nlg)" fill-opacity="0.88"/>`);
    out.push(`<polygon points="${r1(x1 + 19)},${r1(lineY - 5.5)} ${r1(x1 + 29)},${r1(lineY)} ${r1(x1 + 19)},${r1(lineY + 5.5)}" fill="${p.tones[4].line}"/>`);
    // 4. Minor integer notches
    for (const vx of minorXs) {
      out.push(`<line x1="${r1(vx)}" y1="${r1(lineY - 3)}" x2="${r1(vx)}" y2="${r1(lineY + 3)}" stroke="${p.bg || p.onAccent}" stroke-opacity="0.45" stroke-width="1.5"/>`);
    }
    // 5. Major ticks & numbers
    for (const tk of ticks) {
      out.push(`<line x1="${r1(tk.x)}" y1="${r1(lineY + 4)}" x2="${r1(tk.x)}" y2="${r1(lineY + 10)}" stroke="${p.muted}" stroke-opacity="0.7" stroke-width="1.4" stroke-linecap="round"/>`);
      const lx = Math.min(W - PAD - 20, Math.max(PAD + 20, tk.x));
      out.push(`<text x="${r1(lx)}" y="${r1(tickTextY)}" font-size="11.5" font-weight="600" fill="${p.muted}" text-anchor="middle" dominant-baseline="central">${esc(tk.label)}</text>`);
    }
    // 6. Stems, halo pins & callout pills
    marks.forEach((m, idx) => {
      const t = tn(m.tone);
      const pillCx = m.px + m.pw / 2;
      const yStart = lineY - 9;
      const yEnd = m.py + m.ph + 1;
      const dPath =
        Math.abs(pillCx - m.mx) < 1.5
          ? `M ${r1(m.mx)} ${r1(yStart)} L ${r1(m.mx)} ${r1(yEnd)}`
          : `M ${r1(m.mx)} ${r1(yStart)} C ${r1(m.mx)} ${r1((yStart + yEnd) / 2)}, ${r1(pillCx)} ${r1((yStart + yEnd) / 2)}, ${r1(pillCx)} ${r1(yEnd)}`;
      const lineCls = anim ? ` class="dg-anim-line" style="animation-delay:${dly(0.18, idx, 0.08, 0.72)}s"` : '';
      const dotCls = anim ? ` class="dg-anim-dot" style="animation-delay:${dly(0.14, idx, 0.08, 0.7)}s"` : '';
      const boxCls = anim ? ` class="dg-anim-box" style="animation-delay:${dly(0.22, idx, 0.08, 0.75)}s"` : '';
      out.push(`<path${lineCls} d="${dPath}" fill="none" stroke="${t.line}" stroke-width="1.8" stroke-opacity="0.72" stroke-linecap="round"/>`);
      out.push(`<g${dotCls}><circle cx="${r1(m.mx)}" cy="${r1(lineY)}" r="10.5" fill="${t.line}" fill-opacity="0.22"/><circle cx="${r1(m.mx)}" cy="${r1(lineY)}" r="5.8" fill="${t.line}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/></g>`);
      out.push(`<g${boxCls}><rect x="${r1(m.px)}" y="${r1(m.py)}" width="${r1(m.pw)}" height="${r1(m.ph)}" rx="10" fill="${t.node}" stroke="${t.line}" stroke-opacity="0.72" stroke-width="1.4" filter="url(#${id}-s)"/>`);
      m.lines.forEach((ln, li) => {
        const ty = m.py + (m.ph - m.lines.length * 15) / 2 + li * 15 + 7.5;
        out.push(`<text x="${r1(pillCx)}" y="${r1(ty)}" font-size="12" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(ln)}</text>`);
      });
      out.push(`</g>`);
    });
    out.push(`</g>`);
  }
  if (L.timelineSlot) {
    const { top, bottom, x0, x1, lineY, events } = L.timelineSlot;
    out.push(`<g class="dg-timeline">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    out.push(`<rect x="${r1(x0 - 10)}" y="${r1(lineY - 3)}" width="${r1(x1 - x0 + 30)}" height="6" rx="3" fill="url(#${id}-nlg)" fill-opacity="0.88"/>`);
    out.push(`<polygon points="${r1(x1 + 19)},${r1(lineY - 5.5)} ${r1(x1 + 29)},${r1(lineY)} ${r1(x1 + 19)},${r1(lineY + 5.5)}" fill="${p.tones[4].line}"/>`);
    events.forEach((ev, idx) => {
      const t = tn(ev.tone);
      const yStart = ev.up ? lineY - 9 : lineY + 9;
      const dPath =
        Math.abs(ev.targetCx - ev.x) < 1.5
          ? `M ${r1(ev.x)} ${r1(yStart)} L ${r1(ev.x)} ${r1(ev.stemEndY)}`
          : `M ${r1(ev.x)} ${r1(yStart)} C ${r1(ev.x)} ${r1((yStart + ev.stemEndY) / 2)}, ${r1(ev.targetCx)} ${r1((yStart + ev.stemEndY) / 2)}, ${r1(ev.targetCx)} ${r1(ev.stemEndY)}`;
      const lineCls = anim ? ` class="dg-anim-line" style="animation-delay:${dly(0.18, idx, 0.07, 0.72)}s"` : '';
      const dotCls = anim ? ` class="dg-anim-dot" style="animation-delay:${dly(0.14, idx, 0.07, 0.7)}s"` : '';
      out.push(`<path${lineCls} d="${dPath}" fill="none" stroke="${t.line}" stroke-width="1.8" stroke-opacity="0.72" stroke-linecap="round"/>`);
      out.push(`<g${dotCls}><circle cx="${r1(ev.x)}" cy="${r1(lineY)}" r="10" fill="${t.line}" fill-opacity="0.22"/><circle cx="${r1(ev.x)}" cy="${r1(lineY)}" r="5.5" fill="${t.line}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/></g>`);
    });
    out.push(`</g>`);
  }
  if (L.barsSlot) {
    const { top, bottom, x0, maxW, rows } = L.barsSlot;
    out.push(`<g class="dg-bars">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      const gx = x0 + maxW * f;
      out.push(`<line x1="${r1(gx)}" y1="${r1(top + 10)}" x2="${r1(gx)}" y2="${r1(bottom - 10)}" stroke="${p.muted}" stroke-opacity="0.2" stroke-dasharray="3 3" stroke-width="1"/>`);
    });
    out.push(`<line x1="${r1(x0)}" y1="${r1(top + 10)}" x2="${r1(x0)}" y2="${r1(bottom - 10)}" stroke="${p.muted}" stroke-opacity="0.45" stroke-width="1.2"/>`);
    rows.forEach((row, idx) => {
      const t = tn(row.tone);
      const barY = row.y + row.h / 2 - 11;
      out.push(`<rect x="${r1(x0)}" y="${r1(barY)}" width="${r1(maxW)}" height="22" rx="8" fill="${t.soft}" fill-opacity="0.55"/>`);
      const barAttr = anim ? ` class="dg-anim-bar" style="animation-delay:${dly(0.12, idx, 0.08, 0.85)}s"` : '';
      out.push(`<rect${barAttr} x="${r1(x0)}" y="${r1(barY)}" width="${r1(row.bw)}" height="22" rx="8" fill="${row.isTop ? t.accent : t.line}" fill-opacity="${row.isTop ? 1 : 0.88}"${row.isTop ? ` filter="url(#${id}-s)"` : ''}/>`);
    });
    out.push(`</g>`);
  }
  if (L.pieSlot) {
    const { top, bottom, cx, cy, rOut, rIn, centerLabel, legendX, legendW, slices } = L.pieSlot;
    const sep = p.bg || p.onAccent;
    out.push(`<g class="dg-pie">`);
    out.push(`<rect x="${PAD}" y="${r1(top)}" width="${W - 2 * PAD}" height="${r1(bottom - top)}" rx="14" fill="${p.tones[0].soft}" fill-opacity="0.42" stroke="${p.tones[0].stroke}" stroke-opacity="0.22" stroke-width="1.1"/>`);
    slices.forEach((sl, idx) => {
      const t = tn(sl.tone);
      const pieAttr = anim ? ` class="dg-anim-pie" style="transform-origin:${r1(cx)}px ${r1(cy)}px;animation-delay:${dly(0.08, idx, 0.08, 0.85)}s"` : '';
      if (sl.a1 - sl.a0 >= Math.PI * 1.999) {
        const ring = `M ${r1(cx + rOut)} ${r1(cy)} A ${r1(rOut)} ${r1(rOut)} 0 1 0 ${r1(cx - rOut)} ${r1(cy)} A ${r1(rOut)} ${r1(rOut)} 0 1 0 ${r1(cx + rOut)} ${r1(cy)} M ${r1(cx + rIn)} ${r1(cy)} A ${r1(rIn)} ${r1(rIn)} 0 1 1 ${r1(cx - rIn)} ${r1(cy)} A ${r1(rIn)} ${r1(rIn)} 0 1 1 ${r1(cx + rIn)} ${r1(cy)} Z`;
        out.push(`<path${pieAttr} d="${ring}" fill-rule="evenodd" fill="${t.line}" stroke="${sep}" stroke-width="1.8" filter="url(#${id}-s)"/>`);
      } else {
        const p1x = cx + rOut * Math.cos(sl.a0), p1y = cy + rOut * Math.sin(sl.a0);
        const p2x = cx + rOut * Math.cos(sl.a1), p2y = cy + rOut * Math.sin(sl.a1);
        const p3x = cx + rIn * Math.cos(sl.a1), p3y = cy + rIn * Math.sin(sl.a1);
        const p4x = cx + rIn * Math.cos(sl.a0), p4y = cy + rIn * Math.sin(sl.a0);
        const large = sl.a1 - sl.a0 > Math.PI ? 1 : 0;
        const arc = `M ${r1(p1x)} ${r1(p1y)} A ${r1(rOut)} ${r1(rOut)} 0 ${large} 1 ${r1(p2x)} ${r1(p2y)} L ${r1(p3x)} ${r1(p3y)} A ${r1(rIn)} ${r1(rIn)} 0 ${large} 0 ${r1(p4x)} ${r1(p4y)} Z`;
        out.push(`<path${pieAttr} d="${arc}" fill="${t.line}" fill-opacity="0.92" stroke="${sep}" stroke-width="1.8" stroke-linejoin="round" filter="url(#${id}-s)"/>`);
      }
      out.push(`<rect x="${r1(legendX)}" y="${r1(sl.ly)}" width="${r1(legendW)}" height="${r1(sl.lh)}" rx="10" fill="${t.node}" fill-opacity="0.72" stroke="${t.stroke}" stroke-opacity="0.45" stroke-width="1"/>`);
      out.push(`<circle cx="${r1(legendX + 14)}" cy="${r1(sl.ly + sl.lh / 2)}" r="5" fill="${t.line}"/>`);
      sl.labelLines.forEach((ln, li) => {
        const ty = sl.ly + (sl.lh - sl.labelLines.length * 16) / 2 + li * 16 + 8;
        out.push(`<text x="${r1(legendX + 26)}" y="${r1(ty)}" font-size="12.5" font-weight="600" fill="${p.text}" text-anchor="start" dominant-baseline="central">${esc(ln)}</text>`);
      });
      const pctText = `${sl.pct} %`;
      out.push(`<rect x="${r1(legendX + legendW - 48)}" y="${r1(sl.ly + sl.lh / 2 - 10)}" width="40" height="20" rx="10" fill="${t.soft}" stroke="${t.line}" stroke-opacity="0.55" stroke-width="1"/>`);
      out.push(`<text x="${r1(legendX + legendW - 28)}" y="${r1(sl.ly + sl.lh / 2)}" font-size="11.5" font-weight="800" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(pctText)}</text>`);
    });
    out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rIn - 2)}" fill="${p.tones[0].soft}" fill-opacity="0.55"/>`);
    out.push(`<text x="${r1(cx)}" y="${r1(cy)}" font-size="14" font-weight="800" fill="${p.muted}" text-anchor="middle" dominant-baseline="central">${esc(centerLabel)}</text>`);
    out.push(`</g>`);
  }
  if (L.tableSlot) {
    const ts = L.tableSlot;
    const t0 = tn(1);
    out.push(`<g class="dg-table"${anim ? ' style="animation-delay:0.06s"' : ''}>`);
    out.push(`<rect x="${r1(ts.x)}" y="${r1(ts.y)}" width="${r1(ts.w)}" height="${r1(ts.totalH)}" rx="12" fill="${t0.node}" stroke="${t0.stroke}" stroke-opacity="0.7" stroke-width="1.4" filter="url(#${id}-s)"/>`);
    out.push(`<g clip-path="url(#${id}-tc)">`);
    out.push(`<rect x="${r1(ts.x)}" y="${r1(ts.y)}" width="${r1(ts.w)}" height="${r1(ts.headerH)}" fill="${t0.soft}"/>`);
    let cx = ts.x;
    ts.colWidths.forEach((cw, ci) => {
      const colTone = tn((ci % 5) + 1);
      out.push(`<rect x="${r1(cx + 8)}" y="${r1(ts.y + ts.headerH - 2.5)}" width="${r1(Math.max(12, cw - 16))}" height="2.5" rx="1.2" fill="${colTone.line}" fill-opacity="0.78"/>`);
      const ls = ts.headersWrapped[ci];
      const topY = ts.y + ts.headerH / 2 - ((ls.length - 1) * 17) / 2;
      const spans = ls.map((ln, li) => `<tspan x="${r1(cx + 10)}" y="${r1(topY + li * 17)}">${esc(ln)}</tspan>`).join('');
      out.push(`<text font-size="13" font-weight="700" fill="${p.text}" text-anchor="start" dominant-baseline="middle">${spans}</text>`);
      if (ci > 0) {
        out.push(`<line x1="${r1(cx)}" y1="${r1(ts.y)}" x2="${r1(cx)}" y2="${r1(ts.y + ts.totalH)}" stroke="${t0.stroke}" stroke-opacity="0.28" stroke-width="1"/>`);
      }
      cx += cw;
    });
    out.push(`<line x1="${r1(ts.x)}" y1="${r1(ts.y + ts.headerH)}" x2="${r1(ts.x + ts.w)}" y2="${r1(ts.y + ts.headerH)}" stroke="${t0.line}" stroke-opacity="0.55" stroke-width="1.3"/>`);
    let ry = ts.y + ts.headerH;
    ts.rowsWrapped.forEach((rCols, ri) => {
      const rh = ts.rowHeights[ri];
      if (ri % 2 === 1) {
        out.push(`<rect x="${r1(ts.x)}" y="${r1(ry)}" width="${r1(ts.w)}" height="${r1(rh)}" fill="${t0.soft}" fill-opacity="0.34"/>`);
      }
      if (ri > 0) {
        out.push(`<line x1="${r1(ts.x)}" y1="${r1(ry)}" x2="${r1(ts.x + ts.w)}" y2="${r1(ry)}" stroke="${t0.stroke}" stroke-opacity="0.24" stroke-width="1"/>`);
      }
      let rcx = ts.x;
      rCols.forEach((ls, ci) => {
        const cw = ts.colWidths[ci];
        if (ls.length) {
          const topY = ry + rh / 2 - ((ls.length - 1) * 16.5) / 2;
          const spans = ls.map((ln, li) => `<tspan x="${r1(rcx + 10)}" y="${r1(topY + li * 16.5)}">${esc(ln)}</tspan>`).join('');
          out.push(`<text font-size="12.5" font-weight="${ci === 0 ? 600 : 500}" fill="${p.text}" text-anchor="start" dominant-baseline="middle">${spans}</text>`);
        }
        rcx += cw;
      });
      ry += rh;
    });
    out.push(`</g></g>`);
  }
  if (L.art?.length) {
    let artIdx = 0;
    const stepMatchArt = view?.upto !== undefined && L.art.length === stepBoxList.length;
    for (let ai = 0; ai < L.art.length; ai++) {
      const item = L.art[ai];
      const artMark = out.length;
      const t = tn(item.tone);
      const cx = r1(item.x + item.w / 2), cy = r1(item.y + item.h / 2);
      if (item.badge) {
        const rad = r1(Math.min(item.w, item.h) / 2);
        const fs = item.badge.length > 1 ? 11 : 15;
        const badgeCls = anim ? `dg-art dg-anim-badge${item.badge === 'VS' ? ' dg-vs-pulse' : ''}` : 'dg-art';
        const badgeStyle = anim ? ` style="animation-delay:${dly(0.12, artIdx++, 0.09, 0.85)}s"` : '';
        out.push(
          `<g class="${badgeCls}"${badgeStyle}><circle cx="${cx}" cy="${cy}" r="${rad}" fill="${t.accent}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/><text x="${cx}" y="${cy}" font-size="${fs}" font-weight="800" fill="${p.onAccent}" text-anchor="middle" dominant-baseline="central">${esc(item.badge)}</text></g>`,
        );
      } else {
        const artPal: IllustrationPalette = {
          accent: t.accent,
          node: t.node,
          stroke: t.stroke,
          text: p.text,
          onAccent: p.onAccent,
          berry: p.tones[1].line,
          amber: p.tones[2].line,
          blue: p.tones[3].line,
          violet: p.tones[4].line,
        };
        const inner = renderIllustration(item.icon, item.subject, item.x, item.y, item.w, item.h, artPal);
        if (anim) {
          const ent = dly(0.09, artIdx++, 0.09, 0.8);
          const liveDelay = (Number(ent) + 0.45).toFixed(2);
          const mot = illustrationMotion(item.icon, item.subject);
          out.push(
            `<g class="dg-art-wrap dg-anim-art" style="animation-delay:${ent}s"><g class="dg-art"${item.tilt ? ` transform="rotate(${item.tilt} ${cx} ${cy})"` : ''}><g class="dg-alive dg-alive-${mot}" style="animation-delay:${liveDelay}s">${inner}</g></g></g>`,
          );
        } else {
          out.push(item.tilt ? `<g class="dg-art" transform="rotate(${item.tilt} ${cx} ${cy})">${inner}</g>` : `<g class="dg-art">${inner}</g>`);
        }
      }
      if (stepMatchArt && out.length > artMark) {
        const on = ai < view!.upto!;
        out.splice(artMark, 0, `<g class="dg-build-line${on ? ' on' : ''}"${on ? '' : ' opacity="0"'}>`);
        out.push('</g>');
      }
    }
  }
  if (L.workspaceSlot) {
    const ws = L.workspaceSlot;
    const tBase = tn(1);
    const fk = (view?.focus ?? ws.highlight ?? '').toLowerCase();
    const hasFocus = !!fk && ws.regions.some((rg) => rg.id.toLowerCase() === fk);
    out.push(`<g class="dg-workspace">`);
    // Desktop window shell
    out.push(`<rect x="${r1(ws.x)}" y="${r1(ws.y)}" width="${r1(ws.w)}" height="${r1(ws.h)}" rx="14" fill="${tBase.soft}" stroke="${tBase.stroke}" stroke-opacity="0.55" stroke-width="1.4" filter="url(#${id}-s)"/>`);
    // Titlebar
    out.push(`<rect x="${r1(ws.x)}" y="${r1(ws.y)}" width="${r1(ws.w)}" height="30" rx="14" fill="${tBase.node}" fill-opacity="0.85"/>`);
    out.push(`<rect x="${r1(ws.x)}" y="${r1(ws.y + 18)}" width="${r1(ws.w)}" height="12" fill="${tBase.node}" fill-opacity="0.85"/>`);
    out.push(`<line x1="${r1(ws.x)}" y1="${r1(ws.y + 30)}" x2="${r1(ws.x + ws.w)}" y2="${r1(ws.y + 30)}" stroke="${tBase.stroke}" stroke-opacity="0.32" stroke-width="1"/>`);
    ['#ef4444', '#f59e0b', '#10b981'].forEach((c, idx) => {
      out.push(`<circle cx="${r1(ws.x + 16 + idx * 14)}" cy="${r1(ws.y + 15)}" r="4.2" fill="${c}" fill-opacity="0.88"/>`);
    });
    out.push(`<text x="${r1(ws.x + ws.w / 2)}" y="${r1(ws.y + 15)}" font-size="12" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="central">${esc(ws.app)}</text>`);
    // Interactive regions
    ws.regions.forEach((rg, rIdx) => {
      const t = tn(rg.tone);
      const isFocused = !!fk && rg.id.toLowerCase() === fk;
      const cls = ['dg-part', 'dg-ws-region', isFocused ? 'ps-focus focus' : hasFocus ? 'ps-dim' : ''].filter(Boolean).join(' ');
      const animAttr = anim ? ` style="animation-delay:${dly(0.08, rIdx, 0.08, 0.7)}s"` : '';
      const compactBar = rg.rh <= 40;
      const fill = isFocused ? t.node : t.soft;
      const strokeW = isFocused ? 2.4 : 1.3;
      const strokeOp = isFocused ? 1 : 0.65;
      out.push(`<g class="${cls}"${animAttr} data-part="${esc(rg.id)}" tabindex="0" role="button" aria-label="${esc(rg.label)}">`);
      out.push(`<rect x="${r1(rg.rx)}" y="${r1(rg.ry)}" width="${r1(rg.rw)}" height="${r1(rg.rh)}" rx="9" fill="${fill}" stroke="${isFocused ? t.accent : t.stroke}" stroke-opacity="${strokeOp}" stroke-width="${strokeW}"/>`);
      if (compactBar) {
        const pillText = rg.items?.length ? `${rg.label}: ${rg.items[0]}` : rg.label;
        const maxCh = Math.max(10, Math.floor((rg.rw - 20) / 6.5));
        const shown = pillText.length > maxCh ? pillText.slice(0, maxCh - 1) + '…' : pillText;
        out.push(`<text x="${r1(rg.rx + 10)}" y="${r1(rg.ry + rg.rh / 2)}" font-size="11.5" font-weight="700" fill="${isFocused ? t.accent : p.text}" dominant-baseline="central">${esc(shown)}</text>`);
      } else {
        const headMaxCh = Math.max(8, Math.floor((rg.rw - 18) / 7.2));
        const headLabel = rg.label.length > headMaxCh ? rg.label.slice(0, headMaxCh - 1) + '…' : rg.label;
        out.push(`<rect x="${r1(rg.rx + 6)}" y="${r1(rg.ry + 6)}" width="${r1(Math.max(24, rg.rw - 12))}" height="21" rx="6" fill="${isFocused ? t.accent : t.node}"/>`);
        out.push(`<text x="${r1(rg.rx + 13)}" y="${r1(rg.ry + 16.5)}" font-size="11.5" font-weight="700" fill="${isFocused ? p.onAccent : p.text}" dominant-baseline="central">${esc(headLabel)}</text>`);
        const maxLines = Math.max(1, Math.floor((rg.rh - 38) / 16));
        const items = (rg.items ?? []).slice(0, maxLines);
        const lineMaxCh = Math.max(8, Math.floor((rg.rw - 20) / 6.4));
        items.forEach((line, li) => {
          const ly = rg.ry + 39 + li * 16;
          const txt = line.length > lineMaxCh ? line.slice(0, lineMaxCh - 1) + '…' : line;
          out.push(`<text x="${r1(rg.rx + 10)}" y="${r1(ly)}" font-size="11" font-family="ui-monospace, Consolas, monospace" fill="${p.muted}">${esc(txt)}</text>`);
        });
      }
      out.push(`</g>`);
    });
    out.push(`</g>`);
  }
  if (L.segmentsSlot) {
    const sg = L.segmentsSlot;
    const fk = (view?.focus ?? sg.highlight ?? '').toLowerCase();
    const hasFocus = !!fk && sg.items.some((it) => it.id.toLowerCase() === fk);
    const fmtSize = (size: number) => {
      const nStr = Number.isInteger(size) ? String(size) : String(size).replace('.', ',');
      if (!sg.unit) return nStr;
      if (sg.unit === '%') return `${nStr} %`;
      if (sg.unit === 'Bits' && size === 1) return '1 Bit';
      if (sg.unit === 'Bytes' && size === 1) return '1 Byte';
      return `${nStr} ${sg.unit}`;
    };
    out.push(`<g class="dg-segments">`);
    // Proportional top bar segments
    sg.items.forEach((it, idx) => {
      const t = tn(it.tone);
      const isFocused = !!fk && it.id.toLowerCase() === fk;
      const cls = ['dg-part', 'ps-part', isFocused ? 'ps-focus focus' : hasFocus ? 'ps-dim' : ''].filter(Boolean).join(' ');
      const animAttr = anim ? ` style="animation-delay:${dly(0.06, idx, 0.08, 0.6)}s"` : '';
      const cx = it.sx + it.sw / 2;
      const sizeTxt = fmtSize(it.size);
      const pctTxt = `${Math.round(it.pct)} %`;
      out.push(`<g class="${cls}"${animAttr} data-part="${esc(it.id)}" tabindex="0" role="button" aria-label="${esc(`${it.label}: ${sizeTxt}`)}">`);
      if (it.range) {
        const rangeMax = Math.max(5, Math.floor(it.sw / 6.2));
        const rTxt = it.range.length > rangeMax ? it.range.replace(/^Bits?\s+/i, '') : it.range;
        out.push(`<text x="${r1(cx)}" y="${r1(sg.barY - 9)}" font-size="10.5" font-weight="600" font-family="ui-monospace, Consolas, monospace" fill="${isFocused ? t.line : p.muted}" text-anchor="middle">${esc(rTxt)}</text>`);
        out.push(`<line x1="${r1(it.sx + 1)}" y1="${r1(sg.barY - 4)}" x2="${r1(it.sx + 1)}" y2="${r1(sg.barY - 1)}" stroke="${t.stroke}" stroke-opacity="0.45" stroke-width="1.2"/>`);
      }
      out.push(
        `<rect x="${r1(it.sx)}" y="${r1(sg.barY)}" width="${r1(it.sw)}" height="${r1(sg.barH)}" rx="10" fill="${isFocused ? t.accent : t.node}" stroke="${isFocused ? t.accent : t.line}" stroke-width="${isFocused ? 2.4 : 1.7}" filter="url(#${id}-s)"/>`,
      );
      const fgMain = isFocused ? p.onAccent : p.text;
      const fgSub = isFocused ? p.onAccent : t.line;
      if (it.sw >= 115) {
        const lblMax = Math.max(8, Math.floor((it.sw - 16) / 7.8));
        const lbl = it.label.length > lblMax ? it.label.slice(0, lblMax - 1) + '…' : it.label;
        out.push(`<text x="${r1(cx)}" y="${r1(sg.barY + 24)}" font-size="13.5" font-weight="700" fill="${fgMain}" text-anchor="middle" dominant-baseline="central">${esc(lbl)}</text>`);
        out.push(`<text x="${r1(cx)}" y="${r1(sg.barY + 44)}" font-size="11" font-weight="700" fill="${fgSub}" fill-opacity="${isFocused ? 0.92 : 0.95}" text-anchor="middle" dominant-baseline="central">${esc(`${sizeTxt} · ${pctTxt}`)}</text>`);
      } else {
        const shortSize = sizeTxt.replace(/\s+/g, ' ');
        out.push(`<text x="${r1(cx)}" y="${r1(sg.barY + 23)}" font-size="11.5" font-weight="800" fill="${fgMain}" text-anchor="middle" dominant-baseline="central">${esc(shortSize)}</text>`);
        const tinyMax = Math.max(3, Math.floor((it.sw - 10) / 6.6));
        const shortLbl = it.label.length > tinyMax ? it.label.slice(0, tinyMax - 1) + '…' : it.label;
        out.push(`<text x="${r1(cx)}" y="${r1(sg.barY + 42)}" font-size="10.5" font-weight="600" fill="${fgSub}" text-anchor="middle" dominant-baseline="central">${esc(shortLbl)}</text>`);
      }
      if (sg.sampleY !== undefined && it.sample) {
        const sMax = Math.max(3, Math.floor((it.sw - 10) / 6.8));
        const sTxt = it.sample.length > sMax ? it.sample.slice(0, sMax - 1) + '…' : it.sample;
        out.push(`<rect x="${r1(it.sx)}" y="${r1(sg.sampleY)}" width="${r1(it.sw)}" height="24" rx="6" fill="${t.soft}" stroke="${t.stroke}" stroke-opacity="0.45" stroke-width="1"/>`);
        out.push(`<text x="${r1(cx)}" y="${r1(sg.sampleY + 12)}" font-size="11" font-weight="700" font-family="ui-monospace, Consolas, monospace" fill="${t.line}" text-anchor="middle" dominant-baseline="central">${esc(sTxt)}</text>`);
      }
      // Clean detail card row below bar
      out.push(
        `<rect x="${r1(sg.x)}" y="${r1(it.ly)}" width="${r1(W - 2 * PAD)}" height="${r1(it.lh)}" rx="10" fill="${isFocused ? t.node : t.soft}" stroke="${isFocused ? t.accent : t.stroke}" stroke-opacity="${isFocused ? 0.95 : 0.42}" stroke-width="${isFocused ? 1.8 : 1.1}"/>`,
      );
      out.push(`<rect x="${r1(sg.x + 8)}" y="${r1(it.ly + 8)}" width="4" height="${r1(it.lh - 16)}" rx="2" fill="${t.line}"/>`);
      const pillW = Math.min(92, Math.max(54, sizeTxt.length * 7 + 16));
      out.push(`<rect x="${r1(sg.x + 20)}" y="${r1(it.ly + (it.lh - 22) / 2)}" width="${r1(pillW)}" height="22" rx="11" fill="${t.node}" stroke="${t.line}" stroke-opacity="0.65" stroke-width="1"/>`);
      out.push(`<text x="${r1(sg.x + 20 + pillW / 2)}" y="${r1(it.ly + it.lh / 2)}" font-size="11" font-weight="800" fill="${t.line}" text-anchor="middle" dominant-baseline="central">${esc(sizeTxt)}</text>`);
      const titleX = sg.x + 20 + pillW + 10;
      const lblShown = it.label.length > 20 ? it.label.slice(0, 19) + '…' : it.label;
      out.push(`<text x="${r1(titleX)}" y="${r1(it.ly + it.lh / 2)}" font-size="13" font-weight="700" fill="${p.text}" text-anchor="start" dominant-baseline="central">${esc(lblShown)}</text>`);
      if (it.noteLines.length) {
        const noteX = sg.x + 250;
        const nTop = it.ly + it.lh / 2 - ((it.noteLines.length - 1) * 16) / 2;
        it.noteLines.forEach((nl, li) => {
          out.push(`<text x="${r1(noteX)}" y="${r1(nTop + li * 16)}" font-size="12.5" font-weight="500" fill="${p.muted}" text-anchor="start" dominant-baseline="central">${esc(nl)}</text>`);
        });
      }
      out.push(`</g>`);
    });
    out.push(`</g>`);
  }
  if (L.memorySlot) {
    const ms = L.memorySlot;
    const fk = (view?.focus ?? ms.highlight ?? '').toLowerCase();
    const hasFocus = !!fk && ms.cells.some((c) => c.id.toLowerCase() === fk);
    out.push(`<g class="dg-memory">`);
    ms.pointers.forEach((pt) => {
      const t = tn(pt.tone);
      const pw = Math.max(44, pt.label.length * 7.6 + 18);
      out.push(`<g class="dg-mem-ptr">`);
      out.push(`<rect x="${r1(pt.px - pw / 2)}" y="${r1(ms.y)}" width="${r1(pw)}" height="22" rx="11" fill="${t.accent}"/>`);
      out.push(`<text x="${r1(pt.px)}" y="${r1(ms.y + 11)}" font-size="11.5" font-weight="700" font-family="ui-monospace, Consolas, monospace" fill="${p.onAccent}" text-anchor="middle" dominant-baseline="central">${esc(pt.label)}</text>`);
      out.push(`<line x1="${r1(pt.px)}" y1="${r1(ms.y + 23)}" x2="${r1(pt.px)}" y2="${r1(ms.cellsY - 19)}" stroke="${t.line}" stroke-width="2" marker-end="url(#${id}-a${((pt.tone - 1) % p.tones.length) + 1})"/>`);
      out.push(`</g>`);
    });
    ms.cells.forEach((c, idx) => {
      const t = tn(c.tone);
      const isFocused = !!fk && c.id.toLowerCase() === fk;
      const cls = ['dg-part', 'ps-part', isFocused ? 'ps-focus focus' : hasFocus ? 'ps-dim' : ''].filter(Boolean).join(' ');
      const animAttr = anim ? ` style="animation-delay:${dly(0.06, idx, 0.06, 0.6)}s"` : '';
      const midX = c.cx + c.cw / 2;
      out.push(`<g class="${cls}"${animAttr} data-part="${esc(c.id)}" tabindex="0" role="button" aria-label="${esc(`${c.label || `[${c.index}]`}: ${c.value}`)}">`);
      out.push(`<text x="${r1(midX)}" y="${r1(ms.cellsY - 7)}" font-size="10.5" font-weight="700" font-family="ui-monospace, Consolas, monospace" fill="${c.active || isFocused ? t.line : p.muted}" text-anchor="middle">[${esc(c.index)}]</text>`);
      out.push(
        `<rect x="${r1(c.cx)}" y="${r1(ms.cellsY)}" width="${r1(c.cw)}" height="${r1(ms.cellH)}" rx="10" fill="${isFocused ? t.accent : c.active ? t.node : t.soft}" stroke="${isFocused || c.active ? t.line : t.stroke}" stroke-width="${isFocused || c.active ? 2.2 : 1.3}" filter="url(#${id}-s)"/>`,
      );
      const maxVal = Math.max(4, Math.floor((c.cw - 12) / 8.2));
      const vTxt = c.value.length > maxVal ? c.value.slice(0, maxVal - 1) + '…' : c.value;
      out.push(`<text x="${r1(midX)}" y="${r1(ms.cellsY + ms.cellH / 2)}" font-size="14" font-weight="800" font-family="ui-monospace, Consolas, monospace" fill="${isFocused ? p.onAccent : p.text}" text-anchor="middle" dominant-baseline="central">${esc(vTxt)}</text>`);
      if (c.label) {
        out.push(`<text x="${r1(midX)}" y="${r1(ms.cellsY + ms.cellH + 16)}" font-size="11.5" font-weight="600" fill="${p.muted}" text-anchor="middle">${esc(c.label)}</text>`);
      }
      out.push(`</g>`);
    });
    out.push(`</g>`);
  }
  if (L.layersSlot) {
    const ls = L.layersSlot;
    const fk = (view?.focus ?? '').toLowerCase();
    const hasFocus = !!fk && ls.rows.some((rw) => rw.id.toLowerCase() === fk);
    out.push(`<g class="dg-layers">`);
    ls.rows.forEach((rw, idx) => {
      const t = tn(rw.tone);
      const isFocused = !!fk && rw.id.toLowerCase() === fk;
      const cls = ['dg-part', 'ps-part', isFocused ? 'ps-focus focus' : hasFocus ? 'ps-dim' : ''].filter(Boolean).join(' ');
      const animAttr = anim ? ` style="animation-delay:${dly(0.06, idx, 0.08, 0.6)}s"` : '';
      out.push(`<g class="${cls}"${animAttr} data-part="${esc(rw.id)}" tabindex="0" role="button" aria-label="${esc(rw.label)}">`);
      out.push(`<rect x="${r1(ls.x)}" y="${r1(rw.y)}" width="${r1(ls.w)}" height="${r1(rw.h)}" rx="14" fill="${isFocused ? t.node : t.soft}" stroke="${isFocused ? t.accent : t.stroke}" stroke-width="${isFocused ? 2 : 1.2}" stroke-opacity="${isFocused ? 0.95 : 0.55}"/>`);
      if (rw.icon) {
        const artPal: IllustrationPalette = {
          accent: t.accent,
          node: t.node,
          stroke: t.stroke,
          text: p.text,
          onAccent: p.onAccent,
          berry: p.tones[1].line,
          amber: p.tones[2].line,
          blue: p.tones[3].line,
          violet: p.tones[4].line,
        };
        out.push(renderIllustration(rw.icon, rw.label, ls.x + 8, rw.y + (rw.h - 42) / 2, 54, 42, artPal));
      } else {
        const bx = ls.x + 34, by = rw.y + rw.h / 2;
        out.push(`<circle cx="${r1(bx)}" cy="${r1(by)}" r="16" fill="${t.accent}" stroke="${p.onAccent}" stroke-width="2" filter="url(#${id}-s)"/>`);
        out.push(`<text x="${r1(bx)}" y="${r1(by)}" font-size="14" font-weight="800" fill="${p.onAccent}" text-anchor="middle" dominant-baseline="central">${idx + 1}</text>`);
      }
      const lh = rw.labelLines.length * 18 + 12;
      const ly = rw.y + (rw.h - lh) / 2;
      const lx = ls.x + rw.iconCol + 8;
      out.push(`<rect x="${r1(lx)}" y="${r1(ly)}" width="${r1(rw.labelW)}" height="${r1(lh)}" rx="10" fill="${isFocused ? t.accent : t.node}" stroke="${t.line}" stroke-width="1.4"/>`);
      const lTop = ly + lh / 2 - ((rw.labelLines.length - 1) * 18) / 2;
      rw.labelLines.forEach((line, li) => {
        out.push(`<text x="${r1(lx + rw.labelW / 2)}" y="${r1(lTop + li * 18)}" font-size="14" font-weight="700" fill="${isFocused ? p.onAccent : p.text}" text-anchor="middle" dominant-baseline="central">${esc(line)}</text>`);
      });
      if (rw.noteLines.length) {
        const nx = ls.x + rw.iconCol + rw.labelW + 20;
        const nTop = rw.y + rw.h / 2 - ((rw.noteLines.length - 1) * 17) / 2;
        rw.noteLines.forEach((line, li) => {
          out.push(`<text x="${r1(nx)}" y="${r1(nTop + li * 17)}" font-size="13" font-weight="500" fill="${p.muted}" text-anchor="start" dominant-baseline="central">${esc(line)}</text>`);
        });
      }
      if (idx < ls.rows.length - 1) {
        out.push(`<line x1="${r1(ls.x + rw.iconCol / 2 + 2)}" y1="${r1(rw.y + rw.h + 1)}" x2="${r1(ls.x + rw.iconCol / 2 + 2)}" y2="${r1(rw.y + rw.h + ls.gapY - 1)}" stroke="${t.line}" stroke-width="2.2"/>`);
      }
      out.push(`</g>`);
    });
    out.push(`</g>`);
  }
  if (L.rawSvg) {
    const safeRaw = sanitizeSvg(L.rawSvg.svg, L.rawSvg.width, L.rawSvg.height)?.svg ?? '';
    const scale = (L.width - 2 * PAD) / L.rawSvg.width;
    const themed = safeRaw
      .replace(/\{\{teal\}\}/g, p.tones[0].line)
      .replace(/\{\{berry\}\}/g, p.tones[1].line)
      .replace(/\{\{amber\}\}/g, p.tones[2].line)
      .replace(/\{\{blue\}\}/g, p.tones[3].line)
      .replace(/\{\{violet\}\}/g, p.tones[4].line)
      .replace(/\{\{text\}\}/g, p.text)
      .replace(/\{\{muted\}\}/g, p.muted)
      .replace(/\{\{soft\}\}/g, p.tones[0].soft)
      .replace(/\{\{node\}\}/g, p.tones[0].node)
      .replace(/\{\{bg\}\}/g, p.bg ?? p.tones[0].soft)
      .replace(/\bid="([\w-]+)"/g, `id="${id}-i-$1"`)
      .replace(/url\(#([\w-]+)\)/g, `url(#${id}-i-$1)`);
    const fk = (view?.focus ?? L.rawSvg.highlight ?? '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const interactive = themed.replace(/<([a-zA-Z][\w:-]*)([^>]*\bdata-part="([^"]+)"[^>]*)>/g, (_m, tag: string, attrs: string, pid: string) => {
      const on = !!fk && pid.toLowerCase().replace(/[^a-z0-9_-]/g, '') === fk;
      const extra = ['ps-part', on ? 'ps-focus' : fk ? 'ps-dim' : ''].filter(Boolean).join(' ');
      if (/\bclass="/.test(attrs)) return `<${tag}${attrs.replace(/\bclass="([^"]*)"/, `class="$1 ${extra}"`)}>`;
      return `<${tag} class="${extra}"${attrs}>`;
    });
    out.push(`<g transform="translate(${PAD} ${r1(L.rawSvg.y)}) scale(${scale.toFixed(4)})"><g${anim ? ' class="dg-anim-raw"' : ''}>${interactive}</g></g>`);
  }
  const roundedPath = (pts: [number, number][], rad = 10) => {
    if (pts.length < 3) return `M ${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L ')}`;
    const seg = [`M ${r1(pts[0][0])} ${r1(pts[0][1])}`];
    for (let i = 1; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
      const d1 = Math.hypot(bx - ax, by - ay), d2 = Math.hypot(cx - bx, cy - by);
      const d = Math.min(rad, d1 / 2, d2 / 2);
      if (d < 1.5) {
        seg.push(`L ${r1(bx)} ${r1(by)}`);
      } else {
        const p1x = bx - ((bx - ax) / d1) * d, p1y = by - ((by - ay) / d1) * d;
        const p2x = bx + ((cx - bx) / d2) * d, p2y = by + ((cy - by) / d2) * d;
        seg.push(`L ${r1(p1x)} ${r1(p1y)} Q ${r1(bx)} ${r1(by)} ${r1(p2x)} ${r1(p2y)}`);
      }
    }
    const last = pts[pts.length - 1];
    seg.push(`L ${r1(last[0])} ${r1(last[1])}`);
    return seg.join(' ');
  };
  const trimPoint = (from: [number, number], to: [number, number], reach: number): [number, number] => {
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-3) return to;
    const pull = Math.min(reach, len * 0.45);
    return [to[0] - (dx / len) * pull, to[1] - (dy / len) * pull];
  };
  let lineIdx = 0;
  let curveIdx = 0;
  for (const l of L.lines) {
    const lineMark = out.length;
    const color = l.muted ? p.muted : tn(l.tone).line;
    const sw = l.width ?? (l.muted && !l.arrow ? 1.5 : l.pts.length > 10 ? 2.6 : 2);
    const toneIdx = ((Math.max(1, l.tone ?? 1) - 1) % p.tones.length) + 1;
    const m = `url(#${id}-${l.muted ? 'm' : (sw >= 3.5 ? 'b' : 'a') + toneIdx})`;
    const headReach = sw >= 3.5 ? 9.36 : 7.2;
    const cap = l.arrow || l.both ? 'butt' : 'round';
    const isCurve = l.pts.length > 10;
    const lineDelay = anim
      ? d.type === 'plot' || d.type === 'axes'
        ? isCurve
          ? dly(0.28, curveIdx++, 0.18, 0.9)
          : l.dashed
            ? '0.78'
            : dly(0.06, lineIdx++, 0.03, 0.35)
        : d.type === 'forces'
          ? dly(0.2, lineIdx++, 0.11, 0.85)
          : dly(0.22, lineIdx++, 0.085, 0.95)
      : '';
    const canStream = anim && !!l.arrow && !l.both && !l.muted && !l.dashed && FLOW_STREAM_TYPES.has(d.type);
    const streamDelay = anim ? (Number(lineDelay) + 0.45).toFixed(2) : '';
    const streamSw = r1(Math.max(1.3, sw * 0.5));
    const streamDash = d.type === 'forces' ? '8 18' : '4 22';
    const drawPts = l.pts.map((pt) => [pt[0], pt[1]] as [number, number]);
    if (l.quad && drawPts.length === 2) {
      const [qx, qy] = l.quad;
      if (l.arrow) drawPts[1] = trimPoint([qx, qy], drawPts[1], headReach);
      if (l.both) drawPts[0] = trimPoint([qx, qy], drawPts[0], headReach);
      const [[x1, y1], [x2, y2]] = drawPts;
      const pathD = `M ${r1(x1)} ${r1(y1)} Q ${r1(qx)} ${r1(qy)} ${r1(x2)} ${r1(y2)}`;
      const cls = anim ? `dg-vec ${l.dashed ? 'dg-anim-dashed' : 'dg-anim-draw'}` : 'dg-vec';
      const animAttr = anim ? `${l.dashed ? '' : ' pathLength="100"'} style="animation-delay:${lineDelay}s"` : '';
      out.push(
        `<path class="${cls}"${animAttr} d="${pathD}" fill="none" stroke="${color}" stroke-width="${sw}"${l.dashed ? ' stroke-dasharray="6 5"' : ''} stroke-linecap="${cap}"${l.arrow ? ` marker-end="${m}"` : ''}${l.both ? ` marker-start="${m}"` : ''}/>`,
      );
      if (canStream) {
        out.push(
          `<path class="dg-flow-stream${d.type === 'forces' ? ' dg-flow-force' : ''}" d="${pathD}" fill="none" stroke="${p.onAccent}" stroke-opacity="0.52" stroke-width="${streamSw}" stroke-dasharray="${streamDash}" stroke-linecap="${cap}" style="animation-delay:${streamDelay}s"/>`,
        );
      }
    } else if (!isCurve && drawPts.length >= 3) {
      if (l.arrow) drawPts[drawPts.length - 1] = trimPoint(drawPts[drawPts.length - 2], drawPts[drawPts.length - 1], headReach);
      if (l.both) drawPts[0] = trimPoint(drawPts[1], drawPts[0], headReach);
      const pathD = roundedPath(drawPts);
      const baseCls = sw >= 3 ? 'dg-vec' : '';
      const cls = anim ? [baseCls, l.dashed ? 'dg-anim-dashed' : 'dg-anim-draw'].filter(Boolean).join(' ') : baseCls;
      const animAttr = anim ? `${l.dashed ? '' : ' pathLength="100"'} style="animation-delay:${lineDelay}s"` : '';
      out.push(
        `<path${cls ? ` class="${cls}"` : ''}${animAttr} d="${pathD}" fill="none" stroke="${color}" stroke-width="${sw}"${l.dashed ? ' stroke-dasharray="6 5"' : ''} stroke-linejoin="round" stroke-linecap="${cap}"${l.arrow ? ` marker-end="${m}"` : ''}${l.both ? ` marker-start="${m}"` : ''}/>`,
      );
      if (canStream) {
        out.push(
          `<path class="dg-flow-stream${d.type === 'forces' ? ' dg-flow-force' : ''}" d="${pathD}" fill="none" stroke="${p.onAccent}" stroke-opacity="0.52" stroke-width="${streamSw}" stroke-dasharray="${streamDash}" stroke-linejoin="round" stroke-linecap="${cap}" style="animation-delay:${streamDelay}s"/>`,
        );
      }
    } else {
      if (drawPts.length >= 2) {
        if (l.arrow) drawPts[drawPts.length - 1] = trimPoint(drawPts[drawPts.length - 2], drawPts[drawPts.length - 1], headReach);
        if (l.both) drawPts[0] = trimPoint(drawPts[1], drawPts[0], headReach);
      }
      const pts = drawPts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');
      const baseCls = sw >= 3 ? 'dg-vec' : '';
      const cls = anim ? [baseCls, l.dashed ? 'dg-anim-dashed' : isCurve ? 'dg-anim-curve' : 'dg-anim-draw'].filter(Boolean).join(' ') : baseCls;
      const animAttr = anim ? `${l.dashed ? '' : ' pathLength="100"'} style="animation-delay:${lineDelay}s"` : '';
      out.push(
        `<polyline${cls ? ` class="${cls}"` : ''}${animAttr} points="${pts}" fill="none" stroke="${color}" stroke-width="${sw}"${l.dashed ? ' stroke-dasharray="6 5"' : l.muted && l.width ? ' stroke-opacity="0.4"' : ''} stroke-linejoin="round" stroke-linecap="${cap}"${l.arrow ? ` marker-end="${m}"` : ''}${l.both ? ` marker-start="${m}"` : ''}/>`,
      );
      if (canStream) {
        out.push(
          `<polyline class="dg-flow-stream${d.type === 'forces' ? ' dg-flow-force' : ''}" points="${pts}" fill="none" stroke="${p.onAccent}" stroke-opacity="0.52" stroke-width="${streamSw}" stroke-dasharray="${streamDash}" stroke-linejoin="round" stroke-linecap="${cap}" style="animation-delay:${streamDelay}s"/>`,
        );
      }
    }
    if (l.dotStart && l.pts.length) {
      const dx = r1(l.pts[0][0]), dy = r1(l.pts[0][1]);
      if (anim) {
        out.push(`<circle class="dg-dot-ring" cx="${dx}" cy="${dy}" r="6.5" fill="none" stroke="${color}" stroke-width="1.6" style="animation-delay:${lineDelay}s"/>`);
        out.push(`<circle class="dg-anim-dot" cx="${dx}" cy="${dy}" r="3.6" fill="${color}" style="animation-delay:${lineDelay}s"/>`);
      } else {
        out.push(`<circle cx="${dx}" cy="${dy}" r="3.6" fill="${color}"/>`);
      }
    }
    const rStep = lineRevealStep(l);
    if (rStep !== undefined && out.length > lineMark) {
      const on = rStep < view!.upto!;
      out.splice(lineMark, 0, `<g class="dg-build-line${on ? ' on' : ''}"${on ? '' : ' opacity="0"'}>`);
      out.push('</g>');
    }
  }
  const isMatrixY = (b: Box) => d.type === 'matrix' && b.kind === 'label' && b.w < 40;
  let barIdx = 0;
  let dotIdx = 0;
  const drawBox = (b: Box, bi: number) => {
    if (backdrop(b)) return;
    const qi = quiz.indexOf(bi);
    const many = qi >= 0 && view?.hideMany ? view.hideMany.indexOf(qi) : -1;
    if (qi >= 0 && (qi === view?.hide || many >= 0)) {
      // the covered label: dashed frame with a number (or the term placed on it); a drop target for labelling
      const t1 = tn(1);
      const term = many >= 0 ? view?.filled?.[many] : undefined;
      const mark = many >= 0 ? view?.marks?.[many] : undefined;
      const line = mark === true ? '#1f9d6b' : mark === false ? '#d93f3f' : t1.line;
      const cx = r1(b.x + b.w / 2), cy = r1(b.y + b.h / 2);
      out.push(
        `${many >= 0 ? `<g class="dg-slot" data-slot="${many}">` : ''}<rect class="dg-hidden" x="${r1(b.x)}" y="${r1(b.y)}" width="${r1(b.w)}" height="${r1(b.h)}" rx="${r1(Math.min(12, b.h / 2))}" fill="${t1.soft}" stroke="${line}" stroke-width="2.5"${term ? '' : ' stroke-dasharray="7 5"'}/>`,
      );
      if (term) {
        const fs = 13;
        const lines = fitLines(term, b.w, fs);
        const top = cy - ((lines.length - 1) * (fs + 3)) / 2;
        out.push(
          `<text x="${cx}" font-size="${fs}" font-weight="700" fill="${p.text}" text-anchor="middle" dominant-baseline="middle">${lines.map((l, k) => `<tspan x="${cx}" y="${r1(top + k * (fs + 3))}">${esc(l)}</tspan>`).join('')}</text>`,
        );
      } else {
        out.push(`<text x="${cx}" y="${cy}" font-size="22" font-weight="800" fill="${t1.line}" text-anchor="middle" dominant-baseline="middle">${many >= 0 ? many + 1 : '?'}</text>`);
      }
      if (many >= 0) out.push('</g>');
      return;
    }
    const t = tn(b.tone ?? (b.kind === 'node2' || b.kind === 'accent2' ? 2 : 1));
    const fill = b.kind === 'accent' || b.kind === 'accent2' ? t.accent : b.kind === 'node' || b.kind === 'node2' ? t.node : b.kind === 'soft' || b.kind === 'tag' ? t.soft : null;
    if (fill) {
      const stroke = b.kind === 'node' || b.kind === 'node2' || b.kind === 'soft' || b.kind === 'tag' ? t.stroke : null;
      const raised = b.lines.length && (b.kind === 'node' || b.kind === 'accent' || b.kind === 'node2' || b.kind === 'accent2');
      const rx = !b.lines.length ? 4 : b.kind === 'tag' ? b.h / 2 : 13;
      const emptyAttr = anim && !b.lines.length
        ? d.type === 'bars'
          ? ` class="dg-anim-bar" style="animation-delay:${dly(0.14, barIdx++, 0.08, 0.85)}s"`
          : d.type === 'timeline'
            ? ` class="dg-anim-dot" style="animation-delay:${dly(0.2, dotIdx++, 0.1, 0.95)}s"`
            : ''
        : '';
      out.push(
        `<rect${emptyAttr} x="${r1(b.x)}" y="${r1(b.y)}" width="${r1(b.w)}" height="${r1(b.h)}" rx="${r1(Math.min(rx, b.h / 2))}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${b.kind === 'soft' || b.kind === 'tag' ? 1 : 1.5}"` : ''}${raised ? ` filter="url(#${id}-s)"` : ''}/>`,
      );
      if (raised && b.w >= 40) {
        const hiOp = b.kind === 'accent' || b.kind === 'accent2' ? 0.34 : 0.16;
        out.push(`<line x1="${r1(b.x + 12)}" y1="${r1(b.y + 1.2)}" x2="${r1(b.x + b.w - 12)}" y2="${r1(b.y + 1.2)}" stroke="${p.onAccent}" stroke-opacity="${hiOp}" stroke-width="1.2" stroke-linecap="round"/>`);
      }
    }
    if (!b.lines.length) return;
    const color = b.kind === 'accent' || b.kind === 'accent2' || b.kind === 'textOn' ? p.onAccent : b.kind === 'label' ? p.muted : p.text;
    const fs = b.fs ?? (b.kind === 'bold' ? (d.title && b.y === PAD ? 17 : 14) : b.kind === 'soft' ? (d.type === 'compare' ? 14 : 13) : b.kind === 'label' ? 13 : L.fs);
    const lh = b.kind === 'tag' ? fs + 3 : b.fs ? Math.round(b.fs * 1.3) : b.kind === 'soft' ? (d.type === 'compare' ? 19 : 17) : b.kind === 'label' ? 17 : b.kind === 'bold' ? 22 : Math.round(L.fs * 1.3);
    const weight = b.kind === 'accent' || b.kind === 'accent2' || b.kind === 'bold' || b.kind === 'textOn' ? 700 : b.kind === 'node' || b.kind === 'node2' || b.kind === 'tag' ? 600 : 500;
    if (isMatrixY(b)) {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const rotDeg = isMatrixYTopDown(b.lines[0] ?? '') ? 90 : -90;
      out.push(`<text x="${r1(cx)}" y="${r1(cy)}" font-size="13" fill="${p.muted}" font-weight="700" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rotDeg} ${r1(cx)} ${r1(cy)})">${esc(b.lines[0])}</text>`);
      return;
    }
    const start = b.align === 'start';
    let x = start ? b.x + (b.kind === 'label' ? 0 : 10) : b.align === 'end' ? b.x + b.w - 4 : b.x + b.w / 2;
    const glyph = b.icon ? ICONS[b.icon] : undefined;
    if (glyph) {
      // symbol right before the text (left in the box for left-aligned text)
      const textW = Math.max(...b.lines.map((l) => l.length)) * charW(fs);
      const ix = start ? b.x + 8 : Math.max(b.x + 6, b.x + b.w / 2 - (18 + 6 + textW) / 2);
      x = start ? x + IW : ix + IW + textW / 2;
      const ink = b.kind === 'accent' || b.kind === 'accent2' || b.kind === 'textOn' ? p.onAccent : t.stroke;
      out.push(`<g transform="translate(${r1(ix)} ${r1(b.y + b.h / 2 - 9)}) scale(0.75)" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>`);
    }
    const top = b.y + b.h / 2 - ((b.lines.length - 1) * lh) / 2;
    const spans = b.lines.map((t, i) => `<tspan x="${r1(x)}" y="${r1(top + i * lh)}">${esc(t)}</tspan>`).join('');
    out.push(`<text font-size="${fs}" font-weight="${weight}" fill="${color}" text-anchor="${start ? 'start' : b.align === 'end' ? 'end' : 'middle'}" dominant-baseline="middle">${spans}</text>`);
    if (b.badge) {
      const bx = r1(b.x + 14), by = r1(b.y);
      out.push(`<g><circle cx="${bx}" cy="${by}" r="10" fill="${t.accent}" stroke="${p.onAccent}" stroke-width="1.6" filter="url(#${id}-s)"/><text x="${bx}" y="${by}" font-size="10.5" font-weight="800" fill="${p.onAccent}" text-anchor="middle" dominant-baseline="central">${esc(b.badge)}</text></g>`);
    }
    if (qi >= 0 && qi === view?.reveal)
      out.push(`<rect class="dg-reveal" x="${r1(b.x - 3)}" y="${r1(b.y - 3)}" width="${r1(b.w + 6)}" height="${r1(b.h + 6)}" rx="${r1(Math.min(14, b.h / 2 + 3))}" fill="none" stroke="${tn(1).line}" stroke-width="3"/>`);
  };
  let shown = 0;
  let boxIdx = 0;
  const boxFk = (view?.focus ?? '').toLowerCase();
  const hasBoxFocus = !!boxFk && L.boxes.some((bx) => bx.partId?.toLowerCase() === boxFk);
  L.boxes.forEach((b, bi) => {
    const mark = out.length;
    drawBox(b, bi);
    if (b.partId && out.length > mark) {
      const on = !!boxFk && b.partId.toLowerCase() === boxFk;
      const cls = ['ps-part', on ? 'ps-focus' : hasBoxFocus ? 'ps-dim' : ''].filter(Boolean).join(' ');
      out.splice(mark, 0, `<g class="${cls}" data-part="${esc(b.partId)}">`);
      out.push('</g>');
    }
    if (view?.upto !== undefined && out.length > mark && b.lines.length) {
      if (isStepBox(b, bi, d)) {
        // built up step by step: boxes from number `upto` on are hidden (they fade in when it is their turn)
        const on = shown++ < view.upto;
        out.splice(mark, 0, `<g class="dg-build${on ? ' on' : ''}"${on ? '' : ' opacity="0.06"'}>`);
        out.push('</g>');
      } else if (b.kind === 'tag') {
        const tagStep = b.step ?? nearestStepIdx([b.x + b.w / 2, b.y + b.h / 2]);
        if (tagStep !== undefined) {
          const on = tagStep < view.upto;
          out.splice(mark, 0, `<g class="dg-build-line${on ? ' on' : ''}"${on ? '' : ' opacity="0"'}>`);
          out.push('</g>');
        }
      }
    } else if (steps && out.length > mark && b.lines.length) {
      out.splice(mark, 0, `<g class="dg-step" style="animation-delay:${(step++ * 0.15).toFixed(2)}s">`);
      out.push('</g>');
    } else if (anim && out.length > mark && b.lines.length) {
      const isTitle = !!d.title && bi === 0 && b.kind === 'bold';
      if (isTitle) {
        out.splice(mark, 0, '<g class="dg-anim-title">');
      } else {
        out.splice(mark, 0, `<g class="dg-anim-box" style="animation-delay:${dly(0.14, boxIdx++, 0.065, 0.95)}s">`);
      }
      out.push('</g>');
    }
  });
  out.push('</svg>');
  return out.join('');
}

// ---------- storing in card HTML ----------
const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Placeholder stored on the card; Merkora draws it when the card is shown (in the current colour scheme). */
export const diagramHtml = (d: Diagram) => `<div class="diagram" data-diagram="${escAttr(JSON.stringify(d))}"></div>`;

/** The graphics of card HTML shown with a view (covered label, step by step) – only for showing, never saved. */
export function withDiagramView(html: string, view: DiagramView, onlyFirst = false): string {
  let n = 0;
  return html.replace(/<div class="diagram" data-diagram="/g, (m) => (onlyFirst && n++ ? m : `<div class="diagram" data-view="${escAttr(JSON.stringify(view))}" data-diagram="`));
}

/**
 * "Grafik beschriften" while learning: covers one label of the first graphic of the answer.
 * Returns that graphic for the question side (with "?"), the answer with the label marked, and the label;
 * null when the answer has no graphic with at least 3 labels. `seed` picks the label (stable per card and round).
 */
export function graphicQuiz(answerHtml: string, seed: number): { graphic: string; answer: string; label: string } | null {
  const m = DIAGRAM_RE.exec(answerHtml);
  if (!m) return null;
  let d: Diagram | null = null;
  try {
    d = parseDiagram(JSON.parse(unescAttr(m[1])));
  } catch {
    return null;
  }
  if (!d) return null;
  const labels = diagramLabels(d);
  if (labels.length < 3) return null;
  const h = hideLabel(d, Math.abs(Math.floor(seed)) % labels.length)!;
  return {
    graphic: withDiagramView(m[0], h.front),
    answer: withDiagramView(answerHtml, h.back, true),
    label: h.label,
  };
}

/** For exports (Anki): placeholders → finished SVG in the light colours on white. */
export function diagramsToSvg(html: string): string {
  return html.replace(/<div class="diagram" data-diagram="([^"]*)"><\/div>/g, (all, attr: string) => {
    try {
      const json = attr.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      const d = parseDiagram(JSON.parse(json));
      return d ? `<div class="diagram">${renderDiagram(d, { ...PALETTES.light, bg: '#ffffff' })}</div>` : '';
    } catch {
      return all;
    }
  });
}

// ---------- instruction for the AI ----------
/** Symbols named to the AI (a short list keeps the instruction small; all ICON_NAMES are still accepted). */
export const RULE_ICONS = ['person', 'gruppe', 'gehirn', 'idee', 'frage', 'warnung', 'haken', 'kreuz', 'uhr', 'kalender', 'geld', 'trend', 'ziel', 'suche', 'chat', 'megafon', 'fernseher', 'smartphone', 'internet', 'zeitung', 'buch', 'schule', 'herz', 'gesundheit', 'firma', 'gesetz', 'politik', 'natur', 'wasser', 'zahnrad', 'daten', 'dokument', 'liste', 'waage', 'forschung', 'experiment', 'rechnen', 'wachstum', 'austausch', 'beziehung', 'erfolg', 'schutz', 'gesellschaft', 'familie', 'technik', 'loesung', 'medizin', 'stufen'];

/** What the AI is told when cards may get a graphic: describe it, never draw it. Kept short – it goes with every card request. */
export const DIAGRAM_RULE = `Grafiken: Etwa jeder 3. Karte "diagram" geben (scene, forces, callout, segments, memory, layers, plot, table) – max. 6 Wörter:
forces {"subject":"Flugzeug","icon":"flugzeug","vectors":[{"dir":"up","label":"Auftrieb"},{"dir":"down","label":"Gewicht"}]} Kräfte (dir: up|down|left|right)
scene {"actors":[{"id":"a","label":"Sender","icon":"computer"},{"id":"b","label":"Router","icon":"router"}],"arrows":[{"from":"a","to":"b","label":"Paket"}]} Akteure & Pfeile
callout {"subject":"Zelle","icon":"zelle","parts":[{"side":"left","label":"Kern"},{"side":"right","label":"Membran"}]} · layers {"layers":[{"label":"Schicht","note":"Info","icon":"paket"}]}
segments {"unit":"Bits","segments":[{"label":"V","size":1},{"label":"E","size":11}]} Streifen · memory {"cells":[{"index":"0","value":"10"}],"pointers":[{"label":"i","to":0}]} Speicher
table {"headers":["Sp1","Sp2"],"rows":[["…","…"]]} · compare {"columns":[{"title":"A","icon":"kabel","items":["…"]},{"title":"B","icon":"paket","items":["…"]}]} · venn {"sets":[{"label":"…","items":[…]},{…}],"shared":[…]}
flow {"steps":["…","…"]} · cycle {"steps":[…]} · timeline {"events":[{"when":"1990","label":"…"}]} · hierarchy {"root":"…","children":[{"label":"…","children":["…"]}]} · concept {"center":"…","branches":[…]} · pyramid {"levels":["Spitze",…,"Basis"]}
matrix {"x":"links → rechts","y":"unten → oben","cells":["o.l.","o.r.","u.l.","u.r."]} · decision {"question":"…?","yes":"…","no":{"question":"…?","yes":"…","no":"…"}}
model {"nodes":["A","B","M"],"links":[{"from":"A","to":"B","label":"+"},{"from":"M","to":"A -> B","label":"mod."}]} · network {"nodes":[…],"links":[{"from":"A","to":"B","label":"…"}]}
bars {"unit":"%","bars":[{"label":"…","value":42}]} · pie {"slices":[{"label":"…","value":40},…]} · numberline {"min":0,"max":14,"marks":[{"value":7,"label":"…"}]}
plot {"x":{"label":"…","min":0,"max":10},"y":{…},"functions":[{"label":"…","expr":"10 - x"}]} · axes {"x":"…","y":"…","shape":"steigend|fallend|u|umgekehrtes-u|s-kurve|linear"} · fishbone {"effect":"…","causes":[{"label":"…","items":["…"]}]}
Mit "type"+"title". Motive ("icon"): ${ILLUSTRATION_NAMES.slice(0, 28).join(',')} u.a. Optional "highlight" & "icons":{"Label":"symbol"}; Symbole: ${RULE_ICONS.join(',')}.`;

// ---------- graphics of one card (improve per card) ----------
const DIAGRAM_RE = /<div class="diagram" data-diagram="([^"]*)"><\/div>/;
const SLIDE_RE = /<figure class="slide-figure">[\s\S]*?<\/figure>/;
// pictures that the AI used to draw (withGraphics stored them with alt="Grafik"); own pictures have no such alt
const OLD_AI_IMG_RE = /(?:<br\s*\/?>)?<img data-media="[^"]*" alt="Grafik">/;

const unescAttr = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Which graphic the back of a card has. */
export function cardGraphic(html: string): { kind: 'diagram' | 'slide' | 'image' | null; diagram?: Diagram } {
  const m = DIAGRAM_RE.exec(html);
  if (m) {
    try {
      const d = parseDiagram(JSON.parse(unescAttr(m[1])));
      if (d) return { kind: 'diagram', diagram: d };
    } catch {
      /* broken description */
    }
    return { kind: 'diagram' };
  }
  if (SLIDE_RE.test(html)) return { kind: 'slide' };
  if (OLD_AI_IMG_RE.test(html)) return { kind: 'image' };
  return { kind: null };
}

/** Removes the graphic (diagram, slide picture or older AI picture); text and own pictures stay. */
export function stripGraphics(html: string): string {
  return html
    .replace(new RegExp(DIAGRAM_RE.source, 'g'), '')
    .replace(new RegExp(SLIDE_RE.source, 'g'), '')
    .replace(new RegExp(OLD_AI_IMG_RE.source, 'g'), '')
    .replace(/(<br\s*\/?>\s*)+$/i, '');
}

/** The back with the new diagram instead of any earlier graphic. */
export const withDiagram = (html: string, d: Diagram) => stripGraphics(html) + diagramHtml(d);

/** Names of the diagram kinds (for choosing one). */
export const DIAGRAM_KINDS: { id: Diagram['type']; label: string }[] = [
  { id: 'preset', label: 'Animierte Themen-Szene (Vorlage)' },
  { id: 'scene', label: 'Bildhafte Szene (Akteure & Pfeile)' },
  { id: 'forces', label: 'Kräfte & Richtungen am Objekt' },
  { id: 'callout', label: 'Objekt-Aufbau (Beschriftung)' },
  { id: 'layers', label: 'Schichten / Ebenen (Aufbau)' },
  { id: 'segments', label: 'Proportionaler Streifen (Bits / Speicher / Anteile)' },
  { id: 'memory', label: 'Speicherzellen / Array & Zeiger' },
  { id: 'orbit', label: 'Umlaufbahnen / Schalen (Orbit)' },
  { id: 'wave', label: 'Schwingung / Welle (live)' },
  { id: 'balance', label: 'Waage / Abwägung' },
  { id: 'zoom', label: 'Zoom-Stufen (Makro → Mikro)' },
  { id: 'workspace', label: 'Software-Oberfläche (Arbeitsbereich)' },
  { id: 'flow', label: 'Bild-Ablauf (Schritte)' },
  { id: 'compare', label: 'Bild-Vergleich (Gegenüberstellung)' },
  { id: 'table', label: 'Tabelle (Spalten & Zeilen)' },
  { id: 'cycle', label: 'Kreislauf' },
  { id: 'plot', label: 'Exakte Kurve (Formel)' },
  { id: 'axes', label: 'Graph / Verlauf' },
  { id: 'hierarchy', label: 'Gliederung' },
  { id: 'timeline', label: 'Zeitstrahl' },
  { id: 'concept', label: 'Begriffsnetz' },
  { id: 'matrix', label: 'Vierfeldertafel' },
  { id: 'model', label: 'Modell (Pfeile zwischen Begriffen)' },
  { id: 'venn', label: 'Venn-Diagramm' },
  { id: 'pyramid', label: 'Pyramide / Stufen' },
  { id: 'bars', label: 'Balkendiagramm' },
  { id: 'decision', label: 'Entscheidungsbaum' },
  { id: 'pie', label: 'Kreisdiagramm' },
  { id: 'fishbone', label: 'Ursache-Wirkung (Ishikawa)' },
  { id: 'numberline', label: 'Zahlenstrahl / Skala' },
  { id: 'network', label: 'Begriffsnetz mit Beziehungen' },
];
