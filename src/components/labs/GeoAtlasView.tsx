import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  GEO_CITIES,
  GEO_ERAS,
  GEO_ROUTES,
  GEO_SCOPES,
  evaluateMapAnswers,
  findGeoCity,
  findGeoRegion,
  getCitiesForScope,
  getContextLandForScope,
  getErasForScope,
  getRegionsForScope,
  getRiversForScope,
  getRoutesForScope,
  haversineKm,
  normalizeIsoCode,
  polylineToSvgPath,
  projectLonLat,
  ringsToSvgPath,
  scorePinDistance,
  unprojectPoint,
  type GeoAnswerInput,
  type GeoCity,
  type GeoEra,
  type GeoRegion,
  type GeoRoute,
  type GeoScope,
  type GeoTargetSpec,
} from '../../lib/geoAtlasData';
import {
  IconBulb,
  IconCards,
  IconCheck,
  IconClose,
  IconFlag,
  IconGlobe,
  IconMinus,
  IconPalette,
  IconPath,
  IconPause,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTarget,
  IconTrash,
} from '../Icons';
import { addCards, addCourse, addDeck, addWorkspace, getState } from '../../lib/store';
import { notify } from '../../lib/undo';
import { SaveCardButton } from '../SaveCardButton';

export type GeoAtlasScope = GeoScope;
export type GeoAtlasMode = 'explore' | 'locate' | 'classify' | 'route' | 'era';

export interface GeoAtlasTarget {
  code: string;
  label?: string;
  group?: number;
}

export interface GeoAtlasViewProps {
  compact?: boolean;
  initialScope?: GeoAtlasScope;
  initialMode?: GeoAtlasMode;
  targets?: GeoAtlasTarget[];
  routeIds?: string[];
  eraId?: string;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
  /** Optional synced timeline year/epoch/event for „Zeit & Raum“ bridge. */
  syncYear?: number;
  syncEpochLabel?: string;
  syncEventTitle?: string;
}

const TIME_SPACE_SYNC_KEY = 'merkora.timeSpaceSync';
const TIME_SPACE_SYNC_EVENT = 'merkora:time-space-sync';
const GEO_ATLAS_DECK_NAME = 'Geografie-Atlas';

interface TimeSpaceSyncInput {
  year: number;
  epochLabel?: string;
  eventTitle?: string;
  timelineTitle?: string;
  eraId?: string;
  routeId?: string;
  regionCode?: string;
  timestamp?: number;
}

interface TimeSpaceResolved {
  mode: 'era' | 'route';
  scope: GeoScope;
  eraId?: string;
  stepIdx?: number;
  routeId?: string;
  focusRegionCode?: string;
  focusCityId?: string;
  matchedLabel: string;
}

function formatSyncYear(year: number): string {
  return year < 0 ? `${Math.abs(year)} v. Chr.` : String(year);
}

function closestEraStep(era: GeoEra, year: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  era.steps.forEach((st, idx) => {
    const dist = Math.abs(st.year - year);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

/** Maps a timeline year + epoch/event text to the matching Geo-Atlas historical era/route and focus region. */
function resolveTimeSpaceMatch(input: TimeSpaceSyncInput): TimeSpaceResolved {
  const { year, epochLabel, eventTitle } = input;
  const hay = `${epochLabel ?? ''} ${eventTitle ?? ''}`.toLowerCase();

  if (input.eraId) {
    const exact = GEO_ERAS.find((e) => e.id === input.eraId);
    if (exact) {
      return {
        mode: 'era',
        scope: exact.scope,
        eraId: exact.id,
        stepIdx: closestEraStep(exact, year),
        focusRegionCode: input.regionCode ?? (exact.scope === 'dach' ? 'DE-BE' : 'DE'),
        matchedLabel: exact.name,
      };
    }
  }
  if (input.routeId) {
    const exact = GEO_ROUTES.find((r) => r.id === input.routeId);
    if (exact) {
      return {
        mode: 'route',
        scope: exact.scope,
        routeId: exact.id,
        focusRegionCode: input.regionCode,
        matchedLabel: exact.name,
      };
    }
  }

  // Keyword-driven & chronological mapping across GEO_ERAS and GEO_ROUTES
  if (/seidenstra|china|asien|samarkand|bagdad/.test(hay)) {
    return { mode: 'route', scope: 'world', routeId: 'seidenstrasse', focusRegionCode: 'CN', matchedLabel: 'Seidenstraße' };
  }
  if (/athen|griechen|kleisthenes|antike/.test(hay) && year < -100) {
    const era = GEO_ERAS.find((e) => e.id === 'roemisches-reich')!;
    return { mode: 'era', scope: 'europe', eraId: era.id, stepIdx: 0, focusRegionCode: 'GR', focusCityId: 'athen', matchedLabel: era.name };
  }
  if (year <= 500 || /caesar|römisch|weström|rom\b/.test(hay)) {
    const era = GEO_ERAS.find((e) => e.id === 'roemisches-reich')!;
    return {
      mode: 'era',
      scope: 'europe',
      eraId: era.id,
      stepIdx: closestEraStep(era, year),
      focusRegionCode: 'IT',
      matchedLabel: era.name,
    };
  }
  if (/entdeck|kolumbus|amerika|spanien|portugal/.test(hay) && year >= 1450 && year <= 1700) {
    return { mode: 'route', scope: 'world', routeId: 'entdeckungsroute', focusRegionCode: 'ES', matchedLabel: 'Atlantische Entdeckungsfahrten' };
  }
  if (/barock|opitz|goethe|lessing|klassik|romantik|grimm|fontane|kafka|mann|reformation|luther|gutenberg|zuse|weimar/.test(hay)) {
    const focus = /kafka|prag/.test(hay)
      ? 'AT'
      : /gutenberg|mainz/.test(hay)
        ? 'DE-RP'
        : /goethe|weimar|luther/.test(hay)
          ? 'DE-TH'
          : 'DE-BE';
    return {
      mode: 'route',
      scope: 'dach',
      routeId: 'rhein-donau-achse',
      focusRegionCode: focus,
      matchedLabel: 'Rhein–Main–Donau-Handelsachse',
    };
  }
  if (year < 1492) {
    const focus = /frankreich|paris|karl/.test(hay) ? 'FR' : 'DE';
    return { mode: 'route', scope: 'europe', routeId: 'hanse', focusRegionCode: focus, matchedLabel: 'Hanse-Handelsnetz' };
  }
  if (year < 1789) {
    const focus = /darwin|hooke|london|england/.test(hay) ? 'GB' : /linn[ée]|schweden/.test(hay) ? 'SE' : 'ES';
    if (focus === 'ES') {
      return { mode: 'route', scope: 'world', routeId: 'entdeckungsroute', focusRegionCode: 'ES', matchedLabel: 'Atlantische Entdeckungsfahrten' };
    }
    return { mode: 'route', scope: 'europe', routeId: 'hanse', focusRegionCode: focus, matchedLabel: 'Hanse-Handelsnetz' };
  }
  if (year < 1945) {
    const focus = /französisch|paris|revolution/.test(hay)
      ? 'FR'
      : /darwin|lovelace|turing|fleming|london/.test(hay)
        ? 'GB'
        : /mendel|wien/.test(hay)
          ? 'AT'
          : 'DE';
    return { mode: 'route', scope: 'europe', routeId: 'hanse', focusRegionCode: focus, matchedLabel: 'Hanse-Handelsnetz' };
  }
  if (year <= 1994) {
    if (/arpanet|unix|pcr|usa|amerika/.test(hay)) {
      const era = GEO_ERAS.find((e) => e.id === 'welt-epochen')!;
      return { mode: 'era', scope: 'world', eraId: era.id, stepIdx: 0, focusRegionCode: 'US', matchedLabel: era.name };
    }
    if (/dna|watson|crick|franklin/.test(hay)) {
      const era = GEO_ERAS.find((e) => e.id === 'kalter-krieg')!;
      return { mode: 'era', scope: 'europe', eraId: era.id, stepIdx: closestEraStep(era, year), focusRegionCode: 'GB', matchedLabel: era.name };
    }
    if (/cern|world wide web|berners-lee/.test(hay)) {
      const era = GEO_ERAS.find((e) => e.id === 'kalter-krieg')!;
      return { mode: 'era', scope: 'europe', eraId: era.id, stepIdx: 2, focusRegionCode: 'CH', matchedLabel: era.name };
    }
    const era = GEO_ERAS.find((e) => e.id === 'kalter-krieg')!;
    return {
      mode: 'era',
      scope: 'europe',
      eraId: era.id,
      stepIdx: closestEraStep(era, year),
      focusRegionCode: 'DE',
      matchedLabel: era.name,
    };
  }
  if (/eu\b|europa|brexit/.test(hay)) {
    const era = GEO_ERAS.find((e) => e.id === 'eu-erweiterung')!;
    return {
      mode: 'era',
      scope: 'europe',
      eraId: era.id,
      stepIdx: closestEraStep(era, year),
      focusRegionCode: /brexit/.test(hay) ? 'GB' : 'DE',
      matchedLabel: era.name,
    };
  }
  const worldEra = GEO_ERAS.find((e) => e.id === 'welt-epochen')!;
  return {
    mode: 'era',
    scope: 'world',
    eraId: worldEra.id,
    stepIdx: closestEraStep(worldEra, year),
    focusRegionCode: /alexnet|transformer|crispr|llm|ki/.test(hay) ? 'US' : 'DE',
    matchedLabel: worldEra.name,
  };
}

function readUrlTimeSpaceParams(): TimeSpaceSyncInput | null {
  if (typeof window === 'undefined') return null;
  const sources: string[] = [];
  if (window.location.search) sources.push(window.location.search.slice(1));
  const hashQ = window.location.hash.indexOf('?');
  if (hashQ >= 0) sources.push(window.location.hash.slice(hashQ + 1));
  for (const qs of sources) {
    const sp = new URLSearchParams(qs);
    const rawYear = sp.get('year');
    if (rawYear !== null && rawYear.trim() !== '' && Number.isFinite(Number(rawYear))) {
      return {
        year: Number(rawYear),
        epochLabel: sp.get('epoch') ?? undefined,
        eventTitle: sp.get('event') ?? undefined,
        eraId: sp.get('era') ?? undefined,
        routeId: sp.get('route') ?? undefined,
        regionCode: sp.get('region') ?? undefined,
      };
    }
  }
  return null;
}

interface CustomPin {
  id: string;
  label: string;
  lon: number;
  lat: number;
  nearestInfo?: string;
}

interface LocateAttempt {
  targetCode: string;
  targetLabel: string;
  isCity: boolean;
  correct: boolean;
  score: number;
  clickedCoord?: { lon: number; lat: number };
  actualCoord?: { lon: number; lat: number };
  selectedCode?: string;
  distanceKm?: number;
  ratingLabel: string;
}

interface LocatePreset {
  id: string;
  label: string;
  targets: GeoAtlasTarget[];
}

interface ClassifyPreset {
  id: string;
  label: string;
  prompt: string;
  groups: { id: number; label: string; color: string }[];
  targets: GeoAtlasTarget[];
}

const CLASSIFY_PALETTE = ['#2563eb', '#dc2626', '#10b981', '#f59e0b', '#8b5cf6'];

interface GeoExclaveLabel {
  id: string;
  regionCode: string;
  label: string;
  lon: number;
  lat: number;
  scopes: GeoScope[];
  minZoom: Partial<Record<GeoScope, number>>;
}

const GEO_EXCLAVE_LABELS: GeoExclaveLabel[] = [
  {
    id: 'kaliningrad',
    regionCode: 'RU',
    label: 'Kaliningrad (RU)',
    lon: 21.15,
    lat: 54.72,
    scopes: ['europe', 'world'],
    minZoom: { europe: 2.0, world: 4.0 },
  },
  {
    id: 'alaska',
    regionCode: 'US',
    label: 'Alaska (US)',
    lon: -152.0,
    lat: 64.2,
    scopes: ['world'],
    minZoom: { world: 1.25 },
  },
  {
    id: 'french-guiana',
    regionCode: 'FR',
    label: 'Franz.-Guayana (FR)',
    lon: -53.1,
    lat: 4.0,
    scopes: ['world'],
    minZoom: { world: 2.2 },
  },
];

const LOCATE_PRESETS: Record<GeoScope, LocatePreset[]> = {
  europe: [
    {
      id: 'eu-countries',
      label: 'Europas Länder (8)',
      targets: [
        { code: 'DE' },
        { code: 'FR' },
        { code: 'IT' },
        { code: 'ES' },
        { code: 'PL' },
        { code: 'SE' },
        { code: 'GR' },
        { code: 'CH' },
      ],
    },
    {
      id: 'eu-capitals',
      label: 'Hauptstädte (6)',
      targets: [
        { code: 'berlin' },
        { code: 'paris' },
        { code: 'rom' },
        { code: 'madrid' },
        { code: 'wien' },
        { code: 'athen' },
      ],
    },
  ],
  dach: [
    {
      id: 'dach-states',
      label: 'Bundesländer & Nachbarn (8)',
      targets: [
        { code: 'DE-BY' },
        { code: 'DE-NW' },
        { code: 'DE-BW' },
        { code: 'DE-NI' },
        { code: 'DE-SN' },
        { code: 'DE-SH' },
        { code: 'CH' },
        { code: 'AT' },
      ],
    },
    {
      id: 'dach-cities',
      label: 'DACH-Städte (6)',
      targets: [
        { code: 'berlin' },
        { code: 'muenchen' },
        { code: 'hamburg' },
        { code: 'koeln' },
        { code: 'wien' },
        { code: 'zuerich' },
      ],
    },
  ],
  world: [
    {
      id: 'world-countries',
      label: 'Länder der Welt (8)',
      targets: [
        { code: 'US' },
        { code: 'BR' },
        { code: 'EG' },
        { code: 'ZA' },
        { code: 'IN' },
        { code: 'CN' },
        { code: 'JP' },
        { code: 'AU' },
      ],
    },
    {
      id: 'world-cities',
      label: 'Weltmetropolen (6)',
      targets: [
        { code: 'new-york' },
        { code: 'rio' },
        { code: 'kairo' },
        { code: 'neu-delhi' },
        { code: 'tokio' },
        { code: 'sydney' },
      ],
    },
  ],
};

const CLASSIFY_PRESETS: Record<GeoScope, ClassifyPreset[]> = {
  europe: [
    {
      id: 'cold-war-1960',
      label: 'Kalter Krieg 1960',
      prompt: 'Ordne die markierten Staaten NATO, Warschauer Pakt oder Neutral (1960) zu:',
      groups: [
        { id: 0, label: 'NATO', color: '#2563eb' },
        { id: 1, label: 'Warschauer Pakt', color: '#dc2626' },
        { id: 2, label: 'Neutral / Blockfrei', color: '#0d9488' },
      ],
      targets: [
        { code: 'FR', group: 0 },
        { code: 'GB', group: 0 },
        { code: 'IT', group: 0 },
        { code: 'PL', group: 1 },
        { code: 'HU', group: 1 },
        { code: 'CZ', group: 1 },
        { code: 'CH', group: 2 },
        { code: 'AT', group: 2 },
        { code: 'SE', group: 2 },
      ],
    },
    {
      id: 'eu-climate',
      label: 'Klimazonen Europas',
      prompt: 'Ordne die Länder ihrer typischen Klimazone zu:',
      groups: [
        { id: 0, label: 'Subpolar / Boreal', color: '#0284c7' },
        { id: 1, label: 'Ozeanisch-Gemäßigt', color: '#10b981' },
        { id: 2, label: 'Mediterran', color: '#f97316' },
      ],
      targets: [
        { code: 'NO', group: 0 },
        { code: 'FI', group: 0 },
        { code: 'IS', group: 0 },
        { code: 'IE', group: 1 },
        { code: 'NL', group: 1 },
        { code: 'DE', group: 1 },
        { code: 'ES', group: 2 },
        { code: 'IT', group: 2 },
        { code: 'GR', group: 2 },
      ],
    },
  ],
  dach: [
    {
      id: 'dach-relief',
      label: 'Großlandschaften',
      prompt: 'Ordne die Regionen den Großlandschaften von Nord nach Süd zu:',
      groups: [
        { id: 0, label: 'Tiefland (Nord)', color: '#0ea5e9' },
        { id: 1, label: 'Mittelgebirge (Mitte)', color: '#10b981' },
        { id: 2, label: 'Süddeutschland / Alpen', color: '#8b5cf6' },
      ],
      targets: [
        { code: 'DE-SH', group: 0 },
        { code: 'DE-MV', group: 0 },
        { code: 'DE-NI', group: 0 },
        { code: 'DE-HE', group: 1 },
        { code: 'DE-TH', group: 1 },
        { code: 'DE-SN', group: 1 },
        { code: 'DE-BY', group: 2 },
        { code: 'CH', group: 2 },
        { code: 'AT', group: 2 },
      ],
    },
  ],
  world: [
    {
      id: 'world-g7-brics',
      label: 'G7 vs. BRICS+',
      prompt: 'Ordne die Staaten den Wirtschaftsgruppen G7 oder BRICS+ zu:',
      groups: [
        { id: 0, label: 'G7-Staaten', color: '#2563eb' },
        { id: 1, label: 'BRICS+ Staaten', color: '#f59e0b' },
      ],
      targets: [
        { code: 'US', group: 0 },
        { code: 'CA', group: 0 },
        { code: 'DE', group: 0 },
        { code: 'JP', group: 0 },
        { code: 'BR', group: 1 },
        { code: 'IN', group: 1 },
        { code: 'CN', group: 1 },
        { code: 'ZA', group: 1 },
      ],
    },
  ],
};

function fmtCoord(lon: number, lat: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'O' : 'W';
  return `${Math.abs(lat).toFixed(1)}° ${ns}, ${Math.abs(lon).toFixed(1)}° ${ew}`;
}

function interpolatePolyline(points: { x: number; y: number }[], progress: number): { x: number; y: number; segmentIndex: number } {
  if (points.length === 0) return { x: 0, y: 0, segmentIndex: 0 };
  if (points.length === 1 || progress <= 0) return { ...points[0], segmentIndex: 0 };
  if (progress >= 1) return { ...points[points.length - 1], segmentIndex: points.length - 1 };

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    total += len;
  }
  if (total <= 0) return { ...points[0], segmentIndex: 0 };

  let target = progress * total;
  for (let i = 0; i < segLengths.length; i++) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const t = segLengths[i] > 0 ? Math.max(0, Math.min(1, target / segLengths[i])) : 0;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * t,
        y: points[i].y + (points[i + 1].y - points[i].y) * t,
        segmentIndex: i + (t > 0.65 ? 1 : 0),
      };
    }
    target -= segLengths[i];
  }
  return { ...points[points.length - 1], segmentIndex: points.length - 1 };
}

export function GeoAtlasView({
  compact = false,
  initialScope = 'europe',
  initialMode = 'explore',
  targets,
  routeIds,
  eraId,
  ask,
  onSolved,
  defaultCourseId,
  syncYear,
  syncEpochLabel,
  syncEventTitle,
}: GeoAtlasViewProps) {
  const [scope, setScope] = useState<GeoScope>(initialScope);
  const [mode, setMode] = useState<GeoAtlasMode>(initialMode);

  // Layer toggles & fullscreen expand state
  const [showCities, setShowCities] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showLabels, setShowLabels] = useState(!compact);
  const [hoveredRiverId, setHoveredRiverId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  // Atomic Zoom & Pan state (prevents React StrictMode double-pan drift on wheel zoom!)
  const [view, setView] = useState<{ zoom: number; x: number; y: number }>({ zoom: 1, x: 0, y: 0 });
  const zoom = view.zoom;
  const pan = { x: view.x, y: view.y };
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  }>({ active: false, pointerId: -1, startClientX: 0, startClientY: 0, startPanX: 0, startPanY: 0, moved: false });
  const suppressClickRef = useRef(false);

  // Hover & Selection (Explore)
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const [selectedRegionCode, setSelectedRegionCode] = useState<string | null>(null);
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pinMode, setPinMode] = useState(false);
  const [customPins, setCustomPins] = useState<CustomPin[]>([]);
  const [pinDraftLabel, setPinDraftLabel] = useState('');

  // Locate quiz state
  const [locatePresetIdx, setLocatePresetIdx] = useState(0);
  const [locateIndex, setLocateIndex] = useState(0);
  const [locateAttempts, setLocateAttempts] = useState<LocateAttempt[]>([]);
  const [locateFlash, setLocateFlash] = useState<{ code: string; ok: boolean } | null>(null);
  const solvedFiredRef = useRef(false);

  // Quiz missed-target FSRS flashcard collector ("Geografie-Atlas" deck)
  const [autoCollectMissed, setAutoCollectMissed] = useState(false);
  const [savedGeoCards, setSavedGeoCards] = useState<Set<string>>(() => new Set());

  // Synced Timeline ↔ Geo-Atlas ("Zeit & Raum") state
  const [syncedBanner, setSyncedBanner] = useState<{
    year: number;
    epochLabel?: string;
    eventTitle?: string;
    matchedLabel: string;
  } | null>(null);
  const pendingFocusRef = useRef<{ scope: GeoScope; regionCode?: string; cityId?: string } | null>(null);

  // Classify state
  const [classifyPresetIdx, setClassifyPresetIdx] = useState(0);
  const [activeGroupId, setActiveGroupId] = useState(0);
  const [classifyAssignments, setClassifyAssignments] = useState<Record<string, number>>({});
  const [classifyChecked, setClassifyChecked] = useState(false);

  // Route state
  const availableRoutes = useMemo(() => {
    if (routeIds && routeIds.length > 0) {
      const matched = GEO_ROUTES.filter((r) => routeIds.includes(r.id));
      if (matched.length > 0) return matched;
    }
    const scoped = getRoutesForScope(scope);
    return scoped.length > 0 ? scoped : GEO_ROUTES;
  }, [routeIds, scope]);

  const [activeRouteId, setActiveRouteId] = useState<string>(() => routeIds?.[0] ?? getRoutesForScope(initialScope)[0]?.id ?? GEO_ROUTES[0].id);
  const [routeProgress, setRouteProgress] = useState(0);
  const [routePlaying, setRoutePlaying] = useState(false);

  // Era state
  const availableEras = useMemo(() => {
    const scoped = getErasForScope(scope);
    if (eraId) {
      const exact = GEO_ERAS.find((e) => e.id === eraId);
      if (exact && !scoped.some((s) => s.id === exact.id)) return [exact, ...scoped];
    }
    return scoped.length > 0 ? scoped : GEO_ERAS;
  }, [scope, eraId]);

  const [activeEraId, setActiveEraId] = useState<string>(() => eraId ?? getErasForScope(initialScope)[0]?.id ?? GEO_ERAS[0].id);
  const [eraStepIdx, setEraStepIdx] = useState(0);
  const [eraPlaying, setEraPlaying] = useState(false);

  // Sync scope/mode when props change
  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (eraId) {
      const found = GEO_ERAS.find((e) => e.id === eraId);
      if (found) {
        setActiveEraId(found.id);
        setEraStepIdx(0);
      }
    }
  }, [eraId]);

  const scopeMeta = GEO_SCOPES[scope];
  const regions = useMemo(() => getRegionsForScope(scope), [scope]);
  const cities = useMemo(() => getCitiesForScope(scope), [scope]);
  const rivers = useMemo(() => getRiversForScope(scope), [scope]);

  // Precompute projected SVG paths per scope
  const regionPaths = useMemo(
    () =>
      regions.map((r) => ({
        region: r,
        d: ringsToSvgPath(r.rings, scope),
        labelPos: projectLonLat(r.labelAt[0], r.labelAt[1], scope),
      })),
    [regions, scope],
  );

  const riverPaths = useMemo(
    () =>
      rivers.map((rv) => {
        const segs = rv.segments && rv.segments.length ? rv.segments : [rv.points];
        return {
          river: rv,
          d: segs.map((s) => polylineToSvgPath(s, scope)).filter(Boolean).join(' '),
          labelPos: projectLonLat(rv.labelAt[0], rv.labelAt[1], scope),
        };
      }),
    [rivers, scope],
  );

  const cityPoints = useMemo(
    () =>
      cities.map((c) => ({
        city: c,
        pos: projectLonLat(c.lon, c.lat, scope),
      })),
    [cities, scope],
  );

  const exclavePoints = useMemo(
    () =>
      GEO_EXCLAVE_LABELS.filter((e) => e.scopes.includes(scope)).map((e) => ({
        exclave: e,
        pos: projectLonLat(e.lon, e.lat, scope),
      })),
    [scope],
  );

  // Graticule grid lines
  const graticulePaths = useMemo(() => {
    const lines: string[] = [];
    const { graticuleLonRange, graticuleLatRange, graticuleLonStep, graticuleLatStep } = scopeMeta;
    for (let lon = graticuleLonRange[0]; lon <= graticuleLonRange[1]; lon += graticuleLonStep) {
      const pts: [number, number][] = [];
      for (let lat = graticuleLatRange[0]; lat <= graticuleLatRange[1]; lat += 2) {
        pts.push([lon, lat]);
      }
      lines.push(polylineToSvgPath(pts, scope));
    }
    for (let lat = graticuleLatRange[0]; lat <= graticuleLatRange[1]; lat += graticuleLatStep) {
      const pts: [number, number][] = [];
      for (let lon = graticuleLonRange[0]; lon <= graticuleLonRange[1]; lon += 4) {
        pts.push([lon, lat]);
      }
      lines.push(polylineToSvgPath(pts, scope));
    }
    return lines;
  }, [scope, scopeMeta]);

  // Active route & its projected geometry
  const activeRoute: GeoRoute | undefined = useMemo(
    () => availableRoutes.find((r) => r.id === activeRouteId) ?? availableRoutes[0],
    [availableRoutes, activeRouteId],
  );

  const activeEra: GeoEra | undefined = useMemo(
    () => availableEras.find((e) => e.id === activeEraId) ?? availableEras[0],
    [availableEras, activeEraId],
  );

  const activeEraStep = activeEra?.steps[Math.min(eraStepIdx, (activeEra?.steps.length ?? 1) - 1)];

  // Ensure route/era IDs stay valid when scope changes
  useEffect(() => {
    if (!availableRoutes.some((r) => r.id === activeRouteId) && availableRoutes[0]) {
      setActiveRouteId(availableRoutes[0].id);
      setRouteProgress(0);
      setRoutePlaying(false);
    }
  }, [availableRoutes, activeRouteId]);

  useEffect(() => {
    if (!availableEras.some((e) => e.id === activeEraId) && availableEras[0]) {
      setActiveEraId(availableEras[0].id);
      setEraStepIdx(0);
      setEraPlaying(false);
    }
  }, [availableEras, activeEraId]);

  // Route animation loop
  useEffect(() => {
    if (!routePlaying || mode !== 'route') return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setRouteProgress((prev) => {
        const next = prev + dt * 0.16;
        if (next >= 1) {
          setRoutePlaying(false);
          return 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [routePlaying, mode]);

  // Era auto-advance playback
  useEffect(() => {
    if (!eraPlaying || mode !== 'era' || !activeEra || activeEra.steps.length <= 1) return;
    const id = window.setInterval(() => {
      setEraStepIdx((prev) => {
        if (prev + 1 >= activeEra.steps.length) {
          setEraPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(id);
  }, [eraPlaying, mode, activeEra]);

  // Active Locate targets (props.targets or scope preset)
  const locateTargets: GeoAtlasTarget[] = useMemo(() => {
    if (targets && targets.length > 0 && targets.every((t) => typeof t.group !== 'number')) {
      return targets;
    }
    const presets = LOCATE_PRESETS[scope];
    return presets[locatePresetIdx % presets.length]?.targets ?? [];
  }, [targets, scope, locatePresetIdx]);

  const currentLocateTarget = locateTargets[locateIndex];
  const locateFinished = locateTargets.length > 0 && locateIndex >= locateTargets.length;

  const locateAnswersMap = useMemo(() => {
    const map: Record<string, GeoAnswerInput> = {};
    for (const a of locateAttempts) {
      map[a.targetCode] = {
        selectedCode: a.selectedCode,
        clickedCoord: a.clickedCoord,
      };
    }
    return map;
  }, [locateAttempts]);

  const locateEval = useMemo(
    () => evaluateMapAnswers(locateTargets as GeoTargetSpec[], locateAnswersMap, scope),
    [locateTargets, locateAnswersMap, scope],
  );

  // Active Classify config (props.targets with group numbers or preset)
  const activeClassifyConfig = useMemo(() => {
    if (targets && targets.length > 0 && targets.some((t) => typeof t.group === 'number')) {
      const groupSet = Array.from(new Set(targets.map((t) => t.group ?? 0))).sort((a, b) => a - b);
      const groups = groupSet.map((g, idx) => ({
        id: g,
        label: `Gruppe ${g + 1}`,
        color: CLASSIFY_PALETTE[idx % CLASSIFY_PALETTE.length],
      }));
      return {
        label: 'Aufgabe',
        prompt: ask ?? 'Ordne die markierten Regionen der richtigen Gruppe zu:',
        groups,
        targets,
      };
    }
    const presets = CLASSIFY_PRESETS[scope];
    return presets[classifyPresetIdx % presets.length] ?? presets[0];
  }, [targets, scope, classifyPresetIdx, ask]);

  const classifyTargetCodeSet = useMemo(
    () => new Set(activeClassifyConfig.targets.map((t) => normalizeIsoCode(t.code))),
    [activeClassifyConfig],
  );

  const classifyEval = useMemo(() => {
    if (!classifyChecked) return null;
    const answers: Record<string, GeoAnswerInput> = {};
    for (const t of activeClassifyConfig.targets) {
      const norm = normalizeIsoCode(t.code);
      if (typeof classifyAssignments[norm] === 'number') {
        answers[t.code] = { assignedGroup: classifyAssignments[norm] };
      }
    }
    return evaluateMapAnswers(activeClassifyConfig.targets as GeoTargetSpec[], answers, scope);
  }, [classifyChecked, activeClassifyConfig, classifyAssignments, scope]);

  // Close expanded fullscreen view with Escape
  useEffect(() => {
    if (!expanded) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setExpanded(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [expanded]);

  // Reset quiz states when scope changes
  const handleScopeChange = (nextScope: GeoScope) => {
    setScope(nextScope);
    setView({ zoom: 1, x: 0, y: 0 });
    setSelectedRegionCode(null);
    setSelectedCityId(null);
    setLocatePresetIdx(0);
    setLocateIndex(0);
    setLocateAttempts([]);
    setClassifyPresetIdx(0);
    setClassifyAssignments({});
    setClassifyChecked(false);
    setActiveGroupId(0);
    solvedFiredRef.current = false;
  };

  const resetLocateQuiz = useCallback((nextPresetIdx?: number) => {
    if (typeof nextPresetIdx === 'number') setLocatePresetIdx(nextPresetIdx);
    setLocateIndex(0);
    setLocateAttempts([]);
    setLocateFlash(null);
    solvedFiredRef.current = false;
  }, []);

  const resetClassifyQuiz = useCallback((nextPresetIdx?: number) => {
    if (typeof nextPresetIdx === 'number') setClassifyPresetIdx(nextPresetIdx);
    setClassifyAssignments({});
    setClassifyChecked(false);
    setActiveGroupId(0);
    solvedFiredRef.current = false;
  }, []);

  // Trigger onSolved callback when Locate or Classify succeeds
  useEffect(() => {
    if (solvedFiredRef.current || !onSolved) return;
    if (mode === 'locate' && locateFinished && locateEval.solved) {
      solvedFiredRef.current = true;
      onSolved();
    }
    if (mode === 'classify' && classifyChecked && classifyEval?.solved) {
      solvedFiredRef.current = true;
      onSolved();
    }
  }, [mode, locateFinished, locateEval.solved, classifyChecked, classifyEval, onSolved]);

  // Exact screen-to-SVG-viewBox conversion (respects preserveAspectRatio letterboxing & CSS transforms)
  const clientToSvgViewBox = useCallback(
    (clientX: number, clientY: number): { vx: number; vy: number; pxPerSvgUnit: number } | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const ctm = svg.getScreenCTM();
      if (ctm && ctm.a > 0 && ctm.d > 0) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const svgPt = pt.matrixTransform(ctm.inverse());
        return { vx: svgPt.x, vy: svgPt.y, pxPerSvgUnit: ctm.a };
      }
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const scale = Math.min(rect.width / scopeMeta.width, rect.height / scopeMeta.height);
      const offsetX = (rect.width - scopeMeta.width * scale) / 2;
      const offsetY = (rect.height - scopeMeta.height * scale) / 2;
      return {
        vx: (clientX - rect.left - offsetX) / scale,
        vy: (clientY - rect.top - offsetY) / scale,
        pxPerSvgUnit: scale,
      };
    },
    [scopeMeta.width, scopeMeta.height],
  );

  // Zoom helpers (up to 30× for close inspection of exclaves, small countries & cities)
  const clampZoom = (z: number) => Math.max(1, Math.min(30, Math.round(z * 1000) / 1000));

  const applyZoomAroundCenter = (factor: number) => {
    setView((prev) => {
      const nextZoom = clampZoom(prev.zoom * factor);
      if (nextZoom <= 1) return { zoom: 1, x: 0, y: 0 };
      const cx = scopeMeta.width / 2;
      const cy = scopeMeta.height / 2;
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const viewRef = useRef(view);
  viewRef.current = view;
  const tweenRafRef = useRef<number | null>(null);

  const cancelViewTween = useCallback(() => {
    if (tweenRafRef.current !== null) {
      cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = null;
    }
  }, []);

  useEffect(() => () => cancelViewTween(), [cancelViewTween]);

  const animateViewTo = useCallback(
    (target: { zoom: number; x: number; y: number }) => {
      cancelViewTween();
      const prefersReduced =
        typeof window !== 'undefined' &&
        (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
          document.documentElement.classList.contains('no-anim'));
      if (prefersReduced) {
        setView(target);
        return;
      }
      const start = viewRef.current;
      const t0 = performance.now();
      const dur = 260;
      const step = (now: number) => {
        const raw = Math.min(1, (now - t0) / dur);
        const ease = 1 - (1 - raw) ** 3;
        setView({
          zoom: start.zoom + (target.zoom - start.zoom) * ease,
          x: start.x + (target.x - start.x) * ease,
          y: start.y + (target.y - start.y) * ease,
        });
        if (raw < 1) {
          tweenRafRef.current = requestAnimationFrame(step);
        } else {
          tweenRafRef.current = null;
        }
      };
      tweenRafRef.current = requestAnimationFrame(step);
    },
    [cancelViewTween],
  );

  const focusOnRegion = useCallback(
    (region: GeoRegion) => {
      const mainRing = region.rings[0] ?? [];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const [lon, lat] of mainRing) {
        const pt = projectLonLat(lon, lat, scope);
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
      if (!Number.isFinite(minX)) {
        const pt = projectLonLat(region.labelAt[0], region.labelAt[1], scope);
        const z = scope === 'world' ? 4.2 : 2.8;
        animateViewTo({ zoom: z, x: scopeMeta.width / 2 - pt.x * z, y: scopeMeta.height / 2 - pt.y * z });
        return;
      }
      const boxW = Math.max(24, maxX - minX);
      const boxH = Math.max(24, maxY - minY);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const fitZ = Math.min((scopeMeta.width * 0.44) / boxW, (scopeMeta.height * 0.44) / boxH);
      const targetZoom = clampZoom(Math.max(1.85, Math.min(14, fitZ)));
      animateViewTo({
        zoom: targetZoom,
        x: scopeMeta.width / 2 - cx * targetZoom,
        y: scopeMeta.height / 2 - cy * targetZoom,
      });
    },
    [scope, scopeMeta.width, scopeMeta.height, animateViewTo],
  );

  const focusOnCity = useCallback(
    (city: GeoCity) => {
      const pt = projectLonLat(city.lon, city.lat, scope);
      const targetZoom = clampZoom(scope === 'world' ? 5.2 : scope === 'europe' ? 3.4 : 2.6);
      animateViewTo({
        zoom: targetZoom,
        x: scopeMeta.width / 2 - pt.x * targetZoom,
        y: scopeMeta.height / 2 - pt.y * targetZoom,
      });
    },
    [scope, scopeMeta.width, scopeMeta.height, animateViewTo],
  );

  const resetView = () => {
    cancelViewTween();
    setView({ zoom: 1, x: 0, y: 0 });
  };

  // Apply „Zeit & Raum“ sync from TimelineStudioTool (props, URL params, sessionStorage or custom event)
  const applyTimeSpaceSync = useCallback((input: TimeSpaceSyncInput) => {
    const match = resolveTimeSpaceMatch(input);
    setScope(match.scope);
    setMode(match.mode);
    setPinMode(false);
    if (match.mode === 'era' && match.eraId) {
      setActiveEraId(match.eraId);
      setEraStepIdx(match.stepIdx ?? 0);
      setEraPlaying(false);
    } else if (match.mode === 'route' && match.routeId) {
      setActiveRouteId(match.routeId);
      setRouteProgress(1);
      setRoutePlaying(false);
    }
    if (match.focusCityId) {
      setSelectedRegionCode(null);
      setSelectedCityId(match.focusCityId);
    } else if (match.focusRegionCode) {
      setSelectedCityId(null);
      setSelectedRegionCode(match.focusRegionCode);
    }
    pendingFocusRef.current = {
      scope: match.scope,
      regionCode: match.focusRegionCode,
      cityId: match.focusCityId,
    };
    setSyncedBanner({
      year: input.year,
      epochLabel: input.epochLabel,
      eventTitle: input.eventTitle,
      matchedLabel: match.matchedLabel,
    });
  }, []);

  // Execute deferred focus zoom once the synced scope's regions/cities are mounted
  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending || pending.scope !== scope) return;
    pendingFocusRef.current = null;
    if (pending.cityId) {
      const city = cities.find((c) => c.id === pending.cityId);
      if (city) {
        focusOnCity(city);
        return;
      }
    }
    if (pending.regionCode) {
      const norm = normalizeIsoCode(pending.regionCode);
      const reg = regions.find((r) => normalizeIsoCode(r.code) === norm);
      if (reg) {
        setSelectedRegionCode(reg.code);
        focusOnRegion(reg);
      }
    }
  }, [scope, regions, cities, focusOnRegion, focusOnCity]);

  // Listen to live TimelineStudioTool events + initial URL / recent sessionStorage handoff
  useEffect(() => {
    const onSyncEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<TimeSpaceSyncInput>).detail;
      if (detail && Number.isFinite(detail.year)) applyTimeSpaceSync(detail);
    };
    window.addEventListener(TIME_SPACE_SYNC_EVENT, onSyncEvent);

    if (typeof syncYear === 'number' && Number.isFinite(syncYear)) {
      applyTimeSpaceSync({ year: syncYear, epochLabel: syncEpochLabel, eventTitle: syncEventTitle });
    } else if (!targets?.length && !eraId && !routeIds?.length) {
      const fromUrl = readUrlTimeSpaceParams();
      if (fromUrl) {
        applyTimeSpaceSync(fromUrl);
      } else {
        try {
          const raw = sessionStorage.getItem(TIME_SPACE_SYNC_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as TimeSpaceSyncInput;
            if (parsed && Number.isFinite(parsed.year) && (!parsed.timestamp || Date.now() - parsed.timestamp < 15 * 60 * 1000)) {
              applyTimeSpaceSync(parsed);
            }
          }
        } catch {
          /* ignore storage read errors */
        }
      }
    }

    return () => window.removeEventListener(TIME_SPACE_SYNC_EVENT, onSyncEvent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncYear, syncEpochLabel, syncEventTitle, applyTimeSpaceSync]);

  // Ensure or create the user's "Geografie-Atlas" FSRS deck
  const ensureGeoAtlasDeckId = useCallback((): string => {
    const st = getState().data;
    const existing = st.decks.find(
      (d) => !d.archived && d.name.trim().toLowerCase() === GEO_ATLAS_DECK_NAME.toLowerCase(),
    );
    if (existing) return existing.id;

    let courseId =
      (defaultCourseId && st.courses.some((c) => c.id === defaultCourseId && !c.archived) ? defaultCourseId : undefined) ??
      st.courses.find((c) => !c.archived && /geo|erdkunde|geschichte/i.test(c.name))?.id ??
      st.courses.find((c) => !c.archived)?.id ??
      st.courses[0]?.id;

    if (!courseId) {
      const ws = st.workspaces[0] ?? addWorkspace('Mein Bereich');
      courseId = addCourse(ws.id, 'Geografie').id;
    }
    return addDeck(courseId, GEO_ATLAS_DECK_NAME).id;
  }, [defaultCourseId]);

  const buildLocateMissedCard = useCallback(
    (code: string, fallbackLabel: string) => {
      const city = findGeoCity(code);
      if (city) {
        return {
          front: `Geo-Atlas (${scopeMeta.label}): Wo liegt ${city.name} (${city.country})?`,
          back: `${city.name} liegt in ${city.country} (${fmtCoord(city.lon, city.lat)})${city.capital ? ' · Hauptstadt' : ''}${city.population ? ` · ca. ${city.population} Einw.` : ''}.\n${city.fact}`,
          hint: city.capital ? `Hauptstadt · ${city.country}` : `Stadt in ${city.country}`,
          label: city.name,
        };
      }
      const reg = findGeoRegion(code, scope);
      if (reg) {
        return {
          front: `Geo-Atlas (${scopeMeta.label}): Wo liegt ${reg.name} (${reg.code}) und wie heißt die Hauptstadt?`,
          back: `Hauptstadt: ${reg.capital} · Region: ${reg.subregion}${reg.population ? ` · Einwohner: ${reg.population}` : ''}${reg.areaKm2 ? ` · Fläche: ${reg.areaKm2.toLocaleString('de-DE')} km²` : ''}.\n${reg.fact}`,
          hint: `${reg.subregion} (${reg.code})`,
          label: reg.name,
        };
      }
      return {
        front: `Geo-Atlas (${scopeMeta.label}): Wo liegt ${fallbackLabel}?`,
        back: `${fallbackLabel} (${code}) im Kartenausschnitt ${scopeMeta.label}.`,
        hint: scopeMeta.label,
        label: fallbackLabel,
      };
    },
    [scope, scopeMeta.label],
  );

  const buildClassifyMissedCard = useCallback(
    (code: string, expectedGroupId?: number) => {
      const reg = findGeoRegion(code, scope);
      const grp = activeClassifyConfig.groups.find((g) => g.id === expectedGroupId);
      const name = reg?.name ?? code;
      const grpLabel = grp?.label ?? `Gruppe ${(expectedGroupId ?? 0) + 1}`;
      return {
        front: `${activeClassifyConfig.label}: Zu welcher Gruppe gehört ${name}?`,
        back: `${grpLabel}${reg ? `\n${reg.name} (${reg.code}, Hauptstadt: ${reg.capital}) — ${reg.fact}` : ''}`,
        hint: activeClassifyConfig.prompt,
        label: name,
      };
    },
    [scope, activeClassifyConfig],
  );

  const saveGeoCardsToAtlasDeck = useCallback(
    (items: { key: string; front: string; back: string; hint?: string; label: string }[], silent = false) => {
      if (!items.length) return 0;
      const deckId = ensureGeoAtlasDeckId();
      const deck = getState().data.decks.find((d) => d.id === deckId);
      const existingFronts = new Set((deck?.cards ?? []).map((c) => c.front.trim().toLowerCase()));
      const toAdd = items.filter((it) => !existingFronts.has(it.front.trim().toLowerCase()));
      if (toAdd.length > 0) {
        addCards(
          deckId,
          toAdd.map((it) => ({
            front: it.front,
            back: it.back,
            ...(it.hint ? { hint: it.hint } : {}),
            tags: ['geografie-atlas', scope],
          })),
        );
      }
      setSavedGeoCards((prev) => {
        const next = new Set(prev);
        for (const it of items) next.add(it.key);
        return next;
      });
      if (!silent) {
        if (toAdd.length === 1) {
          notify(`„${toAdd[0].label}“ im Deck „${GEO_ATLAS_DECK_NAME}“ gemerkt.`);
        } else if (toAdd.length > 1) {
          notify(`${toAdd.length} Karten im Deck „${GEO_ATLAS_DECK_NAME}“ gemerkt.`);
        } else {
          notify(`Bereits im Deck „${GEO_ATLAS_DECK_NAME}“ vorhanden.`);
        }
      }
      return toAdd.length;
    },
    [ensureGeoAtlasDeckId, scope],
  );

  const clientToMapCoords = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const conv = clientToSvgViewBox(clientX, clientY);
    if (!conv) return null;
    return {
      x: (conv.vx - view.x) / view.zoom,
      y: (conv.vy - view.y) / view.zoom,
    };
  };

  const handleWheelZoom = useCallback(
    (clientX: number, clientY: number, deltaY: number) => {
      cancelViewTween();
      const conv = clientToSvgViewBox(clientX, clientY);
      if (!conv) return;
      const factor = deltaY < 0 ? 1.2 : 1 / 1.2;

      setView((prev) => {
        const nextZoom = clampZoom(prev.zoom * factor);
        if (nextZoom <= 1) return { zoom: 1, x: 0, y: 0 };
        const ratio = nextZoom / prev.zoom;
        return {
          zoom: nextZoom,
          x: conv.vx - (conv.vx - prev.x) * ratio,
          y: conv.vy - (conv.vy - prev.y) * ratio,
        };
      });
    },
    [clientToSvgViewBox, cancelViewTween],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onNativeWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      handleWheelZoom(ev.clientX, ev.clientY, ev.deltaY);
    };
    svg.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onNativeWheel);
  }, [handleWheelZoom]);

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    cancelViewTween();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: view.x,
      startPanY: view.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startClientX;
    const dy = e.clientY - dragRef.current.startClientY;
    if (!dragRef.current.moved && Math.hypot(dx, dy) > 5) {
      dragRef.current.moved = true;
      suppressClickRef.current = true;
      try {
        svgRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // ignore if already captured
      }
    }
    if (dragRef.current.moved) {
      const conv = clientToSvgViewBox(e.clientX, e.clientY);
      if (!conv || conv.pxPerSvgUnit <= 0) return;
      setView((prev) => ({
        ...prev,
        x: dragRef.current.startPanX + dx / conv.pxPerSvgUnit,
        y: dragRef.current.startPanY + dy / conv.pxPerSvgUnit,
      }));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dragRef.current.active && dragRef.current.moved) {
      try {
        svgRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    }
    dragRef.current.active = false;
  };

  // Handle Locate click (either on a region or anywhere on map for city pin)
  const submitLocateClick = (regionCode?: string, clientX?: number, clientY?: number) => {
    if (!currentLocateTarget || locateFinished) return;
    const targetCity = findGeoCity(currentLocateTarget.code);
    const targetRegion = findGeoRegion(currentLocateTarget.code, scope);
    const targetLabel = currentLocateTarget.label ?? targetCity?.name ?? targetRegion?.name ?? currentLocateTarget.code;

    if (targetCity) {
      if (typeof clientX !== 'number' || typeof clientY !== 'number') return;
      const pt = clientToMapCoords(clientX, clientY);
      if (!pt) return;
      const clickedCoord = unprojectPoint(pt.x, pt.y, scope);
      const distKm = haversineKm(clickedCoord, { lon: targetCity.lon, lat: targetCity.lat });
      const scored = scorePinDistance(distKm, scope);
      const attempt: LocateAttempt = {
        targetCode: currentLocateTarget.code,
        targetLabel,
        isCity: true,
        correct: scored.score >= 0.75,
        score: scored.score,
        clickedCoord,
        actualCoord: { lon: targetCity.lon, lat: targetCity.lat },
        distanceKm: distKm,
        ratingLabel: `${distKm.toLocaleString('de-DE')} km · ${scored.label}`,
      };
      setLocateAttempts((prev) => [...prev, attempt]);
      setLocateIndex((i) => i + 1);
      if (!attempt.correct && autoCollectMissed) {
        const card = buildLocateMissedCard(attempt.targetCode, attempt.targetLabel);
        saveGeoCardsToAtlasDeck([{ key: `locate:${normalizeIsoCode(attempt.targetCode)}`, ...card }]);
      }
      return;
    }

    if (!regionCode) return;
    const expectedNorm = normalizeIsoCode(currentLocateTarget.code);
    const clickedNorm = normalizeIsoCode(regionCode);
    const ok = clickedNorm === expectedNorm;
    const clickedRegion = findGeoRegion(regionCode, scope);
    const attempt: LocateAttempt = {
      targetCode: currentLocateTarget.code,
      targetLabel,
      isCity: false,
      correct: ok,
      score: ok ? 1 : 0,
      selectedCode: clickedNorm,
      ratingLabel: ok ? 'Richtig getroffen!' : `Das war ${clickedRegion?.name ?? regionCode}`,
    };
    setLocateFlash({ code: clickedNorm, ok });
    window.setTimeout(() => setLocateFlash(null), 650);
    setLocateAttempts((prev) => [...prev, attempt]);
    setLocateIndex((i) => i + 1);
    if (!ok && autoCollectMissed) {
      const card = buildLocateMissedCard(attempt.targetCode, attempt.targetLabel);
      saveGeoCardsToAtlasDeck([{ key: `locate:${expectedNorm}`, ...card }]);
    }
  };

  // Handle clicking on empty map canvas (for Custom Pins or Locate City targets)
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (suppressClickRef.current) return;

    if (mode === 'explore' && pinMode) {
      const pt = clientToMapCoords(e.clientX, e.clientY);
      if (!pt) return;
      const coord = unprojectPoint(pt.x, pt.y, scope);
      // Find nearest city for helpful context
      let nearest: { city: GeoCity; km: number } | null = null;
      for (const c of cities) {
        const km = haversineKm(coord, { lon: c.lon, lat: c.lat });
        if (!nearest || km < nearest.km) nearest = { city: c, km };
      }
      const nextNum = customPins.length + 1;
      const label = pinDraftLabel.trim() || `Pin ${nextNum}`;
      setCustomPins((prev) => [
        ...prev,
        {
          id: `pin-${Date.now()}-${nextNum}`,
          label,
          lon: coord.lon,
          lat: coord.lat,
          nearestInfo: nearest ? `ca. ${nearest.km} km von ${nearest.city.name}` : undefined,
        },
      ]);
      setPinDraftLabel('');
      return;
    }

    if (mode === 'locate' && currentLocateTarget && findGeoCity(currentLocateTarget.code)) {
      submitLocateClick(undefined, e.clientX, e.clientY);
    }
  };

  const handleRegionClick = (region: GeoRegion, e: React.MouseEvent<SVGPathElement>) => {
    if (suppressClickRef.current) return;

    if (mode === 'explore') {
      if (pinMode) return; // let SVG handler drop the pin
      e.stopPropagation();
      setSelectedCityId(null);
      setSelectedRegionCode(region.code);
      return;
    }

    if (mode === 'locate') {
      if (currentLocateTarget && findGeoCity(currentLocateTarget.code)) {
        // City target: let SVG handler capture exact coordinates
        return;
      }
      e.stopPropagation();
      submitLocateClick(region.code, e.clientX, e.clientY);
      return;
    }

    if (mode === 'classify') {
      e.stopPropagation();
      const norm = normalizeIsoCode(region.code);
      if (!classifyTargetCodeSet.has(norm)) return;
      setClassifyChecked(false);
      setClassifyAssignments((prev) => {
        const next = { ...prev };
        if (next[norm] === activeGroupId) {
          delete next[norm];
        } else {
          next[norm] = activeGroupId;
        }
        return next;
      });
      return;
    }

    if (mode === 'era' || mode === 'route') {
      e.stopPropagation();
      setSelectedCityId(null);
      setSelectedRegionCode(region.code);
    }
  };

  // Search results in explore mode
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { regions: [] as GeoRegion[], cities: [] as GeoCity[] };
    return {
      regions: regions
        .filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.code.toLowerCase().includes(q) ||
            r.capital.toLowerCase().includes(q),
        )
        .slice(0, 5),
      cities: cities.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5),
    };
  }, [searchQuery, regions, cities]);

  // Era lookup: regionCode -> { color, groupLabel }
  const eraFillMap = useMemo(() => {
    const map = new Map<string, { color: string; label: string }>();
    if (mode !== 'era' || !activeEraStep) return map;
    for (const grp of activeEraStep.groups) {
      for (const c of grp.codes) {
        map.set(normalizeIsoCode(c), { color: grp.color, label: grp.label });
      }
    }
    return map;
  }, [mode, activeEraStep]);

  // Route geometry for active route (or highlighted route inside era mode)
  const displayRoute: GeoRoute | undefined = useMemo(() => {
    if (mode === 'route') return activeRoute;
    if (mode === 'era' && activeEraStep?.highlightRoutes?.[0]) {
      return GEO_ROUTES.find((r) => r.id === activeEraStep.highlightRoutes?.[0]);
    }
    return undefined;
  }, [mode, activeRoute, activeEraStep]);

  const routeGeometry = useMemo(() => {
    if (!displayRoute) return null;
    const stopNodes = displayRoute.waypoints
      .map((cityId) => {
        const city = GEO_CITIES.find((c) => c.id === cityId);
        if (!city) return null;
        const pt = projectLonLat(city.lon, city.lat, scope);
        const note = displayRoute.stops.find((s) => s.cityId === cityId)?.note ?? city.fact;
        return { city, pt, note };
      })
      .filter((x): x is { city: GeoCity; pt: { x: number; y: number }; note: string } => x !== null);
    if (stopNodes.length < 2) return null;
    const d = stopNodes.map((n, idx) => `${idx === 0 ? 'M' : 'L'}${n.pt.x} ${n.pt.y}`).join(' ');
    const traveler = interpolatePolyline(
      stopNodes.map((n) => n.pt),
      mode === 'route' ? routeProgress : 1,
    );
    return { stopNodes, d, traveler };
  }, [displayRoute, scope, mode, routeProgress]);

  // Precompute subtle surrounding landmass context (North Africa / neighboring EU countries)
  const contextLandPath = useMemo(() => {
    const rings = getContextLandForScope(scope);
    return rings.length ? ringsToSvgPath(rings, scope) : '';
  }, [scope]);

  // Resolve region fill & stroke per mode
  const getRegionStyle = (region: GeoRegion): { fill: string; fillOpacity: number; stroke: string; strokeWidth: number } => {
    const norm = normalizeIsoCode(region.code);
    const isHover = hoveredCode === region.code;
    const baseStrokeW = (scope === 'world' ? 0.55 : scope === 'europe' ? 0.85 : 1.0) / Math.pow(zoom, 0.84);

    if (mode === 'era') {
      const eraEntry = eraFillMap.get(norm);
      if (eraEntry) {
        return {
          fill: eraEntry.color,
          fillOpacity: isHover ? 0.92 : 0.76,
          stroke: isHover ? 'var(--ink)' : 'var(--surface)',
          strokeWidth: isHover ? baseStrokeW * 1.7 : baseStrokeW,
        };
      }
      return {
        fill: 'var(--surface)',
        fillOpacity: 0.75,
        stroke: 'var(--border)',
        strokeWidth: baseStrokeW,
      };
    }

    if (mode === 'locate') {
      if (locateFlash && locateFlash.code === norm) {
        return {
          fill: locateFlash.ok ? 'var(--ok)' : 'var(--bad, var(--danger))',
          fillOpacity: 0.78,
          stroke: locateFlash.ok ? 'var(--ok)' : 'var(--bad, var(--danger))',
          strokeWidth: baseStrokeW * 2,
        };
      }
      const attempt = locateAttempts.find((a) => !a.isCity && normalizeIsoCode(a.targetCode) === norm);
      if (attempt) {
        return {
          fill: attempt.correct ? 'var(--ok)' : 'var(--bad, var(--danger))',
          fillOpacity: 0.55,
          stroke: attempt.correct ? 'var(--ok)' : 'var(--bad, var(--danger))',
          strokeWidth: baseStrokeW * 1.5,
        };
      }
      return {
        fill: isHover ? 'var(--primary-soft)' : 'var(--surface)',
        fillOpacity: 0.92,
        stroke: isHover ? 'var(--primary)' : 'var(--line-strong)',
        strokeWidth: isHover ? baseStrokeW * 1.5 : baseStrokeW,
      };
    }

    if (mode === 'classify') {
      const isTarget = classifyTargetCodeSet.has(norm);
      const assigned = classifyAssignments[norm];
      const grp = activeClassifyConfig.groups.find((g) => g.id === assigned);
      if (classifyChecked && classifyEval) {
        const res = classifyEval.results.find((r) => normalizeIsoCode(r.code) === norm);
        if (res) {
          return {
            fill: grp?.color ?? 'var(--surface-2)',
            fillOpacity: grp ? 0.72 : 0.5,
            stroke: res.correct ? 'var(--ok)' : 'var(--bad, var(--danger))',
            strokeWidth: baseStrokeW * 2.4,
          };
        }
      }
      if (grp) {
        return {
          fill: grp.color,
          fillOpacity: isHover ? 0.9 : 0.75,
          stroke: 'var(--surface)',
          strokeWidth: baseStrokeW * 1.4,
        };
      }
      if (isTarget) {
        return {
          fill: isHover ? 'var(--primary-soft)' : 'var(--tint)',
          fillOpacity: 0.95,
          stroke: isHover ? 'var(--primary)' : 'var(--primary)',
          strokeWidth: baseStrokeW * 1.5,
        };
      }
      return {
        fill: 'var(--surface)',
        fillOpacity: 0.55,
        stroke: 'var(--border)',
        strokeWidth: baseStrokeW * 0.85,
      };
    }

    // Explore & Route mode
    const isSelected = selectedRegionCode === region.code;
    return {
      fill: isSelected ? 'var(--primary)' : isHover ? 'var(--primary-soft)' : 'var(--surface)',
      fillOpacity: isSelected ? 0.84 : 0.95,
      stroke: isSelected ? 'var(--primary-deep, var(--primary))' : isHover ? 'var(--primary)' : 'var(--line-strong)',
      strokeWidth: isSelected ? baseStrokeW * 1.8 : isHover ? baseStrokeW * 1.4 : baseStrokeW,
    };
  };

  // Progressive Zoom LOD + 2D Screen-Space Label Collision Detection (Apple/Google Maps style: zero overlapping labels!)
  const mapLod = useMemo(() => {
    const textScale = Math.pow(zoom, 0.91);
    const dotScale = Math.pow(zoom, 0.9);
    const regionFontPx = (scope === 'world' ? 13.5 : scope === 'dach' ? 14.5 : 14.0) / textScale;
    const exclaveFontPx = regionFontPx * 0.84;
    const cityFontPx = (scope === 'world' ? 12.5 : scope === 'dach' ? 13.5 : 13.0) / textScale;
    const riverFontPx = (scope === 'dach' ? 13.0 : scope === 'europe' ? 12.0 : 11.5) / textScale;

    // 1) Decide which city dots appear at this zoom level (prevents dot clutter when zoomed out)
    const visibleCityDotIds = new Set<string>();
    const worldAnchors = new Set(['berlin', 'paris', 'london', 'rom', 'madrid', 'moskau', 'washington', 'peking', 'tokio', 'neu-delhi', 'kairo', 'buenos-aires', 'canberra', 'brasilia', 'nairobi', 'ottawa', 'mexiko-stadt', 'seoul', 'jakarta', 'bangkok', 'riad', 'ankara', 'pretoria', 'wellington']);
    const europeAnchors = new Set(['berlin', 'paris', 'london', 'rom', 'madrid', 'lissabon', 'dublin', 'reykjavik', 'oslo', 'stockholm', 'helsinki', 'kopenhagen', 'amsterdam', 'bruessel', 'bern', 'wien', 'prag', 'warschau', 'budapest', 'athen', 'bukarest', 'kiew', 'moskau', 'ankara', 'istanbul', 'belgrad', 'sofia', 'minsk']);

    for (const { city } of cityPoints) {
      const isPinned = city.id === selectedCityId || city.id === hoveredCityId;
      const pop = city.popNum ?? 0;
      if (isPinned) {
        visibleCityDotIds.add(city.id);
        continue;
      }
      if (scope === 'world') {
        if (zoom >= 2.6 || (zoom >= 1.55 && city.capital && pop >= 2_500_000) || worldAnchors.has(city.id) || (city.capital && pop >= 10_000_000)) {
          visibleCityDotIds.add(city.id);
        }
      } else if (scope === 'europe') {
        if (zoom >= 1.55 || europeAnchors.has(city.id)) {
          visibleCityDotIds.add(city.id);
        }
      } else {
        // dach
        if (zoom >= 1.35 || city.capital || pop >= 450_000) {
          visibleCityDotIds.add(city.id);
        }
      }
    }

    // 2) 2D bounding-box collision solver in viewBox-scaled screen space (multiplied by zoom!)
    type Box = [number, number, number, number];
    const placed: Box[] = [];
    const pad = 4; // screen-px breathing room between any two labels

    const tryPlace = (cx: number, cy: number, text: string, fontSvgPx: number, anchor: 'middle' | 'start', force = false): boolean => {
      const sFont = fontSvgPx * zoom;
      const w = Math.max(16, text.length * sFont * 0.58);
      const h = sFont * 1.18;
      const sx = cx * zoom;
      const sy = cy * zoom;
      const x0 = anchor === 'middle' ? sx - w / 2 - pad : sx - pad;
      const x1 = anchor === 'middle' ? sx + w / 2 + pad : sx + w + pad;
      const y0 = sy - h / 2 - pad * 0.65;
      const y1 = sy + h / 2 + pad * 0.65;

      if (!force) {
        for (const b of placed) {
          if (x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]) return false;
        }
      }
      placed.push([x0, y0, x1, y1]);
      return true;
    };

    const regionLabelMap = new Map<string, string>();
    const exclaveLabelIds = new Set<string>();
    const cityLabelIds = new Set<string>();
    const riverLabelIds = new Set<string>();

    // Priority 1: Always place hovered/selected items first!
    if (selectedRegionCode) {
      const item = regionPaths.find((r) => r.region.code === selectedRegionCode);
      if (item) {
        regionLabelMap.set(item.region.code, item.region.name);
        tryPlace(item.labelPos.x, item.labelPos.y, item.region.name, regionFontPx, 'middle', true);
      }
    }
    if (hoveredCode && hoveredCode !== selectedRegionCode) {
      const item = regionPaths.find((r) => r.region.code === hoveredCode);
      if (item) {
        regionLabelMap.set(item.region.code, item.region.name);
        tryPlace(item.labelPos.x, item.labelPos.y, item.region.name, regionFontPx, 'middle', true);
      }
    }
    // Exclave annotations for selected/hovered countries (e.g. Kaliningrad (RU) when Russia is selected)
    for (const { exclave, pos } of exclavePoints) {
      const isFocused = selectedRegionCode === exclave.regionCode || hoveredCode === exclave.regionCode;
      if (!isFocused) continue;
      const minZ = exclave.minZoom[scope] ?? 2;
      if (zoom >= minZ * 0.72) {
        const forcePlace = zoom >= minZ;
        if (tryPlace(pos.x, pos.y, exclave.label, exclaveFontPx, 'middle', forcePlace)) {
          exclaveLabelIds.add(exclave.id);
        }
      }
    }
    if (selectedCityId) {
      const item = cityPoints.find((c) => c.city.id === selectedCityId);
      if (item) {
        const r = (item.city.capital ? 3.8 : 2.8) / dotScale;
        cityLabelIds.add(item.city.id);
        tryPlace(item.pos.x + r + 3 / dotScale, item.pos.y, item.city.name, cityFontPx, 'start', true);
      }
    }
    if (hoveredCityId && hoveredCityId !== selectedCityId) {
      const item = cityPoints.find((c) => c.city.id === hoveredCityId);
      if (item) {
        const r = (item.city.capital ? 3.8 : 2.8) / dotScale;
        cityLabelIds.add(item.city.id);
        tryPlace(item.pos.x + r + 3 / dotScale, item.pos.y, item.city.name, cityFontPx, 'start', true);
      }
    }

    // Priority 2: Country / Region names (largest countries first!)
    if (showLabels) {
      const sortedRegions = [...regionPaths].sort((a, b) => (b.region.areaDeg ?? 0) - (a.region.areaDeg ?? 0));
      for (const { region, labelPos } of sortedRegions) {
        if (regionLabelMap.has(region.code)) continue;
        const area = region.areaDeg ?? 0;
        if (scope === 'world' && zoom < 1.5 && area < 24) continue;
        if (scope === 'world' && zoom < 2.4 && area < 4.5) continue;
        if (scope === 'europe' && zoom < 1.45 && area < 2.2) continue;

        const shortLabel = scope === 'dach' ? region.code.replace('DE-', '') : region.code;
        const wantFull =
          (scope === 'dach' && (zoom >= 1.3 || area >= 0.55)) ||
          (scope === 'europe' && (zoom >= 1.45 || area >= 6)) ||
          (scope === 'world' && (zoom >= 2.0 || area >= 45));
        const text = wantFull && region.name.length <= 18 ? region.name : shortLabel;
        if (tryPlace(labelPos.x, labelPos.y, text, regionFontPx, 'middle')) {
          regionLabelMap.set(region.code, text);
        }
      }

      // Priority 2.5: Exclave & overseas territory labels when zoomed in (e.g. Kaliningrad (RU))
      for (const { exclave, pos } of exclavePoints) {
        if (exclaveLabelIds.has(exclave.id)) continue;
        const minZ = exclave.minZoom[scope] ?? 2;
        if (zoom < minZ) continue;
        if (tryPlace(pos.x, pos.y, exclave.label, exclaveFontPx, 'middle')) {
          exclaveLabelIds.add(exclave.id);
        }
      }
    }

    // Priority 3: City names (capitals & biggest cities first, only where collision-free!)
    if (showCities) {
      const sortedCities = [...cityPoints]
        .filter(({ city }) => visibleCityDotIds.has(city.id))
        .sort((a, b) => {
          const capDiff = (b.city.capital ? 1 : 0) - (a.city.capital ? 1 : 0);
          if (capDiff !== 0) return capDiff;
          return (b.city.popNum ?? 0) - (a.city.popNum ?? 0);
        });
      for (const { city, pos } of sortedCities) {
        if (cityLabelIds.has(city.id)) continue;
        const r = ((scope === 'world' ? 2.8 : 3.6) / dotScale);
        if (tryPlace(pos.x + r + 3 / dotScale, pos.y, city.name, cityFontPx, 'start')) {
          cityLabelIds.add(city.id);
        }
      }
    }

    // Priority 4: River names (hovered always, otherwise longest rivers where space is free!)
    if (showRivers) {
      if (hoveredRiverId) riverLabelIds.add(hoveredRiverId);
      const sortedRivers = [...riverPaths].sort((a, b) => b.river.lengthKm - a.river.lengthKm);
      for (const { river, labelPos } of sortedRivers) {
        if (riverLabelIds.has(river.id)) continue;
        if (scope === 'world' && zoom < 1.6 && river.lengthKm < 4200) continue;
        if (scope === 'europe' && zoom < 1.45 && river.lengthKm < 900) continue;
        if (tryPlace(labelPos.x, labelPos.y - 4 / dotScale, river.name, riverFontPx, 'middle')) {
          riverLabelIds.add(river.id);
        }
      }
    }

    return {
      visibleCityDotIds,
      regionLabelMap,
      exclaveLabelIds,
      cityLabelIds,
      riverLabelIds,
      regionFontPx,
      exclaveFontPx,
      cityFontPx,
      riverFontPx,
      dotScale,
      haloWidth: 3.4 / Math.pow(zoom, 0.91),
    };
  }, [
    zoom,
    scope,
    regionPaths,
    exclavePoints,
    cityPoints,
    riverPaths,
    showLabels,
    showCities,
    showRivers,
    selectedRegionCode,
    hoveredCode,
    selectedCityId,
    hoveredCityId,
    hoveredRiverId,
  ]);

  // Selected entities for info card
  const selectedRegion = useMemo(
    () => (selectedRegionCode ? regions.find((r) => r.code === selectedRegionCode) : undefined),
    [selectedRegionCode, regions],
  );
  const selectedCity = useMemo(
    () => (selectedCityId ? GEO_CITIES.find((c) => c.id === selectedCityId) : undefined),
    [selectedCityId],
  );
  const hoveredRegion = useMemo(
    () => (hoveredCode ? regions.find((r) => r.code === hoveredCode) : undefined),
    [hoveredCode, regions],
  );
  const hoveredCity = useMemo(
    () => (hoveredCityId ? GEO_CITIES.find((c) => c.id === hoveredCityId) : undefined),
    [hoveredCityId],
  );
  const hoveredRiver = useMemo(
    () => (hoveredRiverId ? rivers.find((r) => r.id === hoveredRiverId) : undefined),
    [hoveredRiverId, rivers],
  );

  // Flashcard content generators for SaveCardButton
  const saveCardPayload = useMemo(() => {
    if (mode === 'locate' && locateFinished) {
      if (locateEval.missed.length > 0) {
        const missedLines = locateEval.missed
          .map((m) => {
            const city = findGeoCity(m.code);
            const reg = findGeoRegion(m.code, scope);
            if (city) return `• ${city.name} (${city.country}): ${city.fact}`;
            if (reg) return `• ${reg.name} (${reg.code}, Hauptstadt: ${reg.capital}): ${reg.fact}`;
            return `• ${m.label}`;
          })
          .join('\n');
        return {
          label: `Verfehlte (${locateEval.missed.length}) merken`,
          front: `Karten-Quiz (${scopeMeta.label}): Wo liegen ${locateEval.missed.map((m) => m.label).join(', ')}?`,
          back: missedLines,
          hint: `Trefferquote im Durchgang: ${locateEval.accuracy} %`,
        };
      }
      return {
        label: 'Quiz-Ergebnis merken',
        front: `Karten-Überblick (${scopeMeta.label}): ${locateTargets.map((t) => t.label ?? findGeoCity(t.code)?.name ?? findGeoRegion(t.code, scope)?.name ?? t.code).join(', ')}`,
        back: locateTargets
          .map((t) => {
            const city = findGeoCity(t.code);
            const reg = findGeoRegion(t.code, scope);
            if (city) return `• ${city.name}: ${city.fact}`;
            if (reg) return `• ${reg.name} (Hauptstadt: ${reg.capital})`;
            return `• ${t.code}`;
          })
          .join('\n'),
        hint: '100 % im Karten-Quiz gelöst',
      };
    }

    if (mode === 'classify' && classifyChecked && classifyEval) {
      const targetList = classifyEval.missed.length > 0 ? classifyEval.missed : classifyEval.results;
      const lines = targetList
        .map((r) => {
          const reg = findGeoRegion(r.code, scope);
          const grp = activeClassifyConfig.groups.find((g) => g.id === r.expectedGroup);
          return `• ${reg?.name ?? r.label} → ${grp?.label ?? `Gruppe ${(r.expectedGroup ?? 0) + 1}`}`;
        })
        .join('\n');
      return {
        label: classifyEval.missed.length > 0 ? `Fehler (${classifyEval.missed.length}) merken` : 'Zuordnung merken',
        front: `Zuordnung (${activeClassifyConfig.label}): Welche Gruppe gilt für ${targetList.map((t) => t.label).join(', ')}?`,
        back: lines,
        hint: activeClassifyConfig.prompt,
      };
    }

    if (mode === 'route' && activeRoute) {
      return {
        label: 'Route als Karte merken',
        front: `Historische Route: ${activeRoute.name} (${activeRoute.period}) – Welche Hauptstationen verband sie?`,
        back: `${activeRoute.description}\n\nStationen:\n${activeRoute.stops
          .map((s, idx) => {
            const c = GEO_CITIES.find((x) => x.id === s.cityId);
            return `${idx + 1}. ${c?.name ?? s.cityId}: ${s.note}`;
          })
          .join('\n')}`,
        hint: `${activeRoute.waypoints.length} Stationen im Raum ${scopeMeta.label}`,
      };
    }

    if (mode === 'era' && activeEra && activeEraStep) {
      return {
        label: 'Epoche als Karte merken',
        front: `${activeEra.name} – ${activeEraStep.yearLabel}: ${activeEraStep.title}`,
        back: `${activeEraStep.summary}\n\n${activeEraStep.groups
          .map((g) => `• ${g.label}: ${g.codes.slice(0, 8).join(', ')}${g.codes.length > 8 ? ' …' : ''}`)
          .join('\n')}`,
        hint: activeEra.description,
      };
    }

    if (selectedCity) {
      return {
        label: `${selectedCity.name} merken`,
        front: `Wo liegt ${selectedCity.name} und wofür ist die Stadt bekannt?`,
        back: `${selectedCity.name} (${selectedCity.country}${selectedCity.capital ? ', Hauptstadt' : ''}) – ${fmtCoord(selectedCity.lon, selectedCity.lat)}.\n${selectedCity.fact}`,
        hint: selectedCity.population ? `Einwohner: ca. ${selectedCity.population}` : undefined,
      };
    }

    if (selectedRegion) {
      return {
        label: `${selectedRegion.name} merken`,
        front: `${selectedRegion.name} (${selectedRegion.code}): Hauptstadt, Lage & Merkfakt?`,
        back: `Hauptstadt: ${selectedRegion.capital}\nRegion: ${selectedRegion.subregion}${selectedRegion.population ? `\nEinwohner: ${selectedRegion.population}` : ''}\n${selectedRegion.fact}`,
        hint: selectedRegion.areaKm2 ? `Fläche: ca. ${selectedRegion.areaKm2.toLocaleString('de-DE')} km²` : undefined,
      };
    }

    return {
      label: 'Karten-Notiz merken',
      front: `Kartenatlas – ${scopeMeta.label}: Wichtige geografische Eckpunkte`,
      back: `${scopeMeta.label} umfasst ${regions.length} dargestellte Regionen und ${cities.length} wichtige Städte.`,
      hint: 'Im Geo- & Geschichts-Atlas erstellt',
    };
  }, [
    mode,
    locateFinished,
    locateEval,
    locateTargets,
    scope,
    scopeMeta,
    classifyChecked,
    classifyEval,
    activeClassifyConfig,
    activeRoute,
    activeEra,
    activeEraStep,
    selectedCity,
    selectedRegion,
    regions.length,
    cities.length,
  ]);

  const cardShellStyle: CSSProperties = expanded
    ? {
        position: 'fixed',
        inset: 14,
        zIndex: 1450,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        color: 'var(--text)',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
        overflow: 'auto',
      }
    : {
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: compact ? 10 : 14,
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 8 : 12,
        color: 'var(--text)',
      };

  const blindLabels = mode === 'locate' && !locateFinished;
  const lastLocateAttempt = locateAttempts[locateAttempts.length - 1];
  const currentTargetIsCity = Boolean(currentLocateTarget && findGeoCity(currentLocateTarget.code));
  const currentTargetName = useMemo(() => {
    if (!currentLocateTarget) return '';
    return (
      currentLocateTarget.label ??
      findGeoCity(currentLocateTarget.code)?.name ??
      findGeoRegion(currentLocateTarget.code, scope)?.name ??
      currentLocateTarget.code
    );
  }, [currentLocateTarget, scope]);

  const MODE_TABS: { id: GeoAtlasMode; label: string }[] = [
    { id: 'explore', label: 'Erkunden' },
    { id: 'locate', label: 'Klick-Quiz' },
    { id: 'classify', label: 'Zuordnen' },
    { id: 'route', label: 'Routen' },
    { id: 'era', label: 'Epochen' },
  ];

  return (
    <>
      {expanded && (
        <div
          aria-hidden="true"
          onClick={() => setExpanded(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1440,
            background: 'rgba(8, 12, 22, 0.72)',
            backdropFilter: 'blur(3px)',
          }}
        />
      )}
      <div style={cardShellStyle} className="geo-atlas-root">
      {/* Optional Task Banner */}
      {ask && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            background: 'var(--primary-soft)',
            color: 'var(--primary-ink)',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <IconTarget size={16} />
          <span>{ask}</span>
        </div>
      )}

      {/* Synced Timeline ↔ Geo-Atlas ("Zeit & Raum") Banner */}
      {syncedBanner && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
            padding: '7px 12px',
            borderRadius: 10,
            background: 'var(--primary-soft)',
            border: '1px solid color-mix(in srgb, var(--primary) 35%, var(--border))',
            color: 'var(--primary-ink)',
            fontSize: 12.5,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <IconGlobe size={14} />
            <strong>Zeit &amp; Raum synchronisiert:</strong>
            <span className="badge">{formatSyncYear(syncedBanner.year)}</span>
            {syncedBanner.epochLabel && <span className="badge soft">{syncedBanner.epochLabel}</span>}
            {syncedBanner.eventTitle && <span>{syncedBanner.eventTitle}</span>}
            <span style={{ opacity: 0.78 }}>→ {syncedBanner.matchedLabel}</span>
          </span>
          <button
            type="button"
            className="btn ghost sm"
            style={{ padding: 2 }}
            onClick={() => setSyncedBanner(null)}
            aria-label="Synchronisations-Hinweis schließen"
          >
            <IconClose size={13} />
          </button>
        </div>
      )}

      {/* Top Toolbar: Scope + Modes + Layer Toggles */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: 'var(--ink)', fontSize: compact ? 13 : 14, marginRight: 4 }}>
            <IconGlobe size={16} />
            <span>Geo-Atlas</span>
          </span>

          {/* Scope switcher */}
          <div
            role="group"
            aria-label="Kartenausschnitt"
            style={{
              display: 'inline-flex',
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: 2,
              gap: 2,
            }}
          >
            {(['europe', 'dach', 'world'] as GeoScope[]).map((s) => (
              <button
                key={s}
                type="button"
                className={scope === s ? 'btn primary sm' : 'btn ghost sm'}
                style={{ padding: '3px 9px', fontSize: 12, minHeight: 26 }}
                onClick={() => handleScopeChange(s)}
              >
                {GEO_SCOPES[s].shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Atlas-Modus"
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: 2,
            gap: 2,
          }}
        >
          {MODE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              className={mode === t.id ? 'btn primary sm' : 'btn ghost sm'}
              style={{ padding: '3px 9px', fontSize: 12, minHeight: 26 }}
              onClick={() => {
                setMode(t.id);
                setPinMode(false);
                if (t.id === 'route') setRoutePlaying(false);
                if (t.id === 'era') setEraPlaying(false);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode-specific Top Action Strip (Locate prompt / Classify brush / Era slider / Route player) */}
      {mode === 'locate' && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            background: locateFinished
              ? locateEval.solved
                ? 'var(--ok-soft)'
                : 'var(--warn-soft)'
              : 'var(--surface-2)',
            border: '1px solid var(--border)',
          }}
        >
          {!locateFinished ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 99,
                    background: 'var(--primary)',
                    color: '#fff',
                  }}
                >
                  {locateIndex + 1} / {locateTargets.length}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
                  Zeige auf der Karte: <span style={{ color: 'var(--primary)' }}>{currentTargetName}</span>
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  ({currentTargetIsCity ? 'Stadt-Pin setzen' : 'Region anklicken'})
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {(!targets || targets.length === 0) &&
                  LOCATE_PRESETS[scope].map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      className={locatePresetIdx === idx ? 'btn sm' : 'btn ghost sm'}
                      style={{ fontSize: 11.5, padding: '3px 8px' }}
                      onClick={() => resetLocateQuiz(idx)}
                    >
                      {p.label}
                    </button>
                  ))}
                <button
                  type="button"
                  className={autoCollectMissed ? 'chip sm on' : 'chip sm'}
                  onClick={() => setAutoCollectMissed((v) => !v)}
                  title="Verfehlte Ziele automatisch im Deck „Geografie-Atlas“ als Karteikarten speichern"
                >
                  <IconCards size={12} /> Auto-Merken {autoCollectMissed ? 'An' : 'Aus'}
                </button>
                <button type="button" className="btn ghost sm" onClick={() => resetLocateQuiz()} title="Quiz neu starten">
                  <IconRefresh size={14} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 800, fontSize: 14, color: locateEval.solved ? 'var(--ok-ink)' : 'var(--warn-ink)' }}>
                  {locateEval.solved ? 'Geschafft!' : 'Runde abgeschlossen'} · {locateEval.correctCount}/{locateEval.total} ({locateEval.accuracy} %)
                </span>
                {locateEval.missed.length > 0 && (
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Verfehlt: {locateEval.missed.map((m) => m.label).join(', ')}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {locateEval.missed.length > 0 && (
                  <button
                    type="button"
                    className="btn outline sm"
                    onClick={() => {
                      saveGeoCardsToAtlasDeck(
                        locateEval.missed.map((m) => ({
                          key: `locate:${normalizeIsoCode(m.code)}`,
                          ...buildLocateMissedCard(m.code, m.label),
                        })),
                      );
                    }}
                    title="Erstellt für jedes verfehlte Ziel eine FSRS-Karteikarte im Deck „Geografie-Atlas“"
                  >
                    <IconCards size={13} />
                    <span>Als Karteikarte merken ({locateEval.missed.length})</span>
                  </button>
                )}
                <SaveCardButton
                  front={saveCardPayload.front}
                  back={saveCardPayload.back}
                  hint={saveCardPayload.hint}
                  label={saveCardPayload.label}
                  defaultCourseId={defaultCourseId}
                  compact
                />
                <button type="button" className="btn primary sm" onClick={() => resetLocateQuiz()}>
                  <IconRefresh size={14} />
                  <span>Nochmal</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {mode === 'classify' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: '9px 12px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
              <IconPalette size={15} />
              <span>{activeClassifyConfig.prompt}</span>
            </div>
            {(!targets || targets.length === 0) && CLASSIFY_PRESETS[scope].length > 1 && (
              <div style={{ display: 'flex', gap: 4 }}>
                {CLASSIFY_PRESETS[scope].map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    className={classifyPresetIdx === idx ? 'btn sm' : 'btn ghost sm'}
                    style={{ fontSize: 11.5, padding: '2px 8px' }}
                    onClick={() => resetClassifyQuiz(idx)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {activeClassifyConfig.groups.map((g) => {
                const active = activeGroupId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveGroupId(g.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 10px',
                      borderRadius: 99,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: active ? `2px solid ${g.color}` : '1px solid var(--border)',
                      background: active ? `${g.color}22` : 'var(--surface)',
                      color: 'var(--ink)',
                    }}
                  >
                    <span style={{ width: 10, height: 10, borderRadius: 99, background: g.color, display: 'inline-block' }} />
                    <span>{g.label}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                {Object.keys(classifyAssignments).length}/{activeClassifyConfig.targets.length} gefärbt
              </span>
              <button
                type="button"
                className={autoCollectMissed ? 'chip sm on' : 'chip sm'}
                onClick={() => setAutoCollectMissed((v) => !v)}
                title="Falsch zugeordnete Regionen nach dem Prüfen automatisch im Deck „Geografie-Atlas“ merken"
              >
                <IconCards size={12} /> Auto-Merken {autoCollectMissed ? 'An' : 'Aus'}
              </button>
              <button
                type="button"
                className="btn primary sm"
                onClick={() => {
                  setClassifyChecked(true);
                  if (autoCollectMissed) {
                    const answers: Record<string, GeoAnswerInput> = {};
                    for (const t of activeClassifyConfig.targets) {
                      const norm = normalizeIsoCode(t.code);
                      if (typeof classifyAssignments[norm] === 'number') {
                        answers[t.code] = { assignedGroup: classifyAssignments[norm] };
                      }
                    }
                    const evalRes = evaluateMapAnswers(activeClassifyConfig.targets as GeoTargetSpec[], answers, scope);
                    if (evalRes.missed.length > 0) {
                      saveGeoCardsToAtlasDeck(
                        evalRes.missed.map((m) => ({
                          key: `classify:${activeClassifyConfig.label}:${normalizeIsoCode(m.code)}`,
                          ...buildClassifyMissedCard(m.code, m.expectedGroup),
                        })),
                      );
                    }
                  }
                }}
                disabled={Object.keys(classifyAssignments).length === 0}
              >
                <IconCheck size={14} />
                <span>Prüfen</span>
              </button>
              <button type="button" className="btn ghost sm" onClick={() => resetClassifyQuiz()} title="Zurücksetzen">
                <IconRefresh size={14} />
              </button>
            </div>
          </div>

          {classifyChecked && classifyEval && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '6px 10px',
                borderRadius: 8,
                background: classifyEval.solved ? 'var(--ok-soft)' : 'var(--bad-soft)',
                color: classifyEval.solved ? 'var(--ok-ink)' : 'var(--bad-ink)',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <span>
                {classifyEval.correctCount} von {classifyEval.total} richtig ({classifyEval.accuracy} %)
                {classifyEval.missed.length > 0 ? ` · Prüfe: ${classifyEval.missed.map((m) => m.label).join(', ')}` : ' · Perfekt zugeordnet!'}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {classifyEval.missed.length > 0 && (
                  <button
                    type="button"
                    className="btn outline sm"
                    onClick={() => {
                      saveGeoCardsToAtlasDeck(
                        classifyEval.missed.map((m) => ({
                          key: `classify:${activeClassifyConfig.label}:${normalizeIsoCode(m.code)}`,
                          ...buildClassifyMissedCard(m.code, m.expectedGroup),
                        })),
                      );
                    }}
                    title="Erstellt für jede verfehlte Zuordnung eine FSRS-Karteikarte im Deck „Geografie-Atlas“"
                  >
                    <IconCards size={13} />
                    <span>Als Karteikarte merken ({classifyEval.missed.length})</span>
                  </button>
                )}
                <SaveCardButton
                  front={saveCardPayload.front}
                  back={saveCardPayload.back}
                  hint={saveCardPayload.hint}
                  label={saveCardPayload.label}
                  defaultCourseId={defaultCourseId}
                  compact
                />
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'era' && activeEra && activeEraStep && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: '9px 12px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {availableEras.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={e.id === activeEra.id ? 'btn primary sm' : 'btn ghost sm'}
                  style={{ fontSize: 12, padding: '3px 9px' }}
                  onClick={() => {
                    setActiveEraId(e.id);
                    setEraStepIdx(0);
                    setEraPlaying(false);
                  }}
                >
                  {e.name}
                </button>
              ))}
            </div>
            <SaveCardButton
              front={saveCardPayload.front}
              back={saveCardPayload.back}
              hint={saveCardPayload.hint}
              label={saveCardPayload.label}
              defaultCourseId={defaultCourseId}
              compact
            />
          </div>

          {activeEra.steps.length > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn sm"
                onClick={() => {
                  if (!eraPlaying && eraStepIdx >= activeEra.steps.length - 1) setEraStepIdx(0);
                  setEraPlaying((p) => !p);
                }}
                aria-label={eraPlaying ? 'Zeitregler pausieren' : 'Zeitregler abspielen'}
              >
                {eraPlaying ? <IconPause size={14} /> : <IconPlay size={14} />}
              </button>
              <input
                type="range"
                aria-label="Epochen-Zeitregler"
                min={0}
                max={activeEra.steps.length - 1}
                step={1}
                value={Math.min(eraStepIdx, activeEra.steps.length - 1)}
                onChange={(e) => {
                  setEraPlaying(false);
                  setEraStepIdx(Number(e.target.value));
                }}
                style={{ flex: '1 1 160px', accentColor: 'var(--primary)' }}
              />
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {activeEra.steps.map((st, idx) => (
                  <button
                    key={st.yearLabel}
                    type="button"
                    className={idx === eraStepIdx ? 'btn primary sm' : 'btn ghost sm'}
                    style={{ fontSize: 11.5, padding: '2px 8px' }}
                    onClick={() => {
                      setEraPlaying(false);
                      setEraStepIdx(idx);
                    }}
                  >
                    {st.yearLabel}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ fontSize: 12.5, color: 'var(--ink)' }}>
            <strong>
              {activeEraStep.yearLabel} – {activeEraStep.title}:
            </strong>{' '}
            <span style={{ color: 'var(--text)' }}>{activeEraStep.summary}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {activeEraStep.groups.map((g) => (
              <span
                key={g.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11.5,
                  padding: '2px 8px',
                  borderRadius: 99,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                }}
              >
                <span style={{ width: 9, height: 9, borderRadius: 99, background: g.color, display: 'inline-block' }} />
                <span>{g.label}</span>
                <span style={{ color: 'var(--muted)' }}>({g.codes.length})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {mode === 'route' && activeRoute && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: '9px 12px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
              <IconPath size={15} />
              {availableRoutes.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  className={rt.id === activeRoute.id ? 'btn primary sm' : 'btn ghost sm'}
                  style={{ fontSize: 12, padding: '3px 9px' }}
                  onClick={() => {
                    setActiveRouteId(rt.id);
                    setRouteProgress(0);
                    setRoutePlaying(false);
                    if (rt.scope !== scope) setScope(rt.scope);
                  }}
                >
                  {rt.name}
                </button>
              ))}
            </div>
            <SaveCardButton
              front={saveCardPayload.front}
              back={saveCardPayload.back}
              hint={saveCardPayload.hint}
              label={saveCardPayload.label}
              defaultCourseId={defaultCourseId}
              compact
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn primary sm"
              onClick={() => {
                if (!routePlaying && routeProgress >= 0.99) setRouteProgress(0);
                setRoutePlaying((p) => !p);
              }}
            >
              {routePlaying ? <IconPause size={14} /> : <IconPlay size={14} />}
              <span>{routePlaying ? 'Pause' : 'Route abspielen'}</span>
            </button>
            <input
              type="range"
              aria-label="Routen-Fortschritt"
              min={0}
              max={100}
              value={Math.round(routeProgress * 100)}
              onChange={(e) => {
                setRoutePlaying(false);
                setRouteProgress(Number(e.target.value) / 100);
              }}
              style={{ flex: '1 1 150px', accentColor: activeRoute.color }}
            />
            <span style={{ fontSize: 12, color: 'var(--muted)', minWidth: 90, textAlign: 'right' }}>
              {activeRoute.period}
            </span>
          </div>

          {routeGeometry && (
            <div style={{ fontSize: 12.5, color: 'var(--ink)' }}>
              <strong>
                Station {routeGeometry.traveler.segmentIndex + 1}/{routeGeometry.stopNodes.length}:{' '}
                {routeGeometry.stopNodes[routeGeometry.traveler.segmentIndex]?.city.name}
              </strong>{' '}
              —{' '}
              <span style={{ color: 'var(--text)' }}>
                {routeGeometry.stopNodes[routeGeometry.traveler.segmentIndex]?.note}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Main Split: SVG Map + Side Info Panel (stacks cleanly via CSS on narrow screens) */}
      <div
        className={`geo-atlas-split${compact && !expanded ? ' is-compact' : ''}`}
        style={{
          flex: expanded ? 1 : undefined,
        }}
      >
        {/* Interactive Map Container */}
        <div
          style={{
            position: 'relative',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid var(--border)',
            background: 'var(--surface-2)',
            userSelect: 'none',
            minWidth: 0,
          }}
        >
          {/* Dedicated Non-Overlapping Map Controls Bar (Layers + Zoom + Fullscreen) */}
          <div className="geo-atlas-mapbar">
            <div className="geo-atlas-mapbar-group">
              <button
                type="button"
                className={showCities ? 'btn sm' : 'btn ghost sm'}
                style={{ fontSize: 11.5, padding: '2px 8px', minHeight: 28 }}
                onClick={() => setShowCities((v) => !v)}
                disabled={blindLabels}
                title="Städte anzeigen"
              >
                Städte
              </button>
              {rivers.length > 0 && (
                <button
                  type="button"
                  className={showRivers ? 'btn sm' : 'btn ghost sm'}
                  style={{ fontSize: 11.5, padding: '2px 8px', minHeight: 28 }}
                  onClick={() => setShowRivers((v) => !v)}
                  title="Flüsse anzeigen"
                >
                  Flüsse
                </button>
              )}
              <button
                type="button"
                className={showLabels && !blindLabels ? 'btn sm' : 'btn ghost sm'}
                style={{ fontSize: 11.5, padding: '2px 8px', minHeight: 28 }}
                onClick={() => setShowLabels((v) => !v)}
                disabled={blindLabels}
                title="Ländernamen ein-/ausblenden"
              >
                Namen
              </button>
              {mode === 'explore' && (
                <button
                  type="button"
                  className={pinMode ? 'btn primary sm' : 'btn ghost sm'}
                  style={{ fontSize: 11.5, padding: '2px 8px', minHeight: 28 }}
                  onClick={() => setPinMode((v) => !v)}
                  title="Klicke auf die Karte, um eigene Pins zu setzen"
                >
                  <IconFlag size={12} />
                  <span>{pinMode ? 'Pin aktiv' : 'Pin setzen'}</span>
                </button>
              )}
            </div>

            <div className="geo-atlas-mapbar-zoom">
              <button
                type="button"
                className="btn ghost sm"
                style={{ padding: '2px 6px', minHeight: 28 }}
                onClick={() => applyZoomAroundCenter(1.3)}
                aria-label="Hineinzoomen"
                title="Hineinzoomen"
              >
                <IconPlus size={13} />
              </button>
              <button
                type="button"
                className="btn ghost sm"
                style={{ padding: '2px 6px', minHeight: 28 }}
                onClick={() => applyZoomAroundCenter(1 / 1.3)}
                aria-label="Herauszoomen"
                title="Herauszoomen"
              >
                <IconMinus size={13} />
              </button>
              <button
                type="button"
                className="btn ghost sm"
                style={{ padding: '2px 6px', minHeight: 28 }}
                onClick={resetView}
                aria-label="Ansicht zurücksetzen"
                title="Ansicht zurücksetzen (100 %)"
              >
                <IconRefresh size={12} />
              </button>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', padding: '0 4px', minWidth: 42, textAlign: 'center' }}>
                {Math.round(zoom * 100)}%
              </span>
              <span style={{ width: 1, height: 16, background: 'var(--border)', margin: '0 1px' }} aria-hidden="true" />
              <button
                type="button"
                className={expanded ? 'btn primary sm' : 'btn ghost sm'}
                style={{ padding: '2px 7px', minHeight: 28, gap: 4, fontSize: 11.5 }}
                onClick={() => setExpanded((e) => !e)}
                aria-label={expanded ? 'Karte verkleinern' : 'Karte vergrößern'}
                title={expanded ? 'Verkleinern (Esc)' : 'Karte vergrößern'}
              >
                {expanded ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 9h4V5M19 9h-4V5M5 15h4v4M19 15h-4v4" />
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                )}
                <span>{expanded ? 'Schließen' : 'Groß'}</span>
              </button>
            </div>
          </div>

          <div style={{ position: 'relative' }}>

          {/* Floating Bottom-Left Tooltip (hidden during blind locate!) */}
          {!blindLabels && (hoveredCity || hoveredRiver || hoveredRegion) && (
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                zIndex: 3,
                padding: '4px 9px',
                borderRadius: 8,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-sm)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--ink)',
                pointerEvents: 'none',
              }}
            >
              {hoveredCity
                ? `${hoveredCity.name} (${hoveredCity.country})${hoveredCity.capital ? ' · Hauptstadt' : ''}`
                : hoveredRiver
                  ? `${hoveredRiver.name} · ${hoveredRiver.lengthKm.toLocaleString('de-DE')} km`
                  : hoveredRegion
                    ? `${hoveredRegion.name} (${hoveredRegion.code}) · ${hoveredRegion.capital}${
                        mode === 'era' && eraFillMap.get(normalizeIsoCode(hoveredRegion.code))
                          ? ` · ${eraFillMap.get(normalizeIsoCode(hoveredRegion.code))?.label}`
                          : ''
                      }`
                    : ''}
            </div>
          )}

          {/* Live feedback toast in Locate mode */}
          {mode === 'locate' && lastLocateAttempt && (
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                zIndex: 3,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '5px 10px',
                borderRadius: 8,
                background: lastLocateAttempt.correct ? 'var(--ok-soft)' : 'var(--bad-soft)',
                color: lastLocateAttempt.correct ? 'var(--ok-ink)' : 'var(--bad-ink)',
                border: `1px solid ${lastLocateAttempt.correct ? 'var(--ok)' : 'var(--bad, var(--danger))'}`,
                fontSize: 12,
                fontWeight: 700,
                pointerEvents: lastLocateAttempt.correct ? 'none' : 'auto',
              }}
            >
              <span>
                {lastLocateAttempt.targetLabel}: {lastLocateAttempt.ratingLabel}
              </span>
              {!lastLocateAttempt.correct && (
                <button
                  type="button"
                  className="btn outline sm"
                  style={{ fontSize: 11, padding: '2px 7px', minHeight: 22 }}
                  disabled={savedGeoCards.has(`locate:${normalizeIsoCode(lastLocateAttempt.targetCode)}`)}
                  onClick={() => {
                    const key = `locate:${normalizeIsoCode(lastLocateAttempt.targetCode)}`;
                    saveGeoCardsToAtlasDeck([
                      { key, ...buildLocateMissedCard(lastLocateAttempt.targetCode, lastLocateAttempt.targetLabel) },
                    ]);
                  }}
                >
                  {savedGeoCards.has(`locate:${normalizeIsoCode(lastLocateAttempt.targetCode)}`) ? (
                    <>
                      <IconCheck size={11} /> Gemerkt
                    </>
                  ) : (
                    <>
                      <IconCards size={11} /> Als Karteikarte merken
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Crisp SVG Atlas */}
          <svg
            ref={svgRef}
            viewBox={`0 0 ${scopeMeta.width} ${scopeMeta.height}`}
            role="img"
            aria-label={`Interaktive Karte: ${scopeMeta.label}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleSvgClick}
            style={{
              width: '100%',
              height: expanded ? 'calc(100vh - 180px)' : compact ? 310 : 'auto',
              maxHeight: expanded ? 'calc(100vh - 140px)' : compact ? 340 : 540,
              display: 'block',
              cursor: pinMode || (mode === 'locate' && currentTargetIsCity) ? 'crosshair' : dragRef.current.moved ? 'grabbing' : 'grab',
              touchAction: 'none',
            }}
          >
            <defs>
              <linearGradient id="geo-ocean-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="color-mix(in srgb, var(--primary) 9%, var(--surface-2))" stopOpacity={1} />
                <stop offset="100%" stopColor="color-mix(in srgb, var(--primary) 4%, var(--surface-2))" stopOpacity={1} />
              </linearGradient>
            </defs>

            <rect x={0} y={0} width={scopeMeta.width} height={scopeMeta.height} fill="url(#geo-ocean-grad)" />

            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {/* Subtle Graticule */}
              <g opacity={0.4} pointerEvents="none">
                {graticulePaths.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth={0.65 / Math.sqrt(zoom)}
                    strokeDasharray="3 4"
                  />
                ))}
              </g>

              {/* Muted Surrounding Context Landmass (North Africa / Central European Neighbors) */}
              {contextLandPath && (
                <path
                  d={contextLandPath}
                  fill="var(--surface)"
                  fillOpacity={0.34}
                  stroke="var(--border)"
                  strokeOpacity={0.5}
                  strokeWidth={0.75 / Math.sqrt(zoom)}
                  strokeLinejoin="round"
                  pointerEvents="none"
                />
              )}

              {/* Country / Region Polygons */}
              <g>
                {regionPaths.map(({ region, d }) => {
                  const st = getRegionStyle(region);
                  return (
                    <path
                      key={region.code}
                      d={d}
                      fill={st.fill}
                      fillOpacity={st.fillOpacity}
                      stroke={st.stroke}
                      strokeWidth={st.strokeWidth}
                      strokeLinejoin="round"
                      style={{
                        transition: 'fill 240ms ease, fill-opacity 180ms ease',
                        cursor:
                          pinMode || (mode === 'locate' && currentTargetIsCity)
                            ? 'crosshair'
                            : mode === 'classify' && !classifyTargetCodeSet.has(normalizeIsoCode(region.code))
                              ? 'default'
                              : 'pointer',
                      }}
                      onMouseEnter={() => setHoveredCode(region.code)}
                      onMouseLeave={() => setHoveredCode((c) => (c === region.code ? null : c))}
                      onClick={(e) => handleRegionClick(region, e)}
                    />
                  );
                })}
              </g>

              {/* Rivers Layer */}
              {showRivers && (
                <g>
                  {riverPaths.map(({ river, d, labelPos }) => {
                    const isHov = hoveredRiverId === river.id;
                    const showRiverLbl = !blindLabels && mapLod.riverLabelIds.has(river.id);
                    return (
                      <g key={river.id}>
                        {/* Wide invisible hover hit-stroke */}
                        <path
                          d={d}
                          fill="none"
                          stroke="transparent"
                          strokeWidth={(scope === 'world' ? 7 : 9) / mapLod.dotScale}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ cursor: 'help' }}
                          onMouseEnter={() => setHoveredRiverId(river.id)}
                          onMouseLeave={() => setHoveredRiverId((id) => (id === river.id ? null : id))}
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke={isHov ? '#38bdf8' : '#0284c7'}
                          strokeOpacity={isHov ? 0.98 : 0.72}
                          strokeWidth={(isHov ? 2.5 : scope === 'dach' ? 1.9 : scope === 'europe' ? 1.45 : 1.15) / Math.pow(zoom, 0.84)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          pointerEvents="none"
                        />
                        {showRiverLbl && (
                          <text
                            x={labelPos.x}
                            y={labelPos.y - 4 / mapLod.dotScale}
                            fontSize={mapLod.riverFontPx}
                            fontWeight={isHov ? 800 : 700}
                            fontStyle="italic"
                            fill={isHov ? '#38bdf8' : '#38bdf8'}
                            fillOpacity={isHov ? 1 : 0.88}
                            stroke="var(--surface-2)"
                            strokeWidth={mapLod.haloWidth}
                            strokeLinejoin="round"
                            paintOrder="stroke"
                            textAnchor="middle"
                            pointerEvents="none"
                          >
                            {river.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Region & Exclave Labels (collision-free!) */}
              {!blindLabels && (
                <g pointerEvents="none">
                  {showLabels &&
                    regionPaths.map(({ region, labelPos }) => {
                      const labelText = mapLod.regionLabelMap.get(region.code);
                      if (!labelText) return null;
                      const isSelected = selectedRegionCode === region.code;
                      return (
                        <text
                          key={`lbl-${region.code}`}
                          x={labelPos.x}
                          y={labelPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={mapLod.regionFontPx}
                          fontWeight={isSelected ? 800 : 700}
                          fill={isSelected ? '#ffffff' : 'var(--ink)'}
                          fillOpacity={isSelected ? 1 : 0.82}
                          stroke={isSelected ? 'var(--primary-deep, var(--primary))' : 'var(--surface-2)'}
                          strokeWidth={mapLod.haloWidth}
                          strokeLinejoin="round"
                          paintOrder="stroke"
                        >
                          {labelText}
                        </text>
                      );
                    })}
                  {exclavePoints.map(({ exclave, pos }) => {
                    if (!mapLod.exclaveLabelIds.has(exclave.id)) return null;
                    const isSelected = selectedRegionCode === exclave.regionCode;
                    return (
                      <text
                        key={`exclave-${exclave.id}`}
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={mapLod.exclaveFontPx}
                        fontStyle="italic"
                        fontWeight={isSelected ? 800 : 700}
                        fill={isSelected ? '#ffffff' : 'var(--ink)'}
                        fillOpacity={isSelected ? 0.98 : 0.78}
                        stroke={isSelected ? 'var(--primary-deep, var(--primary))' : 'var(--surface-2)'}
                        strokeWidth={mapLod.haloWidth}
                        strokeLinejoin="round"
                        paintOrder="stroke"
                      >
                        {exclave.label}
                      </text>
                    );
                  })}
                </g>
              )}

              {/* Historical Route Overlay */}
              {routeGeometry && displayRoute && (
                <g pointerEvents="none">
                  {/* Soft glow path */}
                  <path
                    d={routeGeometry.d}
                    fill="none"
                    stroke={displayRoute.color}
                    strokeOpacity={0.25}
                    strokeWidth={7 / Math.sqrt(zoom)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Crisp dashed route line */}
                  <path
                    d={routeGeometry.d}
                    fill="none"
                    stroke={displayRoute.color}
                    strokeWidth={2.6 / Math.sqrt(zoom)}
                    strokeDasharray={`${6 / Math.sqrt(zoom)} ${4 / Math.sqrt(zoom)}`}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Numbered Stop Markers */}
                  {routeGeometry.stopNodes.map((node, idx) => {
                    const reached = mode !== 'route' || idx <= routeGeometry.traveler.segmentIndex;
                    return (
                      <g key={node.city.id} transform={`translate(${node.pt.x}, ${node.pt.y})`}>
                        <circle
                          r={(reached ? 7.5 : 5.5) / Math.sqrt(zoom)}
                          fill={reached ? displayRoute.color : 'var(--surface)'}
                          stroke="#ffffff"
                          strokeWidth={1.6 / Math.sqrt(zoom)}
                        />
                        <text
                          y={0.5}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={7.5 / Math.sqrt(zoom)}
                          fontWeight={800}
                          fill={reached ? '#ffffff' : displayRoute.color}
                        >
                          {idx + 1}
                        </text>
                        <text
                          y={-11 / Math.sqrt(zoom)}
                          textAnchor="middle"
                          fontSize={9.5 / Math.sqrt(zoom)}
                          fontWeight={700}
                          fill="var(--ink)"
                        >
                          {node.city.name}
                        </text>
                      </g>
                    );
                  })}
                  {/* Animated Traveler Dot */}
                  {mode === 'route' && (
                    <g transform={`translate(${routeGeometry.traveler.x}, ${routeGeometry.traveler.y})`}>
                      <circle r={11 / Math.sqrt(zoom)} fill={displayRoute.color} fillOpacity={0.25} />
                      <circle r={5.5 / Math.sqrt(zoom)} fill={displayRoute.color} stroke="#ffffff" strokeWidth={2 / Math.sqrt(zoom)} />
                    </g>
                  )}
                </g>
              )}

              {/* Cities Layer (progressive zoom LOD + collision-free labels!) */}
              {showCities && !blindLabels && (
                <g>
                  {cityPoints.map(({ city, pos }) => {
                    if (!mapLod.visibleCityDotIds.has(city.id)) return null;
                    const isSel = selectedCityId === city.id;
                    const isHov = hoveredCityId === city.id;
                    const baseR =
                      scope === 'world'
                        ? city.capital
                          ? 4.0
                          : 3.2
                        : city.capital
                          ? 4.6
                          : 3.6;
                    const r = baseR / mapLod.dotScale;
                    const showCityLbl = mapLod.cityLabelIds.has(city.id);
                    return (
                      <g
                        key={city.id}
                        transform={`translate(${pos.x}, ${pos.y})`}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredCityId(city.id)}
                        onMouseLeave={() => setHoveredCityId((id) => (id === city.id ? null : id))}
                        onClick={(e) => {
                          if (suppressClickRef.current || pinMode) return;
                          e.stopPropagation();
                          setSelectedRegionCode(null);
                          setSelectedCityId(city.id);
                        }}
                      >
                        <circle
                          r={isSel || isHov ? r * 1.45 : r}
                          fill={isSel ? 'var(--primary)' : city.capital ? '#f59e0b' : 'var(--surface)'}
                          stroke={city.capital ? '#ffffff' : 'var(--ink)'}
                          strokeWidth={(scope === 'world' ? 0.9 : 1.15) / mapLod.dotScale}
                        />
                        {showCityLbl && (
                          <text
                            x={r + 3.2 / mapLod.dotScale}
                            y={2.5 / mapLod.dotScale}
                            fontSize={mapLod.cityFontPx}
                            fontWeight={isSel || isHov || city.capital ? 700 : 600}
                            fill="var(--ink)"
                            stroke="var(--surface-2)"
                            strokeWidth={mapLod.haloWidth}
                            strokeLinejoin="round"
                            paintOrder="stroke"
                            pointerEvents="none"
                          >
                            {city.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Locate City Attempts: Distance Lines & Pins */}
              {mode === 'locate' &&
                locateAttempts
                  .filter((a) => a.isCity && a.clickedCoord && a.actualCoord)
                  .map((a, idx) => {
                    const pClick = projectLonLat(a.clickedCoord!.lon, a.clickedCoord!.lat, scope);
                    const pReal = projectLonLat(a.actualCoord!.lon, a.actualCoord!.lat, scope);
                    const color = a.correct ? 'var(--ok)' : 'var(--bad, var(--danger))';
                    return (
                      <g key={`loc-city-${idx}`} pointerEvents="none">
                        <line
                          x1={pClick.x}
                          y1={pClick.y}
                          x2={pReal.x}
                          y2={pReal.y}
                          stroke={color}
                          strokeWidth={1.8 / Math.sqrt(zoom)}
                          strokeDasharray="4 3"
                        />
                        <circle cx={pClick.x} cy={pClick.y} r={4 / Math.sqrt(zoom)} fill={color} stroke="#fff" strokeWidth={1.2 / Math.sqrt(zoom)} />
                        <circle cx={pReal.x} cy={pReal.y} r={5 / Math.sqrt(zoom)} fill="var(--primary)" stroke="#fff" strokeWidth={1.5 / Math.sqrt(zoom)} />
                        <text
                          x={pReal.x}
                          y={pReal.y - 8 / Math.sqrt(zoom)}
                          textAnchor="middle"
                          fontSize={9 / Math.sqrt(zoom)}
                          fontWeight={800}
                          fill="var(--ink)"
                        >
                          {a.targetLabel} ({a.distanceKm} km)
                        </text>
                      </g>
                    );
                  })}

              {/* Custom User Pins (Explore Mode) */}
              {customPins.map((pin) => {
                const pos = projectLonLat(pin.lon, pin.lat, scope);
                return (
                  <g key={pin.id} transform={`translate(${pos.x}, ${pos.y})`} pointerEvents="none">
                    <circle r={6 / Math.sqrt(zoom)} fill="var(--primary)" stroke="#ffffff" strokeWidth={1.8 / Math.sqrt(zoom)} />
                    <text
                      y={-10 / Math.sqrt(zoom)}
                      textAnchor="middle"
                      fontSize={9.5 / Math.sqrt(zoom)}
                      fontWeight={800}
                      fill="var(--primary-ink)"
                    >
                      {pin.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          </div>
        </div>

        {/* Side Info / Inspector Panel */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 12,
            minWidth: 0,
          }}
        >
          {/* Search box in Explore mode */}
          {mode === 'explore' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <IconSearch size={14} style={{ position: 'absolute', left: 9, color: 'var(--muted)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  className="input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    const firstReg = searchMatches.regions[0];
                    const firstCity = searchMatches.cities[0];
                    if (firstReg) {
                      setSelectedCityId(null);
                      setSelectedRegionCode(firstReg.code);
                      setSearchQuery('');
                      focusOnRegion(firstReg);
                    } else if (firstCity) {
                      setSelectedRegionCode(null);
                      setSelectedCityId(firstCity.id);
                      setSearchQuery('');
                      focusOnCity(firstCity);
                    }
                  }}
                  placeholder="Land oder Stadt suchen…"
                  style={{ paddingLeft: 28, fontSize: 12.5, width: '100%' }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ position: 'absolute', right: 3, padding: 2 }}
                    onClick={() => setSearchQuery('')}
                    aria-label="Suche leeren"
                  >
                    <IconClose size={13} />
                  </button>
                )}
              </div>

              {searchQuery.trim().length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {searchMatches.regions.map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      className="btn sm"
                      style={{ fontSize: 11.5, padding: '2px 7px' }}
                      onClick={() => {
                        setSelectedCityId(null);
                        setSelectedRegionCode(r.code);
                        setSearchQuery('');
                        focusOnRegion(r);
                      }}
                    >
                      {r.name}
                    </button>
                  ))}
                  {searchMatches.cities.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="btn ghost sm"
                      style={{ fontSize: 11.5, padding: '2px 7px' }}
                      onClick={() => {
                        setSelectedRegionCode(null);
                        setSelectedCityId(c.id);
                        setSearchQuery('');
                        focusOnCity(c);
                      }}
                    >
                      ● {c.name}
                    </button>
                  ))}
                  {searchMatches.regions.length === 0 && searchMatches.cities.length === 0 && (
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>Kein Treffer in {scopeMeta.label}.</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Selected Region Info Card */}
          {selectedRegion && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)' }}>{selectedRegion.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                    {selectedRegion.code} · {selectedRegion.subregion}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ padding: 3 }}
                  onClick={() => setSelectedRegionCode(null)}
                  aria-label="Auswahl schließen"
                >
                  <IconClose size={14} />
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  fontSize: 12,
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Hauptstadt</div>
                  <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{selectedRegion.capital}</div>
                </div>
                {selectedRegion.population ? (
                  <div>
                    <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Einwohner</div>
                    <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{selectedRegion.population}</div>
                  </div>
                ) : (
                  <div />
                )}
                {selectedRegion.areaKm2 ? (
                  <div>
                    <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Fläche</div>
                    <div style={{ fontWeight: 700, color: 'var(--ink)' }}>
                      {selectedRegion.areaKm2.toLocaleString('de-DE')} km²
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Region</div>
                    <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{selectedRegion.subregion}</div>
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                  <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Flagge</div>
                  <img
                    src={`${import.meta.env.BASE_URL}flags/${selectedRegion.code.split('-')[0].toLowerCase()}.svg`}
                    alt={`Flagge von ${selectedRegion.name}`}
                    style={{
                      width: 48,
                      height: 36,
                      objectFit: 'cover',
                      borderRadius: 5,
                      border: '1px solid var(--border)',
                      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.22)',
                      display: 'block',
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              </div>

              <div style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--text)' }}>{selectedRegion.fact}</div>

              <SaveCardButton
                front={saveCardPayload.front}
                back={saveCardPayload.back}
                hint={saveCardPayload.hint}
                label={saveCardPayload.label}
                defaultCourseId={defaultCourseId}
                compact
              />
            </div>
          )}

          {/* Selected City Info Card */}
          {selectedCity && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <img
                      src={`${import.meta.env.BASE_URL}flags/${selectedCity.country.split('-')[0].toLowerCase()}.svg`}
                      alt=""
                      style={{
                        width: 24,
                        height: 18,
                        objectFit: 'cover',
                        borderRadius: 3,
                        border: '1px solid var(--border)',
                        flexShrink: 0,
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)' }}>{selectedCity.name}</div>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                    {selectedCity.country}
                    {selectedCity.capital ? ' · Hauptstadt' : ''} · {fmtCoord(selectedCity.lon, selectedCity.lat)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ padding: 3 }}
                  onClick={() => setSelectedCityId(null)}
                  aria-label="Auswahl schließen"
                >
                  <IconClose size={14} />
                </button>
              </div>

              {selectedCity.population && (
                <div style={{ fontSize: 12, color: 'var(--ink)' }}>
                  <strong>Einwohner:</strong> ca. {selectedCity.population}
                </div>
              )}

              <div style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--text)' }}>{selectedCity.fact}</div>

              <SaveCardButton
                front={saveCardPayload.front}
                back={saveCardPayload.back}
                hint={saveCardPayload.hint}
                label={saveCardPayload.label}
                defaultCourseId={defaultCourseId}
                compact
              />
            </div>
          )}

          {/* Empty selection / Mode-specific summary */}
          {!selectedRegion && !selectedCity && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: 'var(--ink)' }}>
                <IconBulb size={15} />
                <span>
                  {mode === 'explore'
                    ? 'Karte erkunden'
                    : mode === 'locate'
                      ? 'Klick-Quiz Verlauf'
                      : mode === 'classify'
                        ? 'So funktioniert’s'
                        : mode === 'route'
                          ? activeRoute?.name ?? 'Historische Route'
                          : activeEra?.name ?? 'Epochen-Atlas'}
                </span>
              </div>

              {mode === 'explore' && (
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                  Klicke auf ein Land oder eine Stadt für Hauptstadt & Fakten, nutze das Mausrad zum Zoomen oder setze eigene Pins.
                </p>
              )}

              {mode === 'locate' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {locateAttempts.length === 0 ? (
                    <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                      Klicke auf die gesuchte Region oder Stadt. Bei Städten wird dein Abstand in Kilometern gemessen!
                    </span>
                  ) : (
                    locateAttempts.map((a, idx) => {
                      const saveKey = `locate:${normalizeIsoCode(a.targetCode)}`;
                      const isSaved = savedGeoCards.has(saveKey);
                      return (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 6,
                            fontSize: 12,
                            padding: '4px 7px',
                            borderRadius: 6,
                            background: a.correct ? 'var(--ok-soft)' : 'var(--bad-soft)',
                            color: a.correct ? 'var(--ok-ink)' : 'var(--bad-ink)',
                          }}
                        >
                          <span style={{ fontWeight: 700 }}>{a.targetLabel}</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <span>{a.distanceKm !== undefined ? `${a.distanceKm} km` : a.correct ? '✓' : '✗'}</span>
                            {!a.correct && (
                              <button
                                type="button"
                                className="btn ghost sm"
                                style={{ fontSize: 10.5, padding: '1px 5px', minHeight: 20 }}
                                disabled={isSaved}
                                title={`„${a.targetLabel}“ im Deck „${GEO_ATLAS_DECK_NAME}“ merken`}
                                onClick={() =>
                                  saveGeoCardsToAtlasDeck([
                                    { key: saveKey, ...buildLocateMissedCard(a.targetCode, a.targetLabel) },
                                  ])
                                }
                              >
                                {isSaved ? '✓' : '+ Karte'}
                              </button>
                            )}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {mode === 'classify' && (
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                  Wähle oben eine Farbgruppe und klicke alle blau umrandeten Zielregionen an. Prüfe danach deine Zuordnung.
                </p>
              )}

              {mode === 'route' && activeRoute && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text)', lineHeight: 1.45 }}>{activeRoute.description}</p>
                  {activeRoute.stops.map((st, idx) => {
                    const c = GEO_CITIES.find((x) => x.id === st.cityId);
                    const active = routeGeometry?.traveler.segmentIndex === idx;
                    return (
                      <button
                        key={st.cityId}
                        type="button"
                        onClick={() => {
                          setRoutePlaying(false);
                          setRouteProgress(activeRoute.stops.length > 1 ? idx / (activeRoute.stops.length - 1) : 0);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '5px 8px',
                          borderRadius: 7,
                          border: active ? `1px solid ${activeRoute.color}` : '1px solid var(--border)',
                          background: active ? 'var(--surface)' : 'transparent',
                          cursor: 'pointer',
                          fontSize: 12,
                          color: 'var(--ink)',
                        }}
                      >
                        <strong>
                          {idx + 1}. {c?.name ?? st.cityId}
                        </strong>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{st.note}</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {mode === 'era' && activeEra && (
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                  {activeEra.description} Klicke ein beliebiges Land für Details an oder bewege den Zeitregler.
                </p>
              )}
            </div>
          )}

          {/* Custom Pins Panel (Explore Mode) */}
          {mode === 'explore' && (pinMode || customPins.length > 0) && (
            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Eigene Pins ({customPins.length})</span>
                {customPins.length > 0 && (
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ fontSize: 11, padding: '1px 6px' }}
                    onClick={() => setCustomPins([])}
                  >
                    Alle löschen
                  </button>
                )}
              </div>

              {pinMode && (
                <input
                  type="text"
                  className="input"
                  value={pinDraftLabel}
                  onChange={(e) => setPinDraftLabel(e.target.value)}
                  placeholder="Pin-Beschriftung (optional)…"
                  style={{ fontSize: 12 }}
                />
              )}

              {customPins.map((pin) => (
                <div
                  key={pin.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '5px 7px',
                    borderRadius: 7,
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    fontSize: 11.5,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{pin.label}</div>
                    <div style={{ color: 'var(--muted)', fontSize: 10.5 }}>
                      {fmtCoord(pin.lon, pin.lat)}
                      {pin.nearestInfo ? ` · ${pin.nearestInfo}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn ghost sm"
                    style={{ padding: 3 }}
                    onClick={() => setCustomPins((prev) => prev.filter((p) => p.id !== pin.id))}
                    aria-label="Pin entfernen"
                  >
                    <IconTrash size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
}

export default GeoAtlasView;
