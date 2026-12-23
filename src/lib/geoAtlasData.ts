/**
 * Offline geographic & historical atlas data + projection/scoring helpers.
 * Pure TypeScript, zero external dependencies, WGS84 lon/lat coordinates.
 */

import {
  AUTO_CAPITALS,
  AUTO_RIVERS,
  DACH_CONTEXT_FLAT,
  DACH_FLAT_POLYGONS,
  EUROPE_CONTEXT_FLAT,
  EUROPE_FLAT_POLYGONS,
  WORLD_COUNTRY_META,
  WORLD_FLAT_POLYGONS,
  decodeFlatRings,
} from './geoAtlasPolygons';

export type GeoScope = 'europe' | 'dach' | 'world';

export type LonLat = [number, number]; // [lon, lat]

export interface GeoRegion {
  code: string; // ISO-2 (DE, FR, US) or ISO-3166-2 for DACH (DE-BY, CH, AT)
  name: string;
  englishName?: string;
  aliases?: string[];
  capital: string;
  subregion: string;
  population?: string;
  areaKm2?: number;
  /** Approximate polygon area in deg² for label culling at low zoom */
  areaDeg?: number;
  fact: string;
  labelAt: LonLat;
  /** One or more closed polygon rings in [lon, lat] degrees */
  rings: LonLat[][];
}

export interface GeoCity {
  id: string;
  name: string;
  aliases?: string[];
  country: string;
  subregion?: string;
  lon: number;
  lat: number;
  capital?: boolean;
  scopes: GeoScope[];
  population?: string;
  /** Numeric population hint for zoom-aware label priority */
  popNum?: number;
  fact: string;
}

export interface GeoRiver {
  id: string;
  name: string;
  scopes: GeoScope[];
  lengthKm: number;
  points: LonLat[];
  /** Multi-segment real river branches (e.g. main stem + major tributaries) */
  segments?: LonLat[][];
  labelAt: LonLat;
  fact: string;
}

export interface GeoRouteStop {
  cityId: string;
  note: string;
}

export interface GeoRoute {
  id: string;
  name: string;
  period: string;
  scope: GeoScope;
  color: string;
  description: string;
  waypoints: string[]; // city IDs from GEO_CITIES
  stops: GeoRouteStop[];
}

export interface GeoEraGroup {
  id: string;
  label: string;
  color: string;
  codes: string[];
  note?: string;
}

export interface GeoEraStep {
  year: number;
  yearLabel: string;
  title: string;
  summary: string;
  groups: GeoEraGroup[];
  highlightRoutes?: string[];
}

export interface GeoEra {
  id: string;
  name: string;
  scope: GeoScope;
  category: 'history' | 'geography' | 'politics';
  description: string;
  steps: GeoEraStep[];
}

export interface GeoScopeMeta {
  id: GeoScope;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  lonCenter: number;
  latMin: number;
  latMax: number;
  pxPerDegX: number;
  pxPerDegY: number;
  padY: number;
  cx: number;
  /** 0 = pure cos(lat), >0 = Kavrayskiy-like blend for world maps */
  lonBlend: number;
  graticuleLonStep: number;
  graticuleLatStep: number;
  graticuleLonRange: [number, number];
  graticuleLatRange: [number, number];
}

export const GEO_SCOPES: Record<GeoScope, GeoScopeMeta> = {
  europe: {
    id: 'europe',
    label: 'Europa',
    shortLabel: 'Europa',
    width: 920,
    height: 680,
    lonCenter: 14,
    latMin: 34.0,
    latMax: 71.5,
    pxPerDegX: 17.2,
    pxPerDegY: 17.2,
    padY: 18,
    cx: 438,
    lonBlend: 0,
    graticuleLonStep: 10,
    graticuleLatStep: 5,
    graticuleLonRange: [-30, 50],
    graticuleLatRange: [35, 70],
  },
  dach: {
    id: 'dach',
    label: 'DACH-Region',
    shortLabel: 'DACH',
    width: 860,
    height: 720,
    lonCenter: 11.1,
    latMin: 45.6,
    latMax: 55.3,
    pxPerDegX: 70.0,
    pxPerDegY: 70.0,
    padY: 20,
    cx: 430,
    lonBlend: 0,
    graticuleLonStep: 2,
    graticuleLatStep: 2,
    graticuleLonRange: [4, 18],
    graticuleLatRange: [46, 56],
  },
  world: {
    id: 'world',
    label: 'Weltkarte',
    shortLabel: 'Welt',
    width: 1000,
    height: 500,
    lonCenter: 10,
    latMin: -58,
    latMax: 78,
    pxPerDegX: 2.68,
    pxPerDegY: 3.38,
    padY: 20,
    cx: 500,
    lonBlend: 0.42,
    graticuleLonStep: 30,
    graticuleLatStep: 20,
    graticuleLonRange: [-180, 180],
    graticuleLatRange: [-60, 80],
  },
};

function lonScaleAtLat(lat: number, meta: GeoScopeMeta): number {
  const c = Math.cos((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
  return meta.lonBlend + (1 - meta.lonBlend) * c;
}

/**
 * Projects geographic WGS84 [lon, lat] into SVG viewBox coordinates for a scope.
 */
export function projectLonLat(lon: number, lat: number, scope: GeoScope): { x: number; y: number } {
  const m = GEO_SCOPES[scope];
  const scale = lonScaleAtLat(lat, m);
  const x = m.cx + (lon - m.lonCenter) * scale * m.pxPerDegX;
  const y = m.padY + (m.latMax - lat) * m.pxPerDegY;
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

/**
 * Inverse projection: SVG viewBox coordinates back to geographic { lon, lat }.
 */
export function unprojectPoint(x: number, y: number, scope: GeoScope): { lon: number; lat: number } {
  const m = GEO_SCOPES[scope];
  const lat = Math.max(-85, Math.min(85, m.latMax - (y - m.padY) / m.pxPerDegY));
  const scale = Math.max(0.08, lonScaleAtLat(lat, m));
  const lon = Math.max(-180, Math.min(180, m.lonCenter + (x - m.cx) / (scale * m.pxPerDegX)));
  return { lon, lat };
}

export function ringsToSvgPath(rings: LonLat[][], scope: GeoScope): string {
  return rings
    .map((ring) => {
      if (ring.length < 3) return '';
      return (
        ring
          .map(([lon, lat], idx) => {
            const p = projectLonLat(lon, lat, scope);
            return `${idx === 0 ? 'M' : 'L'}${p.x} ${p.y}`;
          })
          .join(' ') + ' Z'
      );
    })
    .filter(Boolean)
    .join(' ');
}

export function polylineToSvgPath(points: LonLat[], scope: GeoScope): string {
  if (points.length < 2) return '';
  return points
    .map(([lon, lat], idx) => {
      const p = projectLonLat(lon, lat, scope);
      return `${idx === 0 ? 'M' : 'L'}${p.x} ${p.y}`;
    })
    .join(' ');
}

/* ============================================================================
   1) EUROPA — 40 Länder (WGS84-Polygone, erkennbare Küsten & Grenzen)
   ============================================================================ */

type GeoRegionSeed = Omit<GeoRegion, 'rings'>;

const EUROPE_REGION_SEEDS: GeoRegionSeed[] = [
  {
    code: 'IS',
    name: 'Island',
    englishName: 'Iceland',
    capital: 'Reykjavík',
    subregion: 'Nordeuropa',
    population: '0,39 Mio.',
    areaKm2: 103000,
    fact: 'Vulkaninsel auf dem Mittelatlantischen Rücken zwischen Eurasischer und Nordamerikanischer Platte.',
    labelAt: [-19.0, 64.9],
  },
  {
    code: 'IE',
    name: 'Irland',
    englishName: 'Ireland',
    capital: 'Dublin',
    subregion: 'Westeuropa',
    population: '5,3 Mio.',
    areaKm2: 70273,
    fact: 'Die „Grüne Insel“ hat gemäßigtes ozeanisches Klima durch den Golfstrom.',
    labelAt: [-8.1, 53.3],
  },
  {
    code: 'GB',
    name: 'Vereinigtes Königreich',
    englishName: 'United Kingdom',
    aliases: ['Großbritannien', 'England', 'UK', 'Britain'],
    capital: 'London',
    subregion: 'Westeuropa',
    population: '68 Mio.',
    areaKm2: 243610,
    fact: 'Besteht aus England, Schottland, Wales und Nordirland; trat 2020 aus der EU aus (Brexit).',
    labelAt: [-2.0, 53.9],
  },
  {
    code: 'PT',
    name: 'Portugal',
    englishName: 'Portugal',
    capital: 'Lissabon',
    subregion: 'Südeuropa',
    population: '10,6 Mio.',
    areaKm2: 92212,
    fact: 'Pionier der europäischen Seefahrt im 15. Jahrhundert (Heinrich der Seefahrer, Vasco da Gama).',
    labelAt: [-8.2, 39.6],
  },
  {
    code: 'ES',
    name: 'Spanien',
    englishName: 'Spain',
    capital: 'Madrid',
    subregion: 'Südeuropa',
    population: '48,6 Mio.',
    areaKm2: 505990,
    fact: 'Nimmt rund 85 % der Iberischen Halbinsel ein; getrennt von Frankreich durch die Pyrenäen.',
    labelAt: [-3.7, 40.2],
  },
  {
    code: 'FR',
    name: 'Frankreich',
    englishName: 'France',
    capital: 'Paris',
    subregion: 'Westeuropa',
    population: '68,4 Mio.',
    areaKm2: 551695,
    fact: 'Größtes Flächenland der EU („L’Hexagone“), Gründungsmitglied der EWG (1957).',
    labelAt: [2.3, 46.6],
  },
  {
    code: 'BE',
    name: 'Belgien',
    englishName: 'Belgium',
    capital: 'Brüssel',
    subregion: 'Westeuropa',
    population: '11,8 Mio.',
    areaKm2: 30528,
    fact: 'Sitz wichtiger EU-Institutionen und des NATO-Hauptquartiers in Brüssel.',
    labelAt: [4.5, 50.6],
  },
  {
    code: 'NL',
    name: 'Niederlande',
    englishName: 'Netherlands',
    aliases: ['Holland'],
    capital: 'Amsterdam',
    subregion: 'Westeuropa',
    population: '17,9 Mio.',
    areaKm2: 41850,
    fact: 'Rund ein Viertel der Landesfläche liegt unter dem Meeresspiegel (Polder & Deiche).',
    labelAt: [5.4, 52.3],
  },
  {
    code: 'LU',
    name: 'Luxemburg',
    englishName: 'Luxembourg',
    capital: 'Luxemburg',
    subregion: 'Westeuropa',
    population: '0,67 Mio.',
    areaKm2: 2586,
    fact: 'Großherzogtum im Dreiländereck DE–FR–BE, Sitz des Europäischen Gerichtshofs.',
    labelAt: [6.1, 49.8],
  },
  {
    code: 'DE',
    name: 'Deutschland',
    englishName: 'Germany',
    capital: 'Berlin',
    subregion: 'Mitteleuropa',
    population: '84,4 Mio.',
    areaKm2: 357588,
    fact: 'Bevölkerungsreichstes Land der EU mit 16 Bundesländern und 9 Nachbarstaaten.',
    labelAt: [10.4, 51.2],
  },
  {
    code: 'CH',
    name: 'Schweiz',
    englishName: 'Switzerland',
    capital: 'Bern',
    subregion: 'Mitteleuropa',
    population: '8,9 Mio.',
    areaKm2: 41285,
    fact: 'Alpenrepublik mit 26 Kantonen, vier Landessprachen und langer Tradition der Neutralität.',
    labelAt: [8.2, 46.8],
  },
  {
    code: 'AT',
    name: 'Österreich',
    englishName: 'Austria',
    capital: 'Wien',
    subregion: 'Mitteleuropa',
    population: '9,1 Mio.',
    areaKm2: 83879,
    fact: 'Alpen- und Donauland mit 9 Bundesländern; Wien war Zentrum der Habsburgermonarchie.',
    labelAt: [14.1, 47.6],
  },
  {
    code: 'IT',
    name: 'Italien',
    englishName: 'Italy',
    capital: 'Rom',
    subregion: 'Südeuropa',
    population: '58,9 Mio.',
    areaKm2: 301340,
    fact: 'Stiefelförmige Apenninhalbinsel; Wiege des Römischen Reiches und der Renaissance.',
    labelAt: [12.5, 42.8],
  },
  {
    code: 'DK',
    name: 'Dänemark',
    englishName: 'Denmark',
    capital: 'Kopenhagen',
    subregion: 'Nordeuropa',
    population: '5,9 Mio.',
    areaKm2: 42952,
    fact: 'Verbindet Mitteleuropa und Skandinavien über Jütland und die dänischen Inseln.',
    labelAt: [9.6, 56.1],
  },
  {
    code: 'NO',
    name: 'Norwegen',
    englishName: 'Norway',
    capital: 'Oslo',
    subregion: 'Nordeuropa',
    population: '5,5 Mio.',
    areaKm2: 385207,
    fact: 'Bekannt für tief eingeschnittene Fjorde, Wasserkraft und Nordsee-Energievorkommen.',
    labelAt: [9.5, 61.5],
  },
  {
    code: 'SE',
    name: 'Schweden',
    englishName: 'Sweden',
    capital: 'Stockholm',
    subregion: 'Nordeuropa',
    population: '10,5 Mio.',
    areaKm2: 450295,
    fact: 'Größtes Land Nordeuropas; rund 60 % der Landesfläche sind von borealem Nadelwald bedeckt.',
    labelAt: [15.5, 62.0],
  },
  {
    code: 'FI',
    name: 'Finnland',
    englishName: 'Finland',
    capital: 'Helsinki',
    subregion: 'Nordeuropa',
    population: '5,6 Mio.',
    areaKm2: 338455,
    fact: '„Land der tausend Seen“ (tatsächlich über 180.000 Seen), geprägt von der letzten Eiszeit.',
    labelAt: [26.0, 63.2],
  },
  {
    code: 'EE',
    name: 'Estland',
    englishName: 'Estonia',
    capital: 'Tallinn',
    subregion: 'Baltikum',
    population: '1,37 Mio.',
    areaKm2: 45339,
    fact: 'Nördlichster baltischer Staat; Vorreiter bei digitaler Verwaltung (E-Governance).',
    labelAt: [25.5, 58.7],
  },
  {
    code: 'LV',
    name: 'Lettland',
    englishName: 'Latvia',
    capital: 'Riga',
    subregion: 'Baltikum',
    population: '1,88 Mio.',
    areaKm2: 64589,
    fact: 'Liegt am Rigaischen Meerbusen; die Hauptstadt Riga war eine bedeutende Hansestadt.',
    labelAt: [24.8, 56.9],
  },
  {
    code: 'LT',
    name: 'Litauen',
    englishName: 'Lithuania',
    capital: 'Vilnius',
    subregion: 'Baltikum',
    population: '2,88 Mio.',
    areaKm2: 65300,
    fact: 'Südlichster und bevölkerungsreichster Staat des Baltikums; seit 2004 Mitglied der EU.',
    labelAt: [23.9, 55.3],
  },
  {
    code: 'PL',
    name: 'Polen',
    englishName: 'Poland',
    capital: 'Warschau',
    subregion: 'Mitteleuropa',
    population: '36,8 Mio.',
    areaKm2: 312696,
    fact: 'Durchzogen von Weichsel und Oder; zentrales Tiefland zwischen Ostsee und Karpaten.',
    labelAt: [19.2, 52.1],
  },
  {
    code: 'CZ',
    name: 'Tschechien',
    englishName: 'Czechia',
    aliases: ['Tschechische Republik'],
    capital: 'Prag',
    subregion: 'Mitteleuropa',
    population: '10,9 Mio.',
    areaKm2: 78866,
    fact: 'Historische Länder Böhmen und Mähren; Prag an der Moldau war kaiserliche Residenzstadt.',
    labelAt: [15.4, 49.8],
  },
  {
    code: 'SK',
    name: 'Slowakei',
    englishName: 'Slovakia',
    capital: 'Bratislava',
    subregion: 'Mitteleuropa',
    population: '5,4 Mio.',
    areaKm2: 49035,
    fact: 'Geprägt vom Hochgebirge der Hohen Tatra (Karpaten) und der Donau bei Bratislava.',
    labelAt: [19.6, 48.7],
  },
  {
    code: 'HU',
    name: 'Ungarn',
    englishName: 'Hungary',
    capital: 'Budapest',
    subregion: 'Mitteleuropa',
    population: '9,6 Mio.',
    areaKm2: 93030,
    fact: 'Liegt im fruchtbaren Pannonischen Becken (Puszta), geteilt von Donau und Theiß.',
    labelAt: [19.4, 47.1],
  },
  {
    code: 'SI',
    name: 'Slowenien',
    englishName: 'Slovenia',
    capital: 'Ljubljana',
    subregion: 'Südosteuropa',
    population: '2,1 Mio.',
    areaKm2: 20273,
    fact: 'Übergangsland zwischen Alpen, Karst, Pannonischem Becken und Adria.',
    labelAt: [14.8, 46.1],
  },
  {
    code: 'HR',
    name: 'Kroatien',
    englishName: 'Croatia',
    capital: 'Zagreb',
    subregion: 'Südosteuropa',
    population: '3,9 Mio.',
    areaKm2: 56594,
    fact: 'Halbmondförmiges Land mit über 1.200 Adriainseln (Dalmatien und Istrien).',
    labelAt: [16.2, 45.4],
  },
  {
    code: 'BA',
    name: 'Bosnien und Herzegowina',
    englishName: 'Bosnia and Herzegovina',
    aliases: ['Bosnien'],
    capital: 'Sarajevo',
    subregion: 'Südosteuropa',
    population: '3,2 Mio.',
    areaKm2: 51197,
    fact: 'Gebirgsland in den Dinarischen Alpen; Sarajevo war Schauplatz des Attentats von 1914.',
    labelAt: [17.7, 44.1],
  },
  {
    code: 'RS',
    name: 'Serbien',
    englishName: 'Serbia',
    capital: 'Belgrad',
    subregion: 'Südosteuropa',
    population: '6,6 Mio.',
    areaKm2: 88361,
    fact: 'Binnenstaat an der Mündung der Save in die Donau (Belgrad).',
    labelAt: [20.8, 44.1],
  },
  {
    code: 'ME',
    name: 'Montenegro',
    englishName: 'Montenegro',
    capital: 'Podgorica',
    subregion: 'Südosteuropa',
    population: '0,62 Mio.',
    areaKm2: 13812,
    fact: 'Kleiner Küsten- und Gebirgsstaat an der Adria („Schwarze Berge“).',
    labelAt: [19.2, 42.7],
  },
  {
    code: 'AL',
    name: 'Albanien',
    englishName: 'Albania',
    capital: 'Tirana',
    subregion: 'Südosteuropa',
    population: '2,8 Mio.',
    areaKm2: 28748,
    fact: 'Liegt an der Straße von Otranto zwischen Adria und Ionischem Meer.',
    labelAt: [20.0, 41.1],
  },
  {
    code: 'MK',
    name: 'Nordmazedonien',
    englishName: 'North Macedonia',
    aliases: ['Mazedonien'],
    capital: 'Skopje',
    subregion: 'Südosteuropa',
    population: '1,8 Mio.',
    areaKm2: 25713,
    fact: 'Gebirgiger Binnenstaat im Zentrum der Balkanhalbinsel.',
    labelAt: [21.7, 41.6],
  },
  {
    code: 'GR',
    name: 'Griechenland',
    englishName: 'Greece',
    capital: 'Athen',
    subregion: 'Südeuropa',
    population: '10,4 Mio.',
    areaKm2: 131957,
    fact: 'Wiege der antiken Demokratie und Philosophie mit über 3.000 Ägäis- und Ionischen Inseln.',
    labelAt: [22.4, 39.1],
  },
  {
    code: 'BG',
    name: 'Bulgarien',
    englishName: 'Bulgaria',
    capital: 'Sofia',
    subregion: 'Südosteuropa',
    population: '6,4 Mio.',
    areaKm2: 110994,
    fact: 'Grenzt im Norden an die Donau und im Osten an das Schwarze Meer; seit 2007 EU-Mitglied.',
    labelAt: [25.4, 42.7],
  },
  {
    code: 'RO',
    name: 'Rumänien',
    englishName: 'Romania',
    capital: 'Bukarest',
    subregion: 'Südosteuropa',
    population: '19,0 Mio.',
    areaKm2: 238397,
    fact: 'Durchzogen vom Karpatenbogen; hier mündet die Donau in das Donaudelta am Schwarzen Meer.',
    labelAt: [24.9, 45.9],
  },
  {
    code: 'MD',
    name: 'Moldau',
    englishName: 'Moldova',
    aliases: ['Moldawien'],
    capital: 'Chișinău',
    subregion: 'Osteuropa',
    population: '2,5 Mio.',
    areaKm2: 33846,
    fact: 'Binnenstaat zwischen Pruth und Dnister mit bedeutendem Weinbau.',
    labelAt: [28.4, 47.2],
  },
  {
    code: 'UA',
    name: 'Ukraine',
    englishName: 'Ukraine',
    capital: 'Kiew',
    subregion: 'Osteuropa',
    population: '37 Mio.',
    areaKm2: 603550,
    fact: 'Flächenmäßig größtes vollständig in Europa gelegenes Land mit fruchtbaren Schwarzerdeböden.',
    labelAt: [31.5, 49.0],
  },
  {
    code: 'BY',
    name: 'Belarus',
    englishName: 'Belarus',
    aliases: ['Weißrussland'],
    capital: 'Minsk',
    subregion: 'Osteuropa',
    population: '9,2 Mio.',
    areaKm2: 207600,
    fact: 'Flaches osteuropäisches Binnenland mit ausgedehnten Wäldern und Flussniederungen.',
    labelAt: [28.0, 53.6],
  },
  {
    code: 'RU',
    name: 'Russland (europ. Teil)',
    englishName: 'Russia',
    aliases: ['Russland'],
    capital: 'Moskau',
    subregion: 'Osteuropa',
    population: '144 Mio.',
    areaKm2: 17098242,
    fact: 'Der europäische Teil reicht bis zum Uralgebirge; rund drei Viertel der Bevölkerung leben hier.',
    labelAt: [38.0, 58.0],
  },
  {
    code: 'TR',
    name: 'Türkei',
    englishName: 'Turkey',
    aliases: ['Türkiye'],
    capital: 'Ankara',
    subregion: 'Südosteuropa / Vorderasien',
    population: '85 Mio.',
    areaKm2: 783562,
    fact: 'Verbindet am Bosporus Europa und Asien; Istanbul war als Konstantinopel Hauptstadt Ostroms.',
    labelAt: [34.5, 39.1],
  },
  {
    code: 'CY',
    name: 'Zypern',
    englishName: 'Cyprus',
    capital: 'Nikosia',
    subregion: 'Südeuropa',
    population: '1,26 Mio.',
    areaKm2: 9251,
    fact: 'Drittgrößte Mittelmeerinsel; seit 1974 faktisch geteilt, seit 2004 EU-Mitglied.',
    labelAt: [33.3, 35.1],
  },
];

/* ============================================================================
   2) DACH — 16 deutsche Bundesländer + Schweiz + Österreich
   ============================================================================ */

const DACH_REGION_SEEDS: GeoRegionSeed[] = [
  {
    code: 'DE-SH',
    name: 'Schleswig-Holstein',
    aliases: ['SH'],
    capital: 'Kiel',
    subregion: 'Norddeutschland',
    population: '2,96 Mio.',
    areaKm2: 15804,
    fact: 'Land zwischen Nord- und Ostsee; durchquert vom Nord-Ostsee-Kanal.',
    labelAt: [9.8, 54.2],
  },
  {
    code: 'DE-HH',
    name: 'Hamburg',
    aliases: ['HH'],
    capital: 'Hamburg',
    subregion: 'Norddeutschland',
    population: '1,91 Mio.',
    areaKm2: 755,
    fact: 'Freie und Hansestadt an der Elbe mit dem größten Seehafen Deutschlands.',
    labelAt: [10.0, 53.55],
  },
  {
    code: 'DE-MV',
    name: 'Mecklenburg-Vorpommern',
    aliases: ['MV'],
    capital: 'Schwerin',
    subregion: 'Nordostdeutschland',
    population: '1,63 Mio.',
    areaKm2: 23295,
    fact: 'Ostseeland mit der größten deutschen Insel Rügen und der Mecklenburgischen Seenplatte.',
    labelAt: [12.5, 53.8],
  },
  {
    code: 'DE-NI',
    name: 'Niedersachsen',
    aliases: ['NI'],
    capital: 'Hannover',
    subregion: 'Norddeutschland',
    population: '8,16 Mio.',
    areaKm2: 47710,
    fact: 'Zweitgrößtes Bundesland: reicht vom Wattenmeer über die Lüneburger Heide bis zum Harz.',
    labelAt: [9.5, 52.6],
  },
  {
    code: 'DE-HB',
    name: 'Bremen',
    aliases: ['HB'],
    capital: 'Bremen',
    subregion: 'Norddeutschland',
    population: '0,69 Mio.',
    areaKm2: 419,
    fact: 'Kleinstes Bundesland Deutschlands; besteht aus den Städten Bremen und Bremerhaven.',
    labelAt: [8.8, 53.12],
  },
  {
    code: 'DE-BB',
    name: 'Brandenburg',
    aliases: ['BB'],
    capital: 'Potsdam',
    subregion: 'Ostdeutschland',
    population: '2,58 Mio.',
    areaKm2: 29654,
    fact: 'Umschließt die Hauptstadt Berlin vollständig; geprägt von Spree, Havel und über 3.000 Seen.',
    labelAt: [13.5, 52.05],
  },
  {
    code: 'DE-BE',
    name: 'Berlin',
    aliases: ['BE'],
    capital: 'Berlin',
    subregion: 'Ostdeutschland',
    population: '3,78 Mio.',
    areaKm2: 891,
    fact: 'Bundeshauptstadt und bevölkerungsreichste Stadt Deutschlands; von 1961 bis 1989 durch die Mauer geteilt.',
    labelAt: [13.4, 52.52],
  },
  {
    code: 'DE-ST',
    name: 'Sachsen-Anhalt',
    aliases: ['ST'],
    capital: 'Magdeburg',
    subregion: 'Mitteldeutschland',
    population: '2,18 Mio.',
    areaKm2: 20459,
    fact: 'Durchflossen von Elbe und Saale; Heimat des Brocken im Harz und der Lutherstadt Wittenberg.',
    labelAt: [11.7, 51.95],
  },
  {
    code: 'DE-NW',
    name: 'Nordrhein-Westfalen',
    aliases: ['NRW', 'NW'],
    capital: 'Düsseldorf',
    subregion: 'Westdeutschland',
    population: '18,2 Mio.',
    areaKm2: 34112,
    fact: 'Bevölkerungsreichstes Bundesland mit dem Ruhrgebiet und der Rheinschiene Köln–Düsseldorf.',
    labelAt: [7.6, 51.45],
  },
  {
    code: 'DE-HE',
    name: 'Hessen',
    aliases: ['HE'],
    capital: 'Wiesbaden',
    subregion: 'Mitteldeutschland',
    population: '6,42 Mio.',
    areaKm2: 21116,
    fact: 'Wirtschafts- und Verkehrsknotenpunkt im Zentrum Deutschlands (Rhein-Main-Gebiet & Frankfurt).',
    labelAt: [9.0, 50.6],
  },
  {
    code: 'DE-TH',
    name: 'Thüringen',
    aliases: ['TH'],
    capital: 'Erfurt',
    subregion: 'Mitteldeutschland',
    population: '2,12 Mio.',
    areaKm2: 16202,
    fact: '„Grünes Herz Deutschlands“ mit Thüringer Wald, Wartburg und der Klassikerstadt Weimar.',
    labelAt: [11.0, 50.85],
  },
  {
    code: 'DE-SN',
    name: 'Sachsen',
    aliases: ['SN'],
    capital: 'Dresden',
    subregion: 'Ostdeutschland',
    population: '4,09 Mio.',
    areaKm2: 18450,
    fact: 'Reicht von der Leipziger Tieflandsbucht bis zum Erzgebirge und der Sächsischen Schweiz.',
    labelAt: [13.3, 50.95],
  },
  {
    code: 'DE-RP',
    name: 'Rheinland-Pfalz',
    aliases: ['RP'],
    capital: 'Mainz',
    subregion: 'Südwestdeutschland',
    population: '4,17 Mio.',
    areaKm2: 19858,
    fact: 'Durchzogen von Rhein und Mosel; bedeutendstes Weinbauland Deutschlands.',
    labelAt: [7.4, 49.9],
  },
  {
    code: 'DE-SL',
    name: 'Saarland',
    aliases: ['SL'],
    capital: 'Saarbrücken',
    subregion: 'Südwestdeutschland',
    population: '0,99 Mio.',
    areaKm2: 2571,
    fact: 'Kleinstes Flächenland Deutschlands an der Grenze zu Frankreich und Luxemburg; trat 1957 der BRD bei.',
    labelAt: [6.9, 49.35],
  },
  {
    code: 'DE-BW',
    name: 'Baden-Württemberg',
    aliases: ['BW'],
    capital: 'Stuttgart',
    subregion: 'Südwestdeutschland',
    population: '11,3 Mio.',
    areaKm2: 35748,
    fact: 'Heimat von Schwarzwald, Schwäbischer Alb und Bodensee; führender Maschinenbau- und Technologiestandort.',
    labelAt: [9.0, 48.55],
  },
  {
    code: 'DE-BY',
    name: 'Bayern',
    aliases: ['BY'],
    capital: 'München',
    subregion: 'Süddeutschland',
    population: '13,4 Mio.',
    areaKm2: 70542,
    fact: 'Flächenmäßig größtes Bundesland; reicht vom Main über die Donau bis zur Zugspitze (2.962 m).',
    labelAt: [11.5, 48.9],
  },
  {
    code: 'CH',
    name: 'Schweiz',
    englishName: 'Switzerland',
    capital: 'Bern',
    subregion: 'Alpenraum (DACH)',
    population: '8,9 Mio.',
    areaKm2: 41285,
    fact: 'Dreiteilung in Jura, Mittelland und Alpen; Quellgebiet von Rhein, Rhone und Inn.',
    labelAt: [8.2, 46.8],
  },
  {
    code: 'AT',
    name: 'Österreich',
    englishName: 'Austria',
    capital: 'Wien',
    subregion: 'Alpenraum (DACH)',
    population: '9,1 Mio.',
    areaKm2: 83879,
    fact: 'Rund 62 % der Fläche gehören zu den Ostalpen; die Donau fließt durch Linz und Wien.',
    labelAt: [14.2, 47.55],
  },
];

/* ============================================================================
   3) WELT — 46 wichtige Staaten/Regionen über alle Kontinente
   ============================================================================ */

const WORLD_REGION_SEEDS: GeoRegionSeed[] = [
  // Nordamerika
  {
    code: 'CA',
    name: 'Kanada',
    englishName: 'Canada',
    capital: 'Ottawa',
    subregion: 'Nordamerika',
    population: '40 Mio.',
    areaKm2: 9984670,
    fact: 'Zweitgrößter Staat der Erde mit der längsten Küstenlinie weltweit.',
    labelAt: [-104, 58],
  },
  {
    code: 'US',
    name: 'USA',
    englishName: 'United States',
    aliases: ['Vereinigte Staaten', 'Amerika'],
    capital: 'Washington, D.C.',
    subregion: 'Nordamerika',
    population: '335 Mio.',
    areaKm2: 9833520,
    fact: 'Bundesrepublik aus 50 Bundesstaaten zwischen Atlantik und Pazifik; weltweit größte Volkswirtschaft.',
    labelAt: [-98, 39],
  },
  {
    code: 'MX',
    name: 'Mexiko',
    englishName: 'Mexico',
    capital: 'Mexiko-Stadt',
    subregion: 'Nord- / Mittelamerika',
    population: '129 Mio.',
    areaKm2: 1964375,
    fact: 'Kulturraum der Azteken und Maya; Brücke zwischen Nord- und Südamerika.',
    labelAt: [-102, 23],
  },
  {
    code: 'GL',
    name: 'Grönland',
    englishName: 'Greenland',
    capital: 'Nuuk',
    subregion: 'Nordamerika / Arktis',
    population: '0,06 Mio.',
    areaKm2: 2166086,
    fact: 'Größte Insel der Erde; zu über 80 % von einem gewaltigen Inlandeis-Schild bedeckt.',
    labelAt: [-42, 72],
  },
  // Südamerika
  {
    code: 'CO',
    name: 'Kolumbien',
    englishName: 'Colombia',
    capital: 'Bogotá',
    subregion: 'Südamerika',
    population: '52 Mio.',
    areaKm2: 1141748,
    fact: 'Einziges südamerikanisches Land mit Küsten sowohl am Pazifik als auch an der Karibik.',
    labelAt: [-73.5, 4],
  },
  {
    code: 'VE',
    name: 'Venezuela',
    englishName: 'Venezuela',
    capital: 'Caracas',
    subregion: 'Südamerika',
    population: '28 Mio.',
    areaKm2: 916445,
    fact: 'Heimat des Orinoco-Deltas, der Tafelberge (Tepuis) und großer Erdölreserven.',
    labelAt: [-66, 7.5],
  },
  {
    code: 'PE',
    name: 'Peru',
    englishName: 'Peru',
    capital: 'Lima',
    subregion: 'Südamerika',
    population: '34 Mio.',
    areaKm2: 1285216,
    fact: 'Kernland des Inka-Reiches (Machu Picchu) zwischen Pazifik, Anden und Amazonasbecken.',
    labelAt: [-75, -10],
  },
  {
    code: 'BR',
    name: 'Brasilien',
    englishName: 'Brazil',
    capital: 'Brasília',
    subregion: 'Südamerika',
    population: '216 Mio.',
    areaKm2: 8515767,
    fact: 'Größtes Land Südamerikas; beherbergt rund 60 % des tropischen Amazonas-Regenwaldes.',
    labelAt: [-52, -10],
  },
  {
    code: 'BO',
    name: 'Bolivien',
    englishName: 'Bolivia',
    capital: 'Sucre / La Paz',
    subregion: 'Südamerika',
    population: '12 Mio.',
    areaKm2: 1098581,
    fact: 'Anden-Binnenstaat mit dem höchstgelegenen Regierungssitz (La Paz) und dem Salar de Uyuni.',
    labelAt: [-64, -17],
  },
  {
    code: 'CL',
    name: 'Chile',
    englishName: 'Chile',
    capital: 'Santiago',
    subregion: 'Südamerika',
    population: '19,6 Mio.',
    areaKm2: 756102,
    fact: 'Über 4.200 km langes Küstenland von der trockenen Atacama-Wüste bis nach Patagonien.',
    labelAt: [-71, -35],
  },
  {
    code: 'AR',
    name: 'Argentinien',
    englishName: 'Argentina',
    capital: 'Buenos Aires',
    subregion: 'Südamerika',
    population: '46 Mio.',
    areaKm2: 2780400,
    fact: 'Berühmt für die fruchtbare Pampa, die Anden (Aconcagua) und das eisige Patagonien.',
    labelAt: [-65, -36],
  },
  // Europa (auf Weltkarte)
  {
    code: 'GB',
    name: 'Vereinigtes Königreich',
    englishName: 'United Kingdom',
    aliases: ['UK', 'Großbritannien'],
    capital: 'London',
    subregion: 'Europa',
    population: '68 Mio.',
    areaKm2: 243610,
    fact: 'Ausgangspunkt der Industriellen Revolution und einstiges Zentrum des British Empire.',
    labelAt: [-2, 54],
  },
  {
    code: 'ES',
    name: 'Spanien',
    englishName: 'Spain',
    capital: 'Madrid',
    subregion: 'Europa',
    population: '48,6 Mio.',
    areaKm2: 505990,
    fact: 'Iberische Halbinsel zwischen Atlantik und Mittelmeer.',
    labelAt: [-4, 40],
  },
  {
    code: 'FR',
    name: 'Frankreich',
    englishName: 'France',
    capital: 'Paris',
    subregion: 'Europa',
    population: '68,4 Mio.',
    areaKm2: 551695,
    fact: 'Westeuropäischer Kernstaat und ständiges Mitglied im UN-Sicherheitsrat.',
    labelAt: [2.5, 46.5],
  },
  {
    code: 'DE',
    name: 'Deutschland',
    englishName: 'Germany',
    capital: 'Berlin',
    subregion: 'Europa',
    population: '84,4 Mio.',
    areaKm2: 357588,
    fact: 'Größte Volkswirtschaft der Europäischen Union im Herzen Mitteleuropas.',
    labelAt: [10.4, 51.2],
  },
  {
    code: 'IT',
    name: 'Italien',
    englishName: 'Italy',
    capital: 'Rom',
    subregion: 'Europa',
    population: '58,9 Mio.',
    areaKm2: 301340,
    fact: 'Apenninhalbinsel im zentralen Mittelmeer.',
    labelAt: [12.5, 42.5],
  },
  {
    code: 'PL',
    name: 'Polen',
    englishName: 'Poland',
    capital: 'Warschau',
    subregion: 'Europa',
    population: '36,8 Mio.',
    areaKm2: 312696,
    fact: 'Mitteleuropäischer Staat zwischen Ostsee und Karpaten.',
    labelAt: [19, 52],
  },
  {
    code: 'NO',
    name: 'Norwegen',
    englishName: 'Norway',
    capital: 'Oslo',
    subregion: 'Europa',
    population: '5,5 Mio.',
    areaKm2: 385207,
    fact: 'Skandinavischer Küstenstaat am Nordatlantik.',
    labelAt: [10, 62],
  },
  {
    code: 'SE',
    name: 'Schweden',
    englishName: 'Sweden',
    capital: 'Stockholm',
    subregion: 'Europa',
    population: '10,5 Mio.',
    areaKm2: 450295,
    fact: 'Größter Staat Skandinaviens an der Ostsee.',
    labelAt: [16, 62],
  },
  {
    code: 'FI',
    name: 'Finnland',
    englishName: 'Finland',
    capital: 'Helsinki',
    subregion: 'Europa',
    population: '5,6 Mio.',
    areaKm2: 338455,
    fact: 'Nordeuropäisches Seen- und Waldland.',
    labelAt: [26, 63],
  },
  {
    code: 'UA',
    name: 'Ukraine',
    englishName: 'Ukraine',
    capital: 'Kiew',
    subregion: 'Europa',
    population: '37 Mio.',
    areaKm2: 603550,
    fact: 'Osteuropäische Kornkammer am Schwarzen Meer.',
    labelAt: [31.5, 49],
  },
  {
    code: 'TR',
    name: 'Türkei',
    englishName: 'Turkey',
    capital: 'Ankara',
    subregion: 'Europa / Vorderasien',
    population: '85 Mio.',
    areaKm2: 783562,
    fact: 'Geostrategische Brücke zwischen Europa, Schwarzem Meer und Nahem Osten.',
    labelAt: [35, 39],
  },
  {
    code: 'RU',
    name: 'Russland',
    englishName: 'Russia',
    capital: 'Moskau',
    subregion: 'Europa / Nordasien',
    population: '144 Mio.',
    areaKm2: 17098242,
    fact: 'Flächenmäßig größtes Land der Erde; erstreckt sich über 11 Zeitzonen bis zum Pazifik.',
    labelAt: [95, 62],
  },
  // Afrika
  {
    code: 'MA',
    name: 'Marokko',
    englishName: 'Morocco',
    capital: 'Rabat',
    subregion: 'Nordafrika',
    population: '37 Mio.',
    areaKm2: 446550,
    fact: 'Liegt an der Straße von Gibraltar; geprägt vom Atlasgebirge und der Sahara.',
    labelAt: [-7, 31.5],
  },
  {
    code: 'DZ',
    name: 'Algerien',
    englishName: 'Algeria',
    capital: 'Algier',
    subregion: 'Nordafrika',
    population: '46 Mio.',
    areaKm2: 2381741,
    fact: 'Flächenmäßig größtes Land Afrikas; rund 80 % gehören zur Wüste Sahara.',
    labelAt: [2.5, 28],
  },
  {
    code: 'LY',
    name: 'Libyen',
    englishName: 'Libya',
    capital: 'Tripolis',
    subregion: 'Nordafrika',
    population: '7 Mio.',
    areaKm2: 1759540,
    fact: 'Mittelmeer- und Saharastaat mit bedeutenden Erdölvorkommen.',
    labelAt: [17, 27],
  },
  {
    code: 'EG',
    name: 'Ägypten',
    englishName: 'Egypt',
    capital: 'Kairo',
    subregion: 'Nordafrika',
    population: '112 Mio.',
    areaKm2: 1002450,
    fact: 'Lebensader Nil und Suezkanal als kürzeste Schiffsverbindung zwischen Europa und Asien.',
    labelAt: [30, 26.5],
  },
  {
    code: 'SD',
    name: 'Sudan',
    englishName: 'Sudan',
    capital: 'Khartum',
    subregion: 'Nordostafrika',
    population: '48 Mio.',
    areaKm2: 1861484,
    fact: 'In Khartum vereinigen sich Weißer und Blauer Nil zum Nil.',
    labelAt: [30, 15.5],
  },
  {
    code: 'NG',
    name: 'Nigeria',
    englishName: 'Nigeria',
    capital: 'Abuja',
    subregion: 'Westafrika',
    population: '223 Mio.',
    areaKm2: 923768,
    fact: 'Bevölkerungsreichstes Land Afrikas; Lagos ist eine der größten Megastädte der Welt.',
    labelAt: [8, 9.5],
  },
  {
    code: 'ET',
    name: 'Äthiopien',
    englishName: 'Ethiopia',
    capital: 'Addis Abeba',
    subregion: 'Ostafrika',
    population: '126 Mio.',
    areaKm2: 1104300,
    fact: 'Hochlandstaat am Horn von Afrika; Sitz der Afrikanischen Union und Ursprungsregion des Kaffees.',
    labelAt: [40, 9],
  },
  {
    code: 'KE',
    name: 'Kenia',
    englishName: 'Kenya',
    capital: 'Nairobi',
    subregion: 'Ostafrika',
    population: '55 Mio.',
    areaKm2: 580367,
    fact: 'Vom Äquator und dem Ostafrikanischen Grabenbruch (Rift Valley) durchzogen.',
    labelAt: [38, 0.5],
  },
  {
    code: 'CD',
    name: 'DR Kongo',
    englishName: 'DR Congo',
    aliases: ['Kongo', 'Demokratische Republik Kongo'],
    capital: 'Kinshasa',
    subregion: 'Zentralafrika',
    population: '102 Mio.',
    areaKm2: 2344858,
    fact: 'Zweitgrößtes Land Afrikas mit riesigem tropischem Kongobecken-Regenwald und Rohstoffen.',
    labelAt: [23.5, -2.5],
  },
  {
    code: 'TZ',
    name: 'Tansania',
    englishName: 'Tanzania',
    capital: 'Dodoma',
    subregion: 'Ostafrika',
    population: '67 Mio.',
    areaKm2: 945087,
    fact: 'Heimat des höchsten Berges Afrikas (Kilimandscharo, 5.895 m) und der Serengeti.',
    labelAt: [35, -6],
  },
  {
    code: 'ZA',
    name: 'Südafrika',
    englishName: 'South Africa',
    capital: 'Pretoria / Kapstadt',
    subregion: 'Südliches Afrika',
    population: '60 Mio.',
    areaKm2: 1221037,
    fact: 'Südspitze Afrikas am Kap der Guten Hoffnung; Übergang zwischen Atlantik und Indischem Ozean.',
    labelAt: [24, -29],
  },
  {
    code: 'MG',
    name: 'Madagaskar',
    englishName: 'Madagascar',
    capital: 'Antananarivo',
    subregion: 'Ostafrika / Indischer Ozean',
    population: '30 Mio.',
    areaKm2: 587041,
    fact: 'Viertgrößte Insel der Erde mit einzigartiger endemischer Tierwelt (z. B. Lemuren).',
    labelAt: [46.5, -19],
  },
  // Naher Osten & Asien
  {
    code: 'SA',
    name: 'Saudi-Arabien',
    englishName: 'Saudi Arabia',
    capital: 'Riad',
    subregion: 'Vorderasien',
    population: '36 Mio.',
    areaKm2: 2149690,
    fact: 'Nimmt den größten Teil der Arabischen Halbinsel ein; weltweit größter Erdölexporteur.',
    labelAt: [45, 24],
  },
  {
    code: 'IQ',
    name: 'Irak',
    englishName: 'Iraq',
    capital: 'Bagdad',
    subregion: 'Vorderasien',
    population: '45 Mio.',
    areaKm2: 438317,
    fact: 'Antikes Zweistromland (Mesopotamien) zwischen Euphrat und Tigris – Wiege früher Hochkulturen.',
    labelAt: [44, 33],
  },
  {
    code: 'IR',
    name: 'Iran',
    englishName: 'Iran',
    capital: 'Teheran',
    subregion: 'Vorderasien',
    population: '89 Mio.',
    areaKm2: 1648195,
    fact: 'Historisches Persien zwischen Kaspischem Meer und Persischem Golf.',
    labelAt: [53, 32],
  },
  {
    code: 'KZ',
    name: 'Kasachstan',
    englishName: 'Kazakhstan',
    capital: 'Astana',
    subregion: 'Zentralasien',
    population: '20 Mio.',
    areaKm2: 2724900,
    fact: 'Größter Binnenstaat der Erde; zentraler Korridor der historischen Seidenstraße.',
    labelAt: [67, 48],
  },
  {
    code: 'PK',
    name: 'Pakistan',
    englishName: 'Pakistan',
    capital: 'Islamabad',
    subregion: 'Südasien',
    population: '240 Mio.',
    areaKm2: 881913,
    fact: 'Durchflossen vom Indus; reicht vom Arabischen Meer bis zum Karakorum (K2).',
    labelAt: [69, 30],
  },
  {
    code: 'IN',
    name: 'Indien',
    englishName: 'India',
    capital: 'Neu-Delhi',
    subregion: 'Südasien',
    population: '1,43 Mrd.',
    areaKm2: 3287263,
    fact: 'Bevölkerungsreichstes Land der Erde; geprägt von Monsunklima, Himalaya und Ganges.',
    labelAt: [79, 22],
  },
  {
    code: 'MN',
    name: 'Mongolei',
    englishName: 'Mongolia',
    capital: 'Ulaanbaatar',
    subregion: 'Ostasien',
    population: '3,4 Mio.',
    areaKm2: 1564116,
    fact: 'Eines der am dünnsten besiedelten Länder der Welt zwischen Steppe und Wüste Gobi.',
    labelAt: [103, 46.5],
  },
  {
    code: 'CN',
    name: 'China',
    englishName: 'China',
    capital: 'Peking',
    subregion: 'Ostasien',
    population: '1,41 Mrd.',
    areaKm2: 9596961,
    fact: 'Ausgangspunkt der Seidenstraße; Hochland von Tibet im Westen, fruchtbare Flussdeltas im Osten.',
    labelAt: [104, 35],
  },
  {
    code: 'KR',
    name: 'Südkorea',
    englishName: 'South Korea',
    capital: 'Seoul',
    subregion: 'Ostasien',
    population: '51,7 Mio.',
    areaKm2: 100210,
    fact: 'Südliche Hälfte der Koreanischen Halbinsel; führende Hightech- und Industrienation.',
    labelAt: [128, 36],
  },
  {
    code: 'JP',
    name: 'Japan',
    englishName: 'Japan',
    capital: 'Tokio',
    subregion: 'Ostasien',
    population: '124 Mio.',
    areaKm2: 377975,
    fact: 'Inselstaat am Pazifischen Feuerring mit vier Hauptinseln (Honshu, Hokkaido, Kyushu, Shikoku).',
    labelAt: [139, 36],
  },
  {
    code: 'TH',
    name: 'Thailand',
    englishName: 'Thailand',
    capital: 'Bangkok',
    subregion: 'Südostasien',
    population: '71 Mio.',
    areaKm2: 513120,
    fact: 'Südostasiatisches Kernland am Golf von Thailand und dem Chao-Phraya-Delta.',
    labelAt: [101, 15],
  },
  {
    code: 'VN',
    name: 'Vietnam',
    englishName: 'Vietnam',
    capital: 'Hanoi',
    subregion: 'Südostasien',
    population: '99 Mio.',
    areaKm2: 331212,
    fact: 'S-förmiger Küstenstaat am Südchinesischen Meer mit dem fruchtbaren Mekong-Delta.',
    labelAt: [107, 16],
  },
  {
    code: 'ID',
    name: 'Indonesien',
    englishName: 'Indonesia',
    capital: 'Jakarta',
    subregion: 'Südostasien',
    population: '278 Mio.',
    areaKm2: 1904569,
    fact: 'Größter Inselstaat der Erde (über 17.000 Inseln) entlang des Äquators.',
    labelAt: [114, -2],
  },
  // Ozeanien
  {
    code: 'AU',
    name: 'Australien',
    englishName: 'Australia',
    capital: 'Canberra',
    subregion: 'Ozeanien',
    population: '26,6 Mio.',
    areaKm2: 7692024,
    fact: 'Kleinster Kontinent und zugleich sechstgrößtes Land der Erde; geprägt vom trockenen Outback.',
    labelAt: [134, -25],
  },
  {
    code: 'NZ',
    name: 'Neuseeland',
    englishName: 'New Zealand',
    capital: 'Wellington',
    subregion: 'Ozeanien',
    population: '5,2 Mio.',
    areaKm2: 268021,
    fact: 'Besteht aus Nord- und Südinsel im Südpazifik; geprägt von Vulkanismus und Gletschern.',
    labelAt: [173, -42],
  },
];

/* ============================================================================
   4) STÄDTE-DATENBANK (~52 wichtige Städte für DACH, Europa & Welt)
   ============================================================================ */


// Add Kosovo (XK) and Malta (MT) to Europe so there are zero missing gaps
const EXTRA_EUROPE_SEEDS: GeoRegionSeed[] = [
  {
    code: 'XK',
    name: 'Kosovo',
    englishName: 'Kosovo',
    capital: 'Pristina',
    subregion: 'Südosteuropa',
    population: '1,8 Mio.',
    areaKm2: 10887,
    fact: 'Binnenland auf der Balkanhalbinsel mit sehr junger Bevölkerung.',
    labelAt: [20.9, 42.6],
  },
  {
    code: 'MT',
    name: 'Malta',
    englishName: 'Malta',
    capital: 'Valletta',
    subregion: 'Südeuropa',
    population: '0,54 Mio.',
    areaKm2: 316,
    fact: 'Kleinster EU-Mitgliedstaat auf einer strategischen Inselgruppe zwischen Sizilien und Nordafrika.',
    labelAt: [14.4, 35.9],
  },
];

function calcRingsAreaDeg(rings: LonLat[][]): number {
  let total = 0;
  for (const r of rings) {
    let a = 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
    }
    total += Math.abs(a) * 0.5;
  }
  return Math.round(total * 10) / 10;
}

function hydrateRegions(seeds: GeoRegionSeed[], polyMap: Record<string, number[][]>): GeoRegion[] {
  return seeds
    .map((s) => {
      const flat = polyMap[s.code];
      if (!flat || !flat.length) return null;
      const rings = decodeFlatRings(flat);
      return {
        ...s,
        rings,
        areaDeg: s.areaDeg ?? calcRingsAreaDeg(rings),
      } as GeoRegion;
    })
    .filter((x): x is GeoRegion => x !== null);
}

export const EUROPE_REGIONS: GeoRegion[] = hydrateRegions(
  [...EUROPE_REGION_SEEDS, ...EXTRA_EUROPE_SEEDS],
  EUROPE_FLAT_POLYGONS,
);

export const DACH_REGIONS: GeoRegion[] = hydrateRegions(DACH_REGION_SEEDS, DACH_FLAT_POLYGONS);

const curatedWorld = hydrateRegions(WORLD_REGION_SEEDS, WORLD_FLAT_POLYGONS);
const curatedWorldCodes = new Set(curatedWorld.map((r) => r.code));

export const WORLD_REGIONS: GeoRegion[] = [
  ...curatedWorld,
  ...WORLD_COUNTRY_META.filter((m) => !curatedWorldCodes.has(m.code) && WORLD_FLAT_POLYGONS[m.code]?.length).map(
    (m): GeoRegion => ({
      code: m.code,
      name: m.name,
      englishName: m.englishName,
      capital: m.capital || '—',
      subregion: m.subregion,
      population: m.pop,
      fact: `Staat bzw. Gebiet in ${m.subregion} (${m.code}).`,
      labelAt: m.labelAt,
      areaDeg: m.areaDeg,
      rings: decodeFlatRings(WORLD_FLAT_POLYGONS[m.code]),
    }),
  ),
];

const EUROPE_CONTEXT_LAND: LonLat[][] = decodeFlatRings(EUROPE_CONTEXT_FLAT);
const DACH_CONTEXT_LAND: LonLat[][] = decodeFlatRings(DACH_CONTEXT_FLAT);

export function getContextLandForScope(scope: GeoScope): LonLat[][] {
  if (scope === 'europe') return EUROPE_CONTEXT_LAND;
  if (scope === 'dach') return DACH_CONTEXT_LAND;
  return [];
}

const CURATED_CITIES: GeoCity[] = [
  // DACH (inkl. aller 16 deutschen Landeshauptstädte + Bern & Wien)
  { id: 'berlin', name: 'Berlin', country: 'DE', subregion: 'DE-BE', lon: 13.405, lat: 52.52, capital: true, scopes: ['dach', 'europe', 'world'], population: '3,8 Mio.', popNum: 3800000, fact: 'Bundeshauptstadt an der Spree; Symbol der deutschen Teilung und Wiedervereinigung 1989/90.' },
  { id: 'muenchen', name: 'München', aliases: ['Munich'], country: 'DE', subregion: 'DE-BY', lon: 11.582, lat: 48.135, scopes: ['dach', 'europe'], population: '1,5 Mio.', popNum: 1500000, fact: 'Landeshauptstadt Bayerns an der Isar; wichtiges Zentrum für Forschung und Kultur.' },
  { id: 'hamburg', name: 'Hamburg', country: 'DE', subregion: 'DE-HH', lon: 9.993, lat: 53.551, scopes: ['dach', 'europe'], population: '1,9 Mio.', popNum: 1900000, fact: 'Hansestadt und größter deutscher Seehafen an der Elbe.' },
  { id: 'kiel', name: 'Kiel', country: 'DE', subregion: 'DE-SH', lon: 10.123, lat: 54.323, scopes: ['dach'], population: '0,25 Mio.', popNum: 250000, fact: 'Landeshauptstadt Schleswig-Holsteins an der Kieler Förde und dem Nord-Ostsee-Kanal.' },
  { id: 'schwerin', name: 'Schwerin', country: 'DE', subregion: 'DE-MV', lon: 11.401, lat: 53.635, scopes: ['dach'], population: '0,10 Mio.', popNum: 100000, fact: 'Landeshauptstadt Mecklenburg-Vorpommerns, bekannt für das Schweriner Schloss auf der Schlossinsel.' },
  { id: 'bremen', name: 'Bremen', country: 'DE', subregion: 'DE-HB', lon: 8.802, lat: 53.079, scopes: ['dach'], population: '0,57 Mio.', popNum: 570000, fact: 'Freie Hansestadt an der Weser mit UNESCO-Welterbe Rathaus und Roland.' },
  { id: 'potsdam', name: 'Potsdam', country: 'DE', subregion: 'DE-BB', lon: 13.064, lat: 52.391, scopes: ['dach'], population: '0,19 Mio.', popNum: 190000, fact: 'Landeshauptstadt Brandenburgs an der Havel, berühmt für Schloss Sanssouci und die Potsdamer Konferenz 1945.' },
  { id: 'magdeburg', name: 'Magdeburg', country: 'DE', subregion: 'DE-ST', lon: 11.628, lat: 52.12, scopes: ['dach'], population: '0,24 Mio.', popNum: 240000, fact: 'Landeshauptstadt Sachsen-Anhalts an der Elbe; Kaiserpfalz Ottos des Großen.' },
  { id: 'duesseldorf', name: 'Düsseldorf', aliases: ['Duesseldorf'], country: 'DE', subregion: 'DE-NW', lon: 6.773, lat: 51.228, scopes: ['dach'], population: '0,63 Mio.', popNum: 630000, fact: 'Landeshauptstadt Nordrhein-Westfalens am Rhein; wichtiges Wirtschafts- und Kulturzentrum.' },
  { id: 'wiesbaden', name: 'Wiesbaden', country: 'DE', subregion: 'DE-HE', lon: 8.24, lat: 50.078, scopes: ['dach'], population: '0,28 Mio.', popNum: 280000, fact: 'Landeshauptstadt Hessens gegenüber von Mainz am Rhein.' },
  { id: 'mainz', name: 'Mainz', country: 'DE', subregion: 'DE-RP', lon: 8.247, lat: 49.993, scopes: ['dach'], population: '0,22 Mio.', popNum: 220000, fact: 'Landeshauptstadt von Rheinland-Pfalz; Geburtsstadt Johannes Gutenbergs (Buchdruck).' },
  { id: 'saarbruecken', name: 'Saarbrücken', aliases: ['Saarbruecken'], country: 'DE', subregion: 'DE-SL', lon: 6.996, lat: 49.24, scopes: ['dach'], population: '0,18 Mio.', popNum: 180000, fact: 'Landeshauptstadt des Saarlands direkt an der Grenze zu Frankreich.' },
  { id: 'erfurt', name: 'Erfurt', country: 'DE', subregion: 'DE-TH', lon: 11.029, lat: 50.985, scopes: ['dach'], population: '0,21 Mio.', popNum: 210000, fact: 'Landeshauptstadt Thüringens mit mittelalterlicher Krämerbrücke und Dom.' },
  { id: 'koeln', name: 'Köln', aliases: ['Cologne'], country: 'DE', subregion: 'DE-NW', lon: 6.96, lat: 50.937, scopes: ['dach', 'europe'], population: '1,1 Mio.', popNum: 1100000, fact: 'Römische Gründung (Colonia) am Rhein; berühmt für den Kölner Dom.' },
  { id: 'frankfurt', name: 'Frankfurt am Main', aliases: ['Frankfurt'], country: 'DE', subregion: 'DE-HE', lon: 8.682, lat: 50.111, scopes: ['dach'], population: '0,77 Mio.', popNum: 770000, fact: 'Finanzmetropole (EZB) und Ort der ersten deutschen Nationalversammlung 1848 (Paulskirche).' },
  { id: 'stuttgart', name: 'Stuttgart', country: 'DE', subregion: 'DE-BW', lon: 9.183, lat: 48.776, scopes: ['dach'], population: '0,63 Mio.', popNum: 630000, fact: 'Landeshauptstadt Baden-Württembergs im Neckarbecken.' },
  { id: 'leipzig', name: 'Leipzig', country: 'DE', subregion: 'DE-SN', lon: 12.373, lat: 51.34, scopes: ['dach'], population: '0,62 Mio.', popNum: 620000, fact: 'Historische Messestadt und Zentrum der Friedlichen Revolution im Herbst 1989.' },
  { id: 'dresden', name: 'Dresden', country: 'DE', subregion: 'DE-SN', lon: 13.737, lat: 51.05, scopes: ['dach'], population: '0,56 Mio.', popNum: 560000, fact: 'Barocke Landeshauptstadt Sachsens an der Elbe („Elbflorenz“).' },
  { id: 'hannover', name: 'Hannover', country: 'DE', subregion: 'DE-NI', lon: 9.732, lat: 52.376, scopes: ['dach'], population: '0,55 Mio.', popNum: 550000, fact: 'Landeshauptstadt Niedersachsens am Schnittpunkt von Mittellandkanal und Nord-Süd-Achse.' },
  { id: 'nuernberg', name: 'Nürnberg', aliases: ['Nuremberg'], country: 'DE', subregion: 'DE-BY', lon: 11.077, lat: 49.452, scopes: ['dach'], population: '0,52 Mio.', popNum: 520000, fact: 'Wichtige Reichsstadt des Mittelalters und Ort der Nürnberger Prozesse 1945/46.' },
  { id: 'wien', name: 'Wien', aliases: ['Vienna'], country: 'AT', subregion: 'AT', lon: 16.373, lat: 48.208, capital: true, scopes: ['dach', 'europe', 'world'], population: '2,0 Mio.', popNum: 2000000, fact: 'Hauptstadt Österreichs an der Donau; Zentrum der Wiener Klassik und des Wiener Kongresses (1815).' },
  { id: 'salzburg', name: 'Salzburg', country: 'AT', subregion: 'AT', lon: 13.055, lat: 47.809, scopes: ['dach'], population: '0,16 Mio.', popNum: 160000, fact: 'Geburtsstadt Mozarts am Nordrand der Alpen an der Salzach.' },
  { id: 'graz', name: 'Graz', country: 'AT', subregion: 'AT', lon: 15.439, lat: 47.071, scopes: ['dach'], population: '0,30 Mio.', popNum: 300000, fact: 'Zweitgrößte Stadt Österreichs und Hauptstadt der Steiermark an der Mur.' },
  { id: 'innsbruck', name: 'Innsbruck', country: 'AT', subregion: 'AT', lon: 11.393, lat: 47.269, scopes: ['dach'], population: '0,13 Mio.', popNum: 130000, fact: 'Hauptstadt Tirols im Inntal am strategischen Alpenübergang zum Brennerpass.' },
  { id: 'bern', name: 'Bern', country: 'CH', subregion: 'CH', lon: 7.447, lat: 46.948, capital: true, scopes: ['dach', 'europe', 'world'], population: '0,14 Mio.', popNum: 140000, fact: 'Bundesstadt der Schweiz an der Aare mit UNESCO-geschützter Altstadt.' },
  { id: 'zuerich', name: 'Zürich', aliases: ['Zurich'], country: 'CH', subregion: 'CH', lon: 8.542, lat: 47.377, scopes: ['dach', 'europe'], population: '0,44 Mio.', popNum: 440000, fact: 'Größte Stadt der Schweiz am Zürichsee; bedeutender Finanz- und Wissenschaftsstandort (ETH).' },
  { id: 'genf', name: 'Genf', aliases: ['Geneva'], country: 'CH', subregion: 'CH', lon: 6.143, lat: 46.204, scopes: ['dach'], population: '0,20 Mio.', popNum: 200000, fact: 'Sitz zahlreicher internationaler Organisationen (UN-Europa, Rotes Kreuz, CERN) am Genfersee.' },
  { id: 'basel', name: 'Basel', country: 'CH', subregion: 'CH', lon: 7.589, lat: 47.559, scopes: ['dach'], population: '0,18 Mio.', popNum: 180000, fact: 'Rheinstadt im Dreiländereck Schweiz–Deutschland–Frankreich.' },

  // Europa (kuratierte Hauptstädte & Metropolen)
  { id: 'paris', name: 'Paris', country: 'FR', lon: 2.352, lat: 48.857, capital: true, scopes: ['europe', 'world'], population: '2,1 Mio.', popNum: 11000000, fact: 'Hauptstadt Frankreichs an der Seine; Schauplatz der Französischen Revolution (1789).' },
  { id: 'london', name: 'London', country: 'GB', lon: -0.128, lat: 51.507, capital: true, scopes: ['europe', 'world'], population: '8,9 Mio.', popNum: 8900000, fact: 'Hauptstadt des Vereinigten Königreichs an der Themse; Nullmeridian verläuft durch Greenwich.' },
  { id: 'dublin', name: 'Dublin', country: 'IE', lon: -6.26, lat: 53.35, capital: true, scopes: ['europe', 'world'], population: '0,59 Mio.', popNum: 1200000, fact: 'Hauptstadt Irlands an der Mündung des Flusses Liffey.' },
  { id: 'madrid', name: 'Madrid', country: 'ES', lon: -3.704, lat: 40.417, capital: true, scopes: ['europe', 'world'], population: '3,3 Mio.', popNum: 6600000, fact: 'Höchstgelegene große Hauptstadt Europas im Zentrum der Iberischen Halbinsel.' },
  { id: 'lissabon', name: 'Lissabon', aliases: ['Lisbon'], country: 'PT', lon: -9.139, lat: 38.722, capital: true, scopes: ['europe', 'world'], population: '0,55 Mio.', popNum: 2900000, fact: 'Westlichste Hauptstadt des europäischen Festlands an der Tejo-Mündung.' },
  { id: 'rom', name: 'Rom', aliases: ['Rome'], country: 'IT', lon: 12.496, lat: 41.903, capital: true, scopes: ['europe', 'world'], population: '2,8 Mio.', popNum: 4300000, fact: '„Ewige Stadt“ am Tiber; Hauptstadt des Römischen Reiches und Italiens.' },
  { id: 'mailand', name: 'Mailand', aliases: ['Milan'], country: 'IT', lon: 9.19, lat: 45.464, scopes: ['europe'], population: '1,4 Mio.', popNum: 1400000, fact: 'Wirtschaftsmetropole Norditaliens in der fruchtbaren Po-Ebene.' },
  { id: 'venedig', name: 'Venedig', aliases: ['Venice'], country: 'IT', lon: 12.315, lat: 45.441, scopes: ['europe', 'world'], population: '0,25 Mio.', popNum: 250000, fact: 'Lagunenstadt an der Adria; mittelalterliche Handelsmacht zwischen Europa und Orient.' },
  { id: 'amsterdam', name: 'Amsterdam', country: 'NL', lon: 4.904, lat: 52.368, capital: true, scopes: ['europe', 'world'], population: '0,92 Mio.', popNum: 1150000, fact: 'Hauptstadt der Niederlande mit historischem Grachtengürtel aus dem Goldenen Zeitalter.' },
  { id: 'bruessel', name: 'Brüssel', aliases: ['Brussels'], country: 'BE', lon: 4.352, lat: 50.85, capital: true, scopes: ['europe', 'world'], population: '1,2 Mio.', popNum: 2100000, fact: 'Hauptstadt Belgiens und politisches Zentrum der Europäischen Union.' },
  { id: 'kopenhagen', name: 'Kopenhagen', aliases: ['Copenhagen'], country: 'DK', lon: 12.568, lat: 55.676, capital: true, scopes: ['europe', 'world'], population: '0,66 Mio.', popNum: 1350000, fact: 'Hauptstadt Dänemarks am Öresund gegenüber von Südschweden.' },
  { id: 'oslo', name: 'Oslo', country: 'NO', lon: 10.752, lat: 59.914, capital: true, scopes: ['europe', 'world'], population: '0,71 Mio.', popNum: 1050000, fact: 'Hauptstadt Norwegens am Oslofjord; Verleihungsort des Friedensnobelpreises.' },
  { id: 'stockholm', name: 'Stockholm', country: 'SE', lon: 18.069, lat: 59.329, capital: true, scopes: ['europe', 'world'], population: '0,98 Mio.', popNum: 1650000, fact: 'Hauptstadt Schwedens auf 14 Inseln zwischen Mälarsee und Ostsee.' },
  { id: 'helsinki', name: 'Helsinki', country: 'FI', lon: 24.938, lat: 60.17, capital: true, scopes: ['europe', 'world'], population: '0,67 Mio.', popNum: 1300000, fact: 'Hauptstadt Finnlands am Finnischen Meerbusen.' },
  { id: 'reykjavik', name: 'Reykjavík', aliases: ['Reykjavik'], country: 'IS', lon: -21.942, lat: 64.147, capital: true, scopes: ['europe', 'world'], population: '0,14 Mio.', popNum: 240000, fact: 'Nördlichste Hauptstadt eines souveränen Staates.' },
  { id: 'warschau', name: 'Warschau', aliases: ['Warsaw'], country: 'PL', lon: 21.012, lat: 52.23, capital: true, scopes: ['europe', 'world'], population: '1,86 Mio.', popNum: 2400000, fact: 'Hauptstadt Polens an der Weichsel; nach dem 2. Weltkrieg originalgetreu wiederaufgebaut.' },
  { id: 'prag', name: 'Prag', aliases: ['Prague'], country: 'CZ', lon: 14.438, lat: 50.075, capital: true, scopes: ['europe', 'world'], population: '1,36 Mio.', popNum: 1360000, fact: '„Goldene Stadt“ an der Moldau; Gründungsort der ältesten mitteleuropäischen Universität (1348).' },
  { id: 'budapest', name: 'Budapest', country: 'HU', lon: 19.04, lat: 47.498, capital: true, scopes: ['europe', 'world'], population: '1,67 Mio.', popNum: 1750000, fact: 'Hauptstadt Ungarns, 1873 aus Buda und Pest an der Donau vereint.' },
  { id: 'athen', name: 'Athen', aliases: ['Athens'], country: 'GR', lon: 23.728, lat: 37.984, capital: true, scopes: ['europe', 'world'], population: '0,64 Mio.', popNum: 3150000, fact: 'Hauptstadt Griechenlands mit der Akropolis; Wiege der attischen Demokratie.' },
  { id: 'bukarest', name: 'Bukarest', aliases: ['Bucharest'], country: 'RO', lon: 26.103, lat: 44.427, capital: true, scopes: ['europe', 'world'], population: '1,7 Mio.', popNum: 1850000, fact: 'Hauptstadt Rumäniens in der Walachischen Tiefebene.' },
  { id: 'kiew', name: 'Kiew', aliases: ['Kyiv', 'Kiev'], country: 'UA', lon: 30.523, lat: 50.45, capital: true, scopes: ['europe', 'world'], population: '2,9 Mio.', popNum: 2950000, fact: 'Hauptstadt der Ukraine am Dnepr; historisches Zentrum der Kiewer Rus.' },
  { id: 'istanbul', name: 'Istanbul', aliases: ['Konstantinopel'], country: 'TR', lon: 28.978, lat: 41.008, scopes: ['europe', 'world'], population: '15,6 Mio.', popNum: 15600000, fact: 'Einzige Metropole auf zwei Kontinenten am Bosporus; ehemals Konstantinopel.' },
  { id: 'moskau', name: 'Moskau', aliases: ['Moscow'], country: 'RU', lon: 37.617, lat: 55.756, capital: true, scopes: ['europe', 'world'], population: '13,1 Mio.', popNum: 13100000, fact: 'Hauptstadt Russlands an der Moskwa mit dem Kreml als historischem Zentrum.' },

  // Welt (kuratierte Metropolen & Hauptstädte)
  { id: 'new-york', name: 'New York', country: 'US', lon: -74.006, lat: 40.713, scopes: ['world'], population: '8,3 Mio.', popNum: 18900000, fact: 'Globale Finanz- und Kulturmetropole; Sitz der Vereinten Nationen (UN).' },
  { id: 'washington', name: 'Washington, D.C.', aliases: ['Washington'], country: 'US', lon: -77.037, lat: 38.907, capital: true, scopes: ['world'], population: '0,68 Mio.', popNum: 5500000, fact: 'Bundeshauptstadt der USA mit Weißem Haus und Kapitol.' },
  { id: 'mexiko-stadt', name: 'Mexiko-Stadt', aliases: ['Mexico City'], country: 'MX', lon: -99.133, lat: 19.433, capital: true, scopes: ['world'], population: '9,2 Mio.', popNum: 21800000, fact: 'Auf den Ruinen der Aztekenhauptstadt Tenochtitlán auf 2.240 m Höhe erbaut.' },
  { id: 'lima', name: 'Lima', country: 'PE', lon: -77.043, lat: -12.046, capital: true, scopes: ['world'], population: '10,0 Mio.', popNum: 10000000, fact: 'Hauptstadt Perus an der pazifischen Küstenwüste.' },
  { id: 'rio', name: 'Rio de Janeiro', aliases: ['Rio'], country: 'BR', lon: -43.173, lat: -22.907, scopes: ['world'], population: '6,2 Mio.', popNum: 13500000, fact: 'Küstenmetropole Brasiliens an der Guanabara-Bucht; berühmt für den Zuckerhut.' },
  { id: 'buenos-aires', name: 'Buenos Aires', country: 'AR', lon: -58.382, lat: -34.604, capital: true, scopes: ['world'], population: '3,1 Mio.', popNum: 15200000, fact: 'Hauptstadt Argentiniens am Río de la Plata.' },
  { id: 'kairo', name: 'Kairo', aliases: ['Cairo'], country: 'EG', lon: 31.236, lat: 30.044, capital: true, scopes: ['world'], population: '10,2 Mio.', popNum: 20500000, fact: 'Größte Stadt der arabischen Welt nahe dem Nildelta und den Pyramiden von Gizeh.' },
  { id: 'nairobi', name: 'Nairobi', country: 'KE', lon: 36.822, lat: -1.292, capital: true, scopes: ['world'], population: '4,4 Mio.', popNum: 4900000, fact: 'Wirtschaftszentrum Ostafrikas und Sitz des UN-Umweltprogramms (UNEP).' },
  { id: 'kapstadt', name: 'Kapstadt', aliases: ['Cape Town'], country: 'ZA', lon: 18.424, lat: -33.925, scopes: ['world'], population: '4,6 Mio.', popNum: 4600000, fact: 'Parlamentssitz Südafrikas am Tafelberg nahe dem Kap der Guten Hoffnung.' },
  { id: 'bagdad', name: 'Bagdad', aliases: ['Baghdad'], country: 'IQ', lon: 44.366, lat: 33.315, capital: true, scopes: ['world'], population: '7,7 Mio.', popNum: 7700000, fact: 'Hauptstadt des Irak am Tigris; im Mittelalter bedeutendes Wissenschaftszentrum.' },
  { id: 'samarkand', name: 'Samarkand', country: 'UZ', lon: 66.96, lat: 39.654, scopes: ['world'], population: '0,57 Mio.', popNum: 570000, fact: 'Legendäre Oasen- und Handelsstadt Zentralasiens an der Seidenstraße.' },
  { id: 'neu-delhi', name: 'Neu-Delhi', aliases: ['New Delhi', 'Delhi'], country: 'IN', lon: 77.209, lat: 28.614, capital: true, scopes: ['world'], population: '16,8 Mio.', popNum: 29000000, fact: 'Hauptstadt Indiens in der nordindischen Ebene.' },
  { id: 'xian', name: 'Xi’an', aliases: ['Xian', 'Changan'], country: 'CN', lon: 108.94, lat: 34.342, scopes: ['world'], population: '13,0 Mio.', popNum: 13000000, fact: 'Als Chang’an östlicher Ausgangspunkt der Seidenstraße und Fundort der Terrakotta-Armee.' },
  { id: 'peking', name: 'Peking', aliases: ['Beijing'], country: 'CN', lon: 116.407, lat: 39.904, capital: true, scopes: ['world'], population: '21,8 Mio.', popNum: 21800000, fact: 'Hauptstadt Chinas mit Verbotener Stadt und Nähe zur Chinesischen Mauer.' },
  { id: 'tokio', name: 'Tokio', aliases: ['Tokyo'], country: 'JP', lon: 139.692, lat: 35.689, capital: true, scopes: ['world'], population: '14,0 Mio.', popNum: 37000000, fact: 'Hauptstadt Japans und Kern der bevölkerungsreichsten Metropolregion der Erde.' },
  { id: 'seoul', name: 'Seoul', country: 'KR', lon: 126.978, lat: 37.567, capital: true, scopes: ['world'], population: '9,4 Mio.', popNum: 22500000, fact: 'Hauptstadt Südkoreas am Fluss Han.' },
  { id: 'sydney', name: 'Sydney', country: 'AU', lon: 151.209, lat: -33.869, scopes: ['world'], population: '5,4 Mio.', popNum: 5400000, fact: 'Größte Stadt Australiens an der Südostküste mit berühmtem Opernhaus.' },
];

const curatedCapitalCountries = new Set(CURATED_CITIES.filter((c) => c.capital).map((c) => c.country));
const curatedCityIds = new Set(CURATED_CITIES.map((c) => c.id));

export const GEO_CITIES: GeoCity[] = [
  ...CURATED_CITIES,
  ...AUTO_CAPITALS.filter((cap) => !curatedCapitalCountries.has(cap.country) && !curatedCityIds.has(cap.id)).map(
    (cap): GeoCity => ({
      id: cap.id,
      name: cap.name,
      aliases: cap.enName ? [cap.enName] : undefined,
      country: cap.country,
      lon: cap.lon,
      lat: cap.lat,
      capital: true,
      scopes: cap.scopes,
      population: cap.pop,
      popNum: cap.popNum,
      fact: `Hauptstadt von ${cap.countryName} (${cap.country}).`,
    }),
  ),
];

/* ============================================================================
   5) FLÜSSE (47 echte Natural-Earth-50m-Flusssysteme + 8 DACH-Nebenflüsse)
   ============================================================================ */

const DACH_EXTRA_RIVERS: GeoRiver[] = [
  {
    id: 'inn',
    name: 'Inn',
    scopes: ['dach'],
    lengthKm: 517,
    labelAt: [11.9, 47.45],
    fact: 'Alpenfluss aus dem Engadin (CH) über Innsbruck nach Passau, wo er in die Donau mündet.',
    points: [[9.7, 46.42], [10.48, 46.85], [10.7, 47.22], [11.39, 47.27], [12.17, 47.58], [12.13, 47.85], [12.85, 48.25], [13.45, 48.57]],
  },
  {
    id: 'main',
    name: 'Main',
    scopes: ['dach'],
    lengthKm: 527,
    labelAt: [9.8, 49.95],
    fact: 'Längster rechter Nebenfluss des Rheins; verbunden mit der Donau über den Main-Donau-Kanal.',
    points: [[11.6, 50.05], [10.9, 49.9], [9.95, 49.8], [9.15, 50.0], [8.68, 50.11], [8.27, 49.99]],
  },
  {
    id: 'weser',
    name: 'Weser',
    scopes: ['dach'],
    lengthKm: 451,
    labelAt: [9.25, 52.35],
    fact: 'Entsteht in Hann. Münden aus Werra und Fulda und mündet über Bremen in die Nordsee.',
    points: [[9.65, 51.42], [9.44, 51.77], [9.35, 52.1], [8.92, 52.29], [9.2, 52.64], [9.1, 52.95], [8.8, 53.08], [8.55, 53.54]],
  },
  {
    id: 'mosel',
    name: 'Mosel',
    scopes: ['dach'],
    lengthKm: 544,
    labelAt: [6.85, 49.85],
    fact: 'Entspringt in den Vogesen, bildet die deutsch-luxemburgische Grenze und mündet am Deutschen Eck in Koblenz in den Rhein.',
    points: [[6.37, 49.47], [6.64, 49.75], [7.07, 49.92], [7.17, 50.15], [7.6, 50.36]],
  },
  {
    id: 'neckar',
    name: 'Neckar',
    scopes: ['dach'],
    lengthKm: 362,
    labelAt: [9.15, 48.95],
    fact: 'Hauptfluss Baden-Württembergs durch Tübingen, Stuttgart, Heilbronn und Heidelberg bis Mannheim (Rhein).',
    points: [[8.53, 48.05], [9.05, 48.52], [9.22, 48.78], [9.21, 49.14], [9.1, 49.41], [8.69, 49.41], [8.46, 49.51]],
  },
  {
    id: 'isar',
    name: 'Isar',
    scopes: ['dach'],
    lengthKm: 292,
    labelAt: [11.95, 48.4],
    fact: 'Alpenfluss aus dem Karwendel mitten durch München und Landshut bis zur Donau bei Deggendorf.',
    points: [[11.27, 47.41], [11.55, 47.76], [11.58, 48.14], [11.75, 48.4], [12.15, 48.54], [12.97, 48.8]],
  },
  {
    id: 'aare',
    name: 'Aare',
    scopes: ['dach'],
    lengthKm: 288,
    labelAt: [7.65, 47.15],
    fact: 'Längster vollständig in der Schweiz verlaufender Fluss – durchfließt Bern und mündet bei Koblenz (AG) in den Rhein.',
    points: [[8.3, 46.58], [7.86, 46.69], [7.63, 46.76], [7.45, 46.95], [7.3, 47.13], [7.54, 47.21], [8.05, 47.39], [8.22, 47.61]],
  },
  {
    id: 'spree',
    name: 'Spree',
    scopes: ['dach'],
    lengthKm: 382,
    labelAt: [14.0, 51.95],
    fact: 'Fließt aus der Oberlausitz durch den Spreewald und Berlin in die Havel.',
    points: [[14.6, 50.98], [14.42, 51.18], [14.33, 51.76], [13.9, 51.87], [13.8, 52.35], [13.4, 52.52], [13.21, 52.54]],
  },
];

export const GEO_RIVERS: GeoRiver[] = [
  ...AUTO_RIVERS.map((rv): GeoRiver => {
    const segs = decodeFlatRings(rv.segments);
    return {
      id: rv.id,
      name: rv.name,
      scopes: rv.scopes,
      lengthKm: rv.lengthKm,
      points: segs[0] ?? [],
      segments: segs,
      labelAt: rv.labelAt,
      fact: rv.fact,
    };
  }),
  ...DACH_EXTRA_RIVERS,
];

/* ============================================================================
   6) HISTORISCHE ROUTEN (rein über City-IDs steuerbar)
   ============================================================================ */

export const GEO_ROUTES: GeoRoute[] = [
  {
    id: 'seidenstrasse',
    name: 'Seidenstraße',
    period: 'ca. 130 v. Chr. – 1453',
    scope: 'world',
    color: '#d97706',
    description: 'Legendäres Karawanen- und Handelsnetz zwischen China, Zentralasien, Vorderasien und dem Mittelmeerraum.',
    waypoints: ['xian', 'samarkand', 'bagdad', 'istanbul', 'venedig', 'rom'],
    stops: [
      { cityId: 'xian', note: 'Startpunkt Chang’an (Xi’an): Export von Seide, Papier und Porzellan.' },
      { cityId: 'samarkand', note: 'Zentralasiatische Oasenmetropole und kultureller Schmelztiegel.' },
      { cityId: 'bagdad', note: 'Drehkreuz für Gewürze, Wissenschaft und Übersetzungen im Orient.' },
      { cityId: 'istanbul', note: 'Konstantinopel am Bosporus: Tor zwischen Asien und Europa.' },
      { cityId: 'venedig', note: 'Seehandelsrepublik als Umschlagplatz nach Mitteleuropa.' },
      { cityId: 'rom', note: 'Endziel im Westen: hohe Nachfrage nach Luxusgütern aus Asien.' },
    ],
  },
  {
    id: 'hanse',
    name: 'Hanse-Handelsnetz',
    period: '13. – 17. Jahrhundert',
    scope: 'europe',
    color: '#2563eb',
    description: 'Mächtiger Bund norddeutscher und nordeuropäischer Kaufleute und Seestädte an Nord- und Ostsee.',
    waypoints: ['london', 'bruessel', 'hamburg', 'kopenhagen', 'stockholm', 'warschau'],
    stops: [
      { cityId: 'london', note: 'Stalhof in London: wichtigstes westliches Hanse-Kontor (Wolle & Tuch).' },
      { cityId: 'bruessel', note: 'Flandern (Brügge/Brüssel): Finanz- und Tuchhandelszentrum.' },
      { cityId: 'hamburg', note: 'Kernhafen der Hanse für Bier, Getreide und Nordseehandel.' },
      { cityId: 'kopenhagen', note: 'Kontrolle der Meerenge Öresund zwischen Nord- und Ostsee.' },
      { cityId: 'stockholm', note: 'Handel mit Eisenerz, Kupfer und Pelzen aus Skandinavien.' },
      { cityId: 'warschau', note: 'Hinterland-Handel für Getreide und Holz über die Weichsel.' },
    ],
  },
  {
    id: 'roemische-achse',
    name: 'Römische Handels- & Alpenachse',
    period: '1. – 3. Jahrhundert n. Chr.',
    scope: 'europe',
    color: '#dc2626',
    description: 'Vom Kernland Italien über die Alpenpässe bis an den Rhein-Limes und nach Britannien.',
    waypoints: ['rom', 'mailand', 'innsbruck', 'koeln', 'london'],
    stops: [
      { cityId: 'rom', note: 'Zentrum des Imperiums und Ausgangspunkt der Reichsstraßen.' },
      { cityId: 'mailand', note: 'Mediolanum: Knotenpunkt in Oberitalien vor dem Alpenübergang.' },
      { cityId: 'innsbruck', note: 'Via Claudia Augusta & Brenner-Korridor über die Alpen.' },
      { cityId: 'koeln', note: 'Colonia Claudia Ara Agrippinensium am Rhein-Limes.' },
      { cityId: 'london', note: 'Londinium: Hauptstadt der römischen Provinz Britannia.' },
    ],
  },
  {
    id: 'entdeckungsroute',
    name: 'Atlantische Entdeckungsfahrten',
    period: '1492 – 1535',
    scope: 'world',
    color: '#7c3aed',
    description: 'Seefahrtsexpansion Iberiens über den Atlantik nach Mittel- und Südamerika.',
    waypoints: ['lissabon', 'madrid', 'mexiko-stadt', 'lima', 'rio'],
    stops: [
      { cityId: 'lissabon', note: 'Startpunkt portugiesischer Karavellen und Seekartenkunst.' },
      { cityId: 'madrid', note: 'Spanische Krone finanziert die Westpassage nach Amerika.' },
      { cityId: 'mexiko-stadt', note: 'Zentrum Neuspaniens nach dem Untergang des Aztekenreiches.' },
      { cityId: 'lima', note: 'Vizekönigreich Peru und Silberroute aus den Anden.' },
      { cityId: 'rio', note: 'Portugiesischer Atlantikhafen im kolonialen Brasilien.' },
    ],
  },
  {
    id: 'rhein-donau-achse',
    name: 'Rhein–Main–Donau-Handelsachse',
    period: 'Mittelalter bis heute',
    scope: 'dach',
    color: '#0891b2',
    description: 'Zentrale mitteleuropäische Wasser- und Verkehrsachse zwischen Alpen, Nordsee und Südosteuropa.',
    waypoints: ['basel', 'frankfurt', 'koeln', 'nuernberg', 'muenchen', 'wien'],
    stops: [
      { cityId: 'basel', note: 'Rheinknie und Endpunkt der Großschifffahrt in der Schweiz.' },
      { cityId: 'frankfurt', note: 'Rhein-Main-Knoten und historische Messestadt.' },
      { cityId: 'koeln', note: 'Rheinmetropole mit Anbindung an die Nordseehäfen.' },
      { cityId: 'nuernberg', note: 'Main-Donau-Kanal überwindet die Europäische Hauptwasserscheide.' },
      { cityId: 'muenchen', note: 'Wirtschafts- und Verkehrsdrehscheibe im Alpenvorland.' },
      { cityId: 'wien', note: 'Donauhafen und Tor nach Ost- und Südosteuropa.' },
    ],
  },
];

/* ============================================================================
   7) EPOCHEN- & THEMEN-LAYER (Zeitregler-fähig!)
   ============================================================================ */

export const GEO_ERAS: GeoEra[] = [
  {
    id: 'kalter-krieg',
    name: 'Kalter Krieg (1949–1991)',
    scope: 'europe',
    category: 'history',
    description: 'Vergleiche die Blockbildung in Europa von der NATO-Gründung bis zum Ende des Ost-West-Konflikts.',
    steps: [
      {
        year: 1949,
        yearLabel: '1949',
        title: 'Gründung der NATO & Beginn der Teilung',
        summary: '1949 gründen westliche Staaten die NATO; im selben Jahr entstehen BRD und DDR. Osteuropa steht unter sowjetischem Einfluss.',
        groups: [
          { id: 'nato', label: 'NATO-Gründer (Westblock)', color: '#2563eb', codes: ['GB', 'FR', 'IT', 'NL', 'BE', 'LU', 'DK', 'NO', 'PT', 'IS'] },
          { id: 'soviet', label: 'Sowjetischer Einflussbereich', color: '#dc2626', codes: ['RU', 'UA', 'BY', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL', 'EE', 'LV', 'LT', 'MD'] },
          { id: 'divided', label: 'Geteiltes Deutschland (BRD/DDR)', color: '#9333ea', codes: ['DE'] },
          { id: 'neutral', label: 'Neutral / Blockfrei', color: '#64748b', codes: ['CH', 'AT', 'SE', 'FI', 'IE', 'ES', 'GR', 'TR', 'RS', 'HR', 'SI', 'BA', 'ME', 'MK'] },
        ],
      },
      {
        year: 1960,
        yearLabel: '1960',
        title: 'Hochphase: NATO vs. Warschauer Pakt',
        summary: '1955 tritt die BRD der NATO bei; der Ostblock antwortet mit dem Warschauer Pakt. Der Eiserne Vorhang teilt Europa.',
        groups: [
          { id: 'nato', label: 'NATO (Westblock)', color: '#2563eb', codes: ['GB', 'FR', 'IT', 'NL', 'BE', 'LU', 'DK', 'NO', 'PT', 'IS', 'GR', 'TR'] },
          { id: 'warsaw', label: 'Warschauer Pakt (Ostblock)', color: '#dc2626', codes: ['RU', 'UA', 'BY', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL', 'EE', 'LV', 'LT', 'MD'] },
          { id: 'divided', label: 'Geteilt (BRD: NATO / DDR: W.-Pakt)', color: '#9333ea', codes: ['DE'] },
          { id: 'neutral', label: 'Neutral / Blockfrei (u. a. Jugoslawien)', color: '#0d9488', codes: ['CH', 'AT', 'SE', 'FI', 'IE', 'ES', 'RS', 'HR', 'SI', 'BA', 'ME', 'MK'] },
        ],
      },
      {
        year: 1991,
        yearLabel: '1991',
        title: 'Mauerfall, Wiedervereinigung & Ende des Ostblocks',
        summary: '1990 wird Deutschland wiedervereinigt; 1991 lösen sich der Warschauer Pakt und die Sowjetunion auf.',
        groups: [
          { id: 'nato', label: 'NATO (inkl. wiedervereinigtes DE & ES)', color: '#2563eb', codes: ['DE', 'GB', 'FR', 'IT', 'NL', 'BE', 'LU', 'DK', 'NO', 'PT', 'IS', 'GR', 'TR', 'ES'] },
          { id: 'reform', label: 'Neue Demokratien / Post-Sowjetisch', color: '#f59e0b', codes: ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'EE', 'LV', 'LT', 'UA', 'BY', 'MD', 'RU'] },
          { id: 'neutral', label: 'Neutrale Staaten', color: '#0d9488', codes: ['CH', 'AT', 'SE', 'FI', 'IE'] },
        ],
      },
    ],
  },
  {
    id: 'roemisches-reich',
    name: 'Römisches Reich (44 v. – 395 n. Chr.)',
    scope: 'europe',
    category: 'history',
    description: 'Verfolge Expansion und Reichsteilung des Imperium Romanum rund um das Mittelmeer.',
    steps: [
      {
        year: -44,
        yearLabel: '44 v. Chr.',
        title: 'Ende der Römischen Republik (Caesar)',
        summary: 'Rom beherrscht Italien, Gallien, weite Teile Spaniens, Griechenland und Teile Kleinasiens.',
        groups: [
          { id: 'republic', label: 'Römische Republik', color: '#dc2626', codes: ['IT', 'FR', 'ES', 'PT', 'GR', 'HR', 'SI', 'AL', 'MK', 'CY'] },
          { id: 'influence', label: 'Klientelstaaten / Randgebiete', color: '#f59e0b', codes: ['TR', 'BE', 'CH'] },
        ],
      },
      {
        year: 117,
        yearLabel: '117 n. Chr.',
        title: 'Größte Ausdehnung unter Kaiser Trajan',
        summary: 'Das Imperium reicht vom Hadrianswall in Britannien über den Rhein-Donau-Limes bis nach Dakien (Rumänien) und Kleinasien.',
        groups: [
          { id: 'empire', label: 'Römisches Reich (Provinzen)', color: '#b91c1c', codes: ['IT', 'FR', 'ES', 'PT', 'GB', 'BE', 'LU', 'CH', 'AT', 'SI', 'HR', 'BA', 'RS', 'ME', 'AL', 'MK', 'GR', 'BG', 'RO', 'HU', 'TR', 'CY'] },
          { id: 'limes', label: 'Limes-Grenzraum (Germania)', color: '#f59e0b', codes: ['DE', 'NL'] },
        ],
        highlightRoutes: ['roemische-achse'],
      },
      {
        year: 395,
        yearLabel: '395 n. Chr.',
        title: 'Reichsteilung in Westrom & Ostrom',
        summary: 'Nach Kaiser Theodosius I. wird das Reich endgültig geteilt. Westrom fällt 476, Ostrom (Byzanz) besteht bis 1453.',
        groups: [
          { id: 'west', label: 'Weströmisches Reich', color: '#dc2626', codes: ['IT', 'FR', 'ES', 'PT', 'GB', 'BE', 'LU', 'CH', 'AT', 'SI', 'HR', 'BA', 'HU'] },
          { id: 'east', label: 'Oströmisches Reich (Byzanz)', color: '#7c3aed', codes: ['GR', 'TR', 'BG', 'MK', 'AL', 'RS', 'ME', 'CY'] },
        ],
      },
    ],
  },
  {
    id: 'eu-erweiterung',
    name: 'EU-Erweiterung (1957–heute)',
    scope: 'europe',
    category: 'politics',
    description: 'Von den 6 EWG-Gründerstaaten zur Europäischen Union mit 27 Mitgliedstaaten.',
    steps: [
      {
        year: 1957,
        yearLabel: '1957',
        title: 'Römische Verträge: EWG der 6',
        summary: 'Deutschland, Frankreich, Italien und die Benelux-Staaten gründen die Europäische Wirtschaftsgemeinschaft.',
        groups: [
          { id: 'eu6', label: 'Gründerstaaten (1957)', color: '#1d4ed8', codes: ['DE', 'FR', 'IT', 'NL', 'BE', 'LU'] },
        ],
      },
      {
        year: 1986,
        yearLabel: '1973–1986',
        title: 'Nord- und Süderweiterung (EG-12)',
        summary: 'Großbritannien, Irland, Dänemark (1973) sowie Griechenland (1981), Spanien und Portugal (1986) treten bei.',
        groups: [
          { id: 'eu6', label: 'Gründerstaaten (1957)', color: '#1d4ed8', codes: ['DE', 'FR', 'IT', 'NL', 'BE', 'LU'] },
          { id: 'eu12', label: 'Beitritte 1973–1986', color: '#0284c7', codes: ['GB', 'IE', 'DK', 'GR', 'ES', 'PT'] },
        ],
      },
      {
        year: 1995,
        yearLabel: '1995',
        title: 'Beitritt Österreichs, Schwedens & Finnlands (EU-15)',
        summary: 'Nach dem Ende des Kalten Krieges treten drei bisher neutrale Staaten der EU bei.',
        groups: [
          { id: 'eu12', label: 'Mitglieder bis 1986', color: '#1d4ed8', codes: ['DE', 'FR', 'IT', 'NL', 'BE', 'LU', 'GB', 'IE', 'DK', 'GR', 'ES', 'PT'] },
          { id: 'eu15', label: 'Beitritt 1995', color: '#0d9488', codes: ['AT', 'SE', 'FI'] },
        ],
      },
      {
        year: 2013,
        yearLabel: '2004–2013',
        title: 'Osterweiterung (EU-28)',
        summary: 'Historische Erweiterung um 10 mittel- und osteuropäische Staaten sowie Zypern (2004), Rumänien & Bulgarien (2007) und Kroatien (2013).',
        groups: [
          { id: 'eu15', label: 'EU-15 (bis 1995)', color: '#1d4ed8', codes: ['DE', 'FR', 'IT', 'NL', 'BE', 'LU', 'GB', 'IE', 'DK', 'GR', 'ES', 'PT', 'AT', 'SE', 'FI'] },
          { id: 'east', label: 'Osterweiterung 2004–2013', color: '#16a34a', codes: ['PL', 'CZ', 'SK', 'HU', 'SI', 'EE', 'LV', 'LT', 'CY', 'RO', 'BG', 'HR'] },
        ],
      },
      {
        year: 2020,
        yearLabel: 'ab 2020',
        title: 'EU-27 nach dem Brexit',
        summary: 'Am 31. Januar 2020 verlässt das Vereinigte Königreich als erster Staat die Europäische Union.',
        groups: [
          { id: 'eu27', label: 'EU-27 Mitgliedstaaten', color: '#1d4ed8', codes: ['DE', 'FR', 'IT', 'NL', 'BE', 'LU', 'IE', 'DK', 'GR', 'ES', 'PT', 'AT', 'SE', 'FI', 'PL', 'CZ', 'SK', 'HU', 'SI', 'EE', 'LV', 'LT', 'CY', 'RO', 'BG', 'HR'] },
          { id: 'brexit', label: 'Ausgetreten (Brexit 2020)', color: '#ef4444', codes: ['GB'] },
        ],
      },
    ],
  },
  {
    id: 'klimazonen-europa',
    name: 'Klimazonen Europas',
    scope: 'europe',
    category: 'geography',
    description: 'Überblick über die großen Klimaregionen Europas – vom Golfstrom-geprägten Westen bis zum Mittelmeer.',
    steps: [
      {
        year: 2025,
        yearLabel: 'Klimazonen',
        title: 'Europas 5 Haupt-Klimaregionen',
        summary: 'Westwinde und Golfstrom mildern Westeuropa; nach Osten nehmen die Temperaturschwankungen zu (Kontinentalität).',
        groups: [
          { id: 'subpolar', label: 'Subpolar / Boreal (kühl-nass)', color: '#0284c7', codes: ['IS', 'NO', 'SE', 'FI'] },
          { id: 'oceanic', label: 'Ozeanisch-Gemäßigt (milde Winter)', color: '#10b981', codes: ['IE', 'GB', 'NL', 'BE', 'LU', 'DK', 'FR', 'DE'] },
          { id: 'continental', label: 'Kontinental-Gemäßigt (kalte Winter)', color: '#eab308', codes: ['PL', 'CZ', 'SK', 'HU', 'EE', 'LV', 'LT', 'BY', 'UA', 'MD', 'RO', 'BG', 'RS', 'RU'] },
          { id: 'alpine', label: 'Gebirgs- / Alpenklima', color: '#8b5cf6', codes: ['CH', 'AT', 'SI', 'BA'] },
          { id: 'mediterranean', label: 'Mediterran (heiß-trockene Sommer)', color: '#f97316', codes: ['PT', 'ES', 'IT', 'GR', 'HR', 'ME', 'AL', 'MK', 'CY', 'TR'] },
        ],
      },
    ],
  },
  {
    id: 'dach-landschaften',
    name: 'DACH-Großlandschaften',
    scope: 'dach',
    category: 'geography',
    description: 'Geografische Gliederung des deutschsprachigen Raums von der Küste bis ins Hochgebirge.',
    steps: [
      {
        year: 1,
        yearLabel: 'Relief',
        title: 'Großlandschaften von Nord nach Süd',
        summary: 'Typische Nord-Süd-Stufung: Norddeutsches Tiefland → Mittelgebirge → Süddeutsches Stufenland → Alpen.',
        groups: [
          { id: 'tiefland', label: 'Norddeutsches Tiefland', color: '#0ea5e9', codes: ['DE-SH', 'DE-HH', 'DE-MV', 'DE-NI', 'DE-HB', 'DE-BB', 'DE-BE', 'DE-ST'] },
          { id: 'mittelgebirge', label: 'Mittelgebirgsschwelle', color: '#10b981', codes: ['DE-NW', 'DE-HE', 'DE-TH', 'DE-SN', 'DE-RP', 'DE-SL'] },
          { id: 'sued', label: 'Süddeutsches Schichtstufenland & Vorland', color: '#f59e0b', codes: ['DE-BW', 'DE-BY'] },
          { id: 'alpen', label: 'Alpenraum (CH & AT)', color: '#8b5cf6', codes: ['CH', 'AT'] },
        ],
      },
      {
        year: 2,
        yearLabel: 'Historie',
        title: 'Alte & Neue Bundesländer + Nachbarn',
        summary: 'Vergleich der deutschen Bundesländer seit der Wiedervereinigung 1990 mit Österreich und der Schweiz.',
        groups: [
          { id: 'west', label: 'Alte Bundesländer (West)', color: '#2563eb', codes: ['DE-SH', 'DE-HH', 'DE-NI', 'DE-HB', 'DE-NW', 'DE-HE', 'DE-RP', 'DE-SL', 'DE-BW', 'DE-BY'] },
          { id: 'ost', label: 'Neue Bundesländer (ab 1990)', color: '#10b981', codes: ['DE-MV', 'DE-BB', 'DE-ST', 'DE-TH', 'DE-SN'] },
          { id: 'berlin', label: 'Bundeshauptstadt Berlin', color: '#9333ea', codes: ['DE-BE'] },
          { id: 'nachbarn', label: 'Schweiz & Österreich', color: '#dc2626', codes: ['CH', 'AT'] },
        ],
      },
    ],
  },
  {
    id: 'welt-epochen',
    name: 'Weltgeschichte: Blöcke & Wirtschaftsräume',
    scope: 'world',
    category: 'history',
    description: 'Vergleiche globale Bündnisse vom Kalten Krieg bis zu den heutigen Wirtschaftsräumen.',
    steps: [
      {
        year: 1960,
        yearLabel: '1960',
        title: 'Kalter Krieg weltweit (West, Ost, Blockfreie)',
        summary: 'USA und Verbündete stehen der Sowjetunion und China gegenüber; viele Staaten Asiens und Afrikas organisieren sich als Blockfreie.',
        groups: [
          { id: 'west', label: 'Westblock / Verbündete', color: '#2563eb', codes: ['US', 'CA', 'GB', 'FR', 'DE', 'IT', 'NO', 'TR', 'JP', 'KR', 'AU', 'NZ'] },
          { id: 'east', label: 'Ostblock & sozialistische Staaten', color: '#dc2626', codes: ['RU', 'UA', 'PL', 'CN', 'MN', 'KZ', 'VN'] },
          { id: 'nonaligned', label: 'Blockfreie Bewegung', color: '#10b981', codes: ['IN', 'EG', 'ID', 'NG', 'ET', 'KE', 'DZ', 'MA', 'SA', 'IR', 'IQ', 'BR', 'MX', 'AR'] },
        ],
      },
      {
        year: 2025,
        yearLabel: '2025',
        title: 'Globale Wirtschaftsräume (G7 & BRICS+)',
        summary: 'Multilaterale Weltordnung zwischen traditionellen G7-Industrieländern und aufstrebenden BRICS+-Ökonomien.',
        groups: [
          { id: 'g7', label: 'G7-Industriestaaten', color: '#2563eb', codes: ['US', 'CA', 'GB', 'FR', 'DE', 'IT', 'JP'] },
          { id: 'brics', label: 'BRICS+ Staaten', color: '#f59e0b', codes: ['BR', 'RU', 'IN', 'CN', 'ZA', 'EG', 'ET', 'IR', 'SA', 'ID'] },
          { id: 'other-eu', label: 'Weitere EU- & Partnerstaaten', color: '#0d9488', codes: ['ES', 'PL', 'SE', 'FI', 'NO', 'AU', 'NZ', 'KR', 'MX'] },
        ],
        highlightRoutes: ['seidenstrasse'],
      },
    ],
  },
];

/* ============================================================================
   8) HILFSFUNKTIONEN (Lookup, Normalisierung, Distanz, Bewertung)
   ============================================================================ */

export function getRegionsForScope(scope: GeoScope): GeoRegion[] {
  if (scope === 'dach') return DACH_REGIONS;
  if (scope === 'world') return WORLD_REGIONS;
  return EUROPE_REGIONS;
}

export function getCitiesForScope(scope: GeoScope): GeoCity[] {
  return GEO_CITIES.filter((c) => c.scopes.includes(scope));
}

export function getRiversForScope(scope: GeoScope): GeoRiver[] {
  return GEO_RIVERS.filter((r) => r.scopes.includes(scope));
}

export function getErasForScope(scope: GeoScope): GeoEra[] {
  return GEO_ERAS.filter((e) => e.scope === scope);
}

export function getRoutesForScope(scope: GeoScope): GeoRoute[] {
  return GEO_ROUTES.filter((r) => r.scope === scope);
}

const ISO_SYNONYMS: Record<string, string> = {
  UK: 'GB',
  USA: 'US',
  DEUTSCHLAND: 'DE',
  GERMANY: 'DE',
  SCHWEIZ: 'CH',
  SWITZERLAND: 'CH',
  OESTERREICH: 'AT',
  AUSTRIA: 'AT',
  FRANKREICH: 'FR',
  FRANCE: 'FR',
  ITALIEN: 'IT',
  ITALY: 'IT',
  SPANIEN: 'ES',
  SPAIN: 'ES',
  GROSSBRITANNIEN: 'GB',
  POLEN: 'PL',
  POLAND: 'PL',
  NIEDERLANDE: 'NL',
  HOLLAND: 'NL',
  BELGIEN: 'BE',
  SCHWEDEN: 'SE',
  NORWEGEN: 'NO',
  FINNLAND: 'FI',
  DAENEMARK: 'DK',
  GRIECHENLAND: 'GR',
  TUERKEI: 'TR',
  RUSSLAND: 'RU',
  UNGARN: 'HU',
  TSCHECHIEN: 'CZ',
  SLOWAKEI: 'SK',
  RUMAENIEN: 'RO',
  BULGARIEN: 'BG',
  KROATIEN: 'HR',
  SLOWENIEN: 'SI',
  ISLAND: 'IS',
  IRLAND: 'IE',
  BAYERN: 'DE-BY',
  NRW: 'DE-NW',
  BADENWUERTTEMBERG: 'DE-BW',
  HESSEN: 'DE-HE',
  NIEDERSACHSEN: 'DE-NI',
  SACHSEN: 'DE-SN',
  THUERINGEN: 'DE-TH',
  BRANDENBURG: 'DE-BB',
  SCHLESWIGHOLSTEIN: 'DE-SH',
  MECKLENBURGVORPOMMERN: 'DE-MV',
  RHEINLANDPFALZ: 'DE-RP',
  SAARLAND: 'DE-SL',
  SACHSENANHALT: 'DE-ST',
  BRASILIEN: 'BR',
  INDIEN: 'IN',
  AUSTRALIEN: 'AU',
  AEGYPTEN: 'EG',
  SUEDAFRIKA: 'ZA',
  KANADA: 'CA',
  MEXIKO: 'MX',
  ARGENTINIEN: 'AR',
};

function stripDiacritics(input: string): string {
  return input
    .replace(/ä/gi, 'ae')
    .replace(/ö/gi, 'oe')
    .replace(/ü/gi, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Normalizes ISO-2, ISO-3166-2 (DE-BY) or common German/English country names into canonical codes.
 */
export function normalizeIsoCode(code: string): string {
  const raw = (code ?? '').trim();
  if (!raw) return '';
  const upper = raw.toUpperCase().replace(/\s+/g, '');
  if (/^[A-Z]{2}(-[A-Z]{2})?$/.test(upper)) {
    return ISO_SYNONYMS[upper] ?? upper;
  }
  const clean = stripDiacritics(raw).toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (ISO_SYNONYMS[clean]) return ISO_SYNONYMS[clean];

  const allRegions = [...DACH_REGIONS, ...EUROPE_REGIONS, ...WORLD_REGIONS];
  for (const r of allRegions) {
    if (stripDiacritics(r.name).toUpperCase().replace(/[^A-Z0-9-]/g, '') === clean) return r.code;
    if (r.englishName && stripDiacritics(r.englishName).toUpperCase().replace(/[^A-Z0-9-]/g, '') === clean) return r.code;
    if (r.aliases?.some((a) => stripDiacritics(a).toUpperCase().replace(/[^A-Z0-9-]/g, '') === clean)) return r.code;
  }
  return upper;
}

export function findGeoRegion(codeOrName: string, scope?: GeoScope): GeoRegion | undefined {
  const norm = normalizeIsoCode(codeOrName);
  const pools = scope ? [getRegionsForScope(scope)] : [EUROPE_REGIONS, DACH_REGIONS, WORLD_REGIONS];
  for (const pool of pools) {
    const hit = pool.find((r) => r.code === norm);
    if (hit) return hit;
  }
  return undefined;
}

export function findGeoCity(idOrName: string): GeoCity | undefined {
  const raw = (idOrName ?? '').trim().toLowerCase();
  if (!raw) return undefined;
  const clean = stripDiacritics(raw).replace(/[^a-z0-9]/g, '');
  return GEO_CITIES.find((c) => {
    if (c.id === raw) return true;
    if (stripDiacritics(c.name).toLowerCase().replace(/[^a-z0-9]/g, '') === clean) return true;
    return c.aliases?.some((a) => stripDiacritics(a).toLowerCase().replace(/[^a-z0-9]/g, '') === clean) ?? false;
  });
}

/**
 * Great-circle distance in kilometers between two WGS84 coordinates.
 */
export function haversineKm(a: { lon: number; lat: number }, b: { lon: number; lat: number }): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
}

export interface PinDistanceScore {
  score: number; // 0..1
  rating: 'exact' | 'close' | 'near' | 'miss';
  label: string;
}

/**
 * Scores how close a clicked pin is to a target city, calibrated per map scope.
 */
export function scorePinDistance(distKm: number, scope: GeoScope): PinDistanceScore {
  const thresholds =
    scope === 'dach'
      ? { exact: 45, close: 110, near: 200 }
      : scope === 'europe'
        ? { exact: 140, close: 320, near: 600 }
        : { exact: 450, close: 1050, near: 2000 };

  if (distKm <= thresholds.exact) {
    return { score: 1, rating: 'exact', label: 'Volltreffer!' };
  }
  if (distKm <= thresholds.close) {
    return { score: 0.75, rating: 'close', label: 'Sehr nah dran' };
  }
  if (distKm <= thresholds.near) {
    return { score: 0.4, rating: 'near', label: 'In der Region' };
  }
  return { score: 0, rating: 'miss', label: 'Daneben' };
}

export interface GeoTargetSpec {
  code: string;
  label?: string;
  group?: number;
}

export interface GeoAnswerInput {
  selectedCode?: string;
  clickedCoord?: { lon: number; lat: number };
  assignedGroup?: number;
}

export interface GeoTargetEvaluation {
  code: string;
  label: string;
  correct: boolean;
  score: number;
  distanceKm?: number;
  expectedGroup?: number;
  assignedGroup?: number;
}

export interface GeoEvaluationResult {
  total: number;
  correctCount: number;
  score: number;
  accuracy: number; // 0..100
  solved: boolean;
  results: GeoTargetEvaluation[];
  missed: GeoTargetEvaluation[];
}

/**
 * Evaluates both `locate` (region click or city pin distance) and `classify` (group assignment) answers.
 */
export function evaluateMapAnswers(
  targets: GeoTargetSpec[],
  answers: Record<string, GeoAnswerInput>,
  scope: GeoScope,
): GeoEvaluationResult {
  const results: GeoTargetEvaluation[] = targets.map((t) => {
    const ans = answers[t.code];
    const city = findGeoCity(t.code);
    const region = findGeoRegion(t.code, scope);
    const label = t.label ?? city?.name ?? region?.name ?? t.code;

    // Classify mode when target specifies a group
    if (typeof t.group === 'number') {
      const ok = ans?.assignedGroup === t.group;
      return {
        code: t.code,
        label,
        correct: ok,
        score: ok ? 1 : 0,
        expectedGroup: t.group,
        assignedGroup: ans?.assignedGroup,
      };
    }

    // Locate city by clicked coordinates
    if (city && ans?.clickedCoord) {
      const distKm = haversineKm(ans.clickedCoord, { lon: city.lon, lat: city.lat });
      const scored = scorePinDistance(distKm, scope);
      return {
        code: t.code,
        label,
        correct: scored.score >= 0.75,
        score: scored.score,
        distanceKm: distKm,
      };
    }

    // Locate region by ISO code
    const expectedNorm = normalizeIsoCode(t.code);
    const selectedNorm = ans?.selectedCode ? normalizeIsoCode(ans.selectedCode) : '';
    const ok = Boolean(selectedNorm && selectedNorm === expectedNorm);
    return {
      code: t.code,
      label,
      correct: ok,
      score: ok ? 1 : 0,
    };
  });

  const total = results.length;
  const correctCount = results.filter((r) => r.correct).length;
  const scoreSum = results.reduce((acc, r) => acc + r.score, 0);
  const accuracy = total > 0 ? Math.round((scoreSum / total) * 100) : 0;
  const missed = results.filter((r) => !r.correct);

  return {
    total,
    correctCount,
    score: Math.round(scoreSum * 100) / 100,
    accuracy,
    solved: total > 0 && accuracy >= 65,
    results,
    missed,
  };
}
